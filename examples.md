# Beautiful Mermaid 示例

## 流程图 (Flowchart)

```mermaid
graph TD
  A[开始] --> B{决策}
  B -->|是| C[执行操作]
  B -->|否| D[结束]
  C --> D
```

## 时序图 (Sequence Diagram)

```mermaid
sequenceDiagram
  Alice->>Bob: 你好 Bob!
  Bob-->>Alice: 你好 Alice!
  Alice->>Bob: 最近怎么样?
  Bob-->>Alice: 很好，谢谢!
```

## 状态图 (State Diagram)

```mermaid
stateDiagram-v2
  [*] --> 空闲
  空闲 --> 处理中: 开始
  处理中 --> 完成: 结束
  完成 --> [*]
```

## 类图 (Class Diagram)

```mermaid
classDiagram
  Animal <|-- Duck
  Animal <|-- Fish
  Animal: +int age
  Animal: +String gender
  Duck: +String beakColor
  Duck: +quack()
```

## ER 图

```mermaid
erDiagram
  用户 ||--o{ 订单 : 下单
  订单 ||--|{ 商品 : 包含
```

## 横向流程图

```mermaid
graph LR
  A[输入] --> B{处理}
  B -->|成功| C[输出]
  B -->|失败| D[错误]
```

---

> 提示：按 `Cmd + E` 切换到预览模式查看渲染效果
