在 Paseo 桌面端与 Web 端，将回复生成时的默认 2x3 点阵加载动画替换为旋转符号、轮播状态词与三点脉冲动画。

## 工作方式

在 Paseo 桌面端与 Web 端，插件监听对话流中的 `[data-testid="turn-working-indicator"]` 节点，隐藏默认点阵（以及同一槽位内的第三方加载覆盖层），并在原位渲染旋转符号、状态词与三点脉冲，同时保留原有的行布局与交互按钮。

## 配置要求

需要 Paseo 0.17.4 或更高版本，无需账号、API Key 或外部工具。启用后，可前往「设置 > Paseo Loader」（或在命令面板中搜索 Paseo Loader Settings）实时调整配置并立即生效，无需重启 Paseo。

## 功能与设置

- 随时开关自定义加载动画，关闭后即时恢复 Paseo 原生点阵。
- 切换三种动词模式：内置 156 个英文趣味动词、自定义词库（支持逗号、顿号或换行分隔，兼容中英文），或仅保留旋转符号与三点脉冲。
- 切换配色方案：默认跟随当前 Paseo 主题强调色，也可切换为 6 色轮换（深色主题下自动提亮 35%）。
- 调整切换间隔（2 至 15 秒可选，默认 5 秒）。
- 分别控制是否保留 Paseo 原生计时器（`turn-working-elapsed`）与生成期间的 Fork 按钮（`assistant-fork-menu-trigger`）。
- 设置页顶部提供实时动画预览，修改选项即可直观查看效果。

## 数据访问与限制

本插件不发起任何网络请求，不收集任何遥测数据，仅在 Paseo daemon 宿主机本地持久化自身显示偏好，并通过插件订阅实时同步至已连接客户端。动画替换仅适用于存在浏览器 DOM 的 Paseo 桌面端与 Web 端，iOS 与 Android 原生客户端仍保持 Paseo 内置加载动画。

## 更多 Paseo 插件

同作者的其他 Paseo 插件，可与 Paseo Loader 搭配使用：

- **[Tree Sidebar](https://github.com/NightWatcher314/paseo-tree-sidebar)** — 多代理树形侧边栏，将子代理、后台任务和跨 worktree 会话按血缘嵌套展示，支持内联搜索筛选、置顶与折叠。
- **[Custom Title](https://github.com/NightWatcher314/paseo-custom-title)** — 跨所有工作区（含非 Git 目录）自定义全局标题生成提示词，复用 Paseo 元数据生成模型。
- **[Reply Quote](https://github.com/NightWatcher314/paseo-reply-quote)** — 在桌面端/Web 端通过划词条、在 iOS/Android 通过引用弹层与对话大纲，引用任意一段 Agent 回复到输入框。
- **[Live Browser](https://github.com/NightWatcher314/paseo-live-browser)** — 宿主机共享实时 Chromium 浏览器，Agent 自动操作的同时你可以在桌面或手机实时观看并随时接管。
- **[Usage Bridge](https://github.com/NightWatcher314/paseo-usage-bridge)** — 将任意可执行脚本接入 Paseo 用量面板，统一监控中转站、第三方服务商或自定义 API 的配额、窗口与余额。
