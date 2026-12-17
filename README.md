# MILLI v1.0

**A Benchmark for Fine-Grained Robotic Manipulation**

[**Run the benchmark**](https://github.com/milli-project/MILLI) · [Windows x64](https://github.com/milli-project/MILLI/releases/download/v1.3.0/MILLI-v1.3.0-windows-x64.zip) · [Linux and macOS](https://github.com/milli-project/MILLI/releases/download/v1.3.0/MILLI-v1.3.0-source.zip) · [Project website](https://milli-project.github.io/) · [中文主页](https://milli-project.github.io/?lang=zh) · [Capability and metric guide](docs/data/MILLI-report.pdf) · [Data dictionary](DATA.md)

[![Five MILLI capabilities shown through the robot’s onboard cameras](docs/assets/share.png)](https://milli-project.github.io/)

**15 workcells · 33 tasks · 45 task–robot combinations.** The [public registry](docs/data/registry.csv) contains 934 runnable configurations and 14 documented exclusions. It describes the benchmark and its evaluation conditions. This repository hosts the public website, configuration metadata and illustrative media.

MILLI defines simulated workcells, initial conditions and physical checks for precision assembly and inspection. Researchers choose the policy and control method. The [task matrix](https://milli-project.github.io/#matrix) connects 33 tasks in 15 workcells to five capabilities. Select a circle for the measures, thresholds and report fields. Select the task name to open the workcell.

| Capability | Example from one task version | Related tasks |
| --- | --- | ---: |
| [**M**ounting](https://milli-project.github.io/#capabilities/mounting) | A seated lens must have a radial offset of at most 50 µm. | [23](https://milli-project.github.io/#tasks/mounting) |
| [**I**nsertion](https://milli-project.github.io/#capabilities/insertion) | USB-C insertion depth must differ from the socket reference by less than 0.040 mm. | [19](https://milli-project.github.io/#tasks/insertion) |
| [**L**ocking](https://milli-project.github.io/#capabilities/locking) | The residual angle of an FFC flip lock must be below 3°. | [16](https://milli-project.github.io/#tasks/locking) |
| [**L**oosening](https://milli-project.github.io/#capabilities/loosening) | The M3 screw must remain supported at 6.00 ± 0.15 mm depth after loosening. | [4](https://milli-project.github.io/#tasks/loosening) |
| [**I**nspection](https://milli-project.github.io/#capabilities/inspection) | At each of three gauge sites, valid probe contact must last at least 80 ms. | [8](https://milli-project.github.io/#tasks/inspection) |

Tasks can involve multiple capabilities. Mounting includes two preparation steps marked with open circles. The examples above are individual conditions within their respective tasks. The complete set of required checks determines a trial’s outcome.

**[MILLI Everyday film library](https://milli-project.github.io/everyday/?lang=en#library)** · Explore 180 selected simulation replays across 30 scenes and six robots. Watch a [keycap installation from two angles](https://milli-project.github.io/everyday/?lang=en#library/keycap/ac/split), or [compare six robots pruning a pothos](https://milli-project.github.io/everyday/?lang=en#library/yellow-leaf/ac/compare). The original six tasks retain their onboard views, motion breakdowns and results. Everyday is separate from the v1.0 scores. [Task definitions](https://github.com/milli-project/MILLI/blob/1149261fe2001ab1c94d9d094a2b4ce03121526f/docs/everyday-extension.md) · [Media notes](docs/everyday/READ-ME.txt)

## Explore the benchmark

- Check a fixed AC-One case with [left-arm control](https://milli-project.github.io/?lang=en#workcells/1/0/ac/left_wrist) or [right-arm control](https://milli-project.github.io/?lang=en#workcells/1/0/ac/left_wrist/right). All three cameras stay available.
- Open [the RJ45 task](https://milli-project.github.io/#workcells/1/0/ac/head) to inspect how contact, latch engagement and retention relate to the same task. Switch between AC-One, PiPER, L5 and Panda to see the available onboard cameras.
- Browse the [workcells](https://milli-project.github.io/#workcells) by capability, task or physical measure. AC-One covers all 15 workcells. PiPER, L5 and Panda also support [RJ45](https://milli-project.github.io/#workcells/1/0/piper/head), [USB-C](https://milli-project.github.io/#workcells/2/0/panda/hand_camera), [USB-A](https://milli-project.github.io/#workcells/3/0/l5/head) and [ICSP](https://milli-project.github.io/#workcells/5/0/piper/robotwin_wrist). Compare the same shared layout by changing the robot selector.
- View [simulation footage](https://milli-project.github.io/#environments) and [four robot demonstrations](https://milli-project.github.io/#robots). These recordings illustrate the environments.
- Consult the [evaluation protocol](https://milli-project.github.io/#protocol) before comparing methods. Each trial counts once in its task, robot, start type and split. Report results only for complete, verified groups.

## Public data

| File | Scope |
| --- | --- |
| [dimensions.csv](docs/data/dimensions.csv) | 33 tasks × five capability labels |
| [metrics.csv](docs/data/metrics.csv) | 127 task–measure entries with units, limits where specified and report fields |
| [registry.csv](docs/data/registry.csv) | All 948 configurations with eligibility, pairing onboard sensors and available arms |
| [ac-views.csv](docs/data/ac-views.csv) | 33 AC-One images including both control arms on the same three base connector layouts |
| [shared-views.csv](docs/data/shared-views.csv) | 27 mounted-camera images tied to 12 shared-layout cases across four robots |
| [examples.csv](docs/data/examples.csv) | Strict AC-One example coverage and negative example type for each task |
| [m3-instructions.csv](docs/data/m3-instructions.csv) | Revised English and Chinese operation order for 20 M3 drive cases |
| [cases.csv](docs/data/cases.csv) | 688 base cases, 388 initial-state groups and 116 paired stress cases |
| [MILLI-report.pdf](docs/data/MILLI-report.pdf) | Bilingual guide to the capabilities, task matrix and scoring protocol |

The base snapshot `pb-15-20261215.1` remains available. The v1.0 extensions add 196 cases on 49 shared layouts, 30 robot-specific cases, 12 tolerance cases and eight faulty-part cases. All 14 exclusions are recorded separately. Neither exclusions nor demonstrations enter a method’s denominator.

A [fixed-command RJ45 example](docs/data/rj45-example.json) shows why insertion depth alone is insufficient. The plug held under a pull. One finger lost contact during insertion and the episode failed one of seven checks. The [USB-C wrist comparison](https://milli-project.github.io/#workcells/2/0/ac/left_wrist) uses one recorded pose and two finger finishes. Neither example estimates policy performance.

The [MILLI repository](https://github.com/milli-project/MILLI) contains the CPU simulator, model files, reference commands, camera recorder and scoring tools. See the [Windows setup](https://github.com/milli-project/MILLI/blob/main/docs/windows.md) and [Linux and macOS setup](https://github.com/milli-project/MILLI/blob/main/docs/platforms.md) for the first example.

## Preview the website locally

Use Python 3.8 or later from the repository root.

```sh
python -m http.server 8080 --bind 127.0.0.1 --directory docs
```

Open [the local site](http://127.0.0.1:8080/). To inspect the M3 stress case and its matched test case, run the following command from the same directory.

```sh
python inspect_case.py 05-ac-s10
python inspect_case.py usb_c/common/00/piper
python inspect_case.py icsp/centre/01/panda/tight
python inspect_case.py icsp/transfer/00/ac
```

Use `--original` on a base case to see the archived instruction. The examples above cover a paired stress case, a shared layout, a tolerance variant and an excluded layout.

GitHub Pages serves `main/docs` without a build step or analytics. Three.js, Instrument Sans, IBM Plex Mono, Newsreader and a subset of Noto Serif SC are served locally. License notices are in [docs/vendor](docs/vendor/). See the [editing notes](EDITING.md) for publication checks.

## 中文说明

[**MILLI Everyday 精细操作影像库**](https://milli-project.github.io/everyday/?lang=zh#library)收录了 30 个生活场景、6 种机器人各一条仿真回放，共 180 条。可以[从两个视角看键帽安装](https://milli-project.github.io/everyday/?lang=zh#library/keycap/ac/split)，也可以[对比六种机器人怎样摘掉绿萝黄叶](https://milli-project.github.io/everyday/?lang=zh#library/yellow-leaf/ac/compare)。原版六项仍可查看机载画面、动作拆解和逐项结果。生活任务与 v1.0 分开记录。[任务定义与图纸来源](https://github.com/milli-project/MILLI/blob/1149261fe2001ab1c94d9d094a2b4ce03121526f/docs/everyday-extension.zh-CN.md) · [影像说明](docs/everyday/READ-ME.txt)

[v1.0 登记表](docs/data/registry.csv)覆盖 15 个工位、33 项任务和 45 个任务与本体组合。948 条配置中有 934 条可运行，9 条因视野不足、5 条因未找到可用逆解而排除。688 条基础配置对应 388 组初态。246 条扩展配置单独统计。AC-One 覆盖全部任务，网线、USB-C、USB-A 和 ICSP 排针还支持 PiPER、L5、Panda。

[Windows 原生安装与运行](https://github.com/milli-project/MILLI/blob/main/docs/windows.zh-CN.md)支持使用预编译包或在本机从源码构建。[Linux 和 macOS 安装指南](https://github.com/milli-project/MILLI/blob/main/docs/platforms.zh-CN.md)涵盖 Linux x86-64、ARM64、Apple 芯片和 Intel Mac。

在[工位页面](https://milli-project.github.io/?lang=zh#workcells/2/0/ac/head)可以切换机器人视角。[仿真仓库和中文指南](https://github.com/milli-project/MILLI/blob/main/README.zh-CN.md)提供源码、机器人模型、相机采集、计分工具与参考动作。

MILLI 将机器人精细操作分为[安装](https://milli-project.github.io/?lang=zh#capabilities/mounting)、[插接](https://milli-project.github.io/?lang=zh#capabilities/insertion)、[锁紧](https://milli-project.github.io/?lang=zh#capabilities/locking)、[松脱](https://milli-project.github.io/?lang=zh#capabilities/loosening)与[检验](https://milli-project.github.io/?lang=zh#capabilities/inspection)五种能力。基准规定仿真环境、任务目标、可用接口与判据，研究者自行设计求解方法。

[任务矩阵](https://milli-project.github.io/?lang=zh#matrix)展示 15 个工位的 33 项任务。点击圆点可查看对应维度的指标、阈值与报告字段。点击任务名可查看机载图像和用例。一项任务可以涉及多个维度，每个回合在所属组内只统计一次。与安装关联的 23 项任务中有 2 项为准备步骤。中英文指标手册的中文部分从第 4 页开始。
