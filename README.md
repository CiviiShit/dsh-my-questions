# dsh-my-questions

<p align="center">
  <img src="./icon.svg" width="72" alt="我的提问图标" />
</p>

一个 [DeepSeek Harness（DSH）](https://github.com/deepseek-ai/deepseek-harness) Web 插件：在对话右侧栏常驻显示 **「我的提问」**，按时间顺序列出当前会话里你提过的所有问题，点击即可跳转到对应消息。适合在很长的会话里快速回看和定位。

## 功能

- **只列出人工提问**：读取当前会话的 `user/message` 记录，只保留 `source.kind === "user"` 的消息；注入的上下文、重试和工具结果不会混入。
- **实时更新**：发送新问题后列表自动追加，不需要刷新页面。
- **完整列出全部历史**：通过本机的会话只读历史接口分页读取整个会话，列表包含全部提问，同时不会把旧历史加载进聊天窗口，也不会打断你切换会话前停留的阅读位置。
- **点击跳转**：点击任意一条提问，会按需补齐历史，并把该消息滚动到聊天区域的顶部。
- **阅读位置高亮**：列表会跟随聊天区滚动，高亮你当前正在阅读的那条提问；高亮项滚出列表时，列表会自动把它带回可见范围。
- **简洁预览**：
  - 隐藏 `@文件路径` 引用和 Markdown 引文（`>` 行），只显示你自己写的提问文字；
  - 用两个小徽标分别显示引文数量和引用文件数量，悬停可看说明；
  - 合并输入里的换行，尽量在三行预览里显示更多文字；
  - 完整原文（包括引文和文件路径）保留在条目的悬停提示中。
- **到底部**：面板底部有一个「到底部」按钮，一键滚到会话最下方；已经在底部时按钮禁用。
- **自动展开**：切换到某个会话时，如果没有「我的提问」标签页，会自动打开它。
- **安全、安静**：不访问外部网络，不调用模型，不另存一份提问数据；历史读取只经过本机 DSH 的会话接口。

## 安装

要求：DSH 0.3.x（本版本在 `0.3.0-rc.4` 上验证）。

### 从 GitHub 安装

```sh
dsh plugin --profile desktop add github:CiviiShit/dsh-my-questions
```

桌面版使用 `--profile desktop`；命令行 Web 版使用 `--profile web`。

安装后重启 DSH，或刷新页面。

### 从本地目录安装

```sh
git clone https://github.com/CiviiShit/dsh-my-questions.git
dsh plugin --profile desktop add ./dsh-my-questions
```

也可以在 DSH 桌面版的 **插件 → 添加插件** 中选择本目录。

### 从 npm 安装

发布到 npm 后可用：

```sh
dsh plugin --profile desktop add dsh-my-questions
```

## 使用

1. 打开任意一个有多轮对话的会话。
2. 右侧栏会自动出现 **我的提问** 标签页；如果手动关掉了，可以在右侧栏的添加/引导入口重新打开。
3. 点击任意一条提问，跳转到对话中的对应消息。
4. 在对话中向上滚动时，列表会高亮当前阅读位置。
5. 点击面板最下方的 **到底部**，回到最新内容。

## 数据与范围

- 列表数据来自当前会话持久化的 `user/message` 事件，只读取 `source.kind === "user"` 的消息中的文本块。
- 不另建索引或副本；提问文本仍保存在原来的会话记录里。
- 为了展示全部提问，插件会通过本机会话接口分页读取完整历史。这是只读读取，不会修改会话，也不会把旧历史加载进聊天窗口，因此不会改变聊天界面的滚动位置和「加载更早」状态。
- 点击跳转使用 Chat 视图已渲染的消息节点；如果当前显示的是 Trajectory 等其他视图，请先切回 Chat。
- 预览会隐藏引文和 `@引用`，但不会修改会话内容；完整原文仍可通过悬停查看，点击跳转也不受影响。
- 高亮位置不持久化，刷新后会根据当前滚动位置重新计算。

## 已知限制

- 依赖 DSH 当前版本的客户端接口和聊天 DOM 约定（如 `data-chat-node-key`、`data-conversation-scroll`）。DSH 升级后可能需要适配。
- 列表每条最多预览三行；更长的问题会在列表里截断，但悬停可以看到全文。
- 自动展开逻辑会在切换会话时重新打开本插件，即使你之前手动关闭过它。
- 卸载插件时，会关闭当前窗口中属于本插件的标签页；其他标签页不受影响。

## 开发

项目没有构建步骤，`client.js` 就是浏览器端最终产物，`index.js` 是宿主端空实现。

```text
.
├── client.js            # 全部界面与交互逻辑（classic script 格式）
├── cordis.patch.yml     # 向 profile 插入插件行
├── icon.svg             # 插件图标
├── index.js             # Host 半：no-op
├── locale/
│   ├── en.json          # 插件页英文元数据
│   └── zh.json          # 插件页中文元数据
├── package.json
├── README.md
└── LICENSE
```

检查语法：

```sh
npm run check
```

本地调试可以直接修改 `client.js`，然后把本目录以本地链接方式安装到某个 profile。改动入口文件后需要重新加载 DSH 或刷新页面。

客户端模块的注册 id 必须等于包名（`dsh-my-questions`），`cordis.patch.yml` 中的行 id 也要随之保持一致。

## License

[MIT](./LICENSE)

---

## English

A DeepSeek Harness (DSH) sidebar plugin that keeps a **My questions** tab beside the conversation. It lists every question you asked in the current session, with live updates, click-to-jump, a reading-position highlight, a jump-to-bottom button, and compact previews that hide quoted passages and `@file` references while showing small quote/file count badges.

### Install

Requires DSH 0.3.x (verified on `0.3.0-rc.4`).

```sh
dsh plugin --profile desktop add github:CiviiShit/dsh-my-questions
```

Use `--profile web` instead of `--profile desktop` for the CLI Web profile. Restart DSH or refresh the page after installation.

### Notes

- The plugin reads the current session's durable `user/message` records and creates no separate copy of the questions.
- To cover the whole conversation, it reads the complete history through the local session read API. This does not modify the session, expand the Chat window, or change your scroll position.
- Jumping to a question requires the Chat view. Selecting a question scrolls that message to the top of the chat. The list preview is clamped to three lines; hover a row for the full original text.
