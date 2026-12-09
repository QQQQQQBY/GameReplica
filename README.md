# GameReplica

**A Benchmark for Black-Box Visual Game Replication by Vision-Language Agents**

[English](README.md) | [简体中文](README.zh-CN.md)

**[Project website and interactive demos](https://qqqqqqby.github.io/GameReplica/)** · [Paper](https://arxiv.org/pdf/2609.22308)

## Overview

GameReplica evaluates whether coding agents can recover a game's specification through visual interaction and reconstruct it as an executable program. Agents access a running web game only through screenshots and an action interface, without its source code, documentation, or explicit rules. By playing and probing the game, they must infer its appearance, state transitions, legal actions, and win/loss conditions, then deliver a self-contained HTML replica and an induced rule checklist.

The benchmark contains **25 games across 5 mechanic families**, each instantiated at **5 difficulty levels (L1–L5)**, for **125 tasks**. Experiments compare **6 models** under a fixed agent scaffold and **5 agent scaffolds** with a fixed model.

## Game suite

| Mechanic family | Games |
| --- | --- |
| Spatial Rearrangement and Pattern Transformation | Sokoban, Rush Hour, Nonogram, Lights Out, Klotski |
| Path Connection and Network Construction | Color Connect, Hashiwokakero, Loops, NetWalk, Slitherlink |
| Turn-Based Board Games | Reversi, Nine Men's Morris, Checkers, Connect Four, Gomoku |
| Sequential Planning and Resource Transfer | Hanoi, Water Jug, Ball Sort, Leapfrog, River Crossing |
| Grid Constraints and Logical Filling | Suguru, Futoshiki, Skyscrapers, KenKen, Takuzu |

## Evaluation protocol

1. **Task construction:** Expand each base game into five difficulty levels with aligned specifications, rule checklists, and hidden reference implementations.
2. **Black-box replication:** Let the agent explore through actions and screenshots, infer the rules, implement a replica, and check its own output.
3. **Reference-grounded evaluation:** Score rule consistency (**Rule**), implementation consistency (**Impl**), and visual fidelity (**Visual**) separately. **Overall** is their equal-weight mean on a 0–100 scale.

Scores aggregate all 125 instances; each instance score averages three independent runs.

## Main results

Model comparison with the agent scaffold fixed to **Claude Code** (Table I of the paper):

| Model | Rule | Impl | Visual | Overall |
| --- | ---: | ---: | ---: | ---: |
| Claude Opus 4.8 | 54.2 | 67.4 | 93.1 | **71.6** |
| GPT-5.5 | 26.6 | 39.4 | 62.8 | 43.0 |
| Grok v4.5 | 16.0 | 22.6 | 45.0 | 27.9 |
| GLM-5.3-Flash | 8.6 | 13.6 | 31.3 | 17.8 |
| Kimi K3 | 4.2 | 7.6 | 26.4 | 12.8 |
| Deepseek-Flash | 1.1 | 3.6 | 7.2 | 3.9 |

Every model scores highest on visual fidelity and lowest on rule consistency, so reproducing a game's appearance is easier than recovering its mechanics. Implementation consistency spans **63.8 points across models** within Claude Code but only **15.0 points across agent scaffolds** with Claude Opus 4.8, so model capability matters more than scaffold design. From L1 to L5, Claude Opus 4.8 drops only from **72.1 to 68.6**, while Grok v4.5 and GLM-5.3-Flash lose more than half of their score (**35.9 → 15.5** and **25.2 → 11.0**). Most attributed failures of the weaker models begin during exploration, before any replica code is written.

## Project website

The [project website](https://qqqqqqby.github.io/GameReplica/) has seven sections:

| Section | What it shows |
| --- | --- |
| [Gallery](https://qqqqqqby.github.io/GameReplica/#gallery) | Ten original/replica pairs, with a note on what happens when you play each one |
| [How it works](https://qqqqqqby.github.io/GameReplica/#how) | The explore → build → evaluate loop and the three scores |
| [Overview](https://qqqqqqby.github.io/GameReplica/#overview) | Headline numbers, the 25 games grouped by mechanic family, and three key findings |
| [Leaderboard](https://qqqqqqby.github.io/GameReplica/#leaderboard) | Sortable scores by model or by agent scaffold, plus a per-level (L1–L5) view |
| [Demos](https://qqqqqqby.github.io/GameReplica/#demos) | Every replica, playable next to the original game where one is provided |
| [Failures](https://qqqqqqby.github.io/GameReplica/#failure) | Five outcome tiers (no output, unrecognizable, rule violation, visual mismatch, faithful) and where failures start: exploration, implementation or self-check |
| [Cite](https://qqqqqqby.github.io/GameReplica/#cite) | BibTeX |

The site works in English and Chinese; use the 中文 / English button in the top bar.

## Interactive demos

In the [Demos](https://qqqqqqby.github.io/GameReplica/#demos) section, pick a **mechanic family → game → level**, then choose which systems to compare. The demos cover all **25 games and 125 game–level combinations**, and **Systems** lists only the systems that produced an output for the chosen combination. Where the original game is provided it appears first, next to two replicas by default. **Expand** shows a replica beside the original at a larger size; **Open** plays a page in a new tab. Clicking a game in the Overview opens it here directly.

This repository hosts the project showcase and runnable demo pages. Open [`index.html`](index.html) locally, or serve the repository with:

```bash
python3 -m http.server 8000
```

Then visit [http://localhost:8000/index.html](http://localhost:8000/index.html).
