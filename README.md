# dsh-my-questions

<p align="center">
  <img src="./icon.svg" width="72" alt="我的提问图标" />
</p>

一个 [DeepSeek Harness（DSH）](https://github.com/deepseek-ai/deepseek-harness) Web 插件：在对话右侧栏常驻显示 **「我的提问」**，按时间顺序列出当前会话里你提过的所有问题，点击即可跳转到对应消息。适合在很长的会话里快速回看和定位；还可以把开启一道新题的提问标成 **「原题」书签**，让后续追问归到它下面，并在追问与原题之间来回跳转。

## 实际界面

> 截图来自实际启用插件的 DSH 会话：第 39 条是「原题」，第 40–45 条是围绕它的「追问」，每条追问都能一键「回原题」。

![原题书签与追问归组：第 39 条原题右侧是实心书签，第 40–45 条追问缩进并以细线连接，每条带“回原题”按钮](docs/screenshots/01-original-problem-and-followups.png)

![局部放大：原题徽标、实心书签、追问缩进与“回原题”按钮](docs/screenshots/02-root-bookmark-closeup.png)

## 为什么做这个改动

数学学习不是一问一答。学习者常把原题截图发给 DSH，先问整道题怎么做，再围绕某个不懂的步骤不断追问：“这个是怎么来的？”“为什么可以用这个公式？”“这个考试要记吗？”

追问能解决一个个局部卡点，但对话一长，屏幕只剩当前问答，很容易忘记**最初的原题、条件、符号和目标**，甚至要重新截图、重新说明自己的基础和考试范围。原来的「我的提问」能找到问过哪些话，却没有保留“这些追问属于哪一道原题”的关系；原题还是截图，更不容易在纯文字的问题里被看见。

所以这次把「我的提问」升级成**以原题为中心的追问导航**：

- 用一条提问旁的**原题／题根书签**标出出发点；
- 它之后的提问自动缩进为**追问**，形成肉眼可辨的分组；
- 每个追问都有 **回原题**，成功回到原题消息和题目截图；
- 顶部出现 **返回刚才的追问**，一键回到刚才的思考位置，键盘焦点也一起带回。

### 这样做的好处

- **对数学学习**：随时把局部步骤放回原题的整体语境，减少重复截图、重复解释，保持思路连续。
- **对长对话**：从“按时间列出的一堆问题”变成“以题根组织的追问”，一眼看出第 39–47 条都在研究方差与期望。
- **对复盘和后续 AI**：保留的是一份结构化的学习轨迹；[原题书签设计说明](docs/problem-roots.md) 记录了真实动机、归组规则、数据格式、交互取舍与限制，方便以后的 AI 或贡献者检索背景后继续开发，而不只是看到一段代码。

更完整的背景、设计理由、数据协议和给后续开发者的定位见 **[docs/problem-roots.md](docs/problem-roots.md)**。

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
- **原题书签（题根）**：每条提问右侧都有一枚书签图标。点击即可把该提问标为「原题」，再点一次取消。标记状态保存在本机，刷新或重开页面后仍然保留。
- **首次提示**：当前会话还没有任何原题书签时，列表顶部会用一句话说明书签和归组规则；标好第一道原题后提示自动消失。
- **追问自动归组**：一道被标记的原题之后、下一道原题之前的所有提问，会缩进显示为它的「追问」，并用一条细线串起来。原题行显示「原题」徽标；每道追问下方还有「回原题」按钮。
- **来回跳转**：在追问上点「回原题」，对话会跳到原题消息（包括最初的题目截图）。此时列表上方出现「正在看第 N 题原题」与「返回刚才的追问」按钮，点一下即可回到刚才阅读的追问；主动跳到其他提问或滚动到别处后，返回条自动收起。
- **到底部**：面板底部有一个「到底部」按钮，一键滚到会话最下方；已经在底部时按钮禁用。
- **自动展开**：切换到某个会话时，如果没有「我的提问」标签页，会自动打开它。
- **安全、安静**：不访问外部网络，不调用模型，不另存一份提问正文；历史读取只经过本机 DSH 的会话接口。只有你自己点的原题书签保存在浏览器本机存储中。

## 安装

要求：DSH 0.3.x（开发时在 `0.3.0-rc.4` 上验证）。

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
2. 右侧栏会自动出现 **我的提问** 标签页；如果手动关掉了，可以在右侧栏的添加/引导入口重新打开它。
3. 点击任意一条提问，跳转到对话中的对应消息。
4. 找到最初开启这道题的那条提问，点它右侧的 **书签图标**，把它标为「原题」。之后的新提问会自动成为它的「追问」，直到你标记下一道原题。
5. 在任意追问下点 **回原题** 回到原题消息；看完后点列表上方的 **返回刚才的追问**，回到刚才的位置继续问。
6. 在对话中向上滚动时，列表会高亮当前阅读位置。
7. 点击面板最下方的 **到底部**，回到最新内容。

## 数据与范围

- 列表数据来自当前会话持久化的 `user/message` 事件，只读取 `source.kind === "user"` 的消息中的文本块。
- 不另建索引或副本；提问正文仍保存在原来的会话记录里。
- 为了展示全部提问，插件会通过本机会话接口分页读取完整历史。这是只读读取，不会修改会话，也不会把旧历史加载进聊天窗口，因此不会改变聊天界面的滚动位置和「加载更早」状态。
- 点击跳转使用 Chat 视图已渲染的消息节点；如果当前显示的是 Trajectory 等其他视图，请先切回 Chat。
- 预览会隐藏引文和 `@引用`，但不会修改会话内容；完整原文仍可通过悬停查看，点击跳转也不受影响。
- 高亮位置不持久化，刷新后会根据当前滚动位置重新计算。
- 归组规则是**按时间顺序的区间**：一道原题拥有从它之后到下一道原题之前的追问。标记或取消原题只改变分组，不修改任何会话消息。取消中间的某道原题后，它原来的追问会归到前一道原题；如果它前面没有原题，这些追问就暂时不归组。
- 原题书签按会话分别保存在本机浏览器存储里，不会上传、不会跨设备同步，也不会写进会话日志；清除应用站点数据会同时清掉书签本身（提问正文不受影响）。

## 已知限制

- 依赖 DSH 当前版本的客户端接口和聊天 DOM 约定（如 `data-chat-node-key`、`data-conversation-scroll`）。DSH 升级后可能需要适配。
- 列表每条最多预览三行；更长的问题会在列表里截断，但悬停可以看到全文。
- 自动展开逻辑会在切换会话时重新打开本插件，即使你之前手动关闭过它。
- 卸载插件时，会关闭当前窗口中属于本插件的标签页；其他标签页不受影响。
- 原题书签是插件自己的本机标记；当前版本不会跨设备同步，也不会自动推断哪条提问是原题。

## 开发

项目没有构建步骤，`client.js` 就是浏览器端最终产物，`index.js` 是宿主端空实现。

```text
.
├── client.js                 # 全部界面、交互与题根归组逻辑（classic script 格式）
├── cordis.patch.yml          # 向 profile 插入插件行
├── icon.svg                  # 插件图标
├── index.js                  # Host 半：no-op
├── locale/
│   ├── en.json               # 插件页英文元数据
│   └── zh.json               # 插件页中文元数据
├── docs/
│   ├── problem-roots.md       # 动机、设计理由、数据规则与后续 AI 定位
│   └── screenshots/           # 实际使用截图（原题书签、追问归组、回原题）
├── test/logic.test.mjs        # 书签持久化、归组规则测试
├── package.json
├── README.md
└── LICENSE
```

检查语法并运行测试：

```sh
npm run check
```

本地调试可以直接修改 `client.js`，然后把本目录以本地链接方式安装到某个 profile。改动入口文件后需要重新加载 DSH 或刷新页面。已安装的「创建插件」副本与本仓库的差别只在模块 id 和包名，更新时需要同步替换这两处。

客户端模块的注册 id 必须等于包名（`dsh-my-questions`），`cordis.patch.yml` 中的行 id 也要随之保持一致。

## License

[MIT](./LICENSE)

---

## English

A DeepSeek Harness (DSH) sidebar plugin that keeps a **My questions** tab beside the conversation. It lists every question you asked in the current session, with live updates, click-to-jump, a reading-position highlight, a jump-to-bottom button, and compact previews that hide quoted passages and `@file` references while showing small quote/file count badges.

You can also bookmark a question as the **original problem**. Following questions are grouped under it as **follow-ups**; a follow-up has a **Back to original** button, and a return bar brings you back to the follow-up you were reading.

### Why this exists

In math learning, a single screenshot question often turns into a long chain of follow-up questions about individual steps. The flat question list helps you find what you asked, but not which original problem those questions belong to. The original-problem bookmark keeps that starting context visible: bookmarked questions become roots, later questions are grouped beneath them, and you can jump from any follow-up back to the original problem and return to the exact follow-up you were reading. See [`docs/problem-roots.md`](docs/problem-roots.md) for the motivation, grouping rules, local-storage schema, design trade-offs and verification notes.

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
- Original-problem bookmarks are local to this browser and this session. They survive reloads but are not uploaded, synced, or written to the session log. A bookmark starts a chronological group that continues until the next bookmarked original problem; removing a bookmark only changes this grouping.
