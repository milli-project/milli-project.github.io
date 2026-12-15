# MILLI data guide

[Case manifest](docs/data/cases.csv) · [Example index](docs/data/examples.csv) · [Plot data](docs/data/contact.csv) · [Research brief](docs/data/MILLI-report.pdf)

## Look up a case

Run this command from the repository root with Python 3.8 or newer. It only reads the local CSV.

```sh
python inspect_case.py 05-ac-s10
```

This returns the selected M3 drive case and its matched test case `05-ac-n10`. Both use the same seed and robot. The stress case changes the bore condition. An empty comparisons list means no partner was specified in this release.

## Cases

The manifest lists 688 configurations for 36 task and robot combinations. It uses 388 distinct physical starts. Treat matched tests and repeated starts as related observations.

| Field | Meaning |
| --- | --- |
| key | Stable case identifier. Its numeric prefix denotes a task number, which can differ from the workcell number. |
| station | Workcell number, 1 through 15 |
| task | Versioned task ID |
| arm | Robot ID. The values are ac for AC-One, piper for PiPER, l5 for L5, and panda for Panda. |
| start | Initial condition. The feed profile starts from a holder. The handoff profile starts with a tool in hand. |
| seed | Initialization seed |
| split | Development, validation, test, or paired stress |
| layout | Layout identifier from the simulator |
| variant | Mechanical or assembly condition, retained as its original ID |
| paired | For a stress case, the corresponding test case ID |
| primary | Whether the task is the main task of its workcell |
| seconds | Episode time limit in seconds |
| dt_us | Simulation step in microseconds. This differs from the command interval. |
| instruction | The original Chinese instruction for that configuration |

Some tasks share a reset. All case labels are visible. The website uses shorter bilingual summaries.

## Images and videos

The 46 camera images in `docs/assets/cameras/` show resets of the 18 available robot–workcell combinations. Multiple camera views for one combination share the reset. An onboard view can use an original or a simulated robot-mounted camera, as described in the protocol.

The 60 images in `docs/assets/observations/NN-KK.webp` are separate AC-One workcell observations. NN is the two-digit workcell number. KK is a display position from 01 through 04. Select a thumbnail to read its source frame ID. The four views can span multiple runs, tasks or camera poses. Their display order does not establish a timeline. The six separate `stage-0.webp` through `stage-5.webp` stills show a calibration slide sequence, played as discrete keyframes.

The five original demonstration videos are in `docs/assets/films/`. The small previews crop the overlays. Opening a preview shows the complete recording. The USB-C example uses state feedback on AC-One’s left arm. The RJ45 recordings use CEM-14 at handoff. The preview starts and times are for display only. The four videos are independent recordings.

## Example records

There is one selected, fixed-command example per task and robot combination. These 36 examples illustrate the checks. They cannot support policy rankings or statistical comparisons. The columns describe the controller mode, observation profile, command count, sampling rate, action representation, duration, and outcome. `strict` refers to all required task checks. `retained` is a separate physical outcome. A connector can stay in place even if the strict check fails.

## Contact trace

The plot uses a separate, left-arm RJ45 diagnostic. Each row represents 25 microseconds of motion. Time is in seconds since episode start. Insertion depth is measured in millimeters, and the lower of the two contact forces is measured in newtons. The final field flags samples at or below 0.01 N. The website plots both extremes within each display column. The data retain all 24,622 samples.

Group consecutive flagged samples in CSV order. The 317 flagged samples form 83 groups totaling 7.925 ms. The longest is interval 42, with 21 samples starting at 3.977075 s. Duration is the number of flagged samples multiplied by 25 µs. The pink band in the interval view marks the selected group. A red mark along the axis indicates a violation. The [interval link](https://milli-project.github.io/#evaluation/42) uses one-based indices.

A separate open-loop control is summarized in the brief. Each workcell reused its command sequence from four development starts. Of 60 replays, 36 stopped early and 24 completed the command sequence. None passed every check. The counts refer to that control specifically.

## 范围和使用方法

在仓库根目录执行上面的 Python 命令，即可按用例编号查找配置和配对对照。用例编号的数字前缀对应任务号，工位号请看 station。数据表中的 arm 表示机器人，dt_us 表示仿真步长。控制频率由具体方法单独设定。

688 条配置对应 388 个不同的物理初态。116 条扰动用例各有一个同种子的测试对照。统计时需保留配对关系，并考虑不同子任务共享初态的情况。

36 条固定指令示例经过筛选，不能用来推算策略成功率。接触力曲线另取一条左臂插网线的诊断记录。每个样本间隔 25 微秒，展示两指中较小的接触力。图表数据保留全部 24,622 个采样点。

重置画面与过程图分开归档。每个工位的 4 张过程图可能来自不同回合。标定玻片的 6 张关键帧为单独的一组记录。网线视频、固定指令对照和左臂诊断来自不同实验。

此仓库提供展示页面和精选数据。完整仿真工程、机器人模型、控制指令序列与内部运行环境不随网站分发。
