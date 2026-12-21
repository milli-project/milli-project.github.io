"""Public bilingual labels for failed checks in Scientific episode records."""

# IDs such as angle, proof and tilt have different meanings in different cells.
# Keep the original labels alongside the translations to catch protocol drift.
_SHARED = {"hold": ("final stability", "终态稳定保持")}
_CHECKS = {
    "S01": {
        "travel_range": ("rim travel", "轮缘转动行程"),
        "unilateral_shoulder": ("two-sided grip over the detent shoulder", "越肩期间的双面夹持"),
        "no_loaded_shoulder": ("crossing the shoulder under load", "带载越过槽肩"),
        "missing_detents": ("detent count", "分度卡位次数"),
        "phase_light_or_latch": ("filter alignment, clear aperture and hold", "片位、通光与保持"),
    },
    "S02": {
        "sample/axis_or_gap": ("sample alignment and clearance", "样片光轴与净空"),
        "sample/both_seats_and_shoes": ("sample support and clamping at both ends", "样片双端支承与压紧"),
        "reference/bilateral_order": ("reference contact sequence", "参照片双侧接触次序"),
        "reference/axis_or_gap": ("reference alignment and clearance", "参照片光轴与净空"),
        "reference/both_seats_and_shoes": ("reference support and clamping at both ends", "参照片双端支承与压紧"),
        "reference/open_spring": ("reference spring opening", "参照片弹簧张开"),
    },
    "S03": {
        "active_inspection": ("active verification", "主动复核"),
        "lost_lock": ("lock retention", "锁紧保持"),
        "no_retightening": ("retightening", "再次锁紧"),
        "no_proof": ("load test after locking", "锁紧后试载"),
    },
    "S04": {"no_reverse": ("reverse adjustment", "回调动作")},
    "S05": {
        "exit_or_alignment": ("beam exit position and alignment", "出射位置与光路对准"),
        "both_mirrors_in_order": ("reflection order", "双镜反射顺序"),
    },
    "S06": {
        "no_peak_return": ("return to best focus", "回到最佳焦点"),
        "ruling_contrast": ("stripe contrast", "线栅对比度"),
    },
    "S07": {
        "missing_second_grasp": ("second grasp", "第二次抓取"),
        "index_lock": ("nosepiece detent", "转换器卡位"),
    },
    "S08": {
        "anchor": ("reference line position", "基准线定位"),
        "angle": ("reticle angle", "刻线角度"),
    },
    "S09": {
        "incomplete_turn": ("full rotation", "完整旋转行程"),
        "quadrants": ("quadrant coverage", "象限覆盖"),
        "drift": ("radial drift", "径向漂移"),
        "missed_adjustment": ("centering adjustment", "调心动作"),
    },
    "S10": {
        "diameter": ("field diaphragm diameter", "视场光阑直径"),
        "escaped": ("linkage travel limits", "联动机构限位"),
        "uncoupled": ("linkage engagement", "机构啮合"),
        "no_closed_view": ("observation with diaphragm narrowed", "收小光阑后的观测"),
        "sequence": ("adjustment order", "调节顺序"),
        "clipped": ("field edge clearance", "视野边缘裁切"),
    },
    "S11": {
        "two_seatings": ("two separate contacts", "两次落座"),
        "repeat_or_zero": ("repeatability and zero", "重复性与零点"),
        "first_read": ("first reading", "首次读数"),
        "missing_zero": ("zero adjustment", "调零动作"),
        "preload": ("plunger preload", "测杆预压"),
    },
    "S12": {
        "no_reset": ("reset before measurement", "测前复位"),
        "unsupported_readout": ("reading under measurement conditions", "测量状态下读数"),
        "measurement_force": ("measuring force", "测量力"),
    },
    "S13": {
        "land": ("contact point", "测头落点"),
        "near_hole": ("clearance from nearby holes", "邻孔净空"),
        "no_second_lift": ("second lift", "第二次提起"),
        "withdrawal": ("sheet removal", "退出动作"),
        "zero_check": ("zero recheck", "零位复测"),
    },
    "S14": {
        "quadrants": ("contact across quadrants", "接触象限"),
        "tilt": ("probe tilt", "探头倾角"),
        "mark": ("calibration mark", "校验标记"),
        "count": ("valid contact count", "有效落点数"),
        "zone": ("target zone", "定位区域"),
        "drag": ("probe drag", "探头拖移"),
    },
    "S15": {
        "zero": ("zeroing on the datum", "基准面校零"),
        "sequence": ("measurement order", "测量顺序"),
    },
    "S16": {
        "wrong_pad1": ("second probe contact point", "第二支表笔接触点"),
        "overlap": ("simultaneous probe contact", "两支表笔同时有效接触"),
        "radius0": ("first probe radial position", "第一支表笔落点半径"),
    },
    "S17": {
        "proof": ("pull test after release", "脱手试拉"),
        "traversal": ("hook path and sequence", "穿钩路径与次序"),
        "escaped": ("wire retention", "线桥保持"),
        "movement": ("slip during pull test", "试拉滑移"),
    },
    "S18": {
        "missed_openlow": ("low clip opening", "低端夹张开动作"),
        "unseatedlow": ("low clip seating", "低端夹落座"),
        "unseatedhigh": ("high clip seating", "高端夹落座"),
        "four_contacts": ("four independent contacts", "四个独立接触点"),
    },
    "S19": {
        "open_circuit": ("circuit continuity", "电路接通"),
        "null": ("bridge balance", "电桥平衡"),
        "two_sides": ("sampling on both sides of zero", "零点两侧取样"),
        "position": ("sliding contact position", "滑片位置"),
    },
    "S20": {
        "shallow": ("tool insertion depth", "工具插入深度"),
        "no_drive": ("trimmer drive", "调节传动"),
        "waveform": ("waveform quality and cycle count", "波形质量与周期数"),
        "level": ("signal amplitude", "信号幅值"),
        "no_pickup": ("tool pickup", "取出调节工具"),
        "withdrawal": ("tool withdrawal", "工具退出"),
    },
    "S21": {
        "middle": ("load point centering", "加载点居中"),
        "support": ("support on both sides", "两侧支承"),
        "span": ("support span", "支承跨距"),
        "lock/far": ("far support lock", "远侧锁紧"),
        "preload/far": ("far support preload", "远侧预压"),
        "seized": ("roller rotation", "支承转动"),
        "overhang": ("end overhang", "端部伸出量"),
    },
    "S22": {
        "guide/upper": ("upper guide", "上端导向"),
        "guide/lower": ("lower guide", "下端导向"),
        "lateral": ("lateral centering", "横向居中"),
        "seating": ("seating at both ends", "双端落座"),
        "proof": ("load test after clamping", "装夹后试载"),
        "seat/lower": ("lower end seating", "下端落座"),
        "slip": ("slip under test load", "试载滑移"),
        "depth": ("insertion depth", "插入深度"),
        "tilt": ("specimen tilt", "试片倾角"),
    },
    "S23": {
        "lane": ("lateral scan error", "扫查轨迹横向偏差"),
        "coverage": ("valid scan coverage", "有效扫查覆盖率"),
        **{f"window/{i}": (f"scan window {i+1}", f"第 {i+1} 个扫查窗口") for i in range(7)},
        "tilt": ("probe tilt", "探头倾斜"),
        "exit": ("contact at exit", "出口处有效接触"),
        "lift": ("loss of contact during scan", "中途离面时长"),
        "short": ("scan length", "扫查行程"),
        "raised": ("lift at end of scan", "终点抬起"),
    },
    "S24": {
        "alignment": ("position and orientation", "位置与方向"),
        "feed": ("feed control", "进给控制"),
        "overrun": ("overshoot", "超程"),
        "onset": ("slip onset detection", "起滑识别"),
    },
    "S25": {
        "overshoot_first": ("first load overshoot", "首段载荷过冲"),
        "center": ("spring center offset", "弹簧中心偏差"),
        "two": ("2 N hold", "2 N 稳定段"),
        "four": ("4 N hold", "4 N 稳定段"),
        "unload": ("unloading", "卸载"),
    },
    "S26": {
        "nonsole_contact": ("contact outside the base of the weight", "砝码底面以外的接触"),
        "excess_seating_depth": ("seating depth", "落座压入量"),
        "five_distinct_landings": ("five distinct placements", "五处独立落点"),
        "contact_after_last_release": ("contact after final release", "最终释放后的接触"),
    },
    "S27": {
        "mass_error": ("reading error", "示值偏差"),
        "balance": ("beam balance", "横梁平衡"),
        "seat/hundred": ("100 g rider seating", "百克游码卡位"),
        "seat/ten": ("10 g rider seating", "十克游码卡位"),
        "hold/fine": ("fine rider stability", "微调游码保持"),
        "fine": ("fine rider position", "微调位置"),
    },
    "S28": {
        "height": ("photogate height", "光电门高度"),
        "lock": ("gate lock", "锁定"),
        "drift": ("position drift", "位置漂移"),
        "angle": ("pendulum angle", "摆角"),
        "speed": ("crossing speed", "过门速度"),
        "passes": ("crossing count", "过门次数"),
        "alternate": ("alternating directions", "交替经过"),
        "clear": ("collision-free passage", "无碰通过"),
    },
    "S29": {
        "matching": ("difference in radii", "对向半径差"),
        "target": ("target radius", "目标半径"),
        "screw/south": ("south locking screw", "南侧锁紧螺钉"),
        "screw/north": ("north locking screw", "北侧锁紧螺钉"),
        "preload": ("preload during rotation", "旋转期间预紧"),
        "slip": ("weight slip", "配重滑移"),
        "flick": ("spin and release", "拨动释放"),
        "turn": ("unidirectional half-turn", "同向扫过半圈"),
    },
    "S30": {
        "attitude": ("platform orientation", "台面姿态"),
        "bubble": ("bubble position", "气泡位置"),
        "turned/right": ("right foot rotation", "右侧调平脚转动"),
    },
}


def failed_checks(row: dict) -> list[str]:
    """Translate checks in report order, preserving the original Chinese text."""
    ids, original = row["判据标识"], row["未满足的条件"]
    if not ids and not original:
        return ["", ""]
    labels = {**_SHARED, **_CHECKS[row["任务"]]}
    checks = [labels[key] for key in ids.split("|")]
    # A single check may contain its own enumeration, so join before comparing.
    if "、".join(zh for _, zh in checks) != original:
        raise ValueError(f"Check labels changed for {row['回合']}")
    en = " · ".join(label for label, _ in checks)
    return [en[:1].upper() + en[1:], original]
