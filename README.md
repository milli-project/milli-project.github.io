# MILLI

**The last millimeter of robotic assembly.**  
Mounting, Insertion, Locking, Loosening and Inspection

[Project website](https://milli-project.github.io/) · [中文入口](https://milli-project.github.io/?lang=zh) · [Research brief](docs/data/MILLI-report.pdf) · [Data dictionary](DATA.md)

[![MILLI spindle, bearing and retaining ring](docs/assets/share.png)](https://milli-project.github.io/)

MILLI is a simulation benchmark for precision robotic assembly and inspection. It asks whether parts make the intended contacts, whether the gripper releases them cleanly, and whether the assembly stays in place.

## Explore

- [15 workcells](https://milli-project.github.io/#workcells) cover 33 tasks. AC-One appears in every workcell. The Ethernet workcell also includes PiPER, L5 and Panda.
- [Onboard views](https://milli-project.github.io/#workcells/10/0/ac/head) show 46 camera frames from 18 robot and station combinations. The opening bearing assembly is a separate interactive illustration.
- [Evaluation example](https://milli-project.github.io/#evaluation) shows an RJ45 connector that passed retention but failed continuous grip. Inspect the force trace or download the plot data.
- [Protocol](https://milli-project.github.io/#protocol) describes 688 cases, 388 distinct starting states and 116 matched stress comparisons.

The 36 selected fixed-command examples illustrate checks. They do not estimate policy performance. Earlier demonstration videos use other controllers.

## Run locally

Use Python 3.8 or later from the repository root.

```sh
python -m http.server 8080 --bind 127.0.0.1 --directory docs
```

Open [localhost:8080](http://127.0.0.1:8080/). Drag the bearing to rotate it and double-click to reset. Use the assembly slider or arrow keys to step through the motion. Direct file previews use pre-rendered views of the same parts.

Look up a case and any matched condition with

```sh
python inspect_case.py 05-ac-s10
```

## Scope

This repository contains the bilingual website, a research brief, selected metadata, demonstration recordings and a diagnostic plot. The complete simulator, licensed assets and command archives are separate. See [DATA.md](DATA.md) for the table schema and interpretation.

The website is served from `main/docs` by GitHub Pages. It has no build step or analytics. Three.js, Instrument Sans and IBM Plex Mono are served locally. Their notices are in [docs/vendor](docs/vendor/).

## 中文说明

MILLI 是机器人精细装配与检验的仿真基准。通过网站可以查看机载画面、切换任务判据、浏览用例，或检查网线插入时短暂失去夹持的时刻。

各工位的仿真图、固定指令示例与早期控制演示来自不同记录。录制样例不能作为策略排名。完整仿真工程、受许可约束的模型与原始轨迹不随网站发布。
