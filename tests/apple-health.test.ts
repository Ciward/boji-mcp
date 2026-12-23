import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { HealthService } from '../src/health.js';
import { Store } from '../src/store.js';

function ledger(path = ':memory:', timezone = 'Asia/Shanghai') {
  const store = new Store(path, timezone);
  const health = new HealthService(store.db, timezone);
  const write = (batch: unknown) => store.upsertHealthBatch(health, batch);
  return { store, health, write };
}
const date = '2026-11-09';
const workout = { date, activity: 'strength', start: date+'T19:00:00+08:00', end: date+'T20:00:00+08:00',
  durationMinutes: 50, activeEnergyKilocalories: 300, distanceMeters: 0, averageHeartRateBpm: 115, source: 'Watch' };
const night = { date, start: '2026-11-08T23:00:00+08:00', end: date+'T07:00:00+08:00',
  asleepMinutes: 440, inBedMinutes: 480, stages: { core: 230, deep: 90, rem: 120, awake: 40 }, source: 'Watch' };
const nap = { date, start: date+'T13:00:00+08:00', end: date+'T13:30:00+08:00', asleepMinutes: 25, source: 'Phone' };

test('31 local days survive restart and repeated keys, including duplicate workouts and naps', t => {
  const dir = mkdtempSync(join(tmpdir(), 'boji-apple-'));
  const path = join(dir, 'test.sqlite');
  let f = ledger(path);
  t.after(() => { f.store.close(); rmSync(dir, { recursive: true, force: true }); });
  const daily = Array.from({length: 31}, (_, i) => ({
    date: new Date(Date.parse(date) + i * 86400000).toISOString().slice(0,10), steps: 100 + i, active_energy: i,
  }));
  const batch = { idempotency_key: 'november-31-days', daily, workouts: [workout], sleep: [night, nap] };
  const first = f.write(batch);
  assert.equal(first.persisted, true);
  assert.equal(first.inserted, 65);
  assert.deepEqual([first.affected_start, first.affected_end], [date, '2026-12-09']);
  assert.equal(first.coverage_start, '2026-11-08T15:00:00.000Z');
  assert.equal(first.coverage_end, '2026-12-08T16:00:00.000Z');
  f.store.close();
  f = ledger(path);
  const replay = f.write(batch);
  assert.equal(replay.replayed, true);
  assert.equal(replay.run_id, first.run_id);
  const resend = f.write({ ...batch, idempotency_key: 'december-new-key' });
  for (const result of [replay, resend]) {
    assert.deepEqual([result.inserted, result.updated, result.skipped], [0, 0, 65]);
    assert.equal(result.data_revision, first.data_revision);
  }
  assert.throws(() => f.write({ ...batch, daily: [{date, steps: 20}] }), { code: 'idempotency_conflict' });
  assert.throws(() => f.write({ ...batch, idempotency_key: 'december-new-key', daily: [] }), { code: 'idempotency_conflict' });
  const [source] = f.health.listSources().items;
  assert.equal(source.kind, 'apple_health_incremental');
  assert.equal(source.supports_incremental, true);
  assert.equal(source.sample_count, 65);
  assert.equal(source.last_received_at, resend.last_received_at);
  const day = f.health.dailySummary(date);
  assert.equal(day.metrics.steps.value, 100);
  assert.equal(day.metrics.active_energy.value, 0);
  assert.equal(day.metrics.sleep.value, 465 / 60);
  assert.equal(day.sleep.length, 2);
  assert.deepEqual(day.sleep[0].stages, night.stages);
  assert.equal(day.workouts.length, 1);
  assert.equal(day.workouts[0].averageHeartRateBpm, 115);
  assert.equal(f.health.dailySummary('2026-11-08').metrics.sleep.value, null);
  assert.equal(f.health.dailySummary('2026-12-09').metrics.steps.value, 130);
  const corrected = f.write({ idempotency_key: 'revised-intervals',
    workouts: [{ ...workout, start: date+'T11:00:00Z', durationMinutes: 52 }],
    sleep: [{ ...nap, asleepMinutes: 20 }] });
  assert.equal(corrected.updated, 2);
  assert.equal(f.health.dailySummary(date).metrics.sleep.value, 460 / 60);
  assert.equal(f.health.dailySummary(date).metrics.workout.value, 52);
});

test('intraday cumulative replacement beats later XML per metric, no energy duplication, dated weight fallback', t => {
  const { store, health, write } = ledger();
  t.after(() => store.close());
  const xml = health.createSource({name:'Archive',kind:'apple_xml'}).source;
  const morning = { idempotency_key: 'morning-steps', daily: [{ date, steps: 500, active_energy: 70, resting_heart_rate: 60 }] };
  const first = write(morning);
  const fixture = readFileSync('fixtures/health/apple-export.xml','utf8').replaceAll('2026-10-20',date).replaceAll('2026-10-19','2026-11-08');
  health.importXml(xml.id, fixture);
  const original = health.exportData().samples.filter(s => s.source_id === xml.id);
  assert.equal(health.dailySummary(date).metrics.steps.value, 500);
  const evening = write({ idempotency_key: 'evening-training', source_id: first.source_id,
    daily: [{ date, steps: 8000, active_energy: 530, resting_heart_rate: null, heart_rate_variability: 45 }],
    workouts: [workout, workout], sleep: [night] });
  assert.deepEqual([evening.inserted, evening.updated, evening.skipped], [3, 2, 1]);
  const retried = write(morning);
  assert.equal(retried.coverage_end, evening.coverage_end);
  assert.equal(retried.last_received_at, evening.last_received_at);
  const day = health.dailySummary(date);
  assert.equal(day.metrics.steps.value, 8000);
  assert.equal(day.metrics.steps.available_sources, 2);
  assert.equal(day.metrics.active_energy.value, 530);
  assert.equal(day.metrics.workout.value, 50);
  assert.equal(day.metrics.sleep.value, 440 / 60);
  assert.equal(day.metrics.resting_heart_rate.value, 60);
  assert.equal(day.metrics.heart_rate_variability.value, 45);
  assert.equal(day.metrics.weight.source_kind, 'apple_xml');
  assert.equal(day.metrics.basal_energy.source_id, xml.id);
  assert.deepEqual(health.exportData().samples.filter(s => s.source_id === xml.id), original);
  write({ idempotency_key: 'future-weight', daily: [{ date:'2026-11-11', weight: 67 }] });
  assert.equal(health.dailySummary('2026-11-10').latest_weight?.date, date);
  assert.equal(health.dailySummary('2026-11-08').latest_weight, null);
  assert.equal(health.dailySummary('2026-11-12').latest_weight?.value, 67);
  assert.equal(health.dailySummary('2026-11-12').metrics.weight.value, null);
  const trends = health.withTrends({items:[{date},{date:'2026-11-10'}]});
  assert.equal(trends.items[0].health.steps, 8000);
  assert.equal(trends.items[1].health.steps, null);
  health.setSourceEnabled(first.source_id, false);
  assert.equal(health.dailySummary(date).metrics.steps.value, 1300);
  assert.throws(() => write(morning), {code:'SOURCE_DISABLED'});
  assert.throws(() => write({...morning,idempotency_key:'another-try'}), {code:'SOURCE_DISABLED'});
  assert.equal(health.listSources().items.length, 2);
});

test('invalid or conflicting payloads roll back source, samples and operation key', t => {
  const { store, health, write } = ledger();
  t.after(() => store.close());
  for (const bad of [
    {}, {daily: [{date}]}, {daily: [{date, weight: 0}]}, {daily:[{date, steps: -1}]},
    {daily:[{date, blood_oxygen: 101}]}, {daily:[{date, heart_rate:{avg:120,min:60,max:90}}]},
    {daily: [{date, steps:1},{date:'2026-12-10',steps:2}]}, {daily:Array(32).fill({date, steps: 1})},
    {workouts:[{...workout, date:'2026-11-10'}]}, {sleep:[{...night, end:night.start}]},
    {sleep:[{...night, inBedMinutes:10}]}, {sleep:[{...night, asleepMinutes:700}]}, {workouts:[{...workout, end:date+'T20:00:00'}]},
    {daily:[{date, steps:10},{date, steps:20}]}, {daily:[{date,steps:5}], unexpected:true},
  ]) assert.throws(() => write({idempotency_key:'bad-retry', ...bad}));
  assert.equal(health.listSources().items.length, 0);
  assert.equal(store.db.prepare('SELECT COUNT(*) n FROM operations').get()!.n, 0);
  const a = health.createSource({kind:'apple_health_incremental',name:'one'}).source;
  health.createSource({kind:'apple_health_incremental',name:'two'});
  const valid = {idempotency_key:'bad-retry',daily:[{date,steps:1}]};
  assert.throws(() => write(valid), {code:'SOURCE_REQUIRED'});
  assert.equal(write({...valid,source_id:a.id}).inserted, 1);
  health.revokeSource(a.id);
  assert.throws(() => write({...valid,source_id:a.id,idempotency_key:'new-retry'}), {code:'SOURCE_DISABLED'});
});

test('day buckets follow DST and never shift a late measurement to the next date', t => {
  const { store, health, write } = ledger(':memory:', 'America/New_York');
  t.after(() => store.close());
  write({idempotency_key:'dst-boundaries', daily:[{date:'2026-11-01', steps:2},{date:'2026-11-02',steps:3}],
    workouts:[{...workout,date:'2026-11-01',start:'2026-11-02T04:00:00Z',end:'2026-11-02T05:00:00Z'}]});
  assert.equal(health.dailySummary('2026-11-01').metrics.steps.value, 2);
  assert.equal(health.dailySummary('2026-11-01').workouts.length, 1);
  assert.equal(health.dailySummary('2026-11-02').metrics.steps.value, 3);
  assert.equal(health.dailySummary('2026-11-02').workouts.length, 0);
});

test('a corrected end replaces the earlier interval in details, totals and trends but keeps adjacent sessions', t => {
  const { store, health, write } = ledger();
  t.after(() => store.close());
  const partial = { ...night, end: date+'T06:00:00+08:00', asleepMinutes: 420, inBedMinutes: 420, stages: null };
  write({idempotency_key:'interval-incomplete', sleep:[partial, nap],
    workouts:[{...workout, end:date+'T19:30:00+08:00', durationMinutes:30}]});
  write({idempotency_key:'interval-complete', sleep:[{...night, asleepMinutes:480, stages:null}],
    workouts:[workout, {...workout, start:workout.end, end:date+'T20:15:00+08:00', durationMinutes:15}]});
  const day = health.dailySummary(date);
  assert.deepEqual(day.sleep.map(item => item.asleepMinutes), [480, 25]);
  assert.deepEqual(day.workouts.map(item => item.durationMinutes), [50, 15]);
  assert.equal(day.metrics.sleep.value, 505/60);
  assert.equal(day.metrics.workout.value, 65);
  assert.equal(day.metrics.sleep.discarded_overlap_samples, 1);
  assert.equal(day.metrics.workout.discarded_overlap_samples, 1);
  const trend = health.withTrends({items:[{date}]}).items[0].health;
  assert.equal(trend.sleep, 505/60);
  assert.equal(trend.workout, 65);
});

test('bridge and OAuth operation keys are independent even on one source', t => {
  const { store, health, write } = ledger();
  t.after(() => store.close());
  const { source } = health.createSource({kind:'apple_health_incremental', name:'Watch'});
  const batch = {source_id:source.id, idempotency_key:'shared-key', daily:[{date, steps:1}]};
  assert.equal(store.upsertHealthBatch(health,batch,source.id).inserted,1);
  assert.equal(write({...batch,daily:[{date,steps:2}]}).updated,1);
  assert.equal(store.upsertHealthBatch(health,batch,source.id).replayed,true);
  assert.equal(health.dailySummary(date).metrics.steps.value,2);
});
