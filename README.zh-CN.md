# GameReplica

**面向视觉语言智能体的黑盒视觉游戏复刻基准**

[English](README.md) | [简体中文](README.zh-CN.md)

**[项目主页与交互演示](https://qqqqqqby.github.io/GameReplica/)** · [论文](https://arxiv.org/pdf/2609.22308)

## 项目简介

GameReplica 评估代码智能体能否通过视觉交互恢复游戏规格，并将其重建为可执行程序。智能体只能通过截图和操作接口访问运行中的网页游戏，无法获取源码、文档或明确规则。它需要通过试玩与探索推断外观、状态转移、合法操作和胜负条件，最终提交独立运行的 HTML 复刻页面与推断得到的规则清单。

基准涵盖 **5 类机制、25 个游戏**，每个游戏包含 **L1–L5 五个难度**，共 **125 个任务**。实验分别在固定智能体框架下比较 **6 个模型**，以及在固定模型下比较 **5 种智能体框架**。

## 游戏集合

| 机制类别 | 游戏 |
| --- | --- |
| 空间重排与模式变换 | Sokoban、Rush Hour、Nonogram、Lights Out、Klotski |
| 路径连接与网络构建 | Color Connect、Hashiwokakero、Loops、NetWalk、Slitherlink |
| 回合制棋类游戏 | Reversi、Nine Men's Morris、Checkers、Connect Four、Gomoku |
| 顺序规划与资源转移 | Hanoi、Water Jug、Ball Sort、Leapfrog、River Crossing |
| 网格约束与逻辑填充 | Suguru、Futoshiki、Skyscrapers、KenKen、Takuzu |

## 评估流程

1. **任务构建：** 将每个基础游戏扩展为五个难度，并保持规格说明、规则清单和隐藏参考实现的一致性。
2. **黑盒复刻：** 智能体通过操作与截图探索游戏、推断规则、编写复刻代码，并检查自己的产物。
3. **参考评估：** 分别评估规则一致性（**Rule**）、实现一致性（**Impl**）和视觉保真度（**Visual**）。综合得分（**Overall**）为三者的等权均值，采用 0–100 分制。

得分汇总全部 125 个实例；每个实例的得分取三次独立运行的平均值。

## 主要结果

固定智能体框架为 **Claude Code** 时的模型比较（论文表 I）：

| 模型 | 规则一致性 | 实现一致性 | 视觉保真度 | 综合得分 |
| --- | ---: | ---: | ---: | ---: |
| Claude Opus 4.8 | 54.2 | 67.4 | 93.1 | **71.6** |
| GPT-5.5 | 26.6 | 39.4 | 62.8 | 43.0 |
| Grok v4.5 | 16.0 | 22.6 | 45.0 | 27.9 |
| GLM-5.3-Flash | 8.6 | 13.6 | 31.3 | 17.8 |
| Kimi K3 | 4.2 | 7.6 | 26.4 | 12.8 |
| Deepseek-Flash | 1.1 | 3.6 | 7.2 | 3.9 |

每个模型都是视觉保真度最高、规则一致性最低，说明复刻游戏外观比还原游戏机制更容易。在 Claude Code 中，不同模型的实现一致性跨度为 **63.8 分**；使用 Claude Opus 4.8 时，不同智能体框架的跨度只有 **15.0 分**，模型能力比框架设计更关键。从 L1 到 L5，Claude Opus 4.8 的综合得分只从 **72.1 降到 68.6**，而 Grok v4.5 和 GLM-5.3-Flash 丢掉了一半以上的得分（**35.9 → 15.5**、**25.2 → 11.0**）。较弱模型的已归因失败大多发生在探索阶段，即还没开始写复刻代码的时候。

## 项目主页

[项目主页](https://qqqqqqby.github.io/GameReplica/)共七个部分：

| 部分 | 内容 |
| --- | --- |
| [样例](https://qqqqqqby.github.io/GameReplica/#gallery) | 十组原版与复刻版对照，并说明两者实际玩起来有什么不同 |
| [工作原理](https://qqqqqqby.github.io/GameReplica/#how) | 探索 → 复刻 → 评估的流程，以及三项得分的含义 |
| [概览](https://qqqqqqby.github.io/GameReplica/#overview) | 核心数字、按五类机制分组的 25 个游戏，以及三条主要发现 |
| [排行榜](https://qqqqqqby.github.io/GameReplica/#leaderboard) | 按模型或智能体框架排序的得分，并可切换到按难度（L1–L5）的视图 |
| [演示](https://qqqqqqby.github.io/GameReplica/#demos) | 全部复刻页面；提供原版时可与原版并排试玩 |
| [失败分析](https://qqqqqqby.github.io/GameReplica/#failure) | 五级结果（无输出、无法辨认、规则错误、视觉不符、忠实复刻），以及失败始于探索、实现还是自检阶段 |
| [引用](https://qqqqqqby.github.io/GameReplica/#cite) | BibTeX |

网页支持中英文，可用顶栏的 中文 / English 按钮切换。

## 交互演示

在[演示区](https://qqqqqqby.github.io/GameReplica/#demos)依次选择 **机制类别 → 游戏 → 难度**，再选择要比较的系统。演示覆盖全部 **25 个游戏、125 个游戏与难度组合**；**Systems** 只列出在当前组合下有产物的系统。提供原版时，原版排在最前，默认与两个复刻版并排显示。**Expand** 可把复刻版放大并与原版并排对照，**Open** 在新标签页中打开试玩。在概览中点击某个游戏，也会直接跳到这里并打开它。

本仓库包含项目展示页及可运行的演示页面。可以直接打开 [`index.html`](index.html)，也可以在仓库目录启动本地服务：

```bash
python3 -m http.server 8000
```

随后访问 [http://localhost:8000/index.html](http://localhost:8000/index.html)。
