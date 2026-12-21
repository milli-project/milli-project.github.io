"""Build the Scientific catalog from the delivery's primary episodes and clean videos."""

import csv
import json
from pathlib import Path
from typing import NamedTuple


_FIELDS = {
    "光路与调整": "Optics",
    "显微成像": "Microscopy",
    "精密尺寸": "Dimensional metrology",
    "电子测量": "Electronics",
    "材料试验": "Materials testing",
    "力学与称量": "Mechanics and weighing",
}
_UNITS = {"deg": "°", "um": "µm"}


class _Copy(NamedTuple):
    title: str
    instrument: str
    metric: str
    instruction: tuple[str, str]
    acceptance: tuple[str, str]
    chapters: str


# Keys are the stable task slugs. Each English chapter corresponds to one cue
# in video.json, including repeated views and the final verification shot.
_COPY = {
    "index-filter-wheel": _Copy(
        "Index a filter wheel", "Edmund Optics 56-658", "Aperture center offset",
        ("Turn the wheel two clicks to bring the next filter onto the optical axis.",
         "将六位滤光轮拨过两档，让下一片滤光片对准光轴。"),
        ("After release, keep the detent loaded, angular error ≤ 0.5° and clear radius ≥ 11 mm for 300 ms.",
         "撤手后保持定位珠受压、角度误差 ≤ 0.5°、通光净半径 ≥ 11 mm，持续 300 ms。"),
        "Read position|Leave viewing position|Approach rim|Advance one click|Release into detent|"
        "Regrip|Advance second click|Withdraw|Check both views|Verify filter",
    ),
    "seat-reference-pair": _Copy(
        "Load a dual-beam spectrophotometer", "Agilent Cary 5000", "Frame seating gap",
        ("Slide the sample and reference frames past the spring clips into their respective slots.",
         "依次将样品框和参比框压过弹片，插入各自的槽位并贴合挡肩。"),
        ("Both frames must stay seated in the correct slots with tilt ≤ 0.5° and beam clearance ≥ 0.50 mm for 300 ms after release.",
         "撤手后两框须在各自槽内同时保持倾角 ≤ 0.5°、束边净空 ≥ 0.50 mm，持续 300 ms。"),
        "Approach holder|Grip sample frame|Align with sample slot|Deflect clips|Seat on stops|"
        "Move to reference|Lift reference frame|Insert reference|Release and check|Verify both slots",
    ),
    "lock-optical-post": _Copy(
        "Set and lock an optical post", "Newport VPH-3", "Optical axis height error",
        ("Support the arm, release the brake, adjust the post height and lock it again.",
         "托住横臂，松开制动，调节立柱高度后重新锁紧。"),
        ("Keep azimuth error ≤ 0.5°. With both grippers clear, slip must stay ≤ 0.10 mm under 1 N for 200 ms. Hold steady for 300 ms after unloading.",
         "方位误差 ≤ 0.5°。双手撤离后承受 1 N 试载 200 ms，滑移 ≤ 0.10 mm，卸载后稳定 300 ms。"),
        "Approach with both arms|Support arm|Approach knob|Grip brake knob|Release brake|"
        "Set height|Restore preload|Release knob|Withdraw both arms|Check position|Read target after loading",
    ),
    "null-polarizer": _Copy(
        "Find polarizer extinction", "PASCO EX-5543A", "Crossing angle error",
        ("Turn the analyzer past the detector minimum, then reverse to find the darkest setting.",
         "转动检偏器越过探测器读数最低点，再反向微调至消光位置。"),
        ("After release, keep baseline-corrected transmission ≤ 0.0004 and angular speed < 0.25°/s for 300 ms.",
         "撤手后，扣除基线的透射比须 ≤ 0.0004，角速度绝对值 < 0.25°/s，持续 300 ms。"),
        "Approach analyzer|Grip rim|Rotate analyzer|Read detector|Fine-tune angle|Verify extinction",
    ),
    "walk-two-mirrors": _Copy(
        "Align two steering mirrors", "openUC2 45° kinematic mirror mount", "Maximum beam offset",
        ("Adjust the yaw and pitch of both mirrors to steer the beam through the near and far apertures.",
         "分别微调两面反射镜的偏航和俯仰角，使光束依次穿过近孔和远孔。"),
        ("After two reflections the full beam must clear both apertures and reach the detector for 500 ms after release.",
         "光束经两次反射后，须完整穿过两孔并到达接收面，撤手后保持 500 ms。"),
        "Read near target|Read far target|Prepare mirror A|Approach yaw control|Adjust A yaw|"
        "Change controls|Adjust A pitch|Recheck near target|Recheck far target|Move to mirror B|"
        "Approach adjuster|Adjust B yaw|Switch to pitch|Adjust B pitch|Check both targets|"
        "Withdraw|Final near reading|Final far reading|Verify beam arrival",
    ),
    "focus-optical-bench": _Copy(
        "Focus a lens on an optical bench", "PASCO OS-8459", "Image plane error",
        ("Slide the lens past peak stripe contrast and move back in small steps to focus the image.",
         "沿光具座移动透镜，越过条纹对比度峰值后小步回调至清晰成像。"),
        ("Hold for 400 ms at the specified conjugate with decentering ≤ 1 mm, stripe contrast ≥ 0.90 and transmission ≥ 0.70.",
         "放大率须符合指定共轭支路，偏心 ≤ 1 mm、条纹对比度 ≥ 0.90、通光比 ≥ 0.70，保持 400 ms。"),
        "Check bench|Grip carriage|Read position|Compare stripes|Fine-tune focus|Release and check",
    ),
    "refocus-objective": _Copy(
        "Switch objectives and refocus", "Nikon ECLIPSE Ei", "Objective indexing error",
        ("Center the target at low magnification, switch to high power and bring the target back into focus.",
         "在低倍下对中环靶，转动转换器切换至高倍物镜，再微调焦距。"),
        ("Avoid contact with the slide. At high power, hold the offset ≤ 22.5 µm and sharpness ≥ 0.90 for 350 ms after release.",
         "物镜不得碰片。高倍下偏心 ≤ 22.5 µm、清晰度 ≥ 0.90，撤手后保持 350 ms。"),
        "Check low power|Center horizontally|Read ring target|Approach Y control|Center vertically|"
        "Check low-power view|Grip nosepiece|Switch objectives|Check high-power view|Approach fine focus|"
        "Adjust focus|Compare sharpness|Reduce step size|Check working distance|Verify focus",
    ),
    "align-reticle": _Copy(
        "Align an eyepiece reticle", "Nikon CFI 10XCM", "Anchor position error",
        ("Rotate the eyepiece reticle, then translate the stage micrometer to align the zero and far marks.",
         "先旋转目镜分划环，再平移台尺，使零线和远端刻线分别对齐。"),
        ("Both anchors must stay aligned within 3 µm, with angle error ≤ 0.2° and 10.00 ± 0.12 µm per division for 400 ms after release.",
         "两锚点偏差各 ≤ 3 µm，夹角 ≤ 0.2°，每格 10.00 ± 0.12 µm，松手后保持 400 ms。"),
        "Approach reticle|Check angle|Rotate reticle|Check alignment|Adjust vertically|"
        "Read first crossing|Reposition|Adjust horizontally|Release and read",
    ),
    "center-polar-stage": _Copy(
        "Center a rotating microscope stage", "Nikon LV100N POL LED", "Peak radial drift",
        ("Center the objective and specimen, then track the same mark through a full turn of the stage.",
         "调节物镜和试片架使标记居中，再将旋台同向转动一周，跟踪同一标记。"),
        ("Keep the mark visible through 359–361° of one-way rotation without further adjustment. End below 0.25°/s for 300 ms.",
         "复核时不得再调心，须同向转过 359–361°，标记始终可见。结束时角速度 < 0.25°/s，稳定 300 ms。"),
        "Find mark|Rotate stage|Watch specimen|Trace offset|Regrip|Turn halfway|Compare opposite views|"
        "Approach controls|Turn first screw|Check first axis|Approach second screw|Turn second screw|"
        "Check objective center|Move holder|Check lateral shift|Switch sides|Center specimen|Record start|"
        "Check quadrant 1|Watch stage|Read first position|Check quadrant 2|Pass halfway|Read second position|"
        "Check quadrant 3|Track drift|Reset gripper|Complete turn|Release and check",
    ),
    "align-kohler": _Copy(
        "Set up Köhler illumination", "Nikon ECLIPSE Si", "Offset as a share of field diameter",
        ("Close down the field diaphragm, focus and center its image, then open it just beyond the field of view.",
         "收小视场光阑，调节聚光镜，使光阑像边缘清晰且居中，再将光阑开至略大于视场。"),
        ("Release for 200 ms after centering. Keep edge blur ≤ 2% and the diaphragm diameter at 102–105% of the field diameter with no clipping for 400 ms.",
         "缩孔居中后脱手 200 ms。边缘模糊 ≤ 2%，光阑终径为视场直径的 102%–105%，保持无遮挡 400 ms。"),
        "Check optical path|Close diaphragm|Inspect condenser|Read edge|Approach lift control|"
        "Focus edge|Compare sharpness|Approach first control|Center horizontally|Check offset|"
        "Approach second control|Center vertically|Check small aperture|Open diaphragm|Watch field edge|"
        "Release and check",
    ),
    "dial-zero": _Copy(
        "Zero a dial indicator", "Mitutoyo 2046A", "Travel difference between contacts",
        ("Insert the gauge block, zero the dial bezel and lift and reseat the tip to check repeatability.",
         "送入量块，转动表圈校零，再将测头完全提离后重新落座，复核重复性。"),
        ("Preload by 0.5–1.5 mm. Each contact must last ≥ 120 ms. After release the pointer must return within 1.8° of zero for 300 ms.",
         "预压行程 0.5–1.5 mm，两次接触各 ≥ 120 ms。撤手后指针须再次回到零线 1.8° 以内并保持 300 ms。"),
        "Approach lift knob|Lift tip|Prepare feed|Insert block|Retract slide|Seat tip|Prepare reading|"
        "Locate zero and pointer|Adjust bezel|Release and read|Adjust again|Check residual error|"
        "Fine-tune bezel|Release and check|Return to lift knob|Lift again|Reseat tip|Withdraw|"
        "Check zero|Verify repeatability",
    ),
    "micrometer-od": _Copy(
        "Measure a bearing with a micrometer", "Mitutoyo 103-137", "Diameter error",
        ("Steady the outer ring and advance the spindle until the ratchet slips, then read the outside diameter.",
         "扶正轴承外圈，推进测杆直至棘轮越齿，读取轴承外径。"),
        ("Keep 5–10 N on each side and skew ≤ 1°. Hold steady for 200 ms with support and another 200 ms after release.",
         "两侧测力各为 5–10 N，偏斜 ≤ 1°。扶持读数时和完全撤手后各稳定 200 ms。"),
        "Check micrometer|Approach ratchet|Grip ratchet|Read initial value|Move to bearing|"
        "Steady ring|Advance spindle|Let ratchet slip|Read diameter|Withdraw right arm|"
        "Release ring|Check seating",
    ),
    "thickness-gauge": _Copy(
        "Measure sheet thickness", "Mitutoyo 7301", "Thickness error",
        ("Lift the gauge contact, insert the sheet, read its thickness and remove it to verify zero.",
         "抬起测头，插入试片后放下测头读数，再抽出试片复核零位。"),
        ("Read for ≥ 250 ms with upper contact force ≤ 1.4 N and variation ≤ 0.01 mm. Hold zero for 200 ms after removing the sheet.",
         "读数须持续 ≥ 250 ms，上砧压力 ≤ 1.4 N，波动 ≤ 0.01 mm。抽出试片后复零并保持 200 ms。"),
        "Approach gauge|Check zero|Press lift lever|Insert sheet|Release lever|Read thickness|"
        "Lift again|Remove sheet|Lower contact|Verify zero|Withdraw",
    ),
    "coating-probe": _Copy(
        "Check a coating thickness probe", "Elcometer 456 · T456CF1S", "Probe face tilt",
        ("Take five readings in the prescribed order, lifting the probe between points before returning it to its stand.",
         "按指定顺序完成五次测量，逐点提起探头再落下，最后放回支座。"),
        ("Lift ≥ 2 mm between points. Keep position error ≤ 0.50 mm and slip ≤ 0.10 mm per contact. Leave the probe seated for 220 ms.",
         "测点间抬离 ≥ 2 mm，落点偏差 ≤ 0.50 mm，单次接触滑移 ≤ 0.10 mm，归座后保持 220 ms。"),
        "Approach probe|Grip probe|Move to foil|Touch point 1|Check contact|Move to point 2|"
        "Touch point 2|Lift clear|Touch point 3|Check lift|Touch point 4|Return to foil|"
        "Touch point 5|Finish readings|Return to stand|Seat probe|Verify sequence",
    ),
    "height-step": _Copy(
        "Measure a step with a height gauge", "Mitutoyo 192-130", "Step height error",
        ("Zero the gauge on the datum, measure the step and return to the datum to check closure.",
         "在基准面同时按下双键复零，测量台阶高度后返回基准面，核对回程读数。"),
        ("Hold each of the three contacts for 200 ms. Keep return error ≤ 0.02 mm and base lift ≤ 0.05 mm.",
         "三次落座各保持 200 ms，回程闭合差 ≤ 0.02 mm，底座抬离 ≤ 0.05 mm。"),
        "Approach gauge|Grip handwheel|Approach datum|Touch datum|Read initial value|Move to reset keys|"
        "Press both keys|Check zero|Return to handwheel|Lift tip|Check clearance|Slide base|Check position|"
        "Regrip wheel|Watch counter|Touch step|Read height|Lift tip|Approach slide control|Return to datum|"
        "Check clearance|Lower tip|Watch zero|Touch datum again|Verify return reading",
    ),
    "dual-probe": _Copy(
        "Place two multimeter probes", "Fluke TP175", "Maximum radial error across both tips",
        ("Touch the red and black probes to their assigned pads together, check continuity and return both probes.",
         "将红、黑表笔分别对准指定焊盘，同时接触并核对导通，再将两支表笔放回支架。"),
        ("Keep each tip at 0.10–1.00 N with slip ≤ 0.15 mm. Overlap contacts for ≥ 250 ms and keep both probes seated for 220 ms on return.",
         "每针压力 0.10–1.00 N、滑移 ≤ 0.15 mm，两针接触重叠 ≥ 250 ms，归座后稳定 220 ms。"),
        "Approach board|Grip red probe|Position red probe|Align first pad|Approach black probe|"
        "Grip black probe|Align arms|Check tips|Touch first pad|Touch second pad|Check continuity|"
        "Lift both probes|Return black probe|Release black probe|Return red probe|Release red probe|Verify open circuit",
    ),
    "probe-hook": _Copy(
        "Attach an oscilloscope probe hook", "Keysight N2843A", "Wire slip in hook",
        ("Open the probe hook, pass it under the wire bridge and let the spring close around the wire.",
         "打开探钩，从线桥下方穿过，使导线进入钩喉，再让弹簧回扣。"),
        ("Avoid adjacent wires. Release for ≥ 250 ms, apply 0.10 N for ≥ 100 ms and hold steady for a final 250 ms.",
         "不得碰到邻桥。脱手 ≥ 250 ms 后承受 0.10 N 试拉至少 100 ms，终态稳定 250 ms。"),
        "Approach probe|Secure body|Approach sleeve|Secure sleeve|Expose hook|Pass wire bridge|"
        "Seat wire|Close hook|Release both grips|Withdraw|Check capture|Pull test",
    ),
    "kelvin-clip": _Copy(
        "Connect four-wire Kelvin clips", "Keysight 16089B", "Clip slip",
        ("Fit both Kelvin clips to their posts so each current and sense contact engages separately.",
         "将高、低端开尔文夹分别夹到端柱上，使送流和取样触点分别接通。"),
        ("Each contact must carry > 0.028 N with clip angle < 4°. Avoid the bypass and keep all four contacts stable for 300 ms after release.",
         "四路压力各 > 0.028 N，夹头角度 < 4°，不得误碰旁路。撤手后四路共同稳定 300 ms。"),
        "Approach high clip|Align handle|Open jaws|Lift from stand|Align with post|Check contacts|"
        "Release high clip|Check first pair|Move to low side|Approach black clip|Open low clip|"
        "Transfer clip|Align with low post|Close jaws|Check all contacts|Release and check",
    ),
    "bridge-null": _Copy(
        "Balance a slide-wire bridge", "IIT Roorkee metre bridge", "Axial position error",
        ("Probe both sides of the balance point and use opposite needle deflections to locate the closed-circuit null.",
         "在平衡点两侧试触，根据指针的反向偏转逐步定位闭路零点。"),
        ("Confirm opposite deflections > 0.7° on each side. Maintain contact for 300 ms at ≤ 2% of full scale and speed < 1.5 mm/s.",
         "两侧反向偏转幅度须各 > 0.7°。闭路偏转 ≤ 满量程的 2%，移速 < 1.5 mm/s，稳定接触 300 ms。"),
        "Check open-circuit zero|Grip contact|Check grip|Move to first point|First touch|Lift contact|"
        "Cross to other side|Second touch|Check reversal|Find midpoint|Third touch|Check swing|"
        "Move to balance|Make contact|Check closed-circuit null",
    ),
    "probe-compensation": _Copy(
        "Compensate an oscilloscope probe", "Keysight N2843A", "Tool tip offset",
        ("Seat the tool in the trimmer slot and adjust it using feedback from the square wave.",
         "将调节刀对准微调槽并插入，根据方波反馈调整探头补偿。"),
        ("For 250 ms after withdrawal, capture ≥ 5 full cycles with overshoot and plateau error each ≤ 2% and angular drift ≤ 0.5°.",
         "退刀后连续 250 ms 内须有至少五个完整周期，过冲和平台误差各 ≤ 2%，回转漂移 ≤ 0.5°。"),
        "Check square wave|Approach tool|Grip tool|Approach compensator|Lower to guide|Align visually|"
        "Engage slot|First feedback|Second feedback|Withdraw tool|Verify waveform",
    ),
    "flexure-span": _Copy(
        "Load a three-point bend fixture", "Instron 2810-182", "Midspan offset",
        ("Unlock and position both roller supports, lock them again and lower the specimen onto the rollers.",
         "依次松开两端支座，调好跨距并重新锁紧，再将试条垂直放到双辊上。"),
        ("For 300 ms, keep span error ≤ 0.50 mm, end offset ≤ 1 mm, yaw ≤ 1° and roller spacing drift ≤ 0.10 mm.",
         "跨距误差 ≤ 0.50 mm，端部偏差 ≤ 1 mm，偏航 ≤ 1°，辊距漂移 ≤ 0.10 mm，稳定 300 ms。"),
        "Set span|Approach near support|Unload lock|Adjust near support|Relock|Check baseline|"
        "Move to far support|Unlock|Adjust far support|Lock span|Move to rack|Approach specimen|"
        "Grip specimen|Clear rail|Lower specimen|Check contact|Load both rollers|Verify seating",
    ),
    "tensile-grip": _Copy(
        "Clamp a tensile specimen", "Instron 2710-111", "Grip center error",
        ("Align the specimen with both grips, tighten the upper and lower jaws and release for an axial pull test.",
         "将试片对准上下夹头，依次锁紧两端钳口，撤手后进行轴向试拉。"),
        ("Keep depth error ≤ 0.50 mm and tilt ≤ 0.50°. Limit slip to 0.10 mm under 1 N for 300 ms, then hold steady unloaded for 300 ms.",
         "深度误差 ≤ 0.50 mm，倾角 ≤ 0.50°。承受 1 N 试拉 300 ms，滑移 ≤ 0.10 mm，卸载后保持 300 ms。"),
        "Check grips|Inspect specimen|Grip gauge section|Lift from tray|Insert specimen|Check marks|"
        "Hold specimen|Align upper knob|Grip upper knob|Advance upper jaw|Check upper grip|"
        "Retract right arm|Switch grips|Approach lower knob|Lock lower end|Check lower grip|"
        "Withdraw right arm|Release specimen|Axial pull test",
    ),
    "eddy-slide": _Copy(
        "Scan a fastener row with an eddy current probe", "Evident LTW2018-1", "Lateral scan error",
        ("Seat both probe shoes and scan the seven fasteners in order while keeping both shoes in contact.",
         "将探头双靴贴合板面，沿同一排依次扫过七个紧固件中心，保持两侧受压。"),
        ("Keep tilt and heading error each ≤ 1° and pressure gaps ≤ 10 ms. Cover ≥ 98% of the path with all seven windows valid.",
         "倾角和航向偏差各 ≤ 1°，掉压间隔 ≤ 10 ms，扫查覆盖率 ≥ 98%，七个窗口均须有效。"),
        "Select row|Approach probe|Check grip|Lift from stand|Move to start|Approach surface|"
        "Seat both shoes|Begin scan|Read probe|Pass midpoint|Reach row end|Pass end mark|Lift probe|Verify coverage",
    ),
    "tilt-onset": _Copy(
        "Detect the onset of sliding", "Matest A122-10", "Slip angle overshoot",
        ("Place the upper block on the test surface, raise the incline slowly and stop when the block starts to slide.",
         "将上试块放在试验面上，缓慢抬高斜面，在试块开始滑动时停止进给。"),
        ("Tilt at 0.20–1.00°/s. Sliding starts at ≥ 2 mm/s sustained for 50 ms. Hold the final angle within ±0.05° for 300 ms.",
         "以 0.20–1.00°/s 进给。相对速度 ≥ 2 mm/s 且持续 50 ms 才认定起滑。停角在 ±0.05° 内稳定 300 ms。"),
        "Prepare tilt test|Approach block|Grip block|Move over stage|Align block|Release block|"
        "Read initial offset|Approach crank|Grip crank|Start tilting|Check lift|Slow down|"
        "Track angle|Fine-tune tilt|Detect sliding|Stop tilting|Verify angle",
    ),
    "spring-load": _Copy(
        "Compress a spring at two loads", "Mark-10 ES30", "Absolute load error",
        ("Center the spring between the platens, hold each target load in turn and unload to zero.",
         "将弹簧居中放在压盘之间，依次加载至两档目标值并保载，最后卸载归零。"),
        ("Hold each load ≥ 300 ms with peaks ≤ 2.30 N and ≤ 4.30 N respectively and offset ≤ 0.50 mm. After separation, hold ≤ 0.05 N for 200 ms.",
         "两档各保持 ≥ 300 ms，峰值分别 ≤ 2.30 N 和 ≤ 4.30 N，偏心 ≤ 0.50 mm。分离后示值 ≤ 0.05 N，保持 200 ms。"),
        "Set loads|Approach spring|Grip coil|Lift from base|Approach platen|Center spring|Check seating|"
        "Check initial gap|Approach handwheel|Check direction|Grip handle|Turn wheel|Check drive|"
        "Contact end coil|Apply first load|Hold low load|Apply second load|Watch coils|Approach high load|"
        "Hold high load|Reverse wheel|Unload to zero|Check separation|Finish test",
    ),
    "balance-corners": _Copy(
        "Check a balance at five positions", "Hubbard–Pearce digital scale", "Maximum placement error",
        ("Weigh the same mass at the center and four corners of the pan without returning it to the table.",
         "将同一枚砝码依次放在秤盘中心和四个角位称量，途中不得放回桌面。"),
        ("At each position, hold 100.0 ± 0.5 g for 400 ms with tilt ≤ 1° and speed ≤ 0.20 mm/s.",
         "五处示值均须为 100.0 ± 0.5 g，倾角 ≤ 1°、速度 ≤ 0.20 mm/s，各稳定 400 ms。"),
        "Locate mass|Grip mass|Move to center|Weigh at center|Move to corner 1|Weigh at corner 1|"
        "Move to corner 2|Weigh at corner 2|Move to corner 3|Weigh at corner 3|Move to corner 4|"
        "Weigh at corner 4|Lift clear|Verify all positions",
    ),
    "triple-beam": _Copy(
        "Balance a triple-beam scale", "OHAUS 750-S0", "Pointer distance from zero",
        ("Seat the two coarse riders in their notches, then slide the fine rider to bring the pointer to zero.",
         "将两枚粗游码分别落入定位槽，再移动细游码使指针对准零线。"),
        ("Keep reading error ≤ 0.10 g and beam speed ≤ 0.20°/s. Maintain balance for 500 ms after release with no unintended contacts.",
         "读数误差 ≤ 0.10 g，梁速 ≤ 0.20°/s。游码和秤盘均无异常接触，脱手平衡 500 ms。"),
        "Inspect balance|Find 100 g rider|Lift clear|Move rider|Lower into notch|Check seating|"
        "Check pan|Read pointer|Approach 10 g rider|Set coarse value|First trial|Watch reversal|"
        "Confirm overshoot|Lift rider|Back three notches|Second trial|Compare deflections|Narrow range|"
        "Lift again|Third trial|Check notch|Watch reversal|Select lower bound|Back one notch|"
        "Set coarse riders|Watch swing|Switch to fine beam|Grip fine rider|Slide rider|Release rider|"
        "Read offset|Choose direction|Regrip fine rider|Fine-tune|Read smallest division|Check balance|Sum readings",
    ),
    "pendulum-gate": _Copy(
        "Align a pendulum photogate", "PASCO ME-9506 · ME-8752", "Offset at gate crossing",
        ("Set and lock the gate height, draw the bob back to 10° and release it through the beam.",
         "调好光电门高度并锁紧，将摆锤拉到 10° 附近后静止释放，让它往返穿过光束。"),
        ("Release at 10° ± 0.5° and ≤ 1°/s. Record four complete crossings in alternating directions, then keep the beam clear for ≥ 100 ms.",
         "释放角为 10° ± 0.5°，速度 ≤ 1°/s。连续四次完整过门且方向交替，最后一次离开后光路畅通 ≥ 100 ms。"),
        "Check pendulum|Read offset|Grip adjuster|Set gate height|Lock slide|Check beam|Verify height|"
        "Approach bob|Grip bob|Draw back|Release at rest|First swing cycle|Second swing cycle",
    ),
    "inertia-radii": _Copy(
        "Balance a rotor with two weights", "PASCO ME-3420", "Difference in radii",
        ("Support the rod while positioning and locking each weight, then spin the rotor and let it turn freely.",
         "扶住杆端，依次调整并锁紧两侧配重，再拨动横杆，松手让转子自由转动。"),
        ("Keep each radius within 0.50 mm of its target and slip ≤ 0.20 mm. After release, the rotor must turn ≥ 180° in one direction.",
         "两侧半径与各自目标的误差均 ≤ 0.50 mm，滑移 ≤ 0.20 mm。完全离手后须同向自由转过至少 180°。"),
        "Check rotor|Locate weights|Support rod|Align first weight|Grip adjuster|Slide outward|"
        "Close clamp|Release adjuster|Switch roles|Transfer support|Hold rod|Approach second weight|"
        "Align second weight|Slide inward|Lock second weight|Withdraw arms|Check radii|Verify locks|"
        "Regrip rod|Spin rotor|Release rotor|Check clearance|Read result",
    ),
    "balance-level": _Copy(
        "Level an analytical balance", "Sartorius CPA series", "Maximum base tilt",
        ("Alternate between the two leveling feet to center the bubble while keeping all three feet loaded.",
         "交替转动左右调平脚，使气泡居中，全程保持三个支脚受力。"),
        ("Turn each adjuster > 5°. After release, keep bubble offset ≤ 0.30 mm and bubble speed ≤ 0.25 mm/s for 500 ms.",
         "两只调平脚各转动 > 5°。撤手后气泡偏心 ≤ 0.30 mm、泡心速度 ≤ 0.25 mm/s，持续 500 ms。"),
        "Inspect balance|Read offset|Check supports|Approach left foot|Grip square head|Turn left foot|"
        "Withdraw|First reading|Move to right foot|Grip right foot|Turn right foot|Check load|"
        "Second reading|Reposition|Regrip left foot|Adjust left foot|Watch settling|Third reading|"
        "Switch sides|Fine-tune right foot|Finish adjustment|Withdraw gripper|Check bubble|"
        "Compare camera readings|Verify level",
    ),
}


def _report(path):
    with path.open(encoding="utf-8-sig", newline="") as stream:
        return list(csv.DictReader(stream))


def export_scientific(root: Path) -> list[dict]:
    """Read public task metadata and the recorded primary pass for each cell."""
    registry = root / "MILLI/engine/milli_scientific/tasks.json"
    tasks = json.loads(registry.read_text(encoding="utf-8"))
    matrix = _report(root / "reports/matrix.csv")
    primary = [r for r in _report(root / "reports/episodes.csv") if r["角色"] == "primary"]
    cells = {r["任务"]: r for r in matrix}
    episodes = {r["任务"]: r for r in primary}
    ids = {f"S{i:02d}" for i in range(1, len(_COPY) + 1)}
    if not (len(tasks) == len(matrix) == len(primary) == len(ids)
            and {f"S{t['id']:02d}" for t in tasks} == cells.keys() == episodes.keys() == ids
            and {t["slug"] for t in tasks} == _COPY.keys()):
        raise ValueError("Scientific registry, matrix and primary episodes must cover the same tasks")

    rows = []
    for task in sorted(tasks, key=lambda t: t["id"]):
        sid = f"S{task['id']:02d}"
        cell, episode, copy = cells[sid], episodes[sid], _COPY[task["slug"]]
        video = json.loads((root / "cells" / sid / "video.json").read_text(encoding="utf-8"))
        if not (video["task"] == sid and video["case"] == cell["主回合"] == episode["回合"]
                and cell["操作"] == task["name"] == episode["操作"]
                and cell["主项"] == episode["指标"] and cell["单位"] == episode["单位"]
                and float(cell["主值"]) == float(episode["数值"])
                and float(cell["上限（含）"]) == float(episode["上限（含）"])
                and episode["是否通过"] == "1"):
            raise ValueError(f"{sid} has inconsistent primary episode data")

        frames = video["clean"]["frames"]
        cues = video["chapters"]
        labels = copy.chapters.split("|")
        starts = [cue[0] for cue in cues]
        if not (len(labels) == len(cues) and starts and starts[0] == 0
                and starts == sorted(set(starts)) and starts[-1] < frames):
            raise ValueError(f"{sid} has inconsistent clean video chapters")
        field = cell["实验室"]
        rows.append({
            "task": sid.lower(),
            "native_id": "scientific/" + task["slug"],
            "domain": "scientific",
            "en": copy.title,
            "zh": cell["操作"],
            "robots": [episode["机器人模型"]],
            "replay_robots": [episode["机器人模型"]],
            "criteria": dict.fromkeys(task["axes"], sid),
            "rules": [],
            "science": {
                "id": sid,
                "field": [_FIELDS[field], field],
                "instrument": copy.instrument,
                "instruction": list(copy.instruction),
                "acceptance": list(copy.acceptance),
                "metric": [copy.metric, cell["主项"]],
                "value": float(cell["主值"]),
                "limit": float(cell["上限（含）"]),
                "unit": _UNITS.get(cell["单位"], cell["单位"]),
                "frames": frames,
                "chapters": [[cue[0], label, cue[2]] for cue, label in zip(cues, labels)],
            },
        })
    return rows
