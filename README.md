# MILLI

**A Benchmark for Fine-Grained Robotic Manipulation**

[Project website](https://milli-project.github.io/) · [中文主页](https://milli-project.github.io/?lang=zh) · [Capability and metric guide](docs/data/MILLI-report.pdf) · [Data dictionary](DATA.md)

[![Five MILLI capabilities shown through the robot’s onboard cameras](docs/assets/share.png)](https://milli-project.github.io/)

MILLI defines simulated workcells, initial conditions and physical checks for precision assembly and inspection. Researchers choose the policy and control method. The [task matrix](https://milli-project.github.io/#matrix) connects 33 tasks in 15 workcells to five capabilities. Select a circle for the measures, thresholds and report fields. Select the task name to open the workcell.

| Capability | Example from one task version | Related tasks |
| --- | --- | ---: |
| [**M**ounting](https://milli-project.github.io/#capabilities/mounting) | A seated lens must have a radial offset of at most 50 µm. | [23](https://milli-project.github.io/#tasks/mounting) |
| [**I**nsertion](https://milli-project.github.io/#capabilities/insertion) | USB-C insertion depth must differ from the socket reference by less than 0.040 mm. | [19](https://milli-project.github.io/#tasks/insertion) |
| [**L**ocking](https://milli-project.github.io/#capabilities/locking) | The residual angle of an FFC flip lock must be below 3°. | [16](https://milli-project.github.io/#tasks/locking) |
| [**L**oosening](https://milli-project.github.io/#capabilities/loosening) | The M3 screw must remain supported at 6.00 ± 0.15 mm depth after loosening. | [4](https://milli-project.github.io/#tasks/loosening) |
| [**I**nspection](https://milli-project.github.io/#capabilities/inspection) | At each of three gauge sites, valid probe contact must last at least 80 ms. | [8](https://milli-project.github.io/#tasks/inspection) |

Tasks can involve multiple capabilities. Mounting includes two preparation steps marked with open circles. The examples above are individual conditions within their respective tasks. The complete set of required checks determines a trial’s outcome.

## Explore the benchmark

- Open [the RJ45 task](https://milli-project.github.io/#workcells/1/0/ac/head) to inspect how contact, latch engagement and retention relate to the same task. Switch between AC-One, PiPER, L5 and Panda to see the available onboard cameras.
- Browse the [workcells](https://milli-project.github.io/#workcells) by capability, task or physical measure. AC-One covers all 15 workcells. The other three robots cover the Ethernet workcell in this snapshot.
- View [simulation footage](https://milli-project.github.io/#environments) and [four robot demonstrations](https://milli-project.github.io/#robots). These recordings illustrate the environments.
- Consult the [evaluation protocol](https://milli-project.github.io/#protocol) before comparing methods. Each trial counts once in its task, robot, start type and split. Report results only for complete, verified groups.

## Public data

| File | Scope |
| --- | --- |
| [dimensions.csv](docs/data/dimensions.csv) | 33 tasks × five capability labels |
| [metrics.csv](docs/data/metrics.csv) | 127 task–measure entries with units, limits where specified and report fields |
| [cases.csv](docs/data/cases.csv) | 688 configurations, 388 distinct physical starts and 116 matched stress cases |
| [MILLI-report.pdf](docs/data/MILLI-report.pdf) | Bilingual guide to the capabilities, task matrix and scoring protocol |

Snapshot `pb-15-20261215.1` covers 36 task–robot combinations. The public materials include the website, selected task checks, configuration metadata and simulation media. The complete simulator, licensed robot models and command archives are outside this release.

## Run locally

Use Python 3.8 or later from the repository root.

```sh
python -m http.server 8080 --bind 127.0.0.1 --directory docs
```

Open [the local site](http://127.0.0.1:8080/). To inspect the M3 stress case and its matched test case, run the following command from the same directory.

```sh
python inspect_case.py 05-ac-s10
```

GitHub Pages serves `main/docs` without a build step or analytics. Three.js, Instrument Sans, IBM Plex Mono, Newsreader and a subset of Noto Serif SC are served locally. License notices are in [docs/vendor](docs/vendor/). See the [editing notes](EDITING.md) for publication checks.

## 中文说明

MILLI 将机器人精细操作分为[安装](https://milli-project.github.io/?lang=zh#capabilities/mounting)、[插接](https://milli-project.github.io/?lang=zh#capabilities/insertion)、[锁紧](https://milli-project.github.io/?lang=zh#capabilities/locking)、[松脱](https://milli-project.github.io/?lang=zh#capabilities/loosening)与[检验](https://milli-project.github.io/?lang=zh#capabilities/inspection)五种能力。基准规定仿真环境、任务目标、可用接口与判据，研究者自行设计求解方法。

[任务矩阵](https://milli-project.github.io/?lang=zh#matrix)展示 15 个工位的 33 项任务。点击圆点可查看对应维度的指标、阈值与报告字段。点击任务名可查看机载图像和用例。一项任务可以涉及多个维度，每个回合在所属组内只统计一次。与安装关联的 23 项任务中有 2 项为准备步骤。中英文指标手册的中文部分从第 4 页开始。
