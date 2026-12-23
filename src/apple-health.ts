import { z } from 'zod';
import { dateSchema, operationKey } from './model.js';

const label = z.string().trim().min(1).max(256);
const amount = z.number().finite().nonnegative().max(1e12);
const positive = amount.positive();
const heartRate = z.strictObject({ avg: positive, min: positive, max: positive })
  .refine(hr => hr.min <= hr.avg && hr.avg <= hr.max, '心率须符合 min ≤ avg ≤ max');
const daily = z.strictObject({
  date: dateSchema,
  steps: amount.int().nullish(),
  active_energy: amount.nullish().describe('kcal'),
  exercise_minutes: amount.nullish(),
  walking_running_distance: amount.nullish().describe('m'),
  heart_rate: heartRate.nullish().describe('bpm'),
  resting_heart_rate: positive.nullish().describe('bpm'),
  heart_rate_variability: amount.nullish().describe('SDNN ms'),
  walking_heart_rate_average: positive.nullish().describe('bpm'),
  respiratory_rate: positive.nullish().describe('breaths/min'),
  vo2_max: positive.nullish().describe('mL/kg/min'),
  weight: positive.nullish().describe('kg'),
  blood_oxygen: amount.max(100).nullish().describe('百分数 0–100'),
  mindful_minutes: amount.nullish(),
});
export const appleDailyMetrics = daily.omit({ date: true }).keyof().options;
const interval = {
  date: dateSchema,
  start: label.describe('ISO 8601，含秒及 UTC 偏移'),
  end: label.describe('ISO 8601，含秒及 UTC 偏移'),
  source: label,
};
const workout = z.strictObject({
  ...interval, activity: label, durationMinutes: amount,
  activeEnergyKilocalories: amount.nullish(), distanceMeters: amount.nullish(), averageHeartRateBpm: positive.nullish(),
});
const sleep = z.strictObject({
  ...interval, asleepMinutes: amount, inBedMinutes: amount.nullish(),
  stages: z.strictObject({
    core: amount.nullish(), deep: amount.nullish(), rem: amount.nullish(), awake: amount.nullish(),
  }).nullish().describe('各阶段分钟数'),
});
export const appleBatchSchema = z.strictObject({
  idempotency_key: operationKey,
  source_id: z.uuid().optional().describe('仅 apple_health_incremental，首次可省略，多个启用来源时必填'),
  daily: z.array(daily).max(31).optional().describe('本地日期累计值，缺测省略或 null，不清除旧值'),
  workouts: z.array(workout).max(4096).optional().describe('按开始日'),
  sleep: z.array(sleep).max(4096).optional().describe('按醒来日，含午睡'),
});
export type AppleBatch = z.infer<typeof appleBatchSchema>;
