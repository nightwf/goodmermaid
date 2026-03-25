# Beautiful Mermaid for Obsidian

> 让 Obsidian 中的 Mermaid 图表变得美观、专业且可定制

![Version](https://img.shields.io/badge/version-1.0.0-blue)
![Obsidian](https://img.shields.io/badge/Obsidian-1.0.0+-purple)

---

## 功能特性

- **15+ 专业主题** - Tokyo Night、Dracula、Nord、Catppuccin 等
- **跟随 Obsidian 主题** - 自动切换亮/暗模式
- **自定义颜色** - 支持自定义背景色和前景色
- **渲染缓存** - 快速渲染，不卡顿
- **复制 SVG/ASCII** - 方便导出到其他应用

---

## 安装教程

### 方法一：手动安装（推荐测试）

1. 找到 Obsidian 插件目录：
   - **macOS**: `~/.obsidian/plugins/`
   - **Windows**: `%APPDATA%/obsidian/plugins/`

2. 创建插件文件夹：
   ```bash
   mkdir ~/.obsidian/plugins/beautiful-mermaid
   ```

3. 复制以下文件到文件夹：
   - `main.js`
   - `manifest.json`

4. **重启 Obsidian**

5. 启用插件：
   - 打开 Obsidian 设置
   - 进入「第三方插件」
   - 点击「刷新」按钮
   - 找到「Beautiful Mermaid」，点击「启用」

### 方法二：开发模式（修改代码后）

```bash
cd beautiful-mermaid-obsidian
npm run dev   # 监听文件变化自动构建
```

构建后手动复制 `main.js` 到 Obsidian 插件目录。

---

## 使用教程

### 1. 基本使用

安装插件后，所有 Mermaid 代码块将自动使用美丽的主题渲染：

<pre>
```mermaid
graph TD
  A[开始] --> B{决策}
  B -->|是| C[执行]
  B -->|否| D[结束]
```
</pre>

### 2. 主题切换

#### 方式一：设置面板

1. 打开 Obsidian 设置
2. 点击「Beautiful Mermaid」插件
3. 选择主题：
   - **Zinc Light/Dark**
   - **Tokyo Night** ⭐ (推荐)
   - **Tokyo Night Storm**
   - **Tokyo Night Light**
   - **Catppuccin Mocha/Latte**
   - **Nord** ⭐
   - **Nord Light**
   - **Dracula** ⭐
   - **GitHub Light/Dark**
   - **Solarized Light/Dark**
   - **One Dark**

#### 方式二：命令面板

按 `Ctrl/Cmd + P` 打开命令面板：

- **Beautiful Mermaid: Quick Theme Switcher** - 循环切换主题
- **Beautiful Mermaid: Toggle Follow Obsidian Theme** - 切换跟随 Obsidian 主题

### 3. 跟随 Obsidian 主题

在设置面板中开启「Follow Obsidian Theme」：

- 当 Obsidian 切换到暗色模式时，图表自动使用暗色主题
- 当 Obsidian 切换到亮色模式时，图表自动使用亮色主题

### 4. 自定义颜色

在设置面板中关闭「Follow Obsidian Theme」，然后设置：

- **Background Color**: 背景色（如 `#1a1b26`）
- **Foreground Color**: 前景色（如 `#a9b1d6`）

### 5. 复制图表

#### 复制为 SVG

1. 在编辑器中选中 Mermaid 代码
2. 按 `Ctrl/Cmd + P`
3. 输入「Beautiful Mermaid: Copy SVG to Clipboard」
4. SVG 已复制到剪贴板，可直接粘贴到其他应用

#### 复制为 ASCII

1. 选中 Mermaid 代码
2. 命令面板输入「Beautiful Mermaid: Copy as ASCII」
3. 复制 ASCII 图表到剪贴板

### 6. 刷新图表

如果图表没有正确渲染：

1. 命令面板输入「Beautiful Mermaid: Clear Render Cache」
2. 或点击设置面板中的「Refresh」按钮

---

## 主题预览

| 主题 | 背景色 | 风格 |
|------|--------|------|
| Tokyo Night | `#1a1b26` | 霓虹夜景 |
| Dracula | `#282a36` | 紫黑经典 |
| Nord | `#2e3440` | 北欧极简 |
| Catppuccin Mocha | `#1e1e2e` | 温柔咖啡 |
| One Dark | `#282c34` | Atom 风格 |

---

## 支持的图表类型

| 类型 | 语法示例 | 状态 |
|------|----------|------|
| 流程图 | `graph TD` | ✅ |
| 状态图 | `stateDiagram-v2` | ✅ |
| 时序图 | `sequenceDiagram` | ✅ |
| 类图 | `classDiagram` | ✅ |
| ER 图 | `erDiagram` | ✅ |

---

## 快捷键汇总

| 操作 | 快捷键 |
|------|--------|
| 命令面板 | `Ctrl/Cmd + P` |
| 快速切换主题 | 命令面板选择 |
| 刷新图表 | 设置面板点击 Refresh |

---

## 常见问题

### Q: 插件启用后图表没变化？

A: 请尝试：
1. 关闭笔记再重新打开
2. 点击设置面板中的「Refresh」按钮
3. 重启 Obsidian

### Q: 图表显示错误？

A: 检查 Mermaid 语法是否正确，或尝试清除缓存。

### Q: 主题颜色和预览不一样？

A: 可能是因为开启了「Follow Obsidian Theme」，会覆盖主题设置。

---

## 更新日志

### v1.0.0 (2026-03-08)
- 初始版本
- 15 个内置主题
- 跟随 Obsidian 主题
- 自定义颜色
- 渲染缓存
- SVG/ASCII 复制功能

---

## 卸载插件

1. 打开 Obsidian 设置
2. 进入「第三方插件」
3. 找到「Beautiful Mermaid」
4. 点击「禁用」
5. （可选）删除插件文件夹

---

*Built with beautiful-mermaid by Craft Docs*
