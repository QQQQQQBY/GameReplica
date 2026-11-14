# GameReplica

**面向视觉语言智能体的黑盒视觉游戏复刻基准**

[English](README.md) | [简体中文](README.zh-CN.md)

**[项目主页与交互演示](https://qqqqqqby.github.io/GameReplica/index.html)**

## 项目简介

GameReplica 评估代码智能体能否通过视觉交互恢复游戏规格，并将其重建为可执行程序。智能体只能通过截图和操作接口访问运行中的网页游戏，无法获取源码、文档或明确规则。它需要通过试玩与探索推断外观、状态转移、合法操作和胜负条件，最终提交独立运行的 HTML 复刻页面与推断得到的规则清单。

基准涵盖 **5 类机制、25 个游戏**，每个游戏包含 **L1–L5 五个难度**，共 **125 个任务**。实验分别在固定运行框架下比较 **6 个模型**，以及在固定模型下比较 **5 种智能体运行框架**。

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
3. **参考评估：** 分别评估规则一致性（**Rubric**）、实现一致性（**Code**）和视觉保真度（**Vision**）。综合得分（**Overall**）为三者的等权均值，采用 0–100 分制。

得分汇总全部 125 个实例；每个实例的得分取三次独立运行的平均值。

## 主要结果

固定智能体运行框架为 **Claude Code** 时的模型比较：

| 模型 | 规则一致性 | 实现一致性 | 视觉保真度 | 综合得分 |
| --- | ---: | ---: | ---: | ---: |
| Claude Opus 4.8 | 54.2 | 67.4 | 93.1 | **71.6** |
| GPT-5.5 | 26.6 | 39.4 | 62.8 | 43.0 |
| Grok v4.5 | 16.0 | 22.6 | 45.0 | 27.9 |
| GLM-5.3-Flash | 8.6 | 13.6 | 31.3 | 17.8 |
| Kimi K3 | 4.2 | 7.6 | 26.4 | 12.8 |
| Deepseek-flash | 1.1 | 3.6 | 7.2 | 4.0 |

智能体更容易复刻外观，而非准确恢复机制。不同模型的实现一致性跨度为 **63.8 分**，不同运行框架的跨度为 **15.0 分**。从 L1 到 L5，Claude 的综合得分从 **72.1 降至 68.6**；Grok 和 GLM 则分别从 **35.9 降至 15.5**、从 **25.2 降至 11.0**。

网页还提供五级结果分析（无输出、无法辨认、规则错误、视觉不符、忠实复刻），以及探索、实现和自检三个阶段的失败归因。

## 交互演示

在[项目演示区](https://qqqqqqby.github.io/GameReplica/index.html#demos)，依次选择 **机制类别 → 游戏 → 难度**，再选择模型或运行框架进行比较。复刻演示覆盖全部 **25 个游戏、125 个游戏与难度组合**。Systems 仅显示当前组合下实际存在的产物；已提供原版时，可与复刻版并排试玩。网页支持中英文切换。

本仓库包含项目展示页及可运行的演示页面。可以直接打开 [`index.html`](index.html)，也可以在仓库目录启动本地服务：

```bash
python3 -m http.server 8000
```

随后访问 [http://localhost:8000/index.html](http://localhost:8000/index.html)。
