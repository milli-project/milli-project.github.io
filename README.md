<p align="center">
  <a href="https://milli-project.github.io/?lang=en">
    <picture>
      <source media="(prefers-color-scheme: dark) and (max-width: 680px)" srcset="https://raw.githubusercontent.com/milli-project/MILLI/fb765d3af18dc556b8a6cc06725be84c4993388c/docs/media/readme/hero-en-compact-dark.png">
      <source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/milli-project/MILLI/fb765d3af18dc556b8a6cc06725be84c4993388c/docs/media/readme/hero-en-dark.png">
      <source media="(max-width: 680px)" srcset="https://raw.githubusercontent.com/milli-project/MILLI/fb765d3af18dc556b8a6cc06725be84c4993388c/docs/media/readme/hero-en-compact.png">
      <img src="https://raw.githubusercontent.com/milli-project/MILLI/fb765d3af18dc556b8a6cc06725be84c4993388c/docs/media/readme/hero-en.png" width="100%" alt="MILLI · A Benchmark for Fine-Grained Robotic Manipulation">
    </picture>
  </a>
</p>
<p align="center"><strong>63 tasks</strong> across Industrial and Everyday, spanning 13 robots and five manipulation capabilities.</p>
<p align="center"><a href="https://milli-project.github.io/?lang=en">Project</a> &emsp; <a href="https://milli-project.github.io/?lang=en#library">Task library</a> &emsp; <a href="https://milli-project.github.io/?lang=en#matrix">Task matrix</a> &emsp; <a href="https://milli-project.github.io/?lang=en#protocol">Scoring</a> &emsp; <a href="https://github.com/milli-project/MILLI">Simulator</a> &emsp; <a href="#中文说明">简体中文</a></p>

[![Industrial and Everyday simulation replays. Open the task collection.](https://raw.githubusercontent.com/milli-project/MILLI/fb765d3af18dc556b8a6cc06725be84c4993388c/docs/media/readme/wall.webp)](https://milli-project.github.io/?lang=en#library)

## Task collection

Industrial and Everyday share one [evaluation protocol](https://github.com/milli-project/MILLI/blob/main/docs/evaluation.md). The catalog covers **33 Industrial and 30 Everyday tasks**, with **435 supported task–robot combinations**. Open the [gallery](https://milli-project.github.io/#library) or [task details](https://milli-project.github.io/#workcells) to filter by domain, robot and capability. For example, compare how [a USB-C connector](https://milli-project.github.io/?lang=en#workcells/2/0/ac/head) and [a camera lens](https://milli-project.github.io/?lang=en#workcells/everyday/lens/ac) are inserted and locked. The [matrix](https://milli-project.github.io/#matrix) shows which physical checks apply to each task.

| Capability | Industrial | Everyday | Total |
| --- | ---: | ---: | ---: |
| [Mounting](https://milli-project.github.io/#tasks/mounting) | 23 | 8 | 31 |
| [Insertion](https://milli-project.github.io/#tasks/insertion) | 19 | 24 | 43 |
| [Locking](https://milli-project.github.io/#tasks/locking) | 19 | 9 | 28 |
| [Loosening](https://milli-project.github.io/#tasks/loosening) | 4 | 9 | 13 |
| [Inspection](https://milli-project.github.io/#tasks/inspection) | 7 | 2 | 9 |

A task may test several capabilities. [AC-One](https://milli-project.github.io/#robots/ac) supports all 63 tasks. PiPER, L5 and Panda each support 34, including the Industrial RJ45, USB-C, USB-A and ICSP connectors. The other nine robots each support all 30 Everyday tasks.

The player covers **225 recorded examples on six robots**. Step through the timeline, change speed or compare recordings. The player identifies the recorded robot separately from the task filter. Examples include unsuccessful attempts.

## Unified scoring

[Scoring formulas](https://milli-project.github.io/#protocol) &ensp;·&ensp; [Evidence by skill](https://github.com/milli-project/MILLI/blob/a67fcc328b5d0ee8ea2ffec2e40b5485667cd101/milli_eval/outcomes.py) &ensp;·&ensp; [milli.points/3](https://github.com/milli-project/MILLI/blob/a67fcc328b5d0ee8ea2ffec2e40b5485667cd101/milli_eval/points.py)

| Result | Protocol `milli-63-v4` |
| --- | --- |
| MILLI score | Each scored check counts toward one skill. Average each skill across its applicable tasks, then average the covered skills equally. |
| Functional success rate | A successful episode meets the required skill, quality and verification conditions. Retries within the time budget are allowed. |
| Safety compliance rate | Safety is measured independently. A safety failure leaves the functional verdict and earned points unchanged. |

Both rates give each task equal weight. See the [data dictionary](DATA.md) for the scoring fields and evidence requirements.

## Evaluate a policy

This repository hosts the project site, public metadata and illustrative media. Download the [simulator source matching this catalog](https://milli-project.github.io/#resources) for models, policies and evaluation tools. In an installed simulator checkout, list the available tasks and create a plan for AC-One.

```sh
bash milli score catalog --unified
bash milli score plan unified runs/plan63 --arm ac
bash milli score verify runs/plan63
```

In PowerShell, replace `bash milli` with `.\milli.cmd`. Use a fresh output directory for each plan. To run both domains in a smaller plan, append `--task 2 --task life/lens` to the plan command. Follow the [evaluation guide](https://github.com/milli-project/MILLI/blob/main/docs/evaluation.md) to run your policy and read the scorecard. Compare full-budget runs with matching coverage. Videos and archived examples illustrate individual runs.

## Data and archives

The [unified matrix](docs/data/unified.csv) provides the names, IDs, supported robots, available recordings and five capability flags for both domains. The [browser catalog](docs/data/unified.js) includes the source revision, protocol version, rules digest and per-task checks. Read the [data dictionary](DATA.md) before joining other tables.

- **Industrial** · The [fixed registry](docs/data/registry.csv) covers 15 workcells and 45 task–robot combinations. Its 934 runnable cases and 14 documented exclusions belong to a separate schedule. The [v1.0 metric guide](docs/data/MILLI-report.pdf) describes this archive. Compare [left-arm control](https://milli-project.github.io/?lang=en#workcells/1/0/ac/left_wrist) and [right-arm control](https://milli-project.github.io/?lang=en#workcells/1/0/ac/left_wrist/right) on the same fixture.
- **Everyday** · The [media archive](docs/everyday/READ-ME.txt) covers 180 replays across 30 tasks and six robots. Follow [a keycap installation](https://milli-project.github.io/?lang=en#workcells/everyday/keycap/ac) or [compare six robots pruning a pothos](https://milli-project.github.io/?lang=en#workcells/everyday/yellow-leaf/ac?view=compare). The first six tasks also have onboard views and trial records.

The [v1.3.0 installation packages](https://github.com/milli-project/MILLI/releases/tag/v1.3.0) retain their original robot assets. For the unified protocol, install the simulator from the source revision linked in [Resources](https://milli-project.github.io/#resources).

## Preview the website locally

Use Python 3.8 or later from the website repository root.

```sh
python -m http.server 8080 --bind 127.0.0.1 --directory docs
```

Open [the local site](http://127.0.0.1:8080/). GitHub Pages serves `main/docs` without a build step. License notices for local dependencies are in [docs/vendor](docs/vendor/). See the [editing notes](EDITING.md) for publication checks.

To reproduce the catalog, use the clean simulator checkout at the revision recorded in `docs/data/unified.js`. Replace `../MILLI` with its path.

```sh
python3 tools/export_catalog.py ../MILLI --check
```

The [data dictionary](DATA.md) also explains how to inspect a fixed Industrial case, including its paired records, with `python inspect_case.py 05-ac-s10`.

## 中文说明

[项目主页](https://milli-project.github.io/?lang=zh) · [任务库](https://milli-project.github.io/?lang=zh#library) · [能力矩阵](https://milli-project.github.io/?lang=zh#matrix) · [评分公式](https://milli-project.github.io/?lang=zh#protocol) · [中文安装指南](https://github.com/milli-project/MILLI/blob/main/README.zh-CN.md)

MILLI 的 33 项工业任务与 30 项日常任务共用一套评测计划和评分规则。13 种机器人共支持 435 个任务与机器人组合。网站收录了其中 6 种机器人的 225 段示例回放，可逐帧查看和对比。

[统一矩阵](docs/data/unified.csv)分别列出每个任务适用的机型和已收录的回放。协议 `milli-63-v4` 根据实际操作结果计算 MILLI 分数，分别报告功能成功率和安全合规率。详见[评测说明](https://github.com/milli-project/MILLI/blob/main/docs/evaluation.zh-CN.md)和[数据字典](DATA.md#中文说明)。
