# Claude 余量条

在 claude.ai 输入框上方常驻显示 **5 小时额度**和**本周额度**，不用反复打开设置页看用量。

Claude 额度显示 / 额度条 / 用量显示 / 剩余用量提醒，Chrome / Edge 扩展。Claude.ai usage limit bar: shows your 5-hour and weekly usage above the chat box.

![Claude 余量条效果图](assets/preview.svg)

## 功能

- 显示 5 小时额度和本周额度的已用百分比
- 显示距离重置还有多久；周额度同时显示美东时间
- 5 小时额度为青绿色、本周额度为紫色；用到 70% 变橙，90% 变红
- 深色、浅色界面都适配
- 输入框变窄时自动收起次要信息，不遮挡输入框和菜单
- 每 3 分钟自动刷新；点击额度条可立即刷新
- GitHub 手动安装版用满 7 天后会出现一次小小的打赏入口，点掉就不再出现，功能永远不停用；Chrome 应用商店版没有打赏入口

## 安装

**[在 Chrome 应用商店安装](https://chrome.google.com/webstore/detail/jebnppjbbmmkpgciocjhokgahlnchgfc)**（推荐，一键安装、自动更新）

也可以通过 Chrome / Edge 的开发者模式手动安装：

1. 在本仓库右侧 **Releases** 下载最新版 zip，解压到一个长期保留的文件夹。
2. Chrome 打开 `chrome://extensions`；Edge 打开 `edge://extensions`。
3. 打开右上角的**开发者模式**。
4. 点击**加载已解压的扩展程序**（Load unpacked），选择解压后包含 `manifest.json` 的文件夹。
5. 打开或刷新 claude.ai，额度条会出现在输入框上方。

更新时，把新版文件覆盖到原来的扩展文件夹，再到扩展管理页点击该扩展卡片上的刷新按钮，最后刷新 claude.ai 页面。

### 用 AI 智能体安装

把下面这段发给能操作你电脑的智能体（Claude Code、Codex 等），它能替你下载、解压并放好文件夹：

```text
帮我安装这个 Chrome 扩展：https://github.com/b95666/claude-remaining-bar
1. 从 Releases 下载最新版 zip，解压到一个长期保留的文件夹（不要放临时目录，装好后也不要删）。
2. 告诉我解压后包含 manifest.json 的文件夹完整路径。
3. 然后指导我完成最后一步：打开 chrome://extensions，打开开发者模式，点“加载已解压的扩展程序”，选择那个文件夹。
```

注意：最后一步必须你自己点。正式版 Chrome 从 137 起移除了命令行加载扩展的方式，智能体没法把扩展直接装进你日常用的 Chrome，只能帮你把文件准备好。

## 隐私

- 只在 `https://claude.ai/*` 页面运行
- 只请求 claude.ai 自己域名下的组织与额度接口
- 不向任何第三方服务器发送数据
- 不收集账号、密码、对话内容或使用统计
- GitHub 手动安装版的首次使用时间与“不再提醒打赏”只存在本机浏览器，不上传；Chrome 应用商店版不存这些标记
- 代码只有 `manifest.json`、`content.js`、`bar.css` 三个文件，可以直接审查

## 说明

这是一个非官方小工具，与 Anthropic 无关。额度数据来自 claude.ai 网页自身使用的接口；如果 Anthropic 调整页面结构或接口，显示可能暂时失效，欢迎提交 Issue。

## 支持作者

作者：Remy。做 Claude 相关免费小工具，免费开源放在 GitHub。

如果这个小工具帮你省了事，欢迎请作者喝杯咖啡。打赏完全自愿，不影响任何功能。

☕ [在爱发电请作者喝杯咖啡](https://afdian.com/a/b95666)

## License

[MIT](LICENSE)
