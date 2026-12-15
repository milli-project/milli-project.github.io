// Editorial names are indexed by the released environment IDs. RGB frames always use the station sensor contract.
window.MILLI_CATALOG=[
 null,
 ['RJ45 Ethernet cable','RJ45 网线','Check all eight contacts, latch rebound and retention on a pull. Both fingers must keep contact during insertion.','检查八路触点、锁舌回弹和回拉保持。推进时两指必须持续夹持。',[
 ['industrial.rj45.port5/v1','Connect port 5','接入 5 号口','Grasp the blue cable by its boot. Insert it into port 5 at the top of the switch. Release and withdraw without disturbing the other cables.']]],
 ['USB-C power','USB-C 供电','The plug must reach the specified depth, clear the shield springs correctly and stay seated after release.','检查插深、屏蔽弹片与接触区的相对位置，以及撤离后的保持。',[
 ['electronics.power.type_c/v2','Power the board','连接板端电源','Pick up the USB-C plug and insert it into the power jack at the edge of the test board. Release and withdraw without touching the clamps or components.']]],
 ['USB-A instrument port','USB-A 仪器接线','A shallow insertion may reach the contacts. Check the tongue, rear stop and retention separately.','浅插也可能碰到触点。分别检查舌片接触、后座以及松手后是否保持。',[
 ['instrument.daq.type_a/v1','Connect the instrument','连接采集仪','Pick up the Type-A plug and seat it in the data acquisition unit’s USB HOST port. Release it without touching the dial or adjacent connectors.']]],
 ['M3 screw and hex key','M3 螺钉与扳手','The screw must support itself at half depth. Driving and loosening use the L-shaped hex key. Only the full cycle runs all stages without a reset.','半插时螺钉需自行支承，旋入与反拧都使用 L 型内六角扳手。完整装拆任务中途不重置。',[
 ['mechanical.m3.half/v1','Half insertion','半插','Pick up the screw, insert it about 6 mm and let go. Withdraw the gripper and leave the screw supported.'],
 ['mechanical.m3.drive/v1','Drive','拧紧','Pick and half-seat the screw. Release it, take the hex key and drive until the head carries the load. Remove the tool.','从供料座抓起螺钉，插入约六毫米。松爪撤离，确认螺钉能自行支承。拿起内六角扳手，旋入螺钉至头部持续承载，拔出扳手。'],
 ['mechanical.m3.undo/v1','Loosen','反拧','Use the key already in hand to back the screw out to roughly 6 mm of engagement. Withdraw the tool.'],
 ['mechanical.m3.store/v1','Return parts','归位','Stow the hex key, remove the screw and return it to its feeder. Release and withdraw.'],
 ['mechanical.m3.cycle/v1','Full cycle','完整装拆','Pick, half-seat and release the screw. Drive it to load, withdraw the key and back it out to half depth. Return both parts.']]],
 ['ICSP pin header','ICSP 排针','Measure protrusion on all six pins and verify that the plastic spacer sits flush against the board.','逐根核对六根针的穿出长度，再检查塑料底座是否贴合电路板。',[
 ['electronics.uno.icsp/v1','Seat all six pins','六针穿孔','Pick up the 2 × 3 header. Pass all six pins through the ICSP footprint, seat the spacer and release.']]],
 ['FFC flip lock','FFC 翻盖排线','Check insertion depth, skew, latch closure and retention under a light pull.','分别检查插入深度、偏斜、翻盖锁紧以及轻拉后的保持。',[
 ['electronics.ffc.flip_lock/v2','Lock a ribbon cable','锁紧排线','Grasp the blue stiffener. Open the latch, slide the cable in level with contacts facing down, close the latch and tug gently before releasing.']]],
 ['M.2 storage module','M.2 存储模组','Verify contact, support and locking. Watch for springback when both hands withdraw.','核对接触区、落座和锁止，检查两手撤离后的回弹。',[
 ['electronics.storage.m2_2280/v2','Mount an M.2 2280','安装存储模组','Pick up the 2280 module by its edges. Insert at an angle along the M key, lower it onto the standoff and turn the tail latch before letting go.']]],
 ['DIN rail relay','DIN 导轨继电器','Verify both hooks, clearance from adjacent parts and retention after the pull test.','检查上下两处约束、邻位干涉和拉验后的保持。',[
 ['cabinet.relay.ns35/v3','Mount relay K05','安装 K05 继电器','Lift K05 by its gray base, engage the fixed hook at the mark and pivot the relay until the clip closes. Pull up to check both sides before releasing.']]],
 ['Spring terminal','弹簧端子','The clamp must hold the metal ferrule at the assigned terminal and withstand a pull.','夹持点需落在指定端子的金属段，回拉后仍能保持。',[
 ['cabinet.terminal.wire/v2','Connect a ferrule','端子接线','Take the red ferrule from W7, insert it into X2-19 and check retention with an upward pull. Leave the adjacent terminals untouched.'],
 ['cabinet.terminal.service/v2','Connect and disconnect','接入与拆线','Wire X2-19, tug to check and release. Regrasp the wire, hold the orange release button and return the ferrule to W7.']]],
 ['Bearing and circlip','轴承与挡圈','The 20 mm bore and 19.972 mm journal leave 14 µm of nominal radial clearance. Check full engagement of the ring and retention under axial load.','轴承内径 20 毫米，轴径 19.972 毫米，标称单边间隙为 14 微米。检查挡圈整周入槽及轴向保持。',[
 ['machine.spindle.prove/v2','Seat, lock and pull','落座、锁止与拉验','Seat the 6004 bearing, expand the circlip over the spindle and release it into its groove. Withdraw both tools. Pull up on the outer race and reseat it.'],
 ['machine.spindle.seat/v2','Seat the bearing','轴承落座','Transfer the bearing from the left cradle to the vertical spindle. Seat it on the shoulder and withdraw both hands.'],
 ['machine.spindle.retain/v2','Fit the circlip','安装挡圈','Transfer the bearing. Expand the retaining ring over the shaft end and release it into the groove. Remove the pins and withdraw.']]],
 ['Piston O-ring','活塞 O 形圈','Inspect the entire groove after tool withdrawal. The benchmark measures seating and does not test for leaks.','工具撤离后逐段检查整圈入槽和保持。此任务未进行密封性试验。',[
 ['hydraulics.seal.install/v2','Install the seal','装入环槽','Place the black ring over the brass guide cone. Align the sleeve with the right hand and push the entire ring over the shoulder into the groove.'],
 ['hydraulics.seal.transfer/v2','Transfer to cone','转移到导锥','Lift the ring onto the guide cone and release. Leave it on the cone without pressing it down. Withdraw both hands.'],
 ['hydraulics.seal.offset/v1','Offset installation','偏置装配','Transfer the ring onto the cone, align the pressing sleeve from an offset start and seat the seal in the groove.']]],
 ['Lens and retaining ring','镜片与压圈','Keep clear of the optical surface. The full task checks thread engagement and preload at six contacts.','避开光学通光区。完整任务还会核对压圈螺纹啮合与六点预载。',[
 ['optics.lens.retain/v1','Mount and preload','安装与预紧','Place the lens flat side down on three supports. Take the retaining ring from the right and screw it into the barrel to load six elastic contacts.'],
 ['optics.lens.seat/v1','Seat the lens','镜片落座','Grasp only the lens edge. Place the flat face down on the three supports and let go. Leave the retaining ring in its holder.']]],
 ['Wiring harness','线束走线','Evaluate routing, bend limits, clip occupancy and retention in the pull test.','检查路径顺序、局部弯折、各扣状态和拉验后的保持。',[
 ['panel.branch.pull/v1','Route and pull','走线与拉验','Route B03 around the guide and secure clips K1, K2 and K3 in order. Park the overmould, pull on K3 to verify retention and return the cable.'],
 ['panel.branch.retain/v1','Secure three clips','固定三扣','Route B03 around the guide post, engage all three clips and park the overmould. Keep clear of the electrical module.'],
 ['panel.branch.ordered/v1','Route in order','按顺序走线','Pass B03 around the post. Engage K1, K2 and K3 in order and park the overmould without touching the electrical module.']]],
 ['Calibration slide','标定玻片','Check the slide identity, single-piece grasp, stage supports and return slot. Avoid the patterned surface.','核对片号、单片抓取、载台支承与归位槽，避免触碰刻度面。',[
 ['metrology.slide.cycle/v2','Load and return','上片与归还','Extract MC-06 by its frosted edges. Hold the spring clamp open, slide it against the datum and close the clamp. Retrieve the same slide and return it to its slot.'],
 ['metrology.slide.extract/v2','Extract one slide','单片取出','Pull MC-06 straight out by the frosted end, then lift and hold it above its slot without touching neighboring slides.'],
 ['metrology.slide.seat/v2','Place on stage','放入载台','Extract MC-06. Align the slide with the stage datum and release without touching the scale or another slide.'],
 ['metrology.slide.guided/v2','Guide under clamp','压夹导入','Extract MC-06 and hold the spring clamp open. Feed the slide from the side, align to the datum, release it and close the clamp.']]],
 ['Two-pin gauge','双销检具','Check support at all three points, pin contact, probe position and dwell time.','检查三处支承、孔销接触、测头位置和停留时间。',[
 ['metrology.bridge.inspect/v1','Seat and probe','定位与触测','Fit the bridge to the tall pin and then the short pin. After stable seating, probe two points by the tall pin and one by the short pin in order.'],
 ['metrology.bridge.lift/v1','Lift the bridge','提起桥板','Grip the waist of the bridge, lift it clear of the feeder and hold it steady.'],
 ['metrology.bridge.first/v1','Engage the tall pin','套入长销','Place the first bore over the tall round pin. Keep the second bore clear of the short pin.'],
 ['metrology.bridge.seat/v1','Seat on both pins','双销落座','Guide the bridge onto the tall pin, then the short one. Wait for the three supports to bear the load before releasing.']]]
];
// Subtasks stop at different physical milestones. Keep the original language instructions in the released CSV.
window.MILLI_CHECKS={
 'mechanical.m3.half/v1':['The screw must support itself at about 6 mm after gripper withdrawal.','松爪撤离后，螺钉应停在约 6 毫米深处并自行支承。'],
 'mechanical.m3.drive/v1':['Verify that the head bears the load and the hex key comes out cleanly.','检查螺钉头持续承载，扳手能顺利退出。'],
 'mechanical.m3.undo/v1':['Stop at half depth. Check the screw after the key withdraws.','反拧至半深，拔出扳手后检查螺钉是否仍保持在位。'],
 'mechanical.m3.store/v1':['Verify that the tool and screw remain in their respective holders after release.','松爪撤离后，核对扳手和螺钉是否分别留在各自的料座。'],
 'cabinet.terminal.service/v2':['Check retention before pressing the release button, then verify the return to W7.','按下解锁按钮前先完成回拉验证，最后核对端头是否回到 W7。'],
 'machine.spindle.seat/v2':['The bearing must rest on the shoulder when both grippers withdraw.','两手撤离后，检查轴承是否稳定落在轴肩上。'],
 'machine.spindle.retain/v2':['Check that the bearing is seated and the circlip stays in its groove after the pins withdraw.','拔出两根钳针后，核对轴承落座和挡圈整周入槽。'],
 'hydraulics.seal.transfer/v2':['The ring must remain on the cone after release, clear of the groove.','松手撤离后胶圈应留在导锥上，尚未进入环槽。'],
 'optics.lens.seat/v1':['Check all three supports and avoid contact with the clear aperture. Leave the ring in its holder.','检查三点支承和通光区的接触情况，压圈应留在料座。'],
 'panel.branch.retain/v1':['All three clips must hold the wire. Check the parked end and the cable bends.','检查三扣是否都夹住线缆，再核对包胶端的停放位置与弯折情况。'],
 'panel.branch.ordered/v1':['Check the engagement sequence K1, K2, K3 and the final position of the cable end.','核对 K1、K2、K3 的扣入顺序以及线缆末端的停放位置。'],
 'metrology.slide.extract/v2':['Only MC-06 may leave its slot. Check the grip after lifting.','只能抽出 MC-06，抬起后检查是否夹稳。'],
 'metrology.slide.seat/v2':['Check alignment to the stage datum and support after release. Keep the scale clear.','检查松手后载台的支承与基准对齐情况，避免接触刻度面。'],
 'metrology.slide.guided/v2':['Check entry with the clamp open, alignment to the datum and closure around MC-06.','检查开夹导入、基准对齐，以及闭夹后 MC-06 是否保持在位。'],
 'metrology.bridge.lift/v1':['Check that the bridge clears the feeder and stays steady between the fingers.','检查桥板是否完全离开料座，夹持后能否稳定保持。'],
 'metrology.bridge.first/v1':['Verify engagement on the tall pin while the second bore stays clear of the short pin.','确认第一孔已套住长销，第二孔仍与短销分离。'],
 'metrology.bridge.seat/v1':['Check both pins and load on all three supports after release.','松爪后，核对两销配合和三处支承的承载状态。']
};
