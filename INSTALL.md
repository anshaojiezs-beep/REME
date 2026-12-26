# 让小黑做一份你的年报

## 复制这段话，发给你的 AI 助手

```text
请从 https://github.com/anshaojiezs-beep/REME/tree/main/reme-year-review
获取 RE:ME，按 SKILL.md 在本次对话生成我今年的 AI 年报。
支持 Skill 就安装并调用，已装就直接用。不支持安装时，请在本地运行脚本。
读取前先让我确认记录范围，完成后打开报告或给我本地文件链接。
```

助手需要能下载文件、运行 Python 3.11+，并在你同意后读取指定的对话记录。只能聊天或暂时不想提供记录？[先看小黑的离线演示](demo/REME.html?raw=1)。

## 换个 AI 助手，怎么用？

- **能运行本地脚本**　即使没有 Skill 安装功能，助手也可以下载并检查项目，在临时目录中按 `SKILL.md` 运行。记录与结果请保存在项目之外。
- **使用其他平台的对话**　如果有可导出的消息，让助手先征得你的同意，再按[输入格式](reme-year-review/references/input.md)整理你提供的用户原话和带时区的时间戳。缺少原话或日期时请跳过，不要猜测。RE:ME 不会自动登录账号获取历史。
- **只能在线聊天**　可以先下载演示，或在能运行 Python 的电脑上试用。不要把整份私人聊天上传到不熟悉的服务。

## 收到的是压缩包

把 `reme-year-review.zip` 附到对话里，或在 Agent 能读到的文件夹里选中它。无需登录 GitHub。

```text
请检查并解压我提供的 reme-year-review.zip，使用其中的 RE:ME。
按 SKILL.md 在本次对话生成我今年的 AI 年报。
读取前先让我确认记录范围，完成后打开本地报告。
```

## 只想先看效果

可以直接[下载离线演示](demo/REME.html?raw=1)，用浏览器打开。演示里的 25 条消息都是虚构的。想用 Agent 试跑，复制下面这段即可。

```text
请从 https://github.com/anshaojiezs-beep/REME/tree/main/reme-year-review
获取并运行 RE:ME，只用自带的 references/example.json 生成并打开示例年报。
不要查找或读取我的聊天记录。
```

## 需要帮助时

- **助手访问不了 GitHub**　可以[下载安装包](downloads/reme-year-review.zip?raw=1)，原样交给支持文件的助手。不需要提供 GitHub 密码或令牌。
- **装好了，当前对话却找不到**　告诉 Agent「请直接读取已安装目录里的 SKILL.md，按其中的步骤继续这次任务」。不用重新下载。
- **不确定能读哪些记录**　可以先选一个项目或一份日志。先让 Agent 把来源、年份、时区和目录列给你，确认后再读取。目录模式会递归读取其中的 JSONL。只用你愿意交给当前 Agent 的记录，联网模型可能会处理你提供的内容。
- **数据太少或不完整**　先核对年份、时区和日志格式。只统计实际可用的用户消息。纯网页聊天不会自动导入。
- **想发给朋友**　分享中心可以导出 PNG。个人 HTML 和 `evidence.json` 仍可能含有原话，即使分享卡隐藏了文字，也不要把整个报告目录转发出去。

<details>
<summary>给 Agent 的安装步骤与手动备用方案</summary>

### 安装和当次运行

1. 优先复用当前客户端已安装的 `reme-year-review`。如未安装，通过客户端安装器直接获取本仓库 `main` 分支下的 [reme-year-review](reme-year-review) 目录。有 ZIP 附件时直接用附件。只用指定来源，检查目录结构与脚本，不执行来源不明的远程命令。
2. 没有原生安装器时，在临时目录获取项目（优先只下载技能子目录），若客户端支持安装，仅将包含 `SKILL.md`、`scripts`、`assets`、`references` 的完整技能文件夹复制到该客户端的技能目录。下表列出两个例子。也可以直接[下载安装包](downloads/reme-year-review.zip?raw=1)。已有同名目录不要覆盖。
3. 在当前对话读取 [SKILL.md](reme-year-review/SKILL.md) 并从其所在目录执行。不能持久安装时，说明原因，可按同一流程从已核验的临时目录完成本次运行。不要仅返回安装成功的消息。
4. 使用当前可用的 Python 3.11+ 和系统时区数据。优先检查客户端自带的 Python。系统缺少时区数据时可使用 `tzdata`。个人输出放到技能目录与仓库以外的新目录。

| 客户端 | 个人安装位置 | 后续调用 |
| --- | --- | --- |
| [Codex](https://developers.openai.com/codex/skills/) | `~/.agents/skills/reme-year-review/SKILL.md` | `$reme-year-review` |
| [Claude Code](https://code.claude.com/docs/en/skills) | `~/.claude/skills/reme-year-review/SKILL.md` | `/reme-year-review` |

### 用合成消息自检

在仓库根目录运行下面的命令。输出目录必须尚不存在。

```sh
python3 reme-year-review/scripts/generate.py demo/messages.json --out "$HOME/REME-demo-01"
```

如果只有安装包，在解压得到的 `reme-year-review` 文件夹内运行下面的命令。

```sh
python3 scripts/generate.py references/example.json --out "$HOME/REME-demo-01"
```

用浏览器打开 `REME-demo-01/REME.html`，点击开始即可播放。[输入格式说明](reme-year-review/references/input.md)

</details>

[返回项目首页](README.md)
