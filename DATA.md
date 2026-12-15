# MILLI data guide

[Task matrix](docs/data/dimensions.csv) · [Task metrics](docs/data/metrics.csv) · [Case manifest](docs/data/cases.csv) · [Bilingual guide](docs/data/MILLI-report.pdf)

Snapshot `pb-15-20261215.1` contains 33 tasks in 15 simulated workcells. MILLI specifies the task, the information available to the robot and the checks for a pass. A researcher chooses how to produce the actions.

## Match a capability to a task

Each row of `dimensions.csv` describes a versioned task. Join `task_id` to `metrics.csv` on the same field and to `cases.csv` on `task`. The numeric `task_number` is a display index. `station` identifies the workcell. English and Chinese names are in `workcell`, `workcell_zh`, `task` and `task_zh`.

| Binary field | Physical property | Related tasks |
| --- | --- | ---: |
| `mounting` | Support, seating and stability on a datum | 23 |
| `insertion` | Mating, alignment and insertion depth | 19 |
| `locking` | Mechanical engagement and retention | 16 |
| `loosening` | Release of an existing constraint and the resulting state | 4 |
| `inspection` | Probing or verification under a specified load | 8 |

A value of 1 marks an associated capability. With `preparation=1`, the association indicates a preparatory step. The two such rows cover slide extraction and bridge pickup. Both are related to mounting. The matrix distinguishes them with an open circle. The 70 associations overlap across 33 tasks. Column counts describe coverage only.

## Read a physical measure

The 127 rows in `metrics.csv` map tasks to selected measures. Each row provides the versioned task ID, station, snapshot and these fields.

| Field | Interpretation |
| --- | --- |
| `dimension`, `dimension_zh` | Capability in English and Chinese |
| `metric`, `metric_zh` | Meaning of the measurement or condition |
| `unit` | Physical unit or `bool` for a required check |
| `limit` | A numerical condition in the indicated unit, `true` for a required check, or blank for a reported quantity |
| `report_field` | Associated field relative to `metrics.detail` in the evaluation report |
| `check` | Exact key in `metrics.detail.checks`, including any dots inside the key |

Of these entries, 70 specify a numerical condition, 34 indicate required Boolean checks and 23 identify quantities with no standalone threshold in the table. Bounds apply only to the corresponding task version. The same physical measure can appear in several tasks.

For ordinary report fields, a dot denotes nesting and `[]` denotes each entry in a list. After the prefix `checks.`, the remainder is a single key. For example, `checks.transport.engaged` addresses `checks["transport.engaged"]`.

A field can contain an endpoint or a range used in a larger check. For USB-C, compare the depth extrema in `depth_range_mm` to `depth_target_mm` in the socket frame. The absolute error must be below 0.040 mm. For lens seating, use the magnitude of the height error and check the seating interval. A single terminal reading cannot establish a whole interval. The task evaluator also checks contacts, ordering, release and stability where specified.

## Score a group

Count a trial once when every required task check is true. Divide the number of passing trials by the full required group size. Report results separately by task version, robot, start type and split. Use complete, verified groups. Match observation and action profiles, camera and sampling settings, language, control rate, action chunk length and time budget. Report simulator state access separately from onboard observations.

For the 116 paired perturbations, keep the case pairs intact. Report both the number of tests that change from pass to fail and the number that change from fail to pass. Capability labels do not create additional trials or a weighted overall score.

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

## 中文说明

`dimensions.csv` 给出 33 项任务与安装、插接、锁紧、松脱、检验的对应关系。1 代表关联，0 代表无关联。`preparation=1` 表示准备步骤。一个任务可关联多个能力维度，每个回合在所属任务组内只计一次。

`metrics.csv` 包含 127 条任务与指标的对应记录。其中 70 条列出数值条件，34 条列出必须为真的检查，23 条列出记录量。空白阈值表示该表未为该量单列阈值。按 `task_id` 与任务矩阵关联，按 `task_id` 对应 `cases.csv` 中的 `task` 查找用例。

每项任务需通过其版本规定的全部判据。表中列出的指标便于查阅。部分判据需要联合多个信号，或对一整段时间进行检验。任务通过率按任务版本、机器人、起点类型和数据划分分组计算，只比较记录完整且通过复核的组。

688 条配置对应 388 个物理初态。116 条扰动用例各有一个同种子的测试对照。用例编号的数字前缀对应任务号，工位号见 `station`。端子号、玻片编号等具体目标以对应行的 `instruction` 为准。

本仓库提供展示页面、指标索引、仿真素材及用例配置。完整仿真工程、机器人模型与控制指令档案未随本次公开资料分发。
