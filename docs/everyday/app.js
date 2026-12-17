'use strict'
const trials = window.MILLI_TRIALS
const tasks = {
 lens: {
  name:['相机镜头','Lens'], title:['安装相机镜头','Mount the lens'],
  group:['个人电子与摄影','Electronics & photography'],
  text:['从垫上拿起镜头，对准机身的三处卡口。插入后转动镜筒，等锁销落位再松手。','Lift the lens off the mat. Align the three bayonet lugs, insert the lens and twist until the spring pin engages.'],
  phases:[['夹稳镜筒','Grip the barrel'],['对准并插入','Seat the lens'],['旋转锁定','Twist to lock'],['松开夹爪','Release the gripper']],
  bad:['刻意错开 17°，镜头停在卡口上方。','With a deliberate 17° indexing error, the lens stops above the bayonet.']
 },
 earbuds: {
  name:['AirPods Pro','AirPods Pro'],title:['AirPods Pro 归盒','Dock the AirPods Pro'],
  group:['个人电子与摄影','Electronics & photography'],
  text:['左右耳各自入槽，四个弹片同时受力，再沿铰链推合盒盖。本次模拟第二代 USB-C 款的机械接触。','Seat each earpiece against two spring contacts, then push the lid along its arc. The model represents the second generation with a USB-C case.'],
  phases:[['放入左耳机','Seat the left earbud'],['放入右耳机','Seat the right earbud'],['推下盒盖','Close the lid'],['撤离并检查','Withdraw and check']],
  bad:['把左右耳机放错槽，配合与合盖检查未通过。','The swapped placement misses the seating and lid checks.']
 },
 binder: {
  name:['六孔活页','Binder'],title:['给手帐装入活页','File a six-hole divider'],
  group:['书房与文具','Study & stationery'],
  text:['夹住分隔页上的长尾夹，让六个孔同时套上立柱。松开后压下金属环，检查纸页有无滑脱。','Lift the divider by its foldback clip, lower all six holes over the posts and close the rings without dislodging the sheet.'],
  phases:[['夹住分隔页','Grip the clip'],['六孔套入','Thread all six posts'],['压合金属环','Close the rings'],['撤离并检查','Withdraw and check']],
  bad:['分隔页偏转 3.8°，高位松手，未能完成套入和合环。','A 3.8° skew and an early release prevent a fully threaded, closed result.']
 },
 stapler: {
  name:['订书机','Stapler'],title:['给订书机补钉','Reload the stapler'],
  group:['书房与文具','Study & stationery'],
  text:['将整排订书钉放入钉槽，合上压盖。推钉片必须碰到钉排，并将前端送至出钉口。','Lower the strip into the narrow guide and close the cover. The spring follower must touch the strip and advance it to the stop.'],
  phases:[['拿起钉排','Pick up the strip'],['放进导槽','Lower into the guide'],['压下上盖','Press the cover'],['检查送钉','Check the feed']],
  bad:['把钉排放在导槽边缘，未完成送钉。','An off-edge strip fails the feed check.']
 },
 zipper: {
  name:['外套拉链','Zipper'],title:['拉合牛仔外套','Zip the jacket'],
  group:['衣帽间与洗衣房','Wardrobe & laundry'],
  text:['先抓布环，把插销送到底盒。换抓拉头后沿齿列拉合，松手后检查插销和每一颗活动齿。','Guide the insertion pin into the box by the fabric loop, regrip at the slider and draw it along the teeth. Check the pin and each moving tooth after release.'],
  phases:[['插销入盒','Seat the bottom pin'],['换抓拉头','Regrip the slider'],['拉合齿列','Interlock the teeth'],['松开拉头','Let go']],
  bad:['跳过插销直接拉动，拉头走了 50.5 mm，零颗齿啮合。','Without the pin, the slider moves 50.5 mm but engages zero teeth.']
 },
 'lint-filter': {
  name:['绒毛滤网','Lint filter'], title:['装回洗衣机滤网','Refit the lint filter'],
  group:['衣帽间与洗衣房','Wardrobe & laundry'],
  text:['把滤网倾斜放进凹槽，先挂住两个底脚，再压下另一端。卡扣必须弹回，滤网四角都要贴平。','Tilt the filter into the recess. Catch both feet under the lips and press the far end down. The latch must return and all four corners must lie flush.'],
  phases:[['抓住滤网','Grip the handle'],['两只底脚入槽','Engage both hooks'],['压下卡扣','Compress the latch'],['松开滤网','Release the filter']],
  bad:['漏挂底脚，滤网一端翘起，未压到卡扣。','Missing the feet leaves one end raised and the catch unengaged.']
 }
}
const bodies = {
 ac:['AC-One','AC-One'],dual_piper:['双臂 PiPER','Dual PiPER'],tianji:['天机 Marvin Pro','Tianji Marvin Pro'],
 piper:['单臂 PiPER','PiPER'],l5:['ARX L5','ARX L5'],panda:['Franka Panda','Franka Panda']
}
const sensors={head:['头部','Head'],left_wrist:['左腕','Left wrist'],right_wrist:['右腕','Right wrist'],wrist:['腕部','Wrist']}
const tabTitles={library:['影像库','Library'],replay:['动作拆解','Breakdowns'],cameras:['机载视角','Cameras'],records:['逐项结果','Results']}
const $=s=>document.querySelector(s)
const icon=id=>' <svg aria-hidden="true"><use href="#i-'+id+'"/></svg>'
const ids=Object.keys(tasks), robots=Object.keys(bodies), tabs=Object.keys(tabTitles)
const query=new URLSearchParams(location.search), isLocal=location.protocol==='file:'
let english=query.get('lang')==='en'||(!query.has('lang')&&!isLocal&&!navigator.language.toLowerCase().startsWith('zh'))
const tr=(a,b)=>english?b:a, text=pair=>pair[Number(english)]
const current=flag=>flag?' aria-current="true"':''
const index=slug=>String(ids.indexOf(slug)+1).padStart(2,'0')
const motion=matchMedia('(prefers-reduced-motion: reduce)')
let dark=matchMedia('(prefers-color-scheme: dark)').matches
let page,cell,robot,eye,moment,activePlayer,library
const rows=(s=cell,r=robot)=>trials.rows.find(x=>x.arm===r&&x.task==='life/'+s)
const timecode=sec=>String(Math.floor(sec/60)).padStart(2,'0')+':'+String(Math.floor(sec%60)).padStart(2,'0')
const timeLabel=sec=>sec.toFixed(2)+' s'
const rootEye=()=>moment==='operation'?'operation':'cameras'
const eyePath=v=>rootEye()+'/'+robot+'/'+cell+'/'+v+'.png'
function readRoute(){
 const [mode,slug,arm,view,when]=location.hash.slice(1).split('/')
 page=tabs.includes(mode)?mode:tabs[0]
 cell=ids.includes(slug)?slug:ids[0]
 robot=page!=='replay'&&robots.includes(arm)?arm:trials.timing[cell].arm
 eye=rows().cameras.includes(view)?view:'head'
 moment=page==='cameras'&&when==='operation'?'operation':'home'
}
function to(mode,slug=cell,arm=robot,view=eye,when=moment){
 if(mode==='library'){location.hash='library';return}
 if(mode==='replay')arm=trials.timing[slug].arm
 if(mode!=='cameras'||!rows(slug,arm).cameras.includes(view))view='head'
 const next=[mode,slug,arm,view].join('/')+(mode==='cameras'&&when==='operation'?'/operation':'')
 if(location.hash.slice(1)!==next)location.hash=next
}
function facts(m,slug){
 if(!m.success){
  if(slug==='earbuds'){
   if(!m.load_guard.valid)return tr('装配超出载荷或行程限制。','A load or travel guard was exceeded.')
   if(!m.L.engaged||!m.R.engaged)return tr('至少一只耳机未在对应槽中接合。','At least one earpiece missed its matching contacts.')
   return tr('盒盖、撤手或稳定时长不满足条件。','Check lid closure, withdrawal and stable dwell.')
  }
  if(slug==='stapler'&&m.in_feed_contact)return tr('已送钉到位，但压盖仍张开 '+m.open_deg.toFixed(1)+'°。','The strip reached the stop, but the cover remains open by '+m.open_deg.toFixed(1)+'°.')
  if(slug==='stapler')return tr('钉排已进槽，压盖仍张开 '+m.open_deg.toFixed(1)+'°，没有送钉到位。','Strip in the guide, cover still open '+m.open_deg.toFixed(1)+'°. Feed check failed.')
  if(slug==='zipper'){
   if(!m.seated_before_pull)return tr('拉动前插销没有进底盒。拉头走了 '+m.slider_mm.toFixed(1)+' mm，啮合 '+m.n_closed+' 颗。','The pin missed the box before the pull. Slider travel '+m.slider_mm.toFixed(1)+' mm, '+m.n_closed+' teeth engaged.')
   return tr('18 颗活动齿已合上，但底端插销脱开，拉头只走了 '+m.slider_mm.toFixed(1)+' mm。','All 18 teeth engaged, but the pin slipped out and the slider stopped at '+m.slider_mm.toFixed(1)+' mm.')
  }
  if(slug==='lint-filter')return tr('两个底脚都未挂住。滤网最高一角翘起 '+Math.max(...m.corner_heights_mm).toFixed(1)+' mm。','Both feet missed the slots. The highest corner sits '+Math.max(...m.corner_heights_mm).toFixed(1)+' mm above the recess.')
 }
 switch(slug){
 case 'lens':return tr('旋转 '+m.turn_deg.toFixed(1)+'°，锁销伸出 '+m.lock_bolt_mm.toFixed(2)+' mm。','Turned '+m.turn_deg.toFixed(1)+'° with '+m.lock_bolt_mm.toFixed(2)+' mm of pin extension.')
 case 'earbuds':return tr('终局四个触点均接合，最小压缩量 '+Math.min(...m.L.pins_mm,...m.R.pins_mm).toFixed(2)+' mm。','All four contacts engaged at the end. Minimum travel '+Math.min(...m.L.pins_mm,...m.R.pins_mm).toFixed(2)+' mm.')
 case 'binder':return tr('6 个孔均已套入，最大偏心 '+Math.max(...m.offsets_mm).toFixed(3)+' mm。','All six holes threaded. Maximum offset '+Math.max(...m.offsets_mm).toFixed(3)+' mm.')
 case 'stapler':return tr('推钉片已接触钉排，前端与挡块间距小于 0.01 mm。','Follower engaged. Gap to the front stop below 0.01 mm.')
 case 'zipper':return tr('拉头移动 '+m.slider_mm.toFixed(1)+' mm，18 颗活动齿全部啮合。','Slider travel '+m.slider_mm.toFixed(1)+' mm. All 18 moving teeth engaged.')
 case 'lint-filter':return tr('卡扣退让 '+m.peak_travel_mm.toFixed(3)+' mm 后弹回，四角贴平。','Latch travelled '+m.peak_travel_mm.toFixed(3)+' mm and returned. All corners sit flush.')
 }
}

function introduction(){
 const data=tasks[cell]
 return `<div class="intro">
  <div class="tag">${index(cell)} / 06&ensp; ${text(data.group)}</div>
  <h1>${text(data.title)}</h1>
  <p class="lede">${text(data.text)}</p>
 </div>`
}
function player(){
 const timing=trials.timing[cell], task=tasks[cell], arm=timing.arm
 const path='films/'+cell+'.mp4', label=text(task.title)+' · '+text(bodies[arm])
 const phases=task.phases.map((x,i)=>`<li class="chapter"><button data-jump="${i}"><small>${timeLabel(timing.cue[i]/50)}</small><span>${text(x)}</span>${icon('right')}</button></li>`).join('')
 const title=tr('播放','Play')
 return `<section class="stage film">
  <figure class="screen">
   <div class="media"><video id="clip" playsinline poster="art/${cell}.webp" src="${path}" preload="metadata" aria-label="${label}"></video></div>
   <div class="playbar">
    <button class="transport" aria-label="${title}">${icon('play')}</button>
    <time>00:00 / ${timecode(timing.steps/50)}</time>
    <input type="range" min="0" max="${timing.steps/50}" step="0.01" value="0" aria-label="${tr('播放进度','Playback position')}">
    <button id="speed" title="${tr('播放速度','Speed')}">1×</button>
    <button id="full" aria-label="${tr('全屏','Fullscreen')}">${icon('expand')}</button>
    <a class="download" href="${path}" download="MILLI-${cell}-${arm}.mp4" aria-label="${tr('下载视频','Download video')}">${icon('save')}</a>
   </div>
  </figure>
  <div class="detail">
   ${introduction()}
   <div class="factrow"><span>${text(bodies[arm])}</span><span class="mono">50 Hz · ${timeLabel(timing.steps/50)}</span></div>
   <ol class="chapters">${phases}</ol>
   <div class="explain">
    <div class="notehead">${icon('check')} ${facts(rows(cell,arm).reference.metrics,cell)}</div>
    <div class="subhead">
     <p class="caption">${tr('固定回放机位，策略不可见。','Fixed replay camera, hidden from the policy.')}</p>
     <button class="intro-link" data-link="cameras" data-arm="${arm}">${tr('查看机载视角','Onboard views')}${icon('right')}</button>
    </div>
   </div>
  </div>
 </section>${cell==='earbuds'?loadScope.panel():''}`
}
function attachPlayer(resume){
 const v=$('#clip'), seek=$('.playbar input'), duration=trials.timing[cell].steps/50
 const go=$('.transport'), speed=$('#speed')
 activePlayer=v
 const syncLoad=cell==='earbuds'?loadScope.mount(v):null
 function toggle(){
  if(v.paused||v.ended){
   if(v.ended)v.currentTime=0
   v.play().catch(err=>{if(activePlayer===v&&err.name!=='AbortError')trouble()})
  }else v.pause()
 }
 function trouble(){
  const bar=$('.playbar')
  if(!bar||activePlayer!==v)return
  bar.innerHTML=`<span class="caption" role="alert">${tr('无法播放，请下载 MP4 文件。','Playback unavailable. Download the MP4.')}</span><a class="download" href="films/${cell}.mp4" download>MP4 ${icon('save')}</a>`
 }
 function sync(){
  if(activePlayer!==v||!$('.playbar time'))return
  const s=Math.min(duration,v.currentTime)
  if(syncLoad)syncLoad(s)
  seek.value=s
  seek.style.setProperty('--played',100*s/duration+'%')
  $('.playbar time').textContent=timecode(s)+' / '+timecode(duration)
  const at=trials.timing[cell].cue.findIndex(n=>s<=n/50+.02)
  document.querySelectorAll('.chapter button').forEach((b,i)=>b.toggleAttribute('aria-current',i===at))
  go.innerHTML=icon(v.ended?'replay':v.paused?'play':'pause')
  go.setAttribute('aria-label',v.ended?tr('重播','Replay'):v.paused?tr('播放','Play'):tr('暂停','Pause'))
 }
 v.addEventListener('loadedmetadata',()=>{if(resume)v.currentTime=resume;sync()})
 v.addEventListener('error',trouble)
 ;['play','pause','ended','seeked','timeupdate'].forEach(n=>v.addEventListener(n,sync))
 go.onclick=toggle;v.onclick=toggle
 seek.oninput=()=>{v.currentTime=+seek.value;sync()}
 speed.onclick=()=>{
  const speeds=[1,.5,.25,1.5]
  v.playbackRate=speeds[(speeds.indexOf(v.playbackRate)+1)%speeds.length]
  speed.textContent=v.playbackRate+'×'
 }
 $('#full').onclick=async()=>{
  if(v.requestFullscreen){
   try{await v.requestFullscreen();v.controls=true}catch(e){v.controls=true}
  }else if(v.webkitEnterFullscreen)v.webkitEnterFullscreen()
  else v.controls=true
 }
 v.onfullscreenchange=()=>{v.controls=Boolean(document.fullscreenElement)}
 document.querySelectorAll('[data-jump]').forEach(b=>b.onclick=()=>{
  v.pause()
  v.currentTime=Math.min(trials.timing[cell].cue[+b.dataset.jump]/50,duration-.015)
  sync()
 })
 sync()
}
function cameraPage(){
 const busy=moment==='operation', secs=busy?trials.working[cell][robot]/trials.reference_hz:0
 const keys=rows().cameras, title=text(sensors[eye])+' · '+text(bodies[robot])+' · '+timeLabel(secs)
 const frameName=busy?tr('操作中','In motion'):tr('待机','Home')
 const picks=robots.map(k=>`<option value="${k}"${robot===k?' selected':''}>${text(bodies[k])}</option>`).join('')
 const pictures=keys.map(v=>`<button data-eye="${v}"${current(eye===v)}><img src="${eyePath(v)}" alt="">${text(sensors[v])}</button>`).join('')
 return `<section class="stage">
  <figure class="screen">
   <div class="media"><img id="mainEye" src="${eyePath(eye)}" alt="${title}"><button id="enlarge" class="expand" aria-label="${tr('放大','Enlarge')}">${icon('expand')}</button></div>
   <figcaption class="meter">
    <span class="info">${eye} &nbsp;·&nbsp; <span id="pixels"></span></span>
    <a href="${eyePath(eye)}" download="${cell}-${robot}-${moment}-${eye}.png">PNG ${icon('save')}</a>
   </figcaption>
  </figure>
  <div class="detail">
   ${introduction()}
   <div class="field"><label for="robot">${tr('机器人本体','Robot')}</label><select id="robot">${picks}</select></div>
   <div class="moments" role="group" aria-label="${tr('选择画面时刻','Choose the capture time')}">
    <button data-when="home" aria-pressed="${!busy}">${tr('待机','Home')}</button>
    <button data-when="operation" aria-pressed="${busy}">${tr('操作中','In motion')}</button>
    <output class="mono">${timeLabel(secs)}</output>
   </div>
   <div class="foreyes" style="--count:${keys.length}">${pictures}</div>
   <div class="explain">
    <div class="notehead">${frameName} · ${tr(keys.length+' 路机载画面',keys.length+' synchronized views')}</div>
    <p class="caption">${busy?tr('按保存的参考动作状态重绘，保留遮挡。即使机械臂未完成任务，也显示同一动作阶段。','Rendered from the saved simulator state, including visible occlusions. Failed assemblies are shown at the same stage.'):tr('来自同一次复位。腕摄随手臂移动，切换到操作中可查看接近物件时的画面。部分安装角和视场角为仿真设定。','Captured at reset. Select In motion to see what each wrist sees on approach. Some mounting angles and optics are simulated.')}</p>
    <div class="subhead" style="margin-top:14px">
     <a class="download" href="${rootEye()}/${robot}/${cell}/sensors.json" download="${robot}-${cell}-${moment}.json">${tr('相机参数','Calibration')} ${icon('save')}</a>
     <button class="intro-link" data-link="records">${tr('查看本次结果','See this trial')}${icon('right')}</button>
    </div>
   </div>
  </div>
 </section>`
}

function reproduction(){
 const windows=/^win/i.test(navigator.platform||'')
 const path='runs/'+cell+'-'+robot+'-04'
 const args=' life demo '+cell+' '+path+' --arm '+robot+' --seed 4'
 const audit=' audit '+path
 const link=english?'everyday.md':'everyday.zh-CN.md'
 const cmds=(w)=>[args,audit].map(line=>(w?'.\\milli.cmd':'bash milli')+line).join('\n')
 return `<details class="terminal">
  <summary>${tr('运行这组参考动作','Run these commands')}</summary>
  <div class="shell-row">
   <select id="targetOS" aria-label="${tr('操作系统','Operating system')}">
    <option value="win"${windows?' selected':''}>Windows</option>
    <option value="unix"${!windows?' selected':''}>Linux / macOS</option>
   </select>
   <button id="copyCLI">${tr('复制','Copy')}</button>
  </div>
  <code id="cmdSample" tabindex="0" data-win="${cmds(true)}" data-unix="${cmds(false)}">${cmds(windows)}</code>
  <a href="https://github.com/milli-project/MILLI/blob/main/docs/${link}" rel="noopener" target="_blank">${tr('在新目录中安装预览版','Install the preview in a fresh folder')}${icon('open')}</a>
 </details>`
}
function attachTerminal(){
 const code=$('#cmdSample'),btn=$('#copyCLI')
 const copyLabel=btn.textContent
 $('#targetOS').onchange=e=>{
  code.textContent=code.dataset[e.target.value]
  btn.textContent=copyLabel
 }
 btn.onclick=async()=>{
  try{
   if(!navigator.clipboard?.writeText)throw new Error('clipboard')
   await navigator.clipboard.writeText(code.textContent)
   btn.textContent=tr('已复制','Copied')
  }catch{
   code.focus()
   const range=document.createRange()
   range.selectNodeContents(code)
   const sel=getSelection()
   sel.removeAllRanges();sel.addRange(range)
   btn.textContent=tr('已选中','Selected')
  }
 }
}
function records(){
 const tableHead=ids.map(k=>`<th scope="col" aria-label="${text(tasks[k].name)}"><span class="thLong">${text(tasks[k].name)}</span><span class="thShort">${index(k)}</span></th>`).join('')
 const tableRows=robots.map(r=>{
  const buttons=ids.map(k=>{
   const ok=rows(k,r).reference.metrics.success
   const label=text(bodies[r])+' · '+text(tasks[k].name)+' · '+(ok?tr('完成','Pass'):tr('未完成','Miss'))
   return `<td><button title="${label}" aria-label="${label}" data-select="${r}" data-cell="${k}"${current(k===cell&&r===robot)}${ok?'':' data-fail'}>${icon(ok?'check':'minus')}</button></td>`
  }).join('')
  return `<tr><th scope="row">${text(bodies[r])}</th>${buttons}</tr>`
 }).join('')
 const row=rows(), ex=row.reference, m=ex.metrics, negative=rows(cell,'ac').negative
 return `<div class="panel-head">
 <div><p class="tag">${tr('仿真记录','Simulation log')} · SEED 04</p><h1>${tr('逐项查看装配结果','Explore the results')}</h1></div>
 <p class="lede">${tr('每个组合只列一次，36 组中有 '+trials.rows.filter(r=>r.reference.metrics.success).length+' 组完成。参考程序知道物体位姿，结果不用于估算成功率。选择表格中的任一格查看详情。','One example per combination. '+trials.rows.filter(r=>r.reference.metrics.success).length+' of 36 assemblies completed with layout-aware reference commands. These are single examples, not success rates. Select any cell for details.')}</p>
 </div>
 <div class="stats">
 <div>
 <table class="matrix" aria-label="${tr('固定种子下的参考动作','Reference examples at seed four')}">
 <thead><tr><th></th>${tableHead}</tr></thead><tbody>${tableRows}</tbody>
 </table>
 <div class="legends"><span class="good">${icon('check')} ${tr('完成','Pass')}</span><span class="bad">${icon('minus')} ${tr('未完成','Miss')}</span>
 <a class="download" href="evidence/evidence.json" download="MILLI-Everyday.json">${tr('原始记录','Evidence')}${icon('save')}</a></div>
 </div>
 <section class="witness" aria-live="polite">
 <p class="mono">${index(cell)} / 06&ensp; ${text(bodies[robot])}</p><h2>${text(tasks[cell].title)}</h2>
 <div class="notehead ${m.success?'good':'bad'}">${icon(m.success?'check':'minus')} ${m.success?tr('完成','Pass'):tr('未完成','Miss')} · ${ex.steps} ${tr('步','steps')}</div>
 <p>${facts(m,cell)}</p>
 <button class="intro-link" data-link="cameras">${tr('检查机载首帧','Inspect reset images')}${icon('right')}</button>
 ${reproduction()}
 <hr>
 <div class="mono">AC-One · ${tr('失败反例','Negative control')}</div>
 <p style="margin-top:9px">${text(tasks[cell].bad)}</p>
 <p class="mono" style="margin-top:9px">--fault ${negative.fault}</p>
 </section>
 </div>`
}
function closeDetails(){
 const d=$('#zoom')
 if(d.open)d.close()
}
function magnify(){
 const dialog=$('#zoom'), trigger=$('#enlarge'), img=$('#mainEye'), picture=$('#zoomImage')
 const label=text(tasks[cell].name)+' · '+img.alt
 let closing=false
 function animate(reverse){
  const small=img.getBoundingClientRect(),big=picture.getBoundingClientRect()
  if(motion.matches||small.bottom<0||small.top>innerHeight)return Promise.resolve()
  const mini=`translate(${small.x+small.width/2-big.x-big.width/2}px,${small.y+small.height/2-big.y-big.height/2}px) scale(${small.width/big.width})`
  const frames=[{transform:mini},{transform:'none'}]
  if(reverse)frames.reverse()
  const animation=picture.animate(frames,{duration:reverse?280:395,easing:'cubic-bezier(.38,.03,.22,1)'})
  return animation.finished.catch(()=>{})
 }
 async function hide(){
  if(closing)return
  closing=true
  picture.getAnimations().forEach(a=>a.cancel())
  await animate(true)
  if(dialog.open)dialog.close()
  if(trigger.isConnected)trigger.focus({preventScroll:true})
 }
 picture.src=img.src;picture.alt=img.alt
 $('.lightbox span').textContent=label
 $('#closeZoom').setAttribute('aria-label',tr('关闭','Close'))
 $('#closeZoom').onclick=hide
 dialog.oncancel=e=>{e.preventDefault();hide()}
 dialog.onclick=e=>{if(e.target===dialog)hide()}
 dialog.showModal()
 animate(false)
}
function palette(){
 document.documentElement.classList.toggle('dark',dark)
 const label=dark?tr('切换浅色','Light mode'):tr('切换深色','Dark mode')
 $('#theme').innerHTML=icon(dark?'sun':'moon')
 $('#theme').setAttribute('aria-label',label)
 $('#theme').title=label
}
function render(resume=0){
 const focused=document.activeElement
 const restore=focused?.dataset?.select?`[data-select="${focused.dataset.select}"][data-cell="${focused.dataset.cell}"]`:
 focused?.dataset?.when?'[data-when="'+focused.dataset.when+'"]':
 focused?.dataset?.eye?'[data-eye="'+focused.dataset.eye+'"]':
 focused?.dataset?.tab?'[data-tab="'+focused.dataset.tab+'"]':
 focused?.dataset?.pick?'[data-pick="'+focused.dataset.pick+'"]':
 focused?.id==='robot'?'#robot':null
 closeDetails()
 if(activePlayer){const v=activePlayer;activePlayer=null;v.pause()}
 readRoute()
 document.documentElement.lang=english?'en':'zh-Hans'
 document.title=(page==='library'?'':text(tasks[cell].name)+' · ')+text(tabTitles[page])+' · MILLI Everyday'
 $('.brand').href=(isLocal?'../index.html':'../')+'?lang='+(english?'en':'zh')
 $('#language').textContent=tr('EN','中文')
 $('#language').setAttribute('aria-label',tr('English','简体中文'))
 palette()
 const nav=$('#navigation')
 nav.setAttribute('aria-label',tr('主要功能','Sections'))
 nav.innerHTML=tabs.map(k=>`<button data-tab="${k}"${current(page===k)}>${text(tabTitles[k])}</button>`).join('')
 $('#main').classList.toggle('is-library',page==='library')
 if(page==='library'){
  $('#rail').replaceChildren()
  if(library&&library.english===english){library.follow();return}
  if(library)library.destroy()
  library=window.MilliLibrary($('#panel'),english)
  if(restore)$(restore)?.focus({preventScroll:true})
  return
 }
 if(library){library.destroy();library=null}
 $('#panel').innerHTML=page==='replay'?player():page==='cameras'?cameraPage():records()
 const rail=$('#rail')
 rail.classList.toggle('numbered',page==='records')
 rail.setAttribute('aria-label',tr('切换任务','Choose a task'))
 rail.innerHTML=ids.map(k=>`<button data-pick="${k}"${current(k===cell)}><img src="art/${k}.webp" alt=""><span class="id">${index(k)}</span>${text(tasks[k].name)}</button>`).join('')
 const guide=english?'everyday.md':'everyday.zh-CN.md'
 $('#foot').innerHTML=`<p>${tr('MuJoCo 仿真 · 种子 4 · 基于已知位姿的参考动作。未使用学习策略。','MuJoCo simulation · Seed 4 · Reference motions use known poses. No learned policy was used.')}</p><a href="https://github.com/milli-project/MILLI/blob/main/docs/${guide}" target="_blank" rel="noopener">${tr('运行指南','Run the benchmark')}${icon('open')}</a>`
 if(page==='replay')attachPlayer(resume)
 if(page==='records')attachTerminal()
 if(page==='cameras'){
  $('#robot').onchange=e=>to(page,cell,e.target.value,eye)
  $('#enlarge').onclick=magnify
  const img=$('#mainEye')
  img.onclick=magnify
  const size=()=>{if(img.isConnected)$('#pixels').textContent=img.naturalWidth+' × '+img.naturalHeight}
  img.onload=size
  if(img.complete)size()
 }
 if(restore)$(restore)?.focus({preventScroll:true})
}
document.addEventListener('click',event=>{
 const b=event.target.closest('button')
 if(!b)return
 const data=b.dataset
 if(data.tab)to(data.tab)
 if(data.pick){
  to(page,data.pick,page==='replay'?trials.timing[data.pick].arm:robot)
  if(innerWidth<736)document.querySelector('main').scrollIntoView({block:'start',behavior:motion.matches?'instant':'smooth'})
 }
 if(data.link)to(data.link,cell,data.arm||robot,'head')
 if(data.when)to('cameras',cell,robot,eye,data.when)
 if(data.eye)to('cameras',cell,robot,data.eye)
 if(data.select)to('records',data.cell,data.select,'head')
})
document.addEventListener('keydown',event=>{
 if(page==='library'||event.altKey||event.ctrlKey||event.metaKey||$('#zoom').open)return
 if(event.target.closest('select,button,input,a'))return
 if(event.key===' '&&activePlayer){event.preventDefault();$('.transport')?.click()}
 if(event.key==='ArrowLeft'||event.key==='ArrowRight'){
  const n=ids.indexOf(cell)+(event.key==='ArrowRight'?1:-1)
  const k=ids[(n+ids.length)%ids.length]
  to(page,k,page==='replay'?trials.timing[k].arm:robot)
 }
})
$('#language').onclick=()=>{
 english=!english
 try{const u=new URL(location.href);u.searchParams.set('lang',english?'en':'zh');history.replaceState(null,'',u)}catch{}
 render(activePlayer?.currentTime||0)
}
$('#theme').onclick=()=>{dark=!dark;palette()}
window.addEventListener('hashchange',()=>{
 const previous=page
 render()
 if(page!==previous)window.scrollTo({top:0,behavior:'instant'})
})
render()
