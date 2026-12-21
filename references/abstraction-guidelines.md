# 封装与抽象的判断

## 增加之前

| 设计 | 有效依据 | 应直接实现的信号 |
| --- | --- | --- |
| 工具函数/工具类/公共方法 | 多处真实复用且语义一致，或有独立、清晰的领域职责 | 单次简单计算、泛化的工具命名、只有参数转发 |
| 接口/基类/工厂/策略 | 现有多实现、明确要求的可替换依赖，或需要隔离具体外部资源 | 唯一实现且无隔离收益，只因将来可能新增实现 |
| 服务或中间层 | 承担事务、权限、编排或依赖边界，减少调用方复杂性 | 输入原样传给下一层，输出原样返回，职责没有变化 |
| 小方法 | 命名表达独立业务概念，或隔离复杂算法、资源生命周期 | 名称只是重复下一行代码，读者必须来回跳转才理解顺序 |
| 组件/Hook/Composable | 独立交互或生命周期、真实复用、显著减轻主体复杂度 | 仅包一小段展示、透传大量属性、拆散紧密相关状态 |
| 配置/扩展点 | 存在当前使用者和实际可变需求 | 只有一个值，调用者从不选择，配置反而增加非法组合 |
| 新状态/缓存 | 独立事实来源，或有证据的性能/生命周期需求 | 可从已有状态直接计算，却额外维护同步和失效逻辑 |

不要把“出现两次/三次”当自动抽象阈值。相似代码若业务语义或变更原因不同，保留少量重复通常更清楚。复杂且危险的资源操作即使只调用一次，也可以通过封装集中管理。

判断可读性时，尝试沿一次真实请求阅读：是否必须穿过更多文件才能看清主要业务步骤？抽象名称是否比原实现提供更多有效信息？删除这一层是否反而能保持清晰语义？如果新增层没有减少负担，默认不用。

## 示例：为单一规则建立策略框架

当前需求：计算行项目总额，数量为零时总额为零。数量、单价已在边界验证，都是非负安全整数，乘积不超过安全整数；单价以最小货币单位表示。当前只有这一种计算规则，无插件调用方或替换依赖的需求。以下是独立教学片段，不是既有公共 API 的迁移建议。

过度设计：

```ts
type Line = { quantity: number; unitPriceMinor: number };

interface TotalStrategy {
  calculate(line: Line): number;
}

class StandardTotalStrategy implements TotalStrategy {
  calculate(line: Line): number {
    return line.quantity * line.unitPriceMinor;
  }
}

class TotalStrategyFactory {
  static create(): TotalStrategy {
    return new StandardTotalStrategy();
  }
}

class TotalService {
  total(line: Line): number {
    return TotalStrategyFactory.create().calculate(line);
  }
}
```

按实际需求简化：

```ts
type Line = { quantity: number; unitPriceMinor: number };

function total(line: Line): number {
  return line.quantity * line.unitPriceMinor;
}
```

数量为 3、单价为 250 时，两者结果均为 750；数量为 0 时均为 0。接口、工厂和服务转发没有表达额外规则，因此不新增它们。若计算仅在一处使用且没有独立命名收益，可以直接写表达式；无需把此示例变成“所有计算都提取函数”。

如果这些类已经是外部调用方依赖的 API，先检查调用方并保持入口兼容，不能照抄示例直接删除。若实际需要插件策略或独立依赖边界，则重新依据需求判断。
