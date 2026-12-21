import { Store } from '../src/store.js';
import { HealthService } from '../src/health.js';
import { getConfig } from '../src/config.js';
import { localDate } from '../src/model.js';
import { join } from 'node:path';

const config = getConfig();
if (!process.argv.includes('--confirm-demo')) {
  throw new Error('仅在独立演示数据目录运行：BOJI_DATA_DIR=./data/demo npm run demo');
}

const store = new Store(join(config.dataDir, 'boji.sqlite'), config.timezone);
const health = new HealthService(store.db, config.timezone);

function isoAt(daysAgo: number, hhmm: string): string {
  const today = localDate(new Date().toISOString(), config.timezone);
  const base = new Date(`${today}T12:00:00Z`);
  base.setUTCDate(base.getUTCDate() - daysAgo);
  const dayStr = base.toISOString().slice(0, 10);
  // Seed timestamps in +08:00 for Asia/Shanghai demos; falls back cleanly to Z if another zone.
  const offset = config.timezone === 'Asia/Shanghai' ? '+08:00' : 'Z';
  return `${dayStr}T${hhmm}:00${offset}`;
}

try {
  const verifiedAt = isoAt(2, '09:00');
  const foods = [
    {
      key: 'boji-demo-food-latte-v1',
      item: {
        kind: 'food' as const,
        name: '冰生椰拿铁（不另外加糖）',
        aliases: ['生椰拿铁', '瑞幸生椰'],
        restaurant_name: '瑞幸咖啡',
        variant: '大杯 450ml · 少冰 · 不另外加糖',
        serving_label: '1杯',
        amount_g: 450,
        nutrients: { energy_kcal: 198, protein_g: 3.6, carbs_g: 17.5, fat_g: 12.2, fiber_g: null, sugar_g: 11.8, sodium_mg: 95, saturated_fat_g: null },
        confidence: 'high' as const,
        evidence: 'web_research' as const,
        notes: '演示数据：依据常见公开营养信息整理的合成示例基线。',
        source_urls: ['https://example.org/boji-demo/coconut-latte'],
        verified_at: verifiedAt,
      },
    },
    {
      key: 'boji-demo-food-bento-v1',
      item: {
        kind: 'dish' as const,
        name: '照烧鸡腿便当',
        aliases: ['照烧鸡排饭', '鸡腿便当'],
        restaurant_name: '便利店鲜食',
        variant: '去皮鸡腿配西兰花、溏心蛋与白米饭',
        serving_label: '1盒标准装',
        amount_g: 440,
        nutrients: { energy_kcal: 640, protein_g: 34, carbs_g: 82, fat_g: 18, fiber_g: 4.5, sugar_g: 9.2, sodium_mg: 1120, saturated_fat_g: 4.1 },
        confidence: 'high' as const,
        evidence: 'label' as const,
        notes: '演示数据：依据包装背面营养成分表核实；米饭约占总碳水 65%。',
        source_urls: [],
        verified_at: verifiedAt,
      },
    },
    {
      key: 'boji-demo-food-yogurt-v1',
      item: {
        kind: 'food' as const,
        name: '无蔗糖希腊酸奶',
        aliases: ['希腊酸奶', '原味酸奶'],
        restaurant_name: '鲜乳坊（演示）',
        variant: '原味无糖 150g 杯装',
        serving_label: '1杯',
        amount_g: 150,
        nutrients: { energy_kcal: 132, protein_g: 11.5, carbs_g: 6.8, fat_g: 6.2, fiber_g: 0, sugar_g: 5.4, sodium_mg: 68, saturated_fat_g: 3.9 },
        confidence: 'high' as const,
        evidence: 'label' as const,
        notes: '演示数据：包装标明每 100g 含蛋白质 7.7g。',
        source_urls: [],
        verified_at: verifiedAt,
      },
    },
    {
      key: 'boji-demo-food-bread-v1',
      item: {
        kind: 'food' as const,
        name: '全麦奇亚籽欧包',
        aliases: ['全麦欧包', '奇亚籽面包'],
        restaurant_name: '街角烘焙（演示）',
        variant: '切片装 2 片',
        serving_label: '2片',
        amount_g: 90,
        nutrients: { energy_kcal: 225, protein_g: 8.4, carbs_g: 38.5, fat_g: 3.6, fiber_g: 5.8, sugar_g: 3.1, sodium_mg: 280, saturated_fat_g: null },
        confidence: 'medium' as const,
        evidence: 'label' as const,
        notes: '演示数据：每片约 45g。',
        source_urls: [],
        verified_at: verifiedAt,
      },
    },
    {
      key: 'boji-demo-food-salmon-v1',
      item: {
        kind: 'dish' as const,
        name: '香煎三文鱼温沙拉',
        aliases: ['三文鱼沙拉', '炙烤三文鱼碗'],
        restaurant_name: '轻食工坊（演示）',
        variant: '挪威三文鱼 130g + 藜麦 + 牛油果半颗 + 油醋汁另放',
        serving_label: '1碗',
        amount_g: 380,
        nutrients: { energy_kcal: 545, protein_g: 36.5, carbs_g: 32, fat_g: 29.5, fiber_g: 7.4, sugar_g: 4.5, sodium_mg: 620, saturated_fat_g: 5.2 },
        confidence: 'high' as const,
        evidence: 'restaurant_menu' as const,
        notes: '演示数据：按官方轻食营养表整理，不含额外凯撒酱。',
        source_urls: ['https://example.org/boji-demo/salmon-bowl'],
        verified_at: verifiedAt,
      },
    },
  ];

  const savedFoods: Record<string, { id: string; version: number }> = {};
  for (const entry of foods) {
    const res = store.recordFoodLibrary({ idempotency_key: entry.key, item: entry.item }, 'mcp');
    savedFoods[entry.key] = { id: res.item.id, version: res.item.version };
  }

  // Today: Breakfast (from food library), Lunch (created v1 then updated v2 when rice half-eaten!), Dinner
  store.createMeal({
    idempotency_key: 'boji-demo-day0-breakfast',
    meal: {
      title: '全麦欧包、希腊酸奶与生椰拿铁',
      occurred_at: isoAt(0, '08:25'),
      meal_type: 'breakfast',
      notes: '通过 AI 聊天发图记录，三项全部命中个人食物库基线。',
      items: [
        { name: '无蔗糖希腊酸奶', amount_g: 150, consumed_fraction: 1, nutrients: { energy_kcal: 132, protein_g: 11.5, carbs_g: 6.8, fat_g: 6.2, fiber_g: 0, sugar_g: 5.4, sodium_mg: 68, saturated_fat_g: 3.9 }, confidence: 'high', evidence: 'label', notes: '复用食物库核实标签', food_library_ref: savedFoods['boji-demo-food-yogurt-v1'] },
        { name: '全麦奇亚籽欧包', amount_g: 90, consumed_fraction: 1, nutrients: { energy_kcal: 225, protein_g: 8.4, carbs_g: 38.5, fat_g: 3.6, fiber_g: 5.8, sugar_g: 3.1, sodium_mg: 280, saturated_fat_g: null }, confidence: 'medium', evidence: 'label', notes: '两片装全吃完', food_library_ref: savedFoods['boji-demo-food-bread-v1'] },
        { name: '冰生椰拿铁（不另外加糖）', amount_g: 450, consumed_fraction: 1, nutrients: { energy_kcal: 198, protein_g: 3.6, carbs_g: 17.5, fat_g: 12.2, fiber_g: null, sugar_g: 11.8, sodium_mg: 95, saturated_fat_g: null }, confidence: 'high', evidence: 'database', notes: '大杯不额外加糖', food_library_ref: savedFoods['boji-demo-food-latte-v1'] },
      ],
    },
  }, 'mcp');

  const lunchInput = {
    title: '照烧鸡腿便当（米饭吃了一半）',
    occurred_at: isoAt(0, '12:18'),
    meal_type: 'lunch' as const,
    notes: '餐前拍照入库，吃完补充“米饭只吃了一半”。',
    items: [
      { name: '照烧鸡腿与配菜', amount_g: 240, consumed_fraction: 1, nutrients: { energy_kcal: 380, protein_g: 29, carbs_g: 24, fat_g: 17.5, fiber_g: 4.1, sugar_g: 9, sodium_mg: 1100, saturated_fat_g: 4 }, confidence: 'high' as const, evidence: 'label' as const, notes: '鸡腿、西兰花与溏心蛋全部吃完', food_library_ref: savedFoods['boji-demo-food-bento-v1'] },
      { name: '便当白米饭', amount_g: 200, consumed_fraction: 1, nutrients: { energy_kcal: 260, protein_g: 5, carbs_g: 58, fat_g: 0.5, fiber_g: 0.4, sugar_g: 0.2, sodium_mg: 20, saturated_fat_g: 0.1 }, confidence: 'high' as const, evidence: 'label' as const, notes: '整份 200g 熟米饭' },
    ],
  };
  const lunchV1 = store.createMeal({ idempotency_key: 'boji-demo-day0-lunch-v1', meal: lunchInput }, 'mcp');

  if (!lunchV1.replayed && lunchV1.meal.version === 1) {
    store.updateMeal(lunchV1.meal.id, {
      idempotency_key: 'boji-demo-day0-lunch-v2',
      expected_version: 1,
      meal: {
        ...lunchInput,
        notes: '餐前拍照记 v1；吃完补充“米饭只吃了一半”，修订为 v2，服务层自动重算。',
        items: [
          lunchInput.items[0],
          { ...lunchInput.items[1], consumed_fraction: 0.5, notes: '整份 200g，实际食用 50%（剩一半）' },
        ],
      },
    }, 'mcp');
  }

  store.createMeal({
    idempotency_key: 'boji-demo-day0-dinner',
    meal: {
      title: '香煎三文鱼温沙拉',
      occurred_at: isoAt(0, '18:45'),
      meal_type: 'dinner',
      notes: '油醋汁只淋了一半，其余按标准碗计算。',
      items: [
        { name: '香煎三文鱼温沙拉', amount_g: 380, consumed_fraction: 1, nutrients: { energy_kcal: 545, protein_g: 36.5, carbs_g: 32, fat_g: 29.5, fiber_g: 7.4, sugar_g: 4.5, sodium_mg: 620, saturated_fat_g: 5.2 }, confidence: 'high', evidence: 'database', notes: '复用食物库官方菜单基线', food_library_ref: savedFoods['boji-demo-food-salmon-v1'] },
      ],
    },
  }, 'mcp');

  // Previous 4 days so the 7-day trend chart looks realistic (with 1 unlogged day gap!)
  const pastDays: Array<{ ago: number; meals: Array<{ key: string; time: string; type: 'breakfast' | 'lunch' | 'dinner'; title: string; kcal: number; p: number; c: number; f: number; ev: 'vision' | 'label' | 'database' }> }> = [
    {
      ago: 1,
      meals: [
        { key: 'd1-b', time: '08:40', type: 'breakfast', title: '燕麦拿铁与水煮蛋', kcal: 410, p: 21, c: 42, f: 16, ev: 'vision' },
        { key: 'd1-l', time: '12:30', type: 'lunch', title: '番茄牛腩盖饭（少饭）', kcal: 690, p: 36, c: 76, f: 24, ev: 'vision' },
        { key: 'd1-d', time: '19:10', type: 'dinner', title: '清蒸鲈鱼配蒜蓉西兰花', kcal: 560, p: 44, c: 38, f: 21, ev: 'vision' },
      ],
    },
    {
      ago: 2,
      meals: [
        { key: 'd2-b', time: '08:15', type: 'breakfast', title: '希腊酸奶坚果碗', kcal: 380, p: 19, c: 32, f: 19, ev: 'label' },
        { key: 'd2-l', time: '12:20', type: 'lunch', title: '照烧鸡腿便当', kcal: 640, p: 34, c: 82, f: 18, ev: 'label' },
        { key: 'd2-d', time: '18:50', type: 'dinner', title: '潮汕牛肉火锅（清汤）', kcal: 780, p: 62, c: 35, f: 41, ev: 'vision' },
      ],
    },
    {
      ago: 3,
      meals: [
        { key: 'd3-b', time: '09:05', type: 'breakfast', title: '全麦三明治与美式', kcal: 460, p: 24, c: 51, f: 16, ev: 'vision' },
        { key: 'd3-l', time: '13:00', type: 'lunch', title: '黑椒鸡胸意面', kcal: 620, p: 41, c: 68, f: 18, ev: 'database' },
        { key: 'd3-d', time: '19:20', type: 'dinner', title: '香煎三文鱼温沙拉', kcal: 545, p: 36.5, c: 32, f: 29.5, ev: 'database' },
      ],
    },
    {
      ago: 5,
      meals: [
        { key: 'd5-b', time: '08:30', type: 'breakfast', title: '豆浆油条与茶叶蛋', kcal: 520, p: 18, c: 56, f: 24, ev: 'vision' },
        { key: 'd5-l', time: '12:15', type: 'lunch', title: '黄焖鸡米饭（去皮）', kcal: 710, p: 39, c: 84, f: 22, ev: 'vision' },
        { key: 'd5-d', time: '18:40', type: 'dinner', title: '鲜虾云吞面', kcal: 490, p: 26, c: 64, f: 13, ev: 'vision' },
      ],
    },
  ];

  for (const day of pastDays) {
    for (const m of day.meals) {
      store.createMeal({
        idempotency_key: `boji-demo-${m.key}`,
        meal: {
          title: m.title,
          occurred_at: isoAt(day.ago, m.time),
          meal_type: m.type,
          notes: '演示数据（合成）',
          items: [{
            name: m.title,
            amount_g: null,
            consumed_fraction: 1,
            nutrients: { energy_kcal: m.kcal, protein_g: m.p, carbs_g: m.c, fat_g: m.f, fiber_g: null, sugar_g: null, sodium_mg: null, saturated_fat_g: null },
            confidence: m.ev === 'label' ? 'high' : 'medium',
            evidence: m.ev,
            notes: '合成演示餐食，用于展示 7 日趋势与营养概览。',
          }],
        },
      }, 'mcp');
    }
  }

  // Seed sample Apple Health metrics for today so the HealthSummary panel looks populated & realistic
  const existingSources = health.listSources().items;
  const demoSource = existingSources.find(s => s.name === 'Apple Watch（演示数据）')
    ?? health.createSource({ name: 'Apple Watch（演示数据）', kind: 'generic' }).source;

  health.ingestGeneric(demoSource.id, {
    request_id: 'boji-demo-health-day0-v1',
    samples: [
      { external_id: 'demo-steps-1', metric: 'steps', record_kind: 'sample', start_at: isoAt(0, '08:00'), end_at: isoAt(0, '18:30'), value: 8420, unit: 'count', source_name: 'Apple Watch', device: 'Watch', revision: 1 },
      { external_id: 'demo-active-1', metric: 'active_energy', record_kind: 'sample', start_at: isoAt(0, '08:00'), end_at: isoAt(0, '18:30'), value: 428, unit: 'kcal', source_name: 'Apple Watch', device: 'Watch', revision: 1 },
      { external_id: 'demo-basal-1', metric: 'basal_energy', record_kind: 'sample', start_at: isoAt(0, '00:00'), end_at: isoAt(0, '18:30'), value: 1320, unit: 'kcal', source_name: 'Apple Watch', device: 'Watch', revision: 1 },
      { external_id: 'demo-weight-1', metric: 'weight', record_kind: 'sample', start_at: isoAt(0, '07:45'), end_at: isoAt(0, '07:45'), value: 68.4, unit: 'kg', source_name: '体脂秤', device: 'Scale', revision: 1 },
      { external_id: 'demo-sleep-1', metric: 'sleep', record_kind: 'sample', start_at: isoAt(1, '23:36'), end_at: isoAt(0, '07:00'), value: 7.4, unit: 'hr', source_name: 'Apple Watch', device: 'Watch', revision: 1 },
      { external_id: 'demo-workout-1', metric: 'workout', record_kind: 'sample', start_at: isoAt(0, '17:40'), end_at: isoAt(0, '18:15'), value: 35, unit: 'min', source_name: 'Apple Watch', device: 'Watch', revision: 1 },
    ],
  });

  console.log(JSON.stringify({ ok: true, demo_seeded: true, foods: foods.length, today: localDate(new Date().toISOString(), config.timezone) }, null, 2));
} finally {
  store.close();
}
