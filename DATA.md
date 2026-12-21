# MILLI data guide

[Unified task matrix](docs/data/unified.csv) · [Browser catalog](docs/data/unified.js) · [Evaluation protocol](https://github.com/milli-project/MILLI/blob/main/docs/evaluation.md) · [Simulator](https://github.com/milli-project/MILLI)

## Unified task catalog

The catalog covers 93 tasks across 13 robots. All 465 task–robot combinations can be selected in the task filter. The player offers 255 recordings. `scorecard_tasks` counts the 63 Industrial and Everyday tasks evaluated under `milli-63-v4`. The 30 Scientific tasks have separate acceptance tests.

[unified.csv](docs/data/unified.csv) is UTF-8 with a byte order mark. Read it with `encoding="utf-8-sig"` in Python. Each row represents one task.

| Field | Meaning |
| --- | --- |
| `task` | Unique site key, for example `usb-c`, `lens` or `s17` |
| `native_id` | Execution ID, for example `2` or `life/lens`. Preserve this column as text when reading the CSV. |
| `domain` | `industrial` (33 tasks), `everyday` (30 tasks) or `scientific` (30 tasks) |
| `zh`, `en` | Chinese and English task labels |
| `robots` | Space-separated IDs of supported robots. Together the rows contain 465 pairs. |
| `replay_robots` | The subset of robot IDs with a published recording for this task. Together the rows contain 255 pairs. |
| `mounting`, `insertion`, `locking`, `loosening`, `inspection` | A value of 1 means the skill is tested. The column totals are 61, 47, 40, 21 and 34. A task can test multiple skills. |

For scored tasks, the rows in `window.MILLI_UNIFIED.tasks` include `criteria` and `rules`. A criterion groups check keys under a capability. Each rule declares its group, source, requirement, unit, time window and prerequisites. The `group` identifies the measurement owner. The `score_axis` assigns a scored check to one capability. Of 812 public checks, 472 carry points, including 114 terminal checks from quality and verification. An empty axis leaves a check outside the point average. When `credit_evidence` lists keys, a positive score on at least one of them is required for credit. Terminal checks also need a positive direct check on the same skill.

For Industrial tasks, join `siteId` to `task_id` in `dimensions.csv` and `metrics.csv`, or to `task` in `cases.csv`. The URL uses the workcell number (`station`) and zero-based task position (`sub`). Everyday uses the task slug as `siteId`. For example, [USB-C](https://milli-project.github.io/?lang=en#workcells/2/0/ac/head) and [camera lens](https://milli-project.github.io/?lang=en#workcells/everyday/lens/ac) both test insertion and locking.

The catalog records its source commit in `revision`, protocol in `version` and rule digest in `rules_sha256`. Use [tools/export_catalog.py](tools/export_catalog.py) with the matching simulator checkout. Regenerate plans whenever the rule digest changes. Keep the source revision and digest with results, since physical checks can change within a protocol version.

## Scientific acceptance records

The `scientific_revision` identifies the instrument suite. Each `science` object holds the workcell ID, field, instrument, instructions, acceptance conditions and primary measurement. The keys of `criteria` identify capabilities in the suite’s task definitions. Their values are workcell IDs. `rules` is empty because these tasks do not enter the v4 scorecard. Video chapters use zero-based frame indices at 50 fps.

Join [scientific.csv](docs/data/scientific.csv) to the matrix on `task`. The 316 simulated trials include 30 filmed `primary` trials, 30 designated `negative` trials and 256 `other` trials. `episode` identifies a trial. `metric` and `metric_zh` name the primary measurement. Compare `value` with `inclusive_limit` in `unit`. Missing readings leave `value` and `within_limit` blank. `passed` reflects all acceptance conditions. `failed_checks` and `failed_checks_zh` list unmet conditions.

213 trials passed, 49 met the numerical limit but failed other checks, 30 exceeded the limit and 24 lacked a valid reading. The series includes deliberately constructed failures. These counts describe verification cases and do not estimate policy performance.

## Reading a unified result

Open `report.html` or inspect `evaluation.json` under `summary.scorecard.groups[]`. The [report guide](https://github.com/milli-project/MILLI/blob/fb765d3af18dc556b8a6cc06725be84c4993388c/docs/evaluation.md#reading-evaluationjson) describes three complementary results.

- `milli_score` measures the outcomes on a 0–100 scale. [milli.points/3](https://github.com/milli-project/MILLI/blob/fb765d3af18dc556b8a6cc06725be84c4993388c/milli_eval/points.py) gives a passing check 100, measurable shortfalls at most 95 and unreached checks zero. Evidence requirements apply before averaging. Average the checks for each skill, then average the applicable skills for the episode. Average episode scores within a task for `task_score`. For the group score, average each skill across episodes per task, then across its applicable tasks, then across covered skills.
- `functional_rate` gives each task equal weight. Functional success requires the applicable skills, required quality conditions and external verification. A retry within budget is allowed. The final assembly must satisfy the required outcome checks.
- `safety_rate` averages safety compliance across tasks independently. A safety failure or missing safety measurement leaves the functional verdict and earned points unchanged.

Unresolved outcome evidence can withhold the affected results. Simulator diagnostics stay outside the public scorecard. Use matching full-budget plans for comparisons and regenerate plans after rule changes. The [evidence mapping](https://github.com/milli-project/MILLI/blob/fb765d3af18dc556b8a6cc06725be84c4993388c/milli_eval/outcomes.py) and [regression tests](https://github.com/milli-project/MILLI/blob/fb765d3af18dc556b8a6cc06725be84c4993388c/tools/test_points.py) document the scoring conditions.

## Replay sources

The player joins each task to its robot and its video. The 45 Industrial recordings are indexed in [replays.js](docs/data/replays.js). AC-One uses 33 archived simulations from the 583d8ae collection at 30 fps. The head and both wrist streams are aligned by frame. The M3 driving and loosening sequences run at 6× and the full cycle at 12×. The three non-AC-One RJ45 clips use the original 15 fps observer recordings. The other nine single-arm examples use 30 fps head and wrist renders of seed 0 trajectories from b2d6a1a. All six USB examples in this last group seated the plug but failed native contact quality checks. These examples illustrate the operation, independent of a scored policy run.

The archived AC-One recordings illustrate individual simulation runs. The archive does not specify a separate redistribution license for these videos.

## Everyday media archive

The [media notes](docs/everyday/READ-ME.txt) describe the archived replays. The film library has one selected recording for each of 30 tasks on six robots, for 180 recordings. The original six tasks also include onboard images and trial logs. These are examples with their own recording conditions. Use the current catalog for scoring and the archive for inspecting those recordings.

## Industrial v1.0 archive

[Original matrix](docs/data/dimensions.csv) · [Metrics](docs/data/metrics.csv) · [Fixed registry](docs/data/registry.csv) · [Base manifest](docs/data/cases.csv) · [Bilingual guide](docs/data/MILLI-report.pdf)

The following tables describe the Industrial fixed suite, which extends base snapshot `pb-15-20261215.1`. The 33 tasks occupy 15 simulated workcells. These archived capability labels and examples retain their original version. Use [unified.csv](docs/data/unified.csv) to look up present-day capability coverage.

### Read the registry

Use [registry.csv](docs/data/registry.csv) for all 948 records. Filter to `usable=1` for the 934 runnable cases across 45 task–robot combinations and 27 workcell–robot combinations. A runnable case can initialize under its registered conditions. This attribute says nothing about whether a method completes it.

| Scope | Rows | Meaning |
| --- | ---: | --- |
| Base | 688 | 388 initial-state groups, including the paired stress groups |
| Matched | 196 | 49 layouts × four robots across USB-C, USB-A and ICSP |
| Specific | 30 | ICSP cases available on a subset of robots |
| Tolerance | 12 | ICSP limit, tight and roomy variants on four robots |
| Fault | 8 | ICSP missing-pin and bent-pin cases on four robots |
| Unavailable | 14 | Nine view exclusions and five inverse kinematics exclusions |

Do not combine the base and extension splits into one rate. The 388 groups apply only to the base set. The 49 matched layouts each share a fixture placement across embodiments. Treat tolerance and faulty-part cases as related to the corresponding nominal reference. The registry lists eligibility without publishing simulator internals.

- `key` is unique across all tracks. The `base/` prefix precedes the old case ID. Join `base_case` to `cases.csv:key` and group its initial state by `base_start`. The last two fields are blank on extensions.
- `track` is `base`, `usb` or `icsp`. The `station`, `task`, `arm`, `start`, `seed` and `variant` fields identify the assembly condition. `profile` identifies the placement preset and equals `layout` on base cases. For matched layouts use `(track, station, profile, seed)` within `split=matched`.
- `split` retains the original development, validation, test and stress splits on base cases. Extension values are `matched`, `specific`, `tolerance`, `fault` and `unavailable`. A nonempty `paired` points to a registry key. Base stress cases reference a test case. ICSP variants reference a shared nominal case.
- `exclusion` is blank for eligible rows. `view` denotes insufficient visibility, and `ik` denotes no feasible inverse kinematics solution found. Excluded rows have empty `sensors`. Other rows list mounted RGB camera identifiers separated by ` + `. The AC-One list is always `head + left_wrist + right_wrist`. Single-arm robots provide two images.
- `control_hand` records the automatic choice. `available_hands` lists valid control options separated by spaces. `left right` means either separate chain is available on the same fixture. `both` denotes a bimanual action, and `single` is a single-arm robot. Neither field changes with the camera tab. Both are empty for exclusions.

### Match a capability to a task

Each row of `dimensions.csv` describes a versioned task. Join `task_id` to `metrics.csv` on the same field and to `cases.csv` on `task`. The numeric `task_number` is a display index. `station` identifies the workcell. English and Chinese names are in `workcell`, `workcell_zh`, `task` and `task_zh`.

| Binary field | Physical property | Related tasks |
| --- | --- | ---: |
| `mounting` | Support, seating and stability on a datum | 23 |
| `insertion` | Mating, alignment and insertion depth | 19 |
| `locking` | Mechanical engagement and retention | 16 |
| `loosening` | Release of an existing constraint and the resulting state | 4 |
| `inspection` | Probing or verification under a specified load | 8 |

A value of 1 marks an associated capability. With `preparation=1`, the association indicates a preparatory step. The two such rows cover slide extraction and bridge pickup. Both are related to mounting. The original guide distinguishes them with an open circle. The 70 associations overlap across 33 tasks. Column counts describe coverage only.

### Read a physical measure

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

### Score a group

Count a trial once when every required task check is true. Divide the number of passing trials by the full required group size. Report results separately by task version, robot, start type and split. Use complete, verified groups. Match observation and action profiles, camera and sampling settings, language, control rate, action chunk length and time budget. Report simulator state access separately from onboard observations.

For the 116 paired perturbations, keep the case pairs intact. Report both the number of tests that change from pass to fail and the number that change from fail to pass. Capability labels do not create additional trials or a weighted overall score.

### Look up a case

Run this command from the repository root with Python 3.8 or newer. It reads the public CSV files without a simulator or an internet connection.

```sh
python inspect_case.py 05-ac-s10
```

This returns the selected M3 drive case and its matched test case `05-ac-n10`. Both use the same seed and robot. The stress case changes the bore condition. An empty comparisons list means no partner was specified in this release.

Additional examples work with both the full registry and unprefixed base IDs.

```sh
python inspect_case.py base/05-ac-s10 --original
python inspect_case.py usb_c/common/00/l5
python inspect_case.py icsp/centre/01/panda
python inspect_case.py icsp/transfer/00/ac
```

`registry` always contains the full row. `case` and `comparisons` retain the base schema for unprefixed IDs. `same_layout` lists the other three matched embodiments. An `excluded` message explains an unavailable layout. For M3 drive, [m3-instructions.csv](docs/data/m3-instructions.csv) gives the corrected sequence for 20 base cases in two languages. The lookup applies this revision by default. Use `--original` to recover the previous order from the base manifest. The physical checks are unchanged.

### Base cases

The base manifest lists 688 configurations for 36 task and robot combinations. It uses 388 distinct physical starts. Treat matched tests and repeated starts as related observations.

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

### Example records

[examples.csv](docs/data/examples.csv) describes one task at a time. A value of `1` in `ac_strict_example` means the archive has at least one AC-One reference that passed all mandatory checks for that task. This holds for 32 of 33 tasks. The `negative_robot` can differ from AC-One. The `negative_end` values distinguish 29 completed records (`end`), two early stops (`abort`) and two prefixes evaluated separately (`prefix`). The `negative_check` field lists the relevant check names separated by vertical bars. Several tasks can reference the same actions. Treat these as examples, never as independent policy trials.

For a separate [RJ45 diagnostic](docs/data/rj45-example.json), the AC-One executes fixed pose commands from a feeder. At insertion depths from 0 mm inclusive to 11.65 mm exclusive, each finger must maintain a normal force strictly above 0.01 N. One finger lost contact for nine of 31,824 steps, totaling 0.225 ms. The latch and pull checks passed, but the full verdict was false even with a terminal reward of 1. Loss intervals use zero-based physics indices and exclude the end. This example is outside the registered splits. The same nine dips satisfy the [revised grip rule](https://github.com/milli-project/MILLI/blob/main/docs/evaluation.md#contact-repeat-visits-and-dwell-times). The historical verdict describes the earlier evaluator.

The [example image index](docs/data/example-views.json) identifies the USB-C left-wrist comparison and the RJ45 wrist illustration. Both USB-C frames show the same stored pose at 2.475 s. The optional `ac-usb-left-A252b-1` profile uses calibrated surface masks on the moving left fingers. The original remains available. Keep visual profiles separate in comparisons. The RJ45 frame illustrates the approach near the loss of contact. The simulator log supplies the force measurement.

### Images and videos

The gallery contains 87 reset images. All 15 AC-One stations show the head, left wrist and right wrist. The base set contains 51 images for 18 robot–workcell pairs. A set of 27 `*-shared.webp` images shows the same 12 matched cases across four robots for USB-C, USB-A and ICSP. [shared-views.csv](docs/data/shared-views.csv) lists the key, sensor, resolution and digests of each WebP and its original PNG.

[ac-views.csv](docs/data/ac-views.csv) lists 33 new v1.3.0 AC-One frames, including the AC-One subset of the shared index. They cover the first five base workcells, three matched layouts and nine additional `*-right.webp` images. Each group of three comes from a single reset. The alternative right-arm configurations for RJ45, USB-C and USB-A keep the registered object placement and seed. Arm pose, sight line and occlusion can change. In the viewer, switch eyes independently of the control arm. Use the base layout toggle where available. Compare [left control, left wrist](https://milli-project.github.io/?lang=en#workcells/1/0/ac/left_wrist) with [right control, left wrist](https://milli-project.github.io/?lang=en#workcells/1/0/ac/left_wrist/right). Original PNGs are outside this distribution.

The RJ45 contact example shows frame 828 at 4.140 s from the head and both wrists. The historical action chain was on the right. Only the original right wrist image was distributed previously. The two additional images use the recorded state in `witness.npz`. Their source hash, state hash and optical parents are listed in [the diagnostic record](docs/data/rj45-example.json). These three frames are separate from the reset gallery and the scored registry.

The 60 images in `docs/assets/observations/NN-KK.webp` are separate AC-One workcell observations. NN is the two-digit workcell number. KK is a display position from 01 through 04. Select a thumbnail to read its source frame ID. The four views can span multiple runs, tasks or camera poses. Their display order does not establish a timeline. The six separate `stage-0.webp` through `stage-5.webp` stills show a calibration slide sequence, played as discrete keyframes.

The five original demonstration videos are in `docs/assets/films/`. The small previews crop the overlays. Opening a preview shows the complete recording. The USB-C example uses state feedback on AC-One’s left arm. The RJ45 recordings use CEM-14 at handoff. The preview starts and times are for display only. Each video is an independent recording.

## 中文说明

[统一任务矩阵](docs/data/unified.csv)以任务为单位，共 93 行。工业 33 项、日常 30 项、科学 30 项，13 种机器人共支持 465 个任务与机器人组合，其中 255 个组合有回放。`task` 是网页目录中的唯一标识，`native_id` 用于运行任务，`robots` 列出适用机型，`replay_robots` 列出实际收录的回放机型，两列均按空格分隔。安装定位、插接、锁紧、松脱、主动检验分别覆盖 61、47、40、21、34 项任务。

[科学仪器验收记录](docs/data/scientific.csv)通过 `task` 与矩阵关联，包含 316 个回合。`primary` 对应视频。`value` 和 `within_limit` 留空表示没有有效读数。`passed` 综合所有条件，`failed_checks_zh` 给出具体未通过的条件。科学任务独立验收，不参与 v4 计分。

[网页目录](docs/data/unified.js)记录主仓提交、协议版本、规则摘要和各项物理判据。`milli-63-v4` 的 812 条公开判据中，472 条计分。`score_axis` 表示唯一计分归属，`credit_evidence` 列出取分所需的进展证据。`milli.points/3` 在每项能力内先按任务等权汇总回合均分，再按能力等权计算 MILLI 分数。功能成功须通过全部适用的能力判据、必要质量条件和外部验收。功能成功率与安全合规率均按任务等权统计，安全合规与功能判定彼此独立。[日常任务影像](docs/everyday/READ-ME.txt)中的 180 条回放仅用作示例。

### 工业 v1.0 历史数据

以下字段对应 15 个工业工位的固定用例与旧版判据。查询当前能力覆盖范围请使用统一矩阵。

`dimensions.csv` 给出 33 项任务与安装、插接、锁紧、松脱、检验的对应关系。1 代表关联，0 代表无关联。`preparation=1` 表示准备步骤。一个任务可关联多个能力维度，每个回合在所属任务组内只计一次。

`metrics.csv` 包含 127 条任务与指标的对应记录。其中 70 条列出数值条件，34 条列出必须为真的检查，23 条列出记录量。空白阈值表示该表未为该量单列阈值。按 `task_id` 与任务矩阵关联，按 `task_id` 对应 `cases.csv` 中的 `task` 查找用例。

每项任务需通过其版本规定的全部判据。表中列出的指标便于查阅。部分判据需要联合多个信号，或对一整段时间进行检验。任务通过率按任务版本、机器人、起点类型和数据划分分组计算，只比较记录完整且通过复核的组。

v1.0 的 `registry.csv` 登记 948 条配置，覆盖 45 个任务与本体组合。仅 934 条可运行。视野不足的 9 条与未找到可用逆解的 5 条均不计分。扩展集由 49 个共享摆位在四种本体上构成的 196 条配置、30 条本体专项、12 条公差以及 8 条故障件配置组成。扩展集按条件分列。

`examples.csv` 记录每项任务的示例覆盖。32 项有 AC-One 严格正例。网线固定指令示例完成插入与回拉保持，但一根夹指在推进中出现九次单步失力，按原版规则判定失败。最新判据允许这段记录中的短时失力，复现时请核对规则摘要。33 个反例包含 29 条完整记录、2 条中止和 2 条截段重判。此处只报告示例覆盖，无法据此估算策略成功率。

688 条基础配置对应 388 组初态。116 条扰动用例各有一个同种子的测试对照。用例编号的数字前缀对应任务号，工位号见 `station`。端子号、玻片编号等具体目标以对应行的 `instruction` 为准。

本仓库提供展示页面、指标索引、仿真素材及用例配置。仿真工程、机器人模型与控制指令档案见[主仓库](https://github.com/milli-project/MILLI)。

从 v1.3.0 起，686 条可运行的 AC-One 登记用例都向视觉策略提供头部、左腕和右腕。选取观察视角不改变操作臂。`control_hand` 记录自动选择，`available_hands` 记录允许的操作臂。`left right` 表示可任选一臂，`both` 表示双臂协同。初态图与历史过程记录分开显示。旧示范的相机和手臂仅描述那次录制。
