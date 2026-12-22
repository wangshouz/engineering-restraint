# 工程克制 / Engineering Restraint

> 在功能正确、安全、可维护的前提下，用最简单且足够可靠的实现完成真实需求。
> Deliver real requirements with the simplest sufficiently reliable implementation, while keeping code correct, secure, and maintainable.

[![GitHub](https://img.shields.io/badge/GitHub-wangshouz%2Fengineering-restraint-181717?logo=github)](https://github.com/wangshouz/engineering-restraint)
[![License: MIT](https://img.shields.io/badge/License-MIT-green.svg)](LICENSE)

[GitHub 仓库](https://github.com/wangshouz/engineering-restraint) · [npm](https://www.npmjs.com/package/engineering-restraint) · [中文](#中文) · [English](#english)

---

<a id="中文"></a>

## 中文

### 这是什么

`engineering-restraint` 是一个面向 AI 编码助手的 Skill（技能），用于约束**过度设计**（over-engineering）。

它不增加新功能，而是一套决策纪律：在新增功能、修复缺陷、局部重构或代码审查时，帮助 AI 选择满足当前业务契约的**最小合理实现**，识别并减少：

- 无收益的封装与转发层
- 提前抽象（为"将来可能"建立通用框架）
- 重复校验（同一信任域内反复检查同一份数据）
- 异常兜底（把失败伪装成成功）
- 假设性兼容分支（没有真实数据或调用方依据）
- 无关改动（顺手重构、格式化、文件移动）

同时明确保留必要的安全边界与数据完整性保护，避免"为了克制而删掉保护"。

### 核心理念

| 原则 | 作用 |
| --- | --- |
| **KISS**（Keep It Simple, Stupid） | 约束实现复杂度 |
| **YAGNI**（You Aren't Gonna Need It） | 约束需求范围 |

目标是**降低理解和变更成本**，而不是追求最少行数。简洁的代码必须保持语义清晰；不能为了缩短代码而压缩成难读的表达式。

本 Skill 不授权扩大任务范围、改动无关代码或改变公开契约。显式要求的扩展性属于当前需求，但仍只实现实际需要的部分。

### 核心决策：三问法

每新增一个抽象层、校验、异常处理、默认值、兼容分支或状态，都要回答三个问题：

1. **依据**：哪个当前需求、调用方、业务不变量或可观察风险需要它？
2. **收益**：它减少了什么重复、耦合、理解成本或实际故障？
3. **替代**：直接实现或复用现有能力，为什么不够？

**不能指出具体依据时，默认不增加。** 依据可以来自调用代码、类型与运行时边界、接口约定、测试、事故或已部署版本；"将来可能需要""更规范""防止万一"都不算依据。

反向约束同样重要：此规则只用于**限制新增复杂度**，不能因为暂时没找到依据就删除既有保护；先确认调用方和原有语义。也不要把三问变成每行代码的审批、注释或强制设计报告。

### 四种工作模式

| 模式 | 场景 | 要点 |
| --- | --- | --- |
| **A · 需求分析** | 动手前 | 读取适用规则，检查相关目录、依赖、相邻实现和当前改动；按需追踪调用与数据流，不做无关全库扫描；确认可观察目标和最小修改范围；先找可复用能力；只在缺失信息影响正确性、安全或接口时询问 |
| **B · 编码实现** | 写代码时 | 在现有职责位置直接实现；复用语义与契约真正相同的能力；仅为真实收益引入封装；在不可信输入和资源边界处理实际风险；默认值必须有业务语义；沿用现有架构与错误处理 |
| **C · 反过度设计审查** | 收尾审查 | 审查本次差异和受影响调用方，检查新增文件/类/接口/组件、转发链、重复校验、捕获、默认值、兼容和状态是否通过三问；在授权范围内直接简化；不影响无关旧代码 |
| **D · 质量验证与交付** | 验证交付 | 按实际风险选择最小充分验证；简单改动优先审查，普通逻辑改动运行相关测试与局部类型检查；高风险改动按影响扩大验证；不默认执行全量测试、全量构建或重复验收 |

### 实测效果（WorkBuddy 对照实验）

在同一个 Vue 3 + Vite + TypeScript「订单看板」小任务上，用两个独立的 WorkBuddy 子任务做对照：A 组不加载技能，B 组加载 `engineering-restraint`。两组使用相同模板、相同任务说明和相同的 20 条订单数据，均未新增依赖，且 14 项功能冒烟测试全部通过（各 14/14）。

![engineering-restraint 效果对比图](https://raw.githubusercontent.com/wangshouz/engineering-restraint/main/docs/benchmark-zh.svg)

| 指标 | A · 无技能 | B · 用技能 | 变化 |
| --- | ---: | ---: | ---: |
| 改动/新增源码文件 | 6 | 2 | -66.7% |
| 新增源码目录 | 3 | 0 | -100% |
| 源码行数 | 1,484 | 871 | -41.3% |
| 源码 token 估算 | 9,581 | 5,588 | -41.7% |
| 函数 + 箭头函数 | 30 | 9 | -70.0% |
| import 语句 | 11 | 2 | -81.8% |
| 构建产物 gzip | 33.8 KB | 31.5 KB | -6.9% |
| 功能冒烟测试 | 14/14 | 14/14 | 持平 |

- **结构差异**：A 组对构建期静态 JSON 做了 7 个运行时校验/归一化函数，并拆出 `types.ts`、`utils/format.ts`、`api/orders.ts`、`components/OrderTable.vue`；B 组直接用 `typeof orderData[number]` 推导类型，只改 `App.vue` 与 `style.css`，同时保留加载态、空状态、可访问性与窄屏适配。
- **Token 口径**：用 `gpt-tokenizer`（`o200k_base`）估算文本，不是整轮 API 计费。技能输入 `SKILL.md` 约 1,605 tokens，加提示包装共约 1,687；只加载 `SKILL.md` 时，产出源码少约 3,993 tokens，净省约 2,306 tokens（-24.1%），每 1 个技能 token 对应少产出约 2.37 个源码 token。若把 4 份 `references` 全部加载（3,759 tokens），单看源码 token 会净增 1,453；按需加载 1~2 份仍有净收益。
- **局限**：单次对照（每组 1 次），模型输出有随机性，结论应理解为该任务与配置下的可复现实测，而非统计显著的普适结论。

### 参考文档

出现具体取舍时按需加载，不必每次读取全部：

| 当前问题 | 文档 |
| --- | --- |
| 工具类、接口、组件、方法、状态是否值得增加；需要前后对照示例 | [封装与抽象的判断](references/abstraction-guidelines.md) |
| 判空、默认值、异常、兼容与安全边界是否必要 | [精准防御：依据风险和契约处理失败](references/defensive-coding-guidelines.md) |
| 改动范围、现有分层、公共接口和技术栈差异如何处理 | [局部变更与项目适配](references/refactoring-guidelines.md) |
| 复杂改动收尾或专项反过度设计审查 | [反过度设计审查与验证](references/review-checklist.md) |

### 不能当成"冗余"删除的保护

以下保护由威胁边界和业务不变量决定，不按复用次数或代码长度衡量，**不得**以"克制"为由删除：

- 服务端身份认证、操作权限、租户/对象归属检查
- 输入边界的运行时验证、参数化查询、输出编码、文件路径和上传限制
- 数据库约束、事务、幂等、乐观锁/并发控制及金额精度约束
- 跨进程、跨信任边界和操作发生时的必要再校验

### 目录结构

```
engineering-restraint/
├── SKILL.md                                  # 主技能文件（含元数据与四种模式）
├── references/
│   ├── abstraction-guidelines.md             # 封装与抽象的判断
│   ├── defensive-coding-guidelines.md        # 精准防御
│   ├── refactoring-guidelines.md             # 局部变更与项目适配
│   └── review-checklist.md                   # 反过度设计审查与验证
├── bin/
│   └── engineering-restraint.js              # npm 安装 CLI
├── docs/
│   ├── benchmark-zh.svg                      # 中文实测对比图
│   └── benchmark-en.svg                      # 英文实测对比图
├── package.json                              # npm 包定义
├── README.md
└── LICENSE
```

### 安装与使用

#### 通过 npm 安装（推荐）

```bash
# 安装到 Claude Code 默认技能目录（~/.claude/skills/engineering-restraint）
npx engineering-restraint install

# 安装到其他工具：claude / codex / workbuddy
npx engineering-restraint install --tool codex

# 安装到自定义技能根目录（会在其下创建 engineering-restraint/）
npx engineering-restraint install --dir ./skills

# 覆盖已有安装
npx engineering-restraint install --force
```

也可以先全局安装再执行：

```bash
npm install -g engineering-restraint
engineering-restraint install --tool workbuddy
```

`npx engineering-restraint --help` 可查看全部参数。

#### 直接复制或克隆

本仓库同时保留标准的 Agent Skill 目录结构（`SKILL.md` + `references/`），可直接放到所用工具的技能目录中：

```bash
# 方式一：克隆到项目技能目录
git clone https://github.com/wangshouz/engineering-restraint.git

# 方式二：复制技能目录到已有技能根目录
cp -R engineering-restraint /path/to/your/skills/

# 方式三：暂未发布到 npm 时，直接从 GitHub 运行安装器（需本机有 git）
npx github:wangshouz/engineering-restraint install --tool workbuddy
```

不同工具存放位置不同，例如 Claude Code 常用 `.claude/skills/`、Codex 常用 `~/.codex/skills/`、WorkBuddy 常用 `~/.workbuddy/skills/`。具体路径以所用工具约定为准。

安装后，在处理编码任务时技能会被触发；也可以在提示词中明确要求"按工程克制原则实现/审查"来引导。

### 适用场景

- 新增功能、修复缺陷、局部重构
- 代码审查中的反过度设计专项检查
- 评估某个抽象、默认值、兼容分支或异常处理是否必要

**不适用**：纯知识问答、文案编辑；也不应据此发起全项目重构。

---

<a id="english"></a>

## English

### What it is

`engineering-restraint` is a Skill for AI coding assistants that constrains **over-engineering**.

It adds no features. Instead, it is a set of decision disciplines that helps an AI choose the **smallest reasonable implementation** satisfying the current business contract when adding features, fixing bugs, doing local refactoring, or reviewing code. It identifies and reduces:

- Wrappers and forwarding layers with no benefit
- Premature abstraction (generic frameworks for "maybe someday")
- Repeated validation (rechecking the same data within one trust domain)
- Exception fallbacks that disguise failures as success
- Hypothetical compatibility branches with no real data or caller evidence
- Unrelated changes (opportunistic refactoring, formatting, file moves)

It also explicitly preserves necessary security boundaries and data-integrity protections, avoiding "restraint" as an excuse to delete safeguards.

### Core philosophy

| Principle | Role |
| --- | --- |
| **KISS** (Keep It Simple, Stupid) | Constrains implementation complexity |
| **YAGNI** (You Aren't Gonna Need It) | Constrains requirement scope |

The goal is to **lower the cost of understanding and change**, not to minimize line count. Simple code must remain semantically clear; never compress it into unreadable expressions just to shorten it.

This Skill does not authorize expanding the task, touching unrelated code, or changing public contracts. Explicitly requested extensibility is part of the current requirement, but only the actually needed part is implemented.

### Core decision: three questions

For every new abstraction layer, validation, exception handler, default value, compatibility branch, or state, answer:

1. **Basis**: Which current requirement, caller, business invariant, or observable risk needs it?
2. **Benefit**: What duplication, coupling, comprehension cost, or real failure does it reduce?
3. **Alternative**: Why is a direct implementation or reuse of an existing capability insufficient?

**If you cannot name a concrete basis, do not add it.** Valid sources of basis include calling code, type and runtime boundaries, interface contracts, tests, incidents, or deployed versions. "We might need it later," "it's more standard," and "just in case" are not valid bases.

The reverse constraint matters too: this rule only **limits newly added complexity**. Do not delete existing protections just because no basis is immediately apparent; confirm callers and original semantics first. Do not turn the three questions into per-line approvals, comments, or mandatory design reports.

### Four working modes

| Mode | When | Key points |
| --- | --- | --- |
| **A · Requirement analysis** | Before coding | Read applicable rules; inspect relevant directories, dependencies, adjacent implementations, and current changes; trace calls and data flow as needed, without unrelated full-repo scans; confirm observable goals and the minimal change scope; look for reusable capabilities first; ask only when missing information affects correctness, security, or interfaces |
| **B · Coding** | While implementing | Implement in place within existing responsibilities; reuse capabilities whose semantics and contracts truly match; introduce wrappers only for real benefit; handle real risks at untrusted-input and resource boundaries; give default values business meaning; follow existing architecture and error handling |
| **C · Anti-over-engineering review** | Before hand-off | Review the diff and affected callers; check new files/classes/interfaces/components, forwarding chains, repeated validation, catches, defaults, compatibility, and state against the three questions; simplify within authorized scope; leave unrelated legacy code untouched |
| **D · Quality verification & delivery** | Verification | Choose minimal sufficient verification by real risk: review for trivial changes, local tests and applicable type checks for ordinary logic, wider verification for high-risk changes; do not run full test suites, full builds, or repeated checks by default |

### Benchmark

On the same small Vue 3 + Vite + TypeScript order-board task, two isolated WorkBuddy sub-agent runs were compared: group A without the skill, group B with `engineering-restraint`. Both used the same template, task brief, and 20-order dataset, added no dependencies, and passed all 14 functional smoke checks (14/14 each).

![engineering-restraint benchmark chart](https://raw.githubusercontent.com/wangshouz/engineering-restraint/main/docs/benchmark-en.svg)

| Metric | A · without skill | B · with skill | Change |
| --- | ---: | ---: | ---: |
| Changed/added source files | 6 | 2 | -66.7% |
| New source directories | 3 | 0 | -100% |
| Source lines | 1,484 | 871 | -41.3% |
| Source token estimate | 9,581 | 5,588 | -41.7% |
| Functions + arrow functions | 30 | 9 | -70.0% |
| Import statements | 11 | 2 | -81.8% |
| Build output gzip | 33.8 KB | 31.5 KB | -6.9% |
| Functional smoke checks | 14/14 | 14/14 | equal |

- **Structure**: group A added 7 runtime validation/normalization functions for the build-time static JSON and split out `types.ts`, `utils/format.ts`, `api/orders.ts`, and `components/OrderTable.vue`; group B inferred types via `typeof orderData[number]` and only changed `App.vue` and `style.css`, while keeping loading/empty states, accessibility, and narrow-screen layout.
- **Token basis**: `gpt-tokenizer` (`o200k_base`) text estimates, not full API billing. Skill input is ~1,605 tokens for `SKILL.md` (plus an 82-token wrapper, ~1,687 total). With only `SKILL.md` loaded, output source drops by ~3,993 tokens — a net saving of ~2,306 tokens (-24.1%), or ~2.37 source tokens saved per skill token. Loading all four `references` (3,759 tokens) would flip the source-only account to a net increase of 1,453; loading 1–2 references on demand still nets a saving.
- **Limitations**: a single paired run (n=1 per group). Model output is stochastic, so treat this as a reproducible measurement for this task and setup, not a statistically general conclusion.

### Reference documents

Load only what the specific trade-off requires:

| Current question | Document |
| --- | --- |
| Whether a utility, interface, component, method, or state is worth adding; before/after examples | [Abstraction guidelines](references/abstraction-guidelines.md) |
| Whether null checks, defaults, exceptions, compatibility, or security boundaries are necessary | [Defensive coding guidelines](references/defensive-coding-guidelines.md) |
| How to handle change scope, existing layering, public interfaces, and tech-stack differences | [Refactoring guidelines](references/refactoring-guidelines.md) |
| Final review of complex changes or a dedicated anti-over-engineering audit | [Review checklist](references/review-checklist.md) |

### Protections that are not "redundant"

These protections are determined by threat boundaries and business invariants, not by reuse count or code length. Do **not** delete them in the name of restraint:

- Server-side authentication, operation permissions, tenant/object ownership checks
- Runtime validation at input boundaries, parameterized queries, output encoding, file path and upload limits
- Database constraints, transactions, idempotency, optimistic locking/concurrency control, and monetary precision constraints
- Necessary re-validation across processes, trust boundaries, and at the time of operation

### Repository structure

```
engineering-restraint/
├── SKILL.md                                  # Main skill file (metadata and four modes)
├── references/
│   ├── abstraction-guidelines.md             # Judging abstractions
│   ├── defensive-coding-guidelines.md        # Precise defense
│   ├── refactoring-guidelines.md             # Local changes and stack adaptation
│   └── review-checklist.md                   # Anti-over-engineering review
├── bin/
│   └── engineering-restraint.js              # npm installer CLI
├── docs/
│   ├── benchmark-zh.svg                      # Chinese benchmark chart
│   └── benchmark-en.svg                      # English benchmark chart
├── package.json                              # npm package definition
├── README.md
└── LICENSE
```

### Installation and usage

#### Install via npm (recommended)

```bash
# Install into the default Claude Code skills directory (~/.claude/skills/engineering-restraint)
npx engineering-restraint install

# Target another tool: claude / codex / workbuddy
npx engineering-restraint install --tool codex

# Install into a custom skills root (creates engineering-restraint/ inside it)
npx engineering-restraint install --dir ./skills

# Overwrite an existing installation
npx engineering-restraint install --force
```

Or install the CLI globally first:

```bash
npm install -g engineering-restraint
engineering-restraint install --tool workbuddy
```

Run `npx engineering-restraint --help` for all options.

#### Clone or copy manually

This repository also keeps the standard Agent Skill layout (`SKILL.md` + `references/`), so you can place it directly into your tool's skills directory:

```bash
# Option 1: clone into a project skills directory
git clone https://github.com/wangshouz/engineering-restraint.git

# Option 2: copy the skill directory into an existing skills root
cp -R engineering-restraint /path/to/your/skills/

# Option 3: before npm publishing is available, run the installer straight from GitHub (requires git)
npx github:wangshouz/engineering-restraint install --tool workbuddy
```

Locations differ by tool: Claude Code commonly uses `.claude/skills/`, Codex `~/.codex/skills/`, and WorkBuddy `~/.workbuddy/skills/`. Follow your tool's own convention.

Once installed, the skill is triggered while handling coding tasks. You can also explicitly ask for "implement/review with engineering restraint" in your prompt.

### When to use

- Adding features, fixing bugs, local refactoring
- Dedicated anti-over-engineering audits during code review
- Evaluating whether an abstraction, default value, compatibility branch, or exception handler is necessary

**Not for**: pure knowledge Q&A, copywriting, or launching a full-project refactor on this basis.
