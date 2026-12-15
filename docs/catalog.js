// Task objectives for this project page. The released case manifest retains each original instruction.
window.MILLI_CATALOG=[
  null,
  ["RJ45 Ethernet cable","RJ45 网线","The current version checks eight contacts, latch rebound and retention under a test pull. It also requires continuous two-finger contact during insertion.","当前版本分别检查八路触点、锁舌回弹和回拉保持，另有一项推进阶段双指连续接触的过程判据。",[["industrial.rj45.port5/v1","Connect port 5","接入 5 号口","The blue cable is connected to port 5. The gripper is clear and neighboring cables remain undisturbed.","蓝色网线接入交换机 5 号口，夹爪撤离，邻近线缆保持原位。"]]],
  ["USB-C power","USB-C 供电","The plug must reach the specified depth, clear the shield springs correctly and stay seated after release.","检查插深、屏蔽弹片与接触区的相对位置，以及撤离后的保持。",[["electronics.power.type_c/v2","Power the board","连接板端电源","The USB-C plug stays seated in the board’s power jack with the required contacts engaged.","USB-C 插头在板端电源座内保持到位，指定触点接通。"]]],
  ["USB-A instrument port","USB-A 仪器接线","A shallow insertion may reach the contacts. Check the tongue, rear stop and retention separately.","浅插也可能碰到触点。分别检查舌片接触、后座以及松手后是否保持。",[["instrument.daq.type_a/v1","Connect the instrument","连接采集仪","The USB-A plug is fully seated in the instrument’s USB HOST port. The dial and adjacent connectors remain clear.","USB-A 插头在仪器的 USB HOST 口内到位，旋钮和相邻接口不受干扰。"]]],
  ["M3 screw and hex key","M3 螺钉与扳手","The screw must support itself at half depth. Driving and loosening use the L-shaped hex key. Only the full cycle runs all stages without a reset.","半插时螺钉需自行支承，旋入与反拧都使用 L 型内六角扳手。完整装拆任务中途不重置。",[["mechanical.m3.half/v1","Half insertion","半插","The screw supports itself at half depth with the gripper withdrawn.","螺钉停在半插深度，松爪撤离后能自行支承。"],["mechanical.m3.drive/v1","Drive","拧紧","The screw head bears a sustained load after the hex key is withdrawn.","螺钉旋至目标深度，内六角扳手退出后螺钉头持续承载。"],["mechanical.m3.undo/v1","Loosen","反拧","The screw is backed out to half depth and remains supported after the tool is removed.","螺钉反拧至半插深度，工具撤离后仍能自行支承。"],["mechanical.m3.store/v1","Return parts","归位","The screw and hex key are stable in their respective holders after release.","螺钉与内六角扳手分别归位，释放后在各自料座内保持稳定。"],["mechanical.m3.cycle/v1","Full cycle","完整装拆","The same screw completes insertion, tightening and loosening in one episode. The tool and screw end in their holders.","同一螺钉在一个回合内完成插入、拧紧和反拧，螺钉与工具最终分别归位。"]]],
  ["ICSP pin header","ICSP 排针","Measure protrusion on all six pins and verify that the plastic spacer sits flush against the board.","逐根核对六根针的穿出长度，再检查塑料底座是否贴合电路板。",[["electronics.uno.icsp/v1","Seat all six pins","六针穿孔","All six pins pass through the intended ICSP holes. The spacer sits flush against the circuit board.","六根排针逐一穿过对应的 ICSP 孔，塑料底座与电路板贴合。"]]],
  ["FFC flip lock","FFC 翻盖排线","Check insertion depth, skew, latch closure and retention under a light pull.","分别检查插入深度、偏斜、翻盖锁紧以及轻拉后的保持。",[["electronics.ffc.flip_lock/v2","Lock a ribbon cable","锁紧排线","The ribbon cable is seated, correctly oriented and held by the closed latch under a test pull.","排线朝向正确并插入到位，翻盖闭合，回拉后仍保持锁止。"]]],
  ["M.2 storage module","M.2 存储模组","Verify contact, support and locking. Watch for springback when both hands withdraw.","核对接触区、落座和锁止，检查两手撤离后的回弹。",[["electronics.storage.m2_2280/v2","Mount an M.2 2280","安装存储模组","The M.2 module is engaged in the keyed connector and secured to the standoff by the tail retainer.","M.2 模组与防呆接口正确配合，尾部锁扣将模组固定在支柱上。"]]],
  ["DIN rail relay","DIN 导轨继电器","Verify both hooks, clearance from adjacent parts and retention after the pull test.","检查上下两处约束、邻位干涉和拉验后的保持。",[["cabinet.relay.ns35/v3","Mount relay K05","安装 K05 继电器","Relay K05 is seated on the rail. Both hooks retain it under the specified test load.","K05 继电器在导轨目标位置落座，上下挂钩在规定载荷下保持啮合。"]]],
  ["Spring terminal","弹簧端子","The clamp must hold the metal ferrule at the assigned terminal and withstand a pull.","夹持点需落在指定端子的金属段，回拉后仍能保持。",[["cabinet.terminal.wire/v2","Connect a ferrule","端子接线","The ferrule from W7 is held at the terminal specified by the case and remains engaged under a pull.","W7 的管形端头接入用例指定的 X2 端子，回拉后保持接通。"],["cabinet.terminal.service/v2","Connect and disconnect","接入与拆线","The assigned terminal passes the connection test. The released ferrule ends back in W7.","指定端子完成接线与回拉验证，解锁后的端头稳定归位至 W7。"]]],
  ["Bearing and circlip","轴承与挡圈","The 20 mm bore and 19.972 mm journal leave 14 µm of nominal radial clearance. Check full engagement of the ring and retention under axial load.","轴承内径 20 毫米，轴径 19.972 毫米，标称单边间隙为 14 微米。检查挡圈整周入槽及轴向保持。",[["machine.spindle.prove/v2","Seat, lock and pull","落座、锁止与拉验","The bearing and circlip resist the specified axial test load. The bearing returns to its seat.","轴承与挡圈在规定轴向载荷下保持装配状态，卸载后轴承重新落座。"],["machine.spindle.seat/v2","Seat the bearing","轴承落座","The bearing is seated on the spindle shoulder and carries its own weight without gripper support.","轴承在立轴轴肩上落座，撤爪后由轴肩稳定支承。"],["machine.spindle.retain/v2","Fit the circlip","安装挡圈","The bearing is seated and the circlip remains in the spindle groove after tool withdrawal.","轴承落座，工具退出后挡圈仍完整嵌入立轴环槽。"]]],
  ["Piston O-ring","活塞 O 形圈","Inspect the entire groove after tool withdrawal. The benchmark measures seating and does not test for leaks.","工具撤离后逐段检查整圈入槽和保持。此任务未进行密封性试验。",[["hydraulics.seal.install/v2","Install the seal","装入环槽","The O-ring fully occupies the piston groove without excessive strain or external support.","O 形圈完整落入活塞环槽，应变符合规定，撤去外部支承后保持在位。"],["hydraulics.seal.transfer/v2","Transfer to cone","转移到导锥","The O-ring remains on the guide cone without being pressed into the groove.","O 形圈稳定停留在导锥上，尚未压入环槽。"],["hydraulics.seal.offset/v1","Offset installation","偏置装配","The seal is seated around the complete groove from the specified offset start.","从规定的偏置初态开始，密封圈沿整周落入环槽。"]]],
  ["Lens and retaining ring","镜片与压圈","Keep clear of the optical surface. The full task checks thread engagement and preload at six contacts.","避开光学通光区。完整任务还会核对压圈螺纹啮合与六点预载。",[["optics.lens.retain/v1","Mount and preload","安装与预紧","The lens rests on three supports and the threaded retaining ring preloads all six contact points.","镜片在三个支点上落座，螺纹压圈在六个接触点形成预紧。"],["optics.lens.seat/v1","Seat the lens","镜片落座","The lens sits flat face down on all three supports. The retaining ring stays in its holder.","镜片平面朝下并在三个支点上落座，压圈留在原料座内。"]]],
  ["Wiring harness","线束走线","Evaluate routing, bend limits, clip occupancy and retention in the pull test.","检查路径顺序、局部弯折、各扣状态和拉验后的保持。",[["panel.branch.pull/v1","Route and pull","走线与拉验","Harness B03 follows the specified route and stays in place after a pull test on clip K3.","B03 线束按规定路径布置，通过 K3 拉验后保持在位。"],["panel.branch.retain/v1","Secure three clips","固定三扣","All three clips retain harness B03. The moulded end rests at the assigned location.","三个卡扣均固定住 B03 线束，包胶端位于指定位置。"],["panel.branch.ordered/v1","Route in order","按顺序走线","Harness B03 is routed through K1, K2 and K3 in that order, with its end parked.","B03 线束按 K1、K2、K3 的顺序入扣，包胶端停在指定位置。"]]],
  ["Calibration slide","标定玻片","Check the slide identity, single-piece grasp, stage supports and return slot. Avoid the patterned surface.","核对片号、单片抓取、载台支承与归位槽，避免触碰刻度面。",[["metrology.slide.cycle/v2","Load and return","上片与归还","The requested calibration slide is aligned and held on the stage, then returned to its own slot.","用例指定的标定玻片在载台上靠齐并夹稳，再回到原槽。"],["metrology.slide.extract/v2","Extract one slide","单片取出","Only the requested slide leaves the tray. It remains steady above its original slot.","单独取出指定玻片，并在原槽上方稳定保持。"],["metrology.slide.seat/v2","Place on stage","放入载台","The requested slide rests on the stage datum with its scale protected.","指定玻片在载台上靠齐基准并由载台支承，刻度面不受接触。"],["metrology.slide.guided/v2","Guide under clamp","压夹导入","The slide enters the guide while the spring clamp is open and stays aligned when the clamp closes.","指定玻片在弹簧夹开启时进入导轨，闭夹后仍与基准对齐。"]]],
  ["Two-pin gauge","双销检具","Check support at all three points, pin contact, probe position and dwell time.","检查三处支承、孔销接触、测头位置和停留时间。",[["metrology.bridge.inspect/v1","Seat and probe","定位与触测","The bridge is supported on both locators. All three inspection sites are probed in the required order.","桥板双销定位并稳定支承，三个测点按规定顺序完成触测。"],["metrology.bridge.lift/v1","Lift the bridge","提起桥板","The bridge is clear of the feeder and held steady above it.","桥板脱离料座，并在料座上方稳定保持。"],["metrology.bridge.first/v1","Engage the tall pin","套入长销","The tall pin engages its bore while the other bore remains clear of the short pin.","第一个孔与长销配合，另一个孔仍与短销分离。"],["metrology.bridge.seat/v1","Seat on both pins","双销落座","Both locating pins engage their bores and all three supports carry load after release.","两根定位销与对应孔配合，松手后三处支点共同承载桥板。"]]]
];
window.MILLI_CHECKS={
  "mechanical.m3.half/v1": [
    "The screw must support itself at about 6 mm after gripper withdrawal.",
    "松爪撤离后，螺钉应停在约 6 毫米深处并自行支承。"
  ],
  "mechanical.m3.drive/v1": [
    "Verify that the head bears the load and the hex key comes out cleanly.",
    "检查螺钉头持续承载，扳手能顺利退出。"
  ],
  "mechanical.m3.undo/v1": [
    "Stop at half depth. Check the screw after the key withdraws.",
    "反拧至半深，拔出扳手后检查螺钉是否仍保持在位。"
  ],
  "mechanical.m3.store/v1": [
    "Verify that the tool and screw remain in their respective holders after release.",
    "松爪撤离后，核对扳手和螺钉是否分别留在各自的料座。"
  ],
  "cabinet.terminal.service/v2": [
    "Check retention before pressing the release button, then verify the return to W7.",
    "按下解锁按钮前先完成回拉验证，最后核对端头是否回到 W7。"
  ],
  "machine.spindle.seat/v2": [
    "The bearing must rest on the shoulder when both grippers withdraw.",
    "两手撤离后，检查轴承是否稳定落在轴肩上。"
  ],
  "machine.spindle.retain/v2": [
    "Check that the bearing is seated and the circlip stays in its groove after the pins withdraw.",
    "拔出两根钳针后，核对轴承落座和挡圈整周入槽。"
  ],
  "hydraulics.seal.transfer/v2": [
    "The ring must remain on the cone after release, clear of the groove.",
    "松手撤离后胶圈应留在导锥上，尚未进入环槽。"
  ],
  "optics.lens.seat/v1": [
    "Check all three supports and avoid contact with the clear aperture. Leave the ring in its holder.",
    "检查三点支承和通光区的接触情况，压圈应留在料座。"
  ],
  "panel.branch.retain/v1": [
    "All three clips must hold the wire. Check the parked end and the cable bends.",
    "检查三扣是否都夹住线缆，再核对包胶端的停放位置与弯折情况。"
  ],
  "panel.branch.ordered/v1": [
    "Check the engagement sequence K1, K2, K3 and the final position of the cable end.",
    "核对 K1、K2、K3 的扣入顺序以及线缆末端的停放位置。"
  ],
  "metrology.slide.extract/v2": [
    "The target slide is identified by each case. Check the grip after lifting and clearance from nearby slides.",
    "按用例核对目标片号，检查提升后是否持稳以及邻片是否受到干扰。"
  ],
  "metrology.slide.seat/v2": [
    "Check alignment to the stage datum and support after release. Keep the scale clear.",
    "检查松手后载台的支承与基准对齐情况，避免接触刻度面。"
  ],
  "metrology.slide.guided/v2": [
    "Check the open-clamp entry, alignment and retention of the requested slide.",
    "核对弹簧夹开启时的导入条件、基准对齐和闭合后的保持。"
  ],
  "metrology.bridge.lift/v1": [
    "Check that the bridge clears the feeder and stays steady between the fingers.",
    "检查桥板是否完全离开料座，夹持后能否稳定保持。"
  ],
  "metrology.bridge.first/v1": [
    "Verify engagement on the tall pin while the second bore stays clear of the short pin.",
    "确认第一孔已套住长销，第二孔仍与短销分离。"
  ],
  "metrology.bridge.seat/v1": [
    "Check both pins and load on all three supports after release.",
    "松爪后，核对两销配合和三处支承的承载状态。"
  ]
};
