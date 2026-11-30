# 作品集审计报告（第一阶段交付）

日期：2026-11-29。只含审计结论，没有作品集实现代码。

## 已确认（2026-11-29，用户答复）

- 产品名：**BeagleDocs**。仓库名 PaperTrail 保持不变。
- PetalPal 分工：不细究。作品集按 README 的说法写：两人团队项目，你是 Co-Founder · Technical / AI Lead。
- 学校：University of British Columbia，毕业时间 Dec 2028。
- LinkedIn：https://www.linkedin.com/in/xingran-ma-24117a2b3/
- 邮箱：maxingran630@gmail.com
- 简历：不放简历 PDF。
- 作品集以项目为主，不单独设「AI 工作流」一节（第 11 项第 3 条取消）。

## 0. 审计范围、访问方式和可信度

| 项目 | 仓库 | 读取的版本 | 访问方式 |
| --- | --- | --- | --- |
| PetalPal | [Jastrevia/Petalpal](https://github.com/Jastrevia/Petalpal) | git 信息来自 `origin/main` = `0fdca993`（PR #217）。文件内容来自本地 `main` = `dffe5a0e`（PR #215） | 本地 `~/dev/Petalpal`，没有切分支，也没有 fetch，没有打开根目录的 PDF |
| PaperTrail（产品名已改为 BeagleDocs） | [starstarrr/PaperTrail](https://github.com/starstarrr/PaperTrail) | `8dd6486`（PR #32） | `/tmp/audit/PaperTrail` |
| ReviewLens | [starstarrr/ReviewLens-AI](https://github.com/starstarrr/ReviewLens-AI) | main | `/tmp/audit/ReviewLens-AI` |
| Cassandra 日志项目 | [starstarrr/cassandra-log-viewer](https://github.com/starstarrr/cassandra-log-viewer) | main | `/tmp/audit/cassandra-log-viewer` |

需要先说明的限制：
- PetalPal 本地 `main` 只比 `origin/main` 少 PR #217，即 `f788b7bf`「Flower Recognition v1: YOLO11n photo-to-garden feasibility experiment」。所以这个 YOLO 实验我只看到了 commit 信息，没读到代码。
- 我没有运行任何测试和构建。报告里的测试数和评测数字分两种：一种是我在文件里数出来的，另一种是仓库文档自己写的，引用时会注明是哪种。
- 「有自动化测试覆盖」的说法，依据是测试文件存在，以及 CI 配置里会跑它。我没有看过 CI 的实际运行结果。

可信度标记：**已验证（源码）**、**配置中存在**、**仅文档提及**、**计划中/实验性**。

---

## 1. 仓库清单与结构

### PetalPal（体量最大，团队项目）
- 后端在根目录：`server.js`（上个 session 量过，约 0.2 MB，是一个大单体入口）、`lib/` 约 130 个模块、`prisma/`（`schema.prisma` 加 60 个迁移，时间从 2026-08-25 到 2026-11-18）、`scripts/`、`deploy/`、`cloudflare-worker/`。
- 移动端：`mobile/`，Expo 57 / React Native 0.86 / React 19.2，源码在 `mobile/src/{app,components,hooks,services,data,constants}`。`client/` 下是另一套 Web 前端（React + Vite）。
- 测试：`test/back/` 下约 170 个 `node:test` 文件，`test/security/` 是安全测试，另外 `test/cloudflare-*.test.mjs` 测部署相关逻辑。
- CI：`.github/workflows/` 下有 18 个 workflow，包括安全回归、CodeQL、集成 e2e、真实 AI smoke、tzdata 校验、Cloudflare 部署。
- ML：`experiments/` 下有 7 个实验目录（`emotion-classifier-v2`、`weekly-*`、`reflection-editorial-bottleneck`），根目录还散落着早期脚本（`trainMoodModel.js`、`moodClassifier.js`、`goemotions_test.py`）。
- AI 开发配置：`AGENTS.md`、`CLAUDE.md`、`.kiro/steering/petalpal-handoff.md`、`.claude/skills/petalpal-illustration-assets/SKILL.md`、`.codex/skills/graphify`、`.codex/hooks.json`。代码知识图谱 `graphify-out/` 也提交进了仓库。
- 文档：根目录 16 个 `.md`，`docs/` 下约 130 个文件。

### PaperTrail / BeagleDocs（结构最清楚的单人项目）
- `engine/`：C++20 `ptcore`，用 pybind11 绑定到 Python，带 GoogleTest。
- `services/api/papertrail/`：FastAPI 应用、worker、`agent/`、`llm/`、`extraction/`、`retrieval/`、`ingestion/`、`planner/`、`temporal/`、`mcp_server.py`，Alembic 迁移 0001–0005。
- `apps/web/`：React 19 + TypeScript + Vite。
- `evals/`：golden 集、held-out 集、`run.py`、`bench.py`、报告。
- `infra/terraform/`（Azure）、`render.yaml`、`.github/workflows/`（ci、security、release、deploy-azure）。
- `.kiro/`：4 个 steering、5 个 spec、2 个自定义 agent、6 个 hook、`settings/mcp.json`。`docs/kiro-logs/` 下有 3 份 Kiro CLI 运行日志。

### ReviewLens-AI
- Spring Boot 后端，代码在 `src/main/java/com/reviewlens/`，分为 `config/`、`controller/`、`service/`、`service/ai/`、`service/ai/context/`、`service/analysis/`、`entity/`、`dto/`。
- Flyway 迁移 `V1`–`V6`，React/Vite 前端在 `frontend/`。

### cassandra-log-viewer
- `collector/`：`tailer.py`、`indexer.py`、`main.py`。`api/`：FastAPI 的 `app.py`、`query.py` 和静态页面。
- `opensearch/index-template.json`、`docker-compose.yml`（3 节点 Cassandra + OpenSearch）、`scripts/trouble.sh`。
- `runs/*.txt` 记录了实验运行，另有 `TROUBLESHOOTING.md`、`tests/` 和 `docs/demo.mp4`。

---

## 2. 各项目架构分析

### 2.1 PaperTrail / BeagleDocs

```mermaid
flowchart LR
  Web[React 19 + Vite] -->|/api 同源| API[FastAPI]
  API --> Q[(Postgres 作业队列<br/>SKIP LOCKED)]
  Q --> W[Worker: 解析→分块→嵌入→抽取→证据校验→跨文档链接]
  API & W --> DB[(Postgres + pgvector<br/>RLS 按 workspace)]
  API & W --> GW[LLM Gateway<br/>预算·熔断·超时·降级]
  GW --> P1[Azure OpenAI] & P2[Claude] & P3[Cloudflare Workers AI] & P4[Offline 规则策略]
  API --> CPP[[ptcore C++20<br/>BM25·向量·RRF·MMR·SimHash·关键路径]]
  MCP[MCP server<br/>stdio→HTTPS] --> API
```

**做什么：** 读奖学金指南、offer、学签、账单、邮件这类文件，抽出里面的义务，比如截止日、付款和续约。每条义务都带原文引用和字符偏移，跨文档连成依赖图，然后做关键路径和冲突分析。Agent 会规划下一步、起草邮件、导出日历，这些对外动作都要用户先批准。项目是为 Kiroween 2026 黑客松做的（README 写的是 Frankenstein 类别）。

**关键设计（都已在源码中验证）：**
- **所有模型调用都走一个入口**（`llm/gateway.py`）：
  - 预算有两层，按用户的每日 token 预算和全局每日 USD 上限，都从 `LlmUsage` 表统计。
  - 熔断器连续 4 次失败后打开，60 秒后半开。每次调用都有 `asyncio.wait_for` 超时。
  - Cloudflare 返回额度用尽时，停用这个提供商直到 UTC 0 点。
  - 结构化输出在无效时重试 1 次。
  - 提供商不可用时返回 `degraded=True`，调用方改走确定性的规则路径，模型故障不会让用户卡住。
- **嵌入向量不混用向量空间**：配置了真实嵌入模型却调用失败时，直接抛错，不会悄悄退回 hash 嵌入，搜索那边则退回只用 BM25。
- **证据约束**（`extraction/evidence.py`、`extraction/service.py`）：
  - 模型抽出的每一条都必须能在原文里精确找到引用。比对前先统一大小写、空白、引号和破折号，短于 12 个字符的引用不算数。找不到就丢弃。
  - 找到后映射回原文的字符偏移，供前端高亮。
  - 写库用 fingerprint 加 `ON CONFLICT DO NOTHING`，保证幂等。
  - 模型漏掉的项由规则抽取器补上。
- **Agent 循环**（`agent/loop.py`、`agent/tools.py`、`agent/critic.py`）：
  - 限制最大步数和总耗时，每个工具调用 20 秒超时。工具报错以数据形式返回给模型，不抛异常。
  - 共 10 个工具：6 个只读，1 个 prepare，3 个 act。act 工具只能创建审批卡片，不会真的发出任何东西。
  - viewer 角色只能看到只读工具。文档内容放在 `<source>` 标签里，并声明为不可信内容。
  - 回答出来后，critic 用确定性规则检查：引用标签必须真实存在，回答里的日期和金额必须在工具输出里出现过。不通过就让模型重写一次。
- **多租户隔离**（`db/session.py`）：每个事务都用 `set_config('app.workspace_id', …, true)` 绑定 workspace，Postgres RLS 设为 `FORCE`，API 层另外做成员校验。
- **检索**（`retrieval/service.py`）：BM25 和向量检索的结果用 RRF 融合，再用 MMR 去重。每个副本缓存每个 workspace 的索引（LRU），用 `index_version` 判断是否过期，副本之间不需要协调。
- **C++ 引擎**（`engine/src/*.cpp`）：
  - BM25 是倒排表实现，向量检索是暴力余弦搜索，删除时用 swap-remove。MMR 在同分时按 id 排序，保证结果确定。
  - `engine.py` 会优先加载 C++ 扩展，加载失败就退回纯 Python 参考实现，两套实现用 Hypothesis 做一致性测试。
- **MCP server**（`mcp_server.py`）：提供 `whats_next`、`conflicts`、`search_documents`、`ask_agent` 四个工具，通过 stdio 运行，用用户自己的会话访问 HTTP API。

**部署：** Terraform 建 Azure Container Apps（API 和 worker 分开）、Blob、Azure OpenAI（无密钥访问）、App Insights 和 OIDC 部署身份。`deploy-azure.yml` 需要人工批准 `production` 环境，然后跑 Alembic 迁移、滚动更新，最后用 `/readyz` 做 smoke 检查。数据库是 Prisma Postgres。

**文档写到了但代码里不完全一致的地方：**
- README 说用了 Key Vault，但 commit `b78a075` 写的是 Express 环境改用 Container Apps secrets。
- README 写「3 specs」，实际有 5 个 spec 目录，`KIRO_USAGE.md` 里列了 4 个。
- `docs/SECURITY.md` Open #6 自己承认：生产环境的 Prisma Postgres 只给 superuser 登录，会绕过 RLS，生产上的租户隔离只靠 API 层的成员校验。

### 2.2 PetalPal

```mermaid
flowchart TB
  M[Expo / React Native<br/>Skia 花园 · Reanimated · Spine 仙子] --> API
  Webc[Web 端 Expo export<br/>Cloudflare Workers 托管] --> API
  M -. Firebase Auth .-> FB[(Firebase)]
  API[Express 5 单体 server.js<br/>REST + Socket.IO] --> PG[(PostgreSQL + pgvector<br/>Prisma 7, 60 个迁移)]
  API --> JOBS[(AIJob 表<br/>幂等键 + 租约)]
  JOBS --> WK[AI worker<br/>scripts/ai-worker.js]
  WK --> GW[CloudflareAiGateway<br/>Anthropic Messages / OpenAI Responses<br/>JSON Schema 输出]
  WK --> EMB[嵌入: Workers AI bge / 本地 transformers]
  API --> RC[RevenueCat 计费]
  API --> MET[MET Norway 天气]
```

**做什么：** 一个社交心情花园 App。用户记录 Event，心情会变成花，能拜访好友的花园。每周和每月有 AI 写的回顾，另有塔罗、仙子羁绊和花园里的小动物。私密日记和 AI 处理的 Event 在架构上是分开的。

**关键设计（已在源码中验证）：**
- **AI 网关**（`lib/ai-gateway.js`）：
  - 调用前先过授权策略，分 before、dispatch、after 三个阶段。
  - 先从成本闸门预留额度（`PrismaAiCostGate`，有用户、全局、提供商三级的 USD 和调用次数上限），再在多个节点复查用户同意（consent 的 `updatedAt` 必须没有变过）。
  - 响应体限制在 512 KB，按 JSON Schema 校验，再交给调用方自己的 grounding 校验。
  - 关闭网关日志和缓存（`cf-aig-collect-log: false`），`maxAttempts` 固定为 1，禁止重放。
  - 每个异步边界都检查超时和取消，代码注释里写明了 `Promise.race` 不会停掉落败的那一支，所以要逐个边界设防。
- **持久化 AI 作业**（`lib/ai-jobs.js`）：
  - 幂等键由 `jobType:resourceId:version` 组成。
  - 用 `FOR UPDATE SKIP LOCKED` 领取作业，带租约过期时间。租约过期且已到最大次数的作业标记为 FAILED。
- **语义检索**（`lib/semantic-retrieval.js`）：
  - 支持多种嵌入配置。用 `inputRevision` 防止写入过期的嵌入：源内容在生成期间变了，就拒绝写入。
  - 写入时用 SQL 检查 `memoryProcessingAllowed`，也就是用户同意要在数据库这一层再校验一次。
  - 嵌入调用有超时。
- **Weekly 回顾的防编造校验**（`lib/insight-validate.js`、`lib/reflection-v2.js`）：
  - 用中英文禁用词表，在引号外拦截因果、诊断和预测类表述。
  - 引号里的内容必须是原文的完整分句，数字只能来自代码算出的事实，提到的实体必须存在于抽取结果里。
  - 模型失败时退回模板。代码注释也承认，这些检查证明不了改写忠实于原意，上线前需要人工验收。
- **私密边界**：Journal 不进入长期 AI 处理，有 Journal 和 Event 两套数据模型及迁移。

**部署：** 后端在 Render（commit 里多次出现 `[skip render]`）并有 Docker 化验证。Web 端托管在 Cloudflare Workers，部署分 integration 和 production 两个环境，都经过 gated workflow。iOS 端走 EAS 构建和 TestFlight，commit 里提到 App Review 3.1.1 的整改。

**仅文档提及或仍在进行：** README 自己写了「完整 RAG 生成仍在开发中」。很多 SECURITY.md 条目标注的是「Local branch … not deployed」。

### 2.3 ReviewLens-AI
- 流程：GitHub OAuth 登录，拉取仓库，运行静态规则引擎（`service/analysis/AnalysisEngine.java`），构建有界上下文，调用 Bedrock Converse 接口（temperature 0），用 `AiFindingValidator` 做严格 JSON 和源码证据校验，再用 `FindingDeduplicator` 把静态规则发现和 AI 发现去重并标明来源。结果存 Postgres（Flyway V1–V6），文件存 S3。
- 有界上下文的具体参数：
  - 最多读 12 个候选文件，按文件轮流选块，最多 8 块，避免一个长文件吃掉全部预算。
  - 每块不超过 120 行或 6,000 字符，块之间重叠 12 行，超过 256 KB 的文件排除。
  - 跨文件检查最多 12,000 字符，带 6 条已有发现作为参考。
- `SourceRedactor` 在代码发给模型之前先脱敏。

### 2.4 cassandra-log-viewer
- 3 节点 Cassandra 5.0 的日志由 collector 读取，按 inode+offset 断点续读，写入 OpenSearch（按天建索引，模板 `cassandra-logs-*`），FastAPI 提供查询接口。
- 投递语义是 at-least-once，用 sha1 文档 id 保证重复写入幂等。不匹配日志头格式的行并入上一条事件，用来处理堆栈。
- README 写了已知限制：两次轮询之间如果发生日志轮转，会丢行。还写明这是实验环境，没有 TLS 和认证，端口只绑定 127.0.0.1。

---

## 3. 已验证的技术栈

| 技术 | 项目 | 级别 | 实际作用 |
| --- | --- | --- | --- |
| Python 3.12, FastAPI, Pydantic v2, SQLAlchemy 2 async, Alembic | BeagleDocs | 已验证 | API、worker、数据层 |
| FastAPI, Python 3.11–3.13 | Cassandra | 已验证 | 查询 API，CI 矩阵 |
| C++20, pybind11, CMake, GoogleTest, ASan/UBSan, clang-tidy | BeagleDocs | 已验证 | 检索引擎和图算法 |
| Node.js 24, Express 5, Socket.IO, express-rate-limit, ajv | PetalPal | 已验证 | 后端、实时通信、限流、Schema 校验 |
| Java 21, Spring Boot 4.1, Flyway | ReviewLens | 已验证 | 后端 |
| React 19, TypeScript, Vite, Tailwind v4, TanStack Query, d3-force | BeagleDocs | 已验证（依赖和源码） | Web 前端 |
| Expo 57, React Native 0.86, Skia 2.6, Reanimated 4.5, expo-router | PetalPal | 已验证（`mobile/package.json` 和 commit） | 移动端 |
| PostgreSQL + pgvector | BeagleDocs, PetalPal | 已验证 | 主库和向量列 |
| Prisma 7 | PetalPal | 已验证 | ORM 和迁移 |
| Cassandra 5.0, OpenSearch | Cassandra | 已验证（compose 和代码） | 被观测系统、日志检索 |
| Firebase Auth / Admin | PetalPal | 已验证 | 身份认证 |
| GitHub OAuth, AWS S3 | ReviewLens | 已验证 | 登录、存储 |
| AWS Bedrock (Converse) | ReviewLens | 已验证 | LLM |
| Azure OpenAI, Anthropic Claude, Cloudflare Workers AI | BeagleDocs | 已验证（provider 代码） | LLM 提供商 |
| Claude Sonnet/Haiku/Opus（经 Cloudflare AI Gateway）、OpenAI Responses、Workers AI | PetalPal | 已验证（gateway 代码） | Weekly、Monthly、塔罗、情绪 |
| Azure Document Intelligence (OCR) | BeagleDocs | 配置中存在，**没有对真实服务测试**（SECURITY.md Open #3） | 扫描件 OCR |
| Azure Container Apps, Terraform, GitHub OIDC | BeagleDocs | 配置中存在，README 里有 live demo 链接 | 部署 |
| Render, Docker | PetalPal, BeagleDocs | 配置中存在 | 部署 |
| Cloudflare Workers 托管 | PetalPal | 配置中存在（workflows 和测试） | Web 托管 |
| RevenueCat | PetalPal | 已验证（代码和测试），**没有对真实服务验证** | VIP 订阅 |
| Prometheus, OpenTelemetry, App Insights | BeagleDocs | 已验证（`metrics.py`、`observability.py`） | 可观测性 |
| Hypothesis, pytest, node:test, PGlite, vitest | 多个项目 | 已验证 | 测试 |
| CodeQL, gitleaks, Trivy, Dependabot, SBOM | BeagleDocs, PetalPal | 配置中存在 | 供应链安全 |
| PyTorch, ONNX, 多标签情绪分类 | PetalPal | 实验性（`experiments/emotion-classifier-v2`，`AGENTS.md` 明确说没有接入生产） | 次要情绪分类 |
| YOLO11n | PetalPal | 实验性，只见到 commit（PR #217） | 花朵识别可行性实验 |
| Spine | PetalPal | 仅文档提及（我没有核对） | 仙子动画 |

---

## 4. AI 工程分析

| 能力 | BeagleDocs | PetalPal | ReviewLens | Cassandra |
| --- | --- | --- | --- | --- |
| 结构化输出 | Pydantic schema，无效时重试 1 次 | JSON Schema（strict），代码校验形状 | 严格 JSON | — |
| Grounding 校验 | 证据引用精确匹配，critic 核对日期和金额 | 完整分句引用、数字来源、实体存在、禁用词 | 源码证据校验 | — |
| RAG / 检索 | **是**：BM25+向量 RRF+MMR，带引用标签 | 检索基础设施已有，完整 RAG 生成**还在开发** | 有界上下文（检索不是主体） | — |
| Agent / 工具调用 | **是**：多步工具循环，act 工具需审批 | 有 `tarot-agent.js`（没有深入读） | 否 | — |
| MCP | **是**：自建 MCP server | 开发阶段用了 graphify MCP 和本地图片 MCP | 否 | — |
| 成本与可靠性 | 预算、熔断、超时、降级到离线策略 | 三级成本闸门、同意复查、超时、禁止重放、模板兜底 | temperature 0 | — |
| 评测 | **离线评测 CI 闸门**，另有 Cloudflare 真实模型跑分 | ML 实验有锁定的 Dev/Final 集和 9 个闸门；回顾有离线验收 | 31 个后端测试 | — |
| Prompt 注入防护 | `<source>` 标记为不可信，注入评测通过 | 指令里写明 Event 是不可信数据，有 `prompt-injection.security.test.js` | 脱敏 | — |
| 记忆 | MemoryFact（最近 20 条）加 3 轮对话 | EventMemory，用户同意受锁定校验 | — | — |

**评测数字怎么读（防止夸大）：**
- `evals/reports/latest.md` 用的是 **offline 提供商**，也就是规则抽取器加确定性 agent 策略，所以 `agent.*=1.0` 不代表模型的表现。
- 真实模型的数据看 `evals/reports/cloudflare.md`（gpt-oss-120b）：抽取 F1 0.97，held-out F1 0.778，ingest 7 份文档用了 81 秒，agent 回答中位耗时 11.5 秒。
- 混合检索 Recall@3 0.933，对比 BM25 和纯向量都是 0.867。只有 15 条查询，样本很小。
- Held-out 集只有 3 份文档（`evals/heldout/`）。

**PetalPal ML 实验的实际结论：** 情绪分类器 V1–V8 加 Train306 扩充全部被拒，结论是 `STOP_DATA_EXPANSION`，现役模型 Dev Macro-F1 0.576。实验方法很严谨：锁定的 Final 集没有被评测，泄漏防护和 checksum 访问都如实记录了。但结果是负面的，展示时应该讲「怎么做出可信的否定结论」，不能讲成「做出了一个好模型」。

---

## 5. Skills、MCP 与 AI 开发工具清单

分类沿用你定的 1–5：1 仓库中有定义，2 项目指令要求使用，3 已配置，4 有实际使用证据，5 使用情况无法验证。

| 工具/配置 | 项目 | 分类 | 证据 |
| --- | --- | --- | --- |
| Kiro steering ×4（product/tech/structure/security） | BeagleDocs | 1, 3 | `.kiro/steering/*.md` |
| Kiro specs ×5（EARS 格式需求、设计、任务） | BeagleDocs | 1, **4** | 每个 spec 都有 `tasks.md`；temporal-engine 和 daily-digest 有运行日志 |
| 自定义 agent `spec-implementer`（写入路径白名单、shell 只允许 `uv run pytest/mypy/ruff`） | BeagleDocs | 1, 3, **4** | `.kiro/agents/spec-implementer.json`，`docs/kiro-logs/*.log` |
| 自定义 agent `security-reviewer`（只读） | BeagleDocs | 1, 3, 5 | 没有找到运行日志 |
| Kiro hooks ×6（cpp-parity、python-quality、spec-sync、security-review、eval-gate、agent-stop-tests） | BeagleDocs | 1, 3, 5 | `.kiro/hooks/*.kiro.hook`。`KIRO_USAGE.md` 的 owner TODO 还没勾「确认 hooks 出现在面板里」 |
| 自建 MCP server（`papertrail-mcp`），在 `.kiro/settings/mcp.json` 注册，部分工具 autoApprove | BeagleDocs | 1, 3, 5 | 本机 `~/.kiro/workspace-roots/e6efdb…/permissions.yaml` 有放行这 3 个工具的规则，但那是迁移脚本生成的，不能证明实际调用过 |
| Kiro CLI 无人值守实现 spec | BeagleDocs | **4** | `temporal-engine.log`：第一次运行因为 `allowedTools` 缺 write 写不了文件，改成 `allowedPaths` 后恢复会话继续。`daily-digest.log`：agent 自己发现并修好了一个误删函数头的编辑 |
| Property-based testing 抓到真实 bug | BeagleDocs | **4** | Apple Silicon 上 FMA 导致 C++ 和 Python 的 BM25 结果最后一位不同，改用 `-ffp-contract=off` 修复；还有 "on or before" 被误判的问题 |
| Taste Skill（`design-taste-frontend`） | BeagleDocs Web | 1, **4** | `skills-lock.json`、`apps/web/.taste-skill/`、commit `650abba`「redesign with the tasteskill design system」。**这次作品集不会用它** |
| graphify（代码知识图谱） | BeagleDocs, PetalPal | 2（PetalPal 的 `AGENTS.md` 要求先用它查询）, **4** | `graphify-out/` 已提交（含 graph.json 和 GRAPH_REPORT.md），PetalPal 另有 `.codex/skills/graphify` |
| `AGENTS.md` / `CLAUDE.md`（安全策略、范围控制、情绪系统不变量、冻结测试集规则） | PetalPal | 1, 2 | 根目录和 `mobile/` 下都有 |
| 多 agent 交接 steering（Claude Code 和 Kiro 轮流开发，`docs/handoff/` 记录交接） | PetalPal | 1, 2, **4** | `.kiro/steering/petalpal-handoff.md`，`.claude/worktrees/`（本机多个 worktree） |
| **Kiro Agent 自主提交 53 个 commit** | PetalPal | **4（最强证据）** | `git shortlog`：2026-10-10 至 10-16，内容是 CI、集成环境隔离、安全修复和 Weekly v2 实验 |
| Claude skill `petalpal-illustration-assets`（本地 `generate_image` MCP，FLUX.2 klein，rembg，WebP 规范） | PetalPal | 1, 3 | MCP 代码在仓库外（`~/tools/petalpal-image-mcp`）。它引用的 `petalpal-design` skill 不在仓库里 |
| Codex hooks | PetalPal | 1, 5 | `.codex/hooks.json` |
| AI 工具配置 | ReviewLens, Cassandra | 没有发现 | — |

**最能和其他学生拉开差距的 AI 辅助工程例子：**
1. BeagleDocs 用 spec、受限的自定义 agent 和 Kiro CLI 无人值守实现模块，日志里如实写了失败、修复和人工 review 发现的 bug（时区正则把 "Pacific" 截成 "Paci"）。
2. PetalPal 的 agent 治理很成熟：写下来的安全策略、禁止 agent push/merge/迁移/部署、交接文档、知识图谱优先，以及 Kiro Agent 的 53 个自主 commit 被纳入 PR 流程。
3. Property-based testing 用来校验 C++ 和 Python 两种语言实现的一致性，抓到了平台相关的浮点问题。

---

## 6. 工程实践与质量评估

| 维度 | BeagleDocs | PetalPal | ReviewLens | Cassandra |
| --- | --- | --- | --- | --- |
| 测试 | README 写 188 个 Python 测试和 22 个 C++ 测试（文档数字，我没有运行）。有单元、property、集成测试，集成测试以非 superuser 身份跑 RLS | 约 170 个后端测试文件，覆盖面很广（安全、并发、时区、迁移升级） | 31 个后端测试 | 19 个 |
| CI | 很完整：sanitizer、clang-tidy、mypy strict、覆盖率、评测闸门、Trivy、Terraform validate | 18 个 workflow，部署有门控 | 有（具体以仓库为准） | 3.11–3.13 矩阵 |
| 安全 | 有威胁模型，每项控制标注 Verified/Implemented/Open 并对应测试。Argon2id、refresh 轮换加重用检测、CSRF header、上传按魔数判断类型 | 每次变更都在 SECURITY.md 记录「证据」和「未验证」，fail-closed 计费，webhook 常量时间比较 | **弱点**：CSRF 关闭且 cookie 是 SameSite=None；`s3-test.txt` 提交进了仓库；`application.properties` 用 RDS 主机名做默认值 | 实验环境，已声明没有 TLS |
| 可读性 | 好：模块边界清楚，docstring 解释了「为什么」 | **弱点**：`lib/ai-gateway.js` 这类文件把大量逻辑压在超长单行里，`server.js` 是大单体，根目录很乱 | 中等 | 好，规模小 |
| 文档 | 好，偶有和代码不一致（见 2.1） | 量很大，但很多是给 agent 看的工作记录（`ML_PROGRESS.md` 极其冗长），招聘方读不下去 | 中等 | 好：TROUBLESHOOTING 里有 5 次排障记录 |
| 部署就绪 | 有 live demo（Azure，冷启动约 30 秒）。生产绕过 RLS，限流只在单进程内 | TestFlight 已构建，Web 已上线 | 不明 | 本地实验 |

---

## 7. Git 历史发现

| 项目 | 作者统计 | 时间线 | 观察 |
| --- | --- | --- | --- |
| PetalPal | 你本人 863 个（676 个 `maxingran23@163.com`、183 个 noreply、4 个 `Xingran Ma@ubcsecure`）；Kiro Agent 53 个；jean 6 个 | 2026-03-07 到 11-27，约 9 个月，PR 编号到 #217 | jean 的 6 个 commit 都在 2026-03-07/08，包括 `4997015f`「Initial PetalPal social garden version」（611 个文件，65,953 行），以及一次误提交 node_modules 后又删除。**之后 jean 没有任何 commit**，但 README 说 Jinyin 是移动前端负责人，这一点需要你说明（见第 12 项）。有 3 个根 commit（jean 的初版加你的 `72de2baa` 和 `5e41e54d`），说明早期两条历史合并过。后期 commit 信息很具体，比如 `3d40dcba` 写清了 Reanimated worklet 导致的崩溃和配套测试 |
| BeagleDocs | 63 个，全部是你本人（两个邮箱） | PR #1 在 2026-11-28 合并，最新是 2026-11-29 的 PR #32 | 全程走 PR，commit 信息描述性好，比如 `ac52c88`「stop calling Cloudflare after code 4006 until the next 00:00 UTC」。**整个历史压缩在大约两天里**，面试官可能会问 |
| ReviewLens | 你本人 | — | 有「extend」「fix bugs」这类含糊的 commit 信息；`repositories/6`、`repositories/7` 是残留的子模块 |
| Cassandra | 你本人 | 2026-11-10 | 基本上是一个 36 文件、2,294 行的大 commit，加一次 demo 提交，看不出开发过程 |

---

## 8. 最值得放进作品集的工程证据

按「能经得起面试追问」排序：

1. **BeagleDocs 的「不可信模型」架构**：证据约束、critic 二次校验、act 工具需审批、网关降级到确定性路径。代码证据：`extraction/evidence.py`、`agent/critic.py`、`agent/tools.py`、`llm/gateway.py`。
2. **BeagleDocs 用 C++ 和 Python 双实现加 property 测试**，找到并修复了 FMA 浮点漂移。代码证据：`engine/`、`tests/property/test_engine_parity.py`、`docs/KIRO_USAGE.md`。
3. **BeagleDocs 的离线评测闸门和真实模型对照**，数字可以复现，也说明了局限。代码证据：`evals/run.py`、`evals/reports/`。
4. **PetalPal 的 AI 成本、同意和并发安全设计**：多阶段授权、预算预留、同意锁定、SKIP LOCKED 租约作业、写入过期嵌入的防护。代码证据：`lib/ai-gateway.js`、`lib/ai-jobs.js`、`lib/semantic-retrieval.js`。
5. **PetalPal 是持续 9 个月真实交付的产品**：60 个迁移，TestFlight 和 App Review 的整改，Vancouver 永久 UTC-7 的 tzdata 固定（`51a77118`）。
6. **AI 辅助工程治理**：spec 驱动的受限 agent（BeagleDocs）、多 agent 交接加 Kiro Agent 自主提交（PetalPal）。
7. **ReviewLens 的有界上下文和 AI 发现校验**：适合一段短的技术说明。
8. **Cassandra 的断点续读加幂等写入，以及 5 次排障记录**：体现排查问题的能力。

---

## 9. PaperTrail / Beagle 产品命名建议

**现状：** PR #32（`8a160d3`，2026-11-29，作者是你）已经把所有面向用户的名称改成了 **BeagleDocs**。仓库名、Python 包名、环境变量前缀和 Azure URL 保留了 PaperTrail。这和你最初的要求「未经批准不要改名」有冲突，所以要先确认这是你自己做的决定。

**冲突检索**（只做了网络搜索，**没有做商标和域名查询**）：
- 「beagle-docs」是开发者工具市场 [existential-birds/beagle](https://github.com/existential-birds/beagle/blob/main/plugins/beagle-docs/README.md) 里一个插件的名字，做的是技术文档相关的事。
- 文档 AI 领域已经有两家叫 Beagle 的公司：
  - 加拿大 Kitchener 的合同分析公司 [Beagle.ai](https://www.artificiallawyer.com/2016/09/07/a-founders-story-beagle-goes-global/)。
  - [Legaltech Hub](https://www.legaltechnologyhub.com/vendors/beagle/) 收录的 eDiscovery 公司 Beagle，2024 年拿过种子轮。
- GitHub 上还有 [MattCreigh/beagle](https://github.com/MattCreigh/beagle)（agent 工作流加混合 RAG）和 [tokenmill/beagle](https://github.com/tokenmill/beagle)（文本流检测）。
- BeagleTrace、BeagleIQ、DocuBeagle、BeagleFlow 这四个名字，我的搜索里没有出现同名产品，只出现了相近的 BeagleLogic、BeagleBoard。搜索覆盖有限。

| 候选 | 和产品的关系 | 独特性 | 评价 |
| --- | --- | --- | --- |
| **BeagleDocs**（现名） | 直白：小猎犬加文档 | 低：「Beagle + 文档 AI」已经有多家 | 改名成本为零，已上线 |
| **BeagleTrace** | 呼应「paper trail」，也呼应每条义务都能追溯到原文 | 较高 | **推荐**，最贴合「证据可追溯」这个核心卖点 |
| DocuBeagle | 直白 | 中，「Docu-」前缀很常见 | 可以用，但略像模板 |
| BeagleIQ | 泛泛的「智能」 | 中 | 和产品核心关系弱 |
| BeagleFlow | 「流程」 | 中 | 不贴合，产品不是工作流工具 |

**建议：** 作品集是求职材料，不是商业发布，撞名的实际风险很低。如果你喜欢 BeagleDocs，保留它最省事。如果想要更有辨识度、并且直接点出「可追溯证据」这个技术亮点，就换成 **BeagleTrace**，但这需要再改一轮名称。由你决定。

---

## 10. 推荐的职业定位

**主定位：AI Engineer / AI 应用后端工程实习。** 侧重「让 LLM 在真实产品里可靠、可控、可评测」。
- 证据：三个项目都把模型输出当成不可信输入来处理（BeagleDocs 的证据约束和 critic，PetalPal 的 grounding 校验，ReviewLens 的 AiFindingValidator）。有成本和故障治理（两套网关），有评测闸门，有 RAG 和 agent 的实际实现。

**次定位：Backend / Full-Stack Software Engineer 实习。**
- 证据：PostgreSQL 建模和迁移（60 个 Prisma 迁移，Alembic，Flyway），并发和幂等（SKIP LOCKED、fingerprint、sha1 文档 id），多租户安全（RLS、BOLA 测试），CI/CD 和 IaC，持续交付的移动 App。
- 横跨 Python、TypeScript/JavaScript、Java、C++ 四种语言。

**和典型实习要求的差距（如实说明）：**
- 没有生产规模的流量和用户数据。PetalPal 和 BeagleDocs 都还没有可公开的用户数。
- 大量代码由 AI agent 参与编写。面试会深挖，你需要能讲清楚核心模块的每一行，这是最大的风险点。
- PetalPal 部分核心代码的可读性偏差（超长单行），作为代码样例展示前需要挑选。
- 协作证据有限：PR 基本是自己合并，没有看到他人 review。
- 没有经典的数据结构与算法或系统设计面试材料，这超出仓库的范围。
- 没有看到实习或工作经历（需要你提供）。

---

## 11. 推荐的作品集内容结构

1. **Hero**：一句话定位，比如「构建可靠 LLM 产品的后端与 AI 工程师」（措辞待定），加 GitHub、LinkedIn 和邮件链接（不放简历）。
2. **精选项目**（不平均分配篇幅）：
   1. **BeagleDocs（或你确认的新名字），完整 case study。** 理由：单人完成，架构清楚，数字可以复现，有 live demo。需要的图：架构图、证据约束流程图、评测表、Today 页截图（`docs/img/dashboard.jpg`）。代码节选：`evidence.py` 的 `locate`、critic 的 `check`、gateway 的降级分支。
   2. **PetalPal，完整 case study，明确写出团队分工。** 重点讲 AI 网关和成本闸门、同意锁定、持久化作业、私密边界、9 个月交付过程。花园画面截图能吸引人，但版权要先确认（见第 12 项）。ML 部分讲成「用严格方法得出否定结论」。
   3. **ReviewLens，卡片加一段技术说明。** 讲有界上下文和 AI 发现校验。**展示前建议先修掉** CSRF/SameSite、`s3-test.txt`、RDS 默认主机名这几个问题，不然懂行的读者会先看到这些。
   4. **Cassandra 日志实验，小卡片。** 讲断点续读、幂等写入和排障记录。
3. **AI 工程与开发工作流**：讲你怎么约束 AI agent，包括 spec、受限权限、hooks、交接文档、知识图谱、Kiro Agent 自主提交走 PR，以及 agent 失败和人工 review 抓到 bug 的真实记录。重点是体现判断力，不是罗列工具。
4. **技能**：按能力分类，每项都链接到用过它的项目，不放 logo 墙。
5. **About / Contact**：需要你提供个人信息。

---

## 12. 缺失信息与需要你确认的问题

1. **命名**：PR #32 已经改名为 BeagleDocs。这是你自己的决定吗？最终用 BeagleDocs，还是 BeagleTrace 或其他名字？
2. **项目名对应**：你说的「Cassandra Review Log」是指 `starstarrr/cassandra-log-viewer` 吗？「ReviewLens」对应 `starstarrr/ReviewLens-AI`，对吗？
3. **PetalPal 分工**：jean（Jinyin Cao）在 git 里只有 2026-03 的 6 个 commit，README 却写她负责移动前端。她的工作是不是通过别的方式进入仓库的（比如设计稿、你代为提交）？作品集里你的部分该怎么写？能列出你亲手做的主要界面或功能吗？
4. **Kiro Agent 的 53 个 commit**：都是你发起和 review 的吗？作品集里可以写成「我指挥 agent 完成」吗？
5. **PetalPal 状态**：App Store 已经上架，还是只在 TestFlight？有没有可以公开的用户数或 beta 测试人数？
6. **BeagleDocs 历史**：代码是在这两天里写完的，还是之前在别处开发、后来才导入？黑客松结果如何？README 里的演示视频链接还空着。
7. **ReviewLens**：有没有部署地址或演示？展示前要不要先修上面列的安全问题？这需要单独授权，因为这次只出报告。
8. **素材版权**：PetalPal 的花园、仙子（PPL）、动物画面和 BeagleDocs 的小猎犬图能不能公开放在作品集里？PPL 原画是谁的版权？
9. **个人信息**：显示的姓名、学校和专业、毕业时间、所在城市、工作许可、LinkedIn、公开邮箱、简历 PDF，以及目标是哪个季度的实习。
10. **作品集托管**：希望用 GitHub Pages、Vercel 还是 Netlify？有没有自定义域名？Profolio 仓库目前只有一个空 README，技术选型还没定。
11. **公开数字**：评测数字可以公开吗？PetalPal 的内部实验数字（比如 Macro-F1）要不要出现在作品集里？
12. **PetalPal PR #217（YOLO 花朵识别）**：本地没有这部分代码。要放进作品集的话，我需要你授权一次只读的 `git show origin/main:...`，或者你把本地 main 更新一下。

---

**下一步：** 你批准这份报告和定位以后，我会只用 frontend-design skill 出作品集的视觉方案和实现计划，先给你确认，再写代码。
