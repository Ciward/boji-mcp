<div align="center">

# 🥣 Boji（薄肌）· 把你的 AI 变成私人饮食与健康账本

**践行「薄肌理论」，别再单独下载热量 App 了。把餐食照片发给每天已经在用的 ChatGPT / Gemini / Claude / Cursor，Boji 替你记进自己的可修正健康账本。**

[![Release](https://img.shields.io/github/v/release/Ciward/boji-mcp?style=flat-square&color=426EAE)](https://github.com/Ciward/boji-mcp/releases)
[![MCP](https://img.shields.io/badge/MCP-Streamable%20HTTP%20%2B%20OAuth%202.1-805975?style=flat-square)](docs/implementation/授权契约.md)
[![Docker](https://img.shields.io/badge/Docker-amd64%20%7C%20arm64-2496ED?style=flat-square)](https://github.com/Ciward/boji-mcp/pkgs/container/boji-mcp)
[![Storage](https://img.shields.io/badge/Storage-Single%20SQLite-2E7D32?style=flat-square)](docs/implementation/API契约.md)
[![License: AGPL v3](https://img.shields.io/badge/License-AGPL--3.0-555555?style=flat-square)](LICENSE)
[![Sponsor: TokenLab](https://img.shields.io/badge/Sponsor-TokenLab%20AI%20Gateway-0D1830?style=flat-square)](https://ai.tokenlab.pro/?utm_source=github&utm_medium=badge_zh&utm_campaign=boji-mcp)

[English](README.md) · [真实使用实拍](#-真实日常使用实拍) · [60 秒上手](#-最快上手路径) · [客户端接入](#-支持的-ai-客户端与提示词) · [界面预览](#-界面预览) · [赞助商](#-赞助商) · [项目详解](docs/项目详解.md)

</div>

---

> **真实场景：一顿饭是怎么进入 Boji 的？**
> 1. 中午点了一份便当，直接把照片发给 ChatGPT / Gemini / Claude。
> 2. AI 自动查你的 **个性化食物库**（命中上次核实过的品牌或餐厅基线），记录整份营养并写明估算依据。
> 3. 吃完补一句 **「米饭只吃了一半」** —— AI 读取原餐并修订食用比例，服务端只乘一次，不重复建餐，保留完整版本历史。
> 4. 打开 Boji 网页，餐食合计、7 日趋势与 Apple Health 步数/睡眠/体重/锻炼同屏可查、随时手改，换任何 AI 助手都不丢账本。

<div align="center">
  <img src="docs/assets/desktop-diary.png" alt="Boji 桌面端饮食日记与 Apple Health 同屏视图" width="76%" />
  <img src="docs/assets/mobile-diary.png" alt="Boji 移动端饮食日记" width="21%" />
</div>

<p align="center">
  <a href="https://ai.tokenlab.pro/?utm_source=github&utm_medium=readme_banner_zh&utm_campaign=boji-mcp" target="_blank">
    <img src="docs/assets/sponsor-tokenlab.png" alt="Sponsored by TokenLab — 1 元充 1 美元，统一稳定的 AI API 网关，支持 GPT / Claude / Gemini / DeepSeek" width="98%" />
  </a>
</p>

---

## ✨ 为什么是 Boji，而不是传统热量 App？

| 痛点 | 传统拍照算热量 App | **Boji MCP + Web 账本** |
| --- | --- | --- |
| **识别准确度与成本** | 内置模型参差不齐，还需另付高额订阅费 | **复用你已有的顶级多模态 AI**（GPT / Gemini / Claude），看图、读配料表、查连锁菜单全由最前沿模型完成 |
| **吃剩 / 加菜 / 改份量** | 容易记成两顿，或手动重新换算热量 | 原生支持 **整份营养 + 实际食用比例** 与 **乐观锁版本修订**，吃完说一句“剩一半”直接更新原餐 |
| **常吃食物越用越准** | 每次重新猜，或公用库杂乱难找 | 内置 **个性化食物库**（含品牌/餐厅、规格、核实来源 URL），下次吃同款直接复用基线，且不篡改旧餐快照 |
| **反伪精确与透明性** | 看不清的微量营养也硬凑精确小数 | **未知保留 `null`，绝不用 `0` 冒充缺测**；每项食物明确保存证据类型、可信度与份量假设 |
| **数据主权与多端协同** | 数据锁死在单一 App | **单文件 SQLite 自托管**（常驻仅占 ~65 MiB 内存），多个 AI 助手可同时连同一本账，随时导出与在线备份 |

> 📊 **作者按「薄肌理论」连续 60+ 天真实自用数据**：持续记录活跃率 > 92%，日均 2.6 顿，**100% 写入通过 AI 对话（MCP）完成**；沉淀 50+ 条个人核验食物库后，**约 1/3 的食物直接命中复用**，**超过 20% 的食物用到了“实际食用比例”修正**；ChatGPT、Gemini、Cursor 长期并发在线零掉线。

---

## 📸 真实日常使用实拍

以下均为作者日常真实使用截屏（同一本 Boji 账本同时接入 ChatGPT 与个人 AI 助手）：

<table>
  <tr>
    <td width="25%" valign="top">
      <img src="docs/assets/usage-before-after-leftovers.jpg" alt="餐前餐后双图对比自动扣除剩余" />
      <p align="center"><strong>餐前 + 餐后双图扣减</strong><br />直接发餐前和餐后两张图，AI 自动扣除剩饭与剩余汤底，共享菜品按两人均分。</p>
    </td>
    <td width="25%" valign="top">
      <img src="docs/assets/usage-order-split.jpg" alt="点单截图加餐桌实拍双人分摊防重复" />
      <p align="center"><strong>订单 + 实拍防重复分摊</strong><br />同时发必胜客点单截图和餐桌照片，自动按两人均分且不会重复计入取出的披萨。</p>
    </td>
    <td width="25%" valign="top">
      <img src="docs/assets/usage-text-backfill.jpg" alt="一句话补记昨日晚餐并复用个人食物库" />
      <p align="center"><strong>一句话补记 + 复用食物库</strong><br />随口补记昨晚牛奶与三文鱼，AI 自动识别日期、复用山姆食物库基线并汇总全天。</p>
    </td>
    <td width="25%" valign="top">
      <img src="docs/assets/usage-dinner-advice.jpg" alt="结合 Apple Health 训练消耗与 Boji 今日摄入推荐晚餐" />
      <p align="center"><strong>联动训练消耗推荐晚餐</strong><br />问一句“今晚吃什么”，AI 结合 Apple Health 训练消耗（867 kcal）与 Boji 已摄入给出高蛋白低脂晚餐方案。</p>
    </td>
  </tr>
</table>

---

## 🚀 最快上手路径

按你的需要任选一条路径，**最快 60 秒跑起来**：

### 路径 1：本机 60 秒尝鲜（无需服务器、无需域名）

适合立刻预览完整界面，或者直接在 **Cursor / Claude Code / OpenClaw** 等本地客户端体验 MCP（Boji 原生允许本机回环 HTTP OAuth）。

#### 方式 A：Docker 一条命令（最快，支持 amd64 & Apple Silicon arm64）

```sh
docker run -d --name boji \
  -p 127.0.0.1:8787:8787 \
  -e BOJI_ADMIN_PASSWORD="replace-with-at-least-24-chars-secret" \
  -e BOJI_TIMEZONE="Asia/Shanghai" \
  -v boji-data:/data \
  ghcr.io/ciward/boji-mcp:latest
```

#### 方式 B：Node.js 24+ 本地启动（含 5 日丰富演示数据）

```sh
git clone https://github.com/Ciward/boji-mcp.git && cd boji-mcp
npm ci && npm run setup && npm run build
# 可选：写入 5 天演示餐食、食物库与模拟健康指标（隔离在 ./data/demo）
BOJI_DATA_DIR=./data/demo npm run demo
BOJI_DATA_DIR=./data/demo npm start
```

打开浏览器访问 **`http://127.0.0.1:8787`** 登录（密码见上方环境变量或 `.env` 中的 `BOJI_ADMIN_PASSWORD`）。
登录后的 **「AI 连接」** 页面可直接一键复制你的 MCP 地址和黄金提示词；本地客户端直接填 **`http://127.0.0.1:8787/mcp`** 即可授权。

---

### 路径 2：零域名 2 分钟直连 ChatGPT / Gemini / Claude Web（临时试玩）

还没有服务器和域名，但想立刻用手机 ChatGPT / Gemini 拍张饭试试？用 Cloudflare 免费的免账号临时隧道：

```sh
# 1. 启动临时 HTTPS 隧道（无需注册 Cloudflare）
cloudflared tunnel --url http://127.0.0.1:8787
# 复制输出的 https://<random>.trycloudflare.com

# 2. 携带 BOJI_PUBLIC_URL 启动 Boji，即可在远程客户端填入 https://<random>.trycloudflare.com/mcp
docker rm -f boji 2>/dev/null || true
docker run -d --name boji -p 127.0.0.1:8787:8787 \
  -e BOJI_PUBLIC_URL="https://<random>.trycloudflare.com" \
  -e BOJI_ADMIN_PASSWORD="replace-with-at-least-24-chars-secret" \
  -e BOJI_TIMEZONE="Asia/Shanghai" \
  -v boji-data:/data \
  ghcr.io/ciward/boji-mcp:latest
```

> ⚠️ 临时隧道重启后会更换域名，仅用于快速试玩；正式长期记账请走下方「路径 3」。

---

### 路径 3：5 分钟长期自托管（生产部署）

只需一台 512 MiB 内存以上的服务器和一个 HTTPS 域名。

#### 方案 A：一句话让你的 AI Agent 全自动部署（最省心）

把下面这句话交给任意有 SSH/终端能力的 Agent（Claude Code / Codex / Cursor / OpenClaw），只需替换两个尖括号：

> 请按 https://github.com/Ciward/boji-mcp 的 README，用 Docker Compose 把 Boji 部署到我的服务器 `<SSH 别名或主机>`，公开地址为 `<https://你的域名>`。部署完成后验证 `/healthz`、OAuth 发现端点和未认证 `/mcp` 返回 401，最后给我网页地址、管理密码的安全查看路径、完整 `/mcp` 地址，以及连接 AI 客户端后的首条测试指令。

<details>
<summary>📋 展开查看给部署 Agent 的标准执行规范</summary>

1. 确认目标主机、持久磁盘、端口与 HTTPS 入口；若已有 Boji 实例，先备份数据库并沿用原密码与数据目录。
2. 默认使用仓库根目录 [compose.yaml](compose.yaml)（默认拉取多架构 `ghcr.io/ciward/boji-mcp:latest`，也可 `--build` 本地构建）。创建权限为 `0600` 的配置，写入 `BOJI_PUBLIC_URL`（完整 HTTPS origin，不含末尾斜杠）、`BOJI_TIMEZONE` 与至少 24 字符的 `BOJI_ADMIN_PASSWORD`（首次安装用 `openssl rand -hex 32` 生成并直接写入文件，**严禁在聊天中打印明文密码**）。确保宿主机数据目录对容器 UID `1000` 可写。
3. 反向代理（Caddy / Nginx / Cloudflare Tunnel）将公开地址全路径回源至 `127.0.0.1:8787` 并保留原始 `Host`。
4. 验收：公网 `GET /healthz` 返回 `ok: true`；`/.well-known/oauth-authorization-server` 的 `issuer` 等于公开 origin；`/.well-known/oauth-protected-resource/mcp` 的 `resource` 指向公开 `/mcp`；匿名 `POST /mcp` 返回 `401`。
5. 交付网页地址、`/mcp` 地址、服务器配置文件路径与下方客户端验证指令。

</details>

#### 方案 B：手动 3 步 Docker Compose

```sh
git clone https://github.com/Ciward/boji-mcp.git /opt/boji && cd /opt/boji
sudo install -d -m 0700 -o 1000 -g 1000 /var/lib/boji
sudo install -d -m 0700 /etc/boji

(umask 077; set -C; {
  echo 'BOJI_PUBLIC_URL=https://boji.example.org'
  echo 'BOJI_TIMEZONE=Asia/Shanghai'
  echo 'BOJI_DATA_PATH=/var/lib/boji'
  echo 'BOJI_ENV_FILE=/etc/boji/instance.env'
  echo 'COMPOSE_PROJECT_NAME=boji'
  printf 'BOJI_ADMIN_PASSWORD=%s\n' "$(openssl rand -hex 32)"
} > /etc/boji/instance.env)

docker compose --env-file /etc/boji/instance.env up -d
curl -fsS http://127.0.0.1:8787/healthz
```

反向代理将 `https://boji.example.org` 全路径转发至 `http://127.0.0.1:8787` 并保留原 `Host` 即可。没有独立公网 IP 时可搭配内建的 [compose.tunnel.yaml](compose.tunnel.yaml) 接入 Cloudflare Tunnel；域名迁移、接管旧库、升级与回滚详见 [接入与部署文档](docs/implementation/接入与部署.md)。

---

## 🤖 支持的 AI 客户端与提示词

Boji 完整实现 **MCP Streamable HTTP + OAuth 2.1（PKCE S256 + DCR）**，一次授权后通过稳定 Refresh Token **永久保活**，也可在 Web 端 **「AI 连接」** 页面随时查看或单独撤销任意客户端。

| AI 客户端 | 接入地址 | 认证方式 | 状态 |
| --- | --- | --- | --- |
| **ChatGPT（Web / 手机 App）** | `https://<你的域名>/mcp` | OAuth（动态注册 `none`） | ✅ 长期实测 |
| **Gemini（Connected Apps）** | `https://<你的域名>/mcp` | OAuth（`client_secret_post` + `health.full`） | ✅ 长期实测 |
| **Cursor / IDE Agent** | `https://<你的域名>/mcp` 或 `http://127.0.0.1:8787/mcp` | OAuth（动态注册 `none`） | ✅ 长期实测 |
| **Claude（远程自定义连接器）** | `https://<你的域名>/mcp` | OAuth 2.1 + PKCE | 🟡 协议兼容 |
| **OpenClaw / 其他 MCP 宿主** | 远程 HTTPS 或本地回环 `/mcp` | OAuth 2.1 + PKCE | 🟡 协议兼容 |

### 1. 连接后的首条验证指令

```text
请调用 boji_get_context 告诉我账本当前的本地日期与时区，再只读查询今天已记录的餐食。
```

### 2. 推荐系统提示词（直接粘贴到 ChatGPT Project / Gemini Gem / Claude Project）

```text
你是我的 Boji 饮食与健康记录助手。每次记餐前先调 boji_get_context 获取日期和时区，再对每种食物调 boji_search_food_library 搜索个人食物库。
- 核对品牌/餐厅、规格做法与参考份量，确认匹配再复用基线，按本次端上的整份份量换算 nutrients，并写入 food_library_ref {id, version}；consumed_fraction 交由服务端乘一次，不要提前乘。
- 未命中时可检索官方营养表/配料标签，保存可靠基线（附 source_urls 和 verified_at）；无法确认的营养值填 null，不用 0 代替；照片估算不能冒充官方值。
- 多角度照片或吃完补充剩余（如“米饭吃了一半”）时，先读原餐 version 再调 boji_update_meal 修订，不重复新建。
- 仅在收到 persisted:true 后回复已保存，并简要给出热量、蛋白质、主要假设与缺测项。
```

### 3. 从 Grok Bot 同步 Apple 健康

如果 Grok Bot 已能读取你授权的健康数据，并已连接 Boji MCP，可直接复制[中文同步指令](docs/implementation/Grok-Bot-健康同步.md)。它会按账本时区整理日指标、训练和睡眠，每批最多 31 天，调用 `boji_upsert_health_batch` 后回读日汇总。Boji 的读写授权不包含手机端的健康数据权限。

---

## 🖼️ 界面预览

<table>
  <tr>
    <td width="50%">
      <img src="docs/assets/desktop-food-library.png" alt="个性化食物库" />
      <p align="center"><strong>个性化食物库</strong>：沉淀常吃品牌与菜品基线、来源 URL 与版本历史</p>
    </td>
    <td width="50%">
      <img src="docs/assets/desktop-connections.png" alt="AI 连接与授权管理" />
      <p align="center"><strong>AI 连接管理</strong>：一键复制 MCP 地址与提示词，独立撤销已授权客户端</p>
    </td>
  </tr>
</table>

---

## 🏗️ 架构与核心能力

```mermaid
flowchart LR
    AI["ChatGPT / Gemini / Claude / Cursor"] -- "MCP (Streamable HTTP + OAuth 2.1)" --> Server["Boji 单体服务\nNode.js + Express"]
    Web["手机 / 电脑浏览器"] -- "Cookie + CSRF" --> Server
    Health["Apple Health XML / Health Auto Export / 增量 JSON"] -- "导入 / Bearer Ingest" --> Server
    Server --> Store["SQLite 单文件账本\n餐食 · 历史 · 食物库 · 健康指标 · 授权"]
```

- **17 个结构化 MCP 工具**覆盖上下文、餐食与食物库管理、健康批量写入、来源状态、日汇总和 1–90 天趋势。写入使用幂等键，修改餐食和食物库时还需核对版本。
- **Apple Health 集成**：支持大体积 `export.xml` 本地流式导入（内置防 XXE 安全解析与 Watch/iPhone 多设备防双计去重），也支持 **Health Auto Export** 自动 HTTP 推送步数、活动/静息能量、体重与睡眠。
- **清晰的边界**：单人自托管账本，不调用外部模型 API、不存储照片原图、不做医疗诊断；当前无原生 iOS App 或服务端内置定时提醒。

---

## 🛠️ 备份、导入与开发

- **SQLite 一致性在线备份**：`npm run backup -- /安全备份目录`（安全包含 WAL 与授权记录，建议配合宿主机每周 cron + 压缩归档）。
- **超大 Apple Health 导出导入**：HTTP 上传上限 20 MiB；完整历史 `export.xml` 请在主机执行 `npm run import:health -- --file /path/export.xml --database /var/lib/boji/boji.sqlite --source SOURCE_UUID --timezone Asia/Shanghai`。
- **本地开发与测试**：`npm run check`、`npm test`、`npm run build`。

## 💛 赞助商

本项目由 **[TokenLab AI API 网关](https://ai.tokenlab.pro/?utm_source=github&utm_medium=readme_sponsor_zh&utm_campaign=boji-mcp)** 赞助支持。

Boji 本身不内置模型、不收取任何 AI 调用费——如果你正在使用 **OpenClaw、Claude Code、Cursor、Cherry Studio** 等支持自定义 API 的客户端或 Agent 来自动部署 Boji、识图记餐与检索食物营养，可以直接使用 **TokenLab**：

- **一站聚合主流前沿模型**：原生兼容 OpenAI 与 Claude API 协议，统一调用 **GPT、Claude、Gemini、DeepSeek、Kimi、GLM** 及 GPT 生图。
- **高性价比公开充值**：**1 元人民币充 1 美元额度**，按需消费、控制台统一管理 API Key 与用量。
- **即刻体验**：[https://ai.tokenlab.pro](https://ai.tokenlab.pro/?utm_source=github&utm_medium=readme_sponsor_zh&utm_campaign=boji-mcp) *(独立 API 网关服务，非模型厂商官方网站)*。

## 📄 开源协议

本项目采用 **[GNU Affero General Public License v3.0 (AGPL-3.0)](LICENSE)** 开源——欢迎自由自托管、二次开发与社区贡献；若基于修改版本对外提供网络服务，须按 AGPL-3.0 开源相应服务端改动。

## 📚 进一步阅读

- [项目详解：一顿饭如何流经 Boji](docs/项目详解.md)
- [AI 客户端接入、部署、迁移与回滚](docs/implementation/接入与部署.md)
- [API 与数据模型契约](docs/implementation/API契约.md) · [OAuth 2.1 授权契约](docs/implementation/授权契约.md)
- [个性化食物库与份量换算](docs/implementation/个性化食物库.md) · [健康数据接入契约](docs/implementation/健康接入契约.md)
- [Agent 工作流与提示词库](docs/Agent工作流与提示词.md) · [长期架构设计](docs/方案设计.md)
