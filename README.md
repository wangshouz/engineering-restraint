# 工程克制 / Engineering Restraint

> 在功能正确、安全、可维护的前提下，用最简单且足够可靠的实现完成真实需求。
> Deliver real requirements with the simplest sufficiently reliable implementation, while keeping code correct, secure, and maintainable.

[中文](#中文) · [English](#english)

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
```

Locations differ by tool: Claude Code commonly uses `.claude/skills/`, Codex `~/.codex/skills/`, and WorkBuddy `~/.workbuddy/skills/`. Follow your tool's own convention.

Once installed, the skill is triggered while handling coding tasks. You can also explicitly ask for "implement/review with engineering restraint" in your prompt.

### When to use

- Adding features, fixing bugs, local refactoring
- Dedicated anti-over-engineering audits during code review
- Evaluating whether an abstraction, default value, compatibility branch, or exception handler is necessary

**Not for**: pure knowledge Q&A, copywriting, or launching a full-project refactor on this basis.
