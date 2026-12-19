# MILLI

**A benchmark for fine-grained robotic manipulation**

[Project website](https://milli-project.github.io/) · [中文主页](https://milli-project.github.io/?lang=zh) · [Run MILLI](https://github.com/milli-project/MILLI) · [Task matrix](docs/data/unified.csv) · [Data dictionary](DATA.md)

MILLI evaluates **63 tasks with six robots**. Industrial contributes 33 tasks and Everyday contributes 30. Both domains use the same [evaluation protocol](https://github.com/milli-project/MILLI/blob/main/docs/evaluation.md#unified-five-capability-evaluation), with 225 supported task–robot combinations.

[![Explore the MILLI task library](docs/assets/share.png)](https://milli-project.github.io/#workcells)

## Explore the benchmark

Open the [gallery](https://milli-project.github.io/#library) or [task details](https://milli-project.github.io/#workcells) to filter by domain, robot and capability. For example, compare how [a USB-C connector](https://milli-project.github.io/?lang=en#workcells/2/0/ac/head) and [a camera lens](https://milli-project.github.io/?lang=en#workcells/everyday/lens/ac) are inserted and locked. The [matrix](https://milli-project.github.io/#matrix) shows which physical checks apply to each task.

| Capability | Industrial | Everyday | Total |
| --- | ---: | ---: | ---: |
| [Mounting](https://milli-project.github.io/#tasks/mounting) | 23 | 8 | 31 |
| [Insertion](https://milli-project.github.io/#tasks/insertion) | 19 | 24 | 43 |
| [Locking](https://milli-project.github.io/#tasks/locking) | 19 | 9 | 28 |
| [Loosening](https://milli-project.github.io/#tasks/loosening) | 4 | 9 | 13 |
| [Inspection](https://milli-project.github.io/#tasks/inspection) | 7 | 2 | 9 |

A task may test several capabilities. [AC-One](https://milli-project.github.io/#robots/ac) supports all 63 tasks. PiPER, L5 and Panda each support 34, including the Industrial RJ45, USB-C, USB-A and ICSP connectors. Dual PiPER and Tianji support all 30 Everyday tasks.

The shared player covers all 225 task–robot combinations. Use the timeline to step by frame, change the playback speed or compare two tasks. The [scoring formulas](https://milli-project.github.io/#evaluation) show how the shared protocol combines measured progress and reports strict success. The recordings include unsuccessful attempts and do not establish policy performance.

## Evaluate a policy

This repository hosts the project site, public metadata and illustrative media. Download the [simulator source matching this catalog](https://milli-project.github.io/#resources) for models, policies and evaluation tools. In an installed simulator checkout, list the available tasks and create a plan for AC-One.

```sh
bash milli score catalog --unified
bash milli score plan unified runs/plan63 --arm ac
bash milli score verify runs/plan63
```

In PowerShell, replace `bash milli` with `.\milli.cmd`. Use a fresh output directory for each plan. To run both domains in a smaller plan, append `--task 2 --task life/lens` to the plan command. Follow the [evaluation guide](https://github.com/milli-project/MILLI/blob/main/docs/evaluation.md) to run your policy and read the scorecard. Compare full-budget runs with matching coverage. Videos and archived examples illustrate individual runs.

## Data and archives

The [unified matrix](docs/data/unified.csv) provides the names, IDs, supported robots and five capability flags for both domains. The [browser catalog](docs/data/unified.js) includes the source revision, protocol version, rules digest and per-task checks. Read the [data dictionary](DATA.md) before joining other tables.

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

MILLI 收录 **63 项任务、6 种机器人、225 个任务与机器人组合**。工业领域的 33 项任务和日常领域的 30 项任务使用同一套[评测计划与计分规则](https://github.com/milli-project/MILLI/blob/main/docs/evaluation.zh-CN.md)。

在[任务库](https://milli-project.github.io/?lang=zh#workcells)中按领域、能力和机器人筛选，或在[能力矩阵](https://milli-project.github.io/?lang=zh#matrix)中查看安装定位、插接、锁紧、松脱和主动检验的具体判据。例如，[USB-C 接线](https://milli-project.github.io/?lang=zh#workcells/2/0/ac/head)和[相机镜头安装](https://milli-project.github.io/?lang=zh#workcells/everyday/lens/ac)都考查插接与锁紧。

[研究资料](https://milli-project.github.io/?lang=zh#resources)提供与目录对应的源码和[统一矩阵](docs/data/unified.csv)。225 个组合都有独立录像，统一支持逐帧定位、切换倍速和跨任务对比。可用[评分公式](https://milli-project.github.io/?lang=zh#evaluation)比较过程分和严格通过率。工业领域的 934 条固定用例采用独立计划。下载旧版资料时，请核对版本和适用范围，详见[数据说明](DATA.md#中文说明)。
