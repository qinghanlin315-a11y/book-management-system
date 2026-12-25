---
name: Book Management System
colors:
  primary: "#1A1C1E"
  secondary: "#6C7278"
  surface: "#F7F5F2"
  error: "#B8422E"
  accent: "#E3AB18"
  sidebar: "#382719"
  sidebar-surface: "#4C3824"
  on-dark: "#FFFFFF"
typography:
  book-title:
    fontFamily: "Public Sans"
    fontSize: "1.25rem"
  body-md:
    fontFamily: "Public Sans"
    fontSize: "1rem"
rounded:
  sm: "4px"
  md: "8px"
spacing:
  sm: "8px"
  md: "16px"
components:
  button-primary:
    backgroundColor: "{colors.accent}"
    textColor: "{colors.primary}"
    rounded: "{rounded.md}"
    padding: "12px"
  book-card:
    backgroundColor: "{colors.surface}"
    rounded: "{rounded.md}"
    padding: "{spacing.md}"
---

## Colors

`primary` 只用于每屏最重要的一个操作，例如“确认借阅”或“保存图书”。不要把它用在普通链接或装饰性元素上。

`secondary` 用于辅助信息，如 ISBN、出版日期、作者名。

`error` 用于逾期提醒、删除确认等需要警示的场景。

## Components

`button-primary` 用于表单提交和核心操作按钮。

`book-card` 用于书目列表中的每一本书的展示卡片。

## Do's and Don'ts

- 不要为图书封面使用 `primary` 作为背景色。
- 不要硬编码颜色值（如 `#FF0000`），始终引用上方定义的 token。

## Login and Workbench Redesign Reference

登录封面与工作台使用 `ddna` 暖色目录风格（`DESIGN.md@502a8b6fa9b39b2c84004ab0f6c087db6d87e300`）。其它独立页面继续使用上方的基础主题 token。

- 颜色 token：`--color-stone-charcoal`、`--color-linen-cream`、`--color-warm-sand`、`--color-dust`、`--color-mortar`；组件中只引用 token，不直接写颜色值。
- 登录页和工作台文字使用 400 字重；正文 14–17px，标题 30px，小标签 10px 并使用宽字距。
- 页面表面使用暖沙色、亚麻色和石墨色的平面组合；卡片、输入框和按钮为直角，无阴影。
- 主要操作保留现有按钮语义与交互，但显示为带箭头的文字链接，不使用填充色块。
- 工作台图书卡片继续使用 `book-card` 结构，改用无圆角、无阴影的目录式展示。
- 登录封面以暖沙色为画布、亚麻色承载登录表单，以留白和文字层级形成视觉结构，不增加彩色品牌强调色。
