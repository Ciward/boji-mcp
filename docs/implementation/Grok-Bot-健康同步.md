# 用 Grok Bot 同步 Apple 健康到 Boji

Grok Bot 需要能读取你授权的 Apple 健康数据，且已通过 OAuth 连接 Boji 的 `/mcp`，具备 `health.read` 和 `health.write`。先确认工具列表里有 `boji_upsert_health_batch`。只复制下面的指令，不要在聊天中粘贴密码、令牌或完整健康档案。

## 直接复制给 Grok Bot

```text
请把我指定日期范围内已授权的 Apple 健康数据增量同步到 Boji。未指定范围时只同步账本的今天。若无法读取原始数据或缺少 Boji 工具、权限，说明缺少什么并停止，不猜数、不写演示数据。

1. 调用 boji_get_context 取得 timezone、today 和 request_key，调用 boji_get_source_status 查看 items。只用 apple_health_incremental 来源。首次可省略 source_id，只有一个启用来源时复用它。多个启用来源时按我指定的 ID 写入，无法确定就问我。已有来源全部停用时停止。
2. 按账本时区分批，每批覆盖 1–31 个本地日。只提交有数据的 daily、workouts、sleep 数组。日期用 YYYY-MM-DD，起止时间精确到秒并带时区偏移。训练按开始日、睡眠按结束日归属。保持设备或应用的 source 名称稳定。
3. daily 每日一条。步数 steps、活动能量 active_energy（kcal）、锻炼 exercise_minutes（分钟）、步行跑步 walking_running_distance（米）提交当天截至读取时的总量，不传增量差值。心率 heart_rate 用 {avg,min,max}，静息和步行平均心率用 resting_heart_rate、walking_heart_rate_average（次/分钟）。心率变异性 heart_rate_variability 用毫秒，呼吸频率 respiratory_rate 用次/分钟，vo2_max 用 mL/kg/min，weight 用千克，blood_oxygen 用 0–100 的百分数，mindful_minutes 用分钟。缺失字段省略，真实零值保留。不把训练消耗再加到活动能量。回填旧数据前先查 boji_get_summary，避免覆盖较新的值。
4. workouts 每条传 date、activity、start、end、durationMinutes、source，可加 activeEnergyKilocalories、distanceMeters、averageHeartRateBpm。sleep 每条传 date、start、end、asleepMinutes、source，可加 inBedMinutes 和 stages 对象，core、deep、rem、awake 均用分钟。
5. 每批调用 boji_upsert_health_batch，用独立的 request_key 作为 idempotency_key。超时用原键和完全相同的参数重试。修订内容用新键。只在返回 persisted:true 后确认入库，replayed:true 的批次不重复计数。
6. 用 boji_get_summary 按日期核对 health.metrics、health.workouts 和 health.sleep，再查 boji_get_source_status 核对来源和最后接收时间。简报日期范围、来源 ID、新增/更新/跳过数、缺测和回读差异。区分入库成功、回读一致和未完成的批次，不把来源覆盖范围当作每天都有数据的证明。
```

## 合成 JSON

这是 `Asia/Shanghai` 时区下的工具参数示例，仅供隔离测试。睡眠从前一晚开始，归入醒来的 12 月 22 日。其他两类记录可以单独提交。

```json
{
  "idempotency_key": "demo-apple-health-20261222-v1",
  "daily": [
    {
      "date": "2026-12-22",
      "steps": 8400,
      "active_energy": 418,
      "exercise_minutes": 42,
      "walking_running_distance": 6250,
      "heart_rate": { "avg": 76, "min": 52, "max": 142 },
      "resting_heart_rate": 61,
      "heart_rate_variability": 45.2,
      "walking_heart_rate_average": 102,
      "respiratory_rate": 15.5,
      "vo2_max": 40.2,
      "weight": 66.4,
      "blood_oxygen": 98,
      "mindful_minutes": 10
    }
  ],
  "workouts": [
    {
      "date": "2026-12-22",
      "activity": "running",
      "start": "2026-12-22T08:00:00+08:00",
      "end": "2026-12-22T08:30:00+08:00",
      "durationMinutes": 30,
      "activeEnergyKilocalories": 240,
      "distanceMeters": 4000,
      "averageHeartRateBpm": 132,
      "source": "Demo Watch"
    }
  ],
  "sleep": [
    {
      "date": "2026-12-22",
      "start": "2026-12-21T23:00:00+08:00",
      "end": "2026-12-22T07:00:00+08:00",
      "asleepMinutes": 450,
      "inBedMinutes": 480,
      "stages": { "core": 270, "deep": 75, "rem": 105, "awake": 30 },
      "source": "Demo Watch"
    }
  ]
}
```

在空的测试账本中写入后，调用 `boji_get_summary({"date":"2026-12-22"})`。检查 `health.metrics.steps.value` 为 8400、`health.metrics.heart_rate.avg` 为 76，训练和睡眠明细各 1 条。原样重试后应返回 `replayed:true`，日汇总不变。详见[健康接入契约](健康接入契约.md)。
