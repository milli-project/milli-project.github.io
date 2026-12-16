'use strict'
// Evaluator telemetry, loaded with the offline document. The observation
// interface never reads this file. Columns are derived from forces.npz.
const loadScope=(()=>{
 let metric='pull'
 const labels={
  pull:['轴向磁吸力','Axial attraction','N',.45,0,3],
  grip:['夹持力','Pinch load','N',7,0,2],
  tabs:['弹片接触力','Contact load','N',.08,0,3],
  torque:['推盖力矩','Lid torque','mN·m',1,-5,2],
  angle:['盒盖角度','Lid angle','°',120,-5,1]
 }
 const explanation={
  pull:['磁力沿耳机槽轴线的分量，正值表示吸入槽内。','Magnetic force along the well axis. Positive pulls the earpiece in.'],
  grip:['两侧夹指作用在同一只耳机上的法向力之和。','Sum of the normal loads on each earpiece from the gripper.'],
  tabs:['取同一只耳机两个触点中较小的法向力。两片都受力时曲线才升起。','Lower of the two simultaneous normal loads on each terminal. Both tabs must touch.'],
  torque:['夹爪对铰链轴施加的力矩。负值表示推向合盖方向。','Torque from the gripper about the hinge. Negative values close the lid.'],
  angle:['盒盖相对于盒身的角度。0° 为闭合位，软限位允许微小回弹。','Opening angle relative to the case. The closed position is 0°. Soft stops allow slight rebound.']
 }
 function panel(){
  const title=tr('接触过程','Contact loads')
  return `<section class="scope" aria-labelledby="load-title">
    <div class="scopeTop"><div><h2 id="load-title">${title}</h2>
    <p>${tr('天机 Marvin Pro · 仿真假设参数，尚无实物测力数据。','Tianji Marvin Pro · Simulated parameters. No physical measurements yet.')}</p></div>
    <a class="intro-link" href="contact/simulation.svg" target="_blank" rel="noopener">${tr('查看标定台曲线','Gauge curves')}${icon('open')}</a></div>
    <div class="scopeTabs" role="group" aria-label="${tr('选择物理量','Select a signal')}">${Object.entries(labels).map(([k,v])=>`<button type="button" data-metric="${k}">${text(v)}</button>`).join('')}</div>
    <div class="plotInfo"><div id="signals"></div><div class="mono" id="atTime"></div></div>
    <div class="plotPane"><div class="plotAxis"></div><div class="plotBody">
      <svg id="plotCurve" aria-hidden="true" viewBox="0 0 1000 106" preserveAspectRatio="none"></svg>
      <div class="plotCursor"></div>
      <input type="range" id="plotSeek" min="0" max="${trials.timing.earbuds.steps/50}" step="0.02" value="0" aria-label="${tr('从曲线定位视频','Seek video from plot')}">
      <div class="plotTicks" aria-hidden="true"></div>
    </div></div>
    <div class="plotTools"><p id="readout"></p><button class="intro-link" id="jumpPeak">${tr('定位峰值','Jump to peak')}${icon('right')}</button></div>
    <div class="scopeFine"><span>${tr('每 20 ms 在区间末标出绝对值最大的采样，角度取区间起点。原始采样率为 2 kHz。','Each point marks the end of a 20 ms window. Loads show the largest absolute sample with its sign. Angles use the first sample. Recorded at 2 kHz.')}</span>
     <div><a href="contact/tianji-forces.npz" download>${tr('原始记录','Raw loads')} ${icon('save')}</a>
     <a href="contact/template.csv" download>${tr('标定模板','CSV template')} ${icon('save')}</a>
     <a href="contact/profile.json" download>${tr('参数','Profile')} ${icon('save')}</a>
     <a href="https://github.com/milli-project/MILLI/blob/v1.3.0-rc.2/docs/airpods-pro${english?'':'.zh-CN'}.md" target="_blank" rel="noopener">${tr('标定说明','Calibration guide')} ${icon('open')}</a></div>
    </div>
  </section>`
 }
 function mount(video){
  const data=window.MILLI_CONTACT
  if(!data||!$('.scope')||data.arm!==trials.timing.earbuds.arm||data.steps!==trials.timing.earbuds.steps)return ()=>{}
  const hz=data.hz, duration=data.steps/hz, slider=$('#plotSeek')
  const cursor=$('.plotCursor'), timer=$('#atTime')
  slider.max=duration
  const fraction=x=>100*x/duration+'%'
  $('.plotTicks').innerHTML=[0, .25, .5,.75, 1].map((q,i)=>`<span style="left:${q*100}%">${(duration*q).toFixed(i?1:0)} s</span>`).join('')
  let outputs=[], names=[], values, decimals, unit
  function sync(s){
   const n=Math.min(data.steps-1,Math.max(0,Math.ceil(s*hz-1.e-7)-1))
   slider.value=s
   cursor.style.left=fraction(s)
   timer.textContent=s.toFixed(2)+' s'
   const spoken=[timer.textContent]
   for(let j=0;j<values.length;j++){
    const f=values[j][n]
    const val=(Math.abs(f)<.5*10**-decimals?0:f).toFixed(decimals)+' '+unit
    outputs[j].textContent=val
    spoken.push(names[j]+' '+val)
   }
   slider.setAttribute('aria-valuetext',spoken.join(', '))
  }
  function go(t){
   video.pause()
   video.currentTime=Math.min(t,duration)
   sync(video.currentTime)
  }
  slider.oninput=()=>go(+slider.value)
  function choose(k){
   metric=k
   const options=labels[k], hi=options[3], lo=options[4]
   decimals=options[5]
   unit=options[2]
   document.querySelectorAll('[data-metric]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.metric===metric)))
   $('#readout').textContent=text(explanation[k])
   const y=v=>4+98*(hi-v)/(hi-lo)
   values=data.series[k]
   let peak=-1, peakTick=0
   const lines=values.map((series,j)=>{
    const coords=series.map((v,i)=>{
     if(Math.abs(v)>peak){peak=Math.abs(v);peakTick=i}
     return ((i+1)*1000/data.steps).toFixed(2)+','+y(v).toFixed(2)
    }).join(' ')
    return `<polyline class="line${j}" points="0,${y(series[0])} ${coords}" vector-effect="non-scaling-stroke"/>`
   })
   const ys=k==='angle'?[hi,60,0]:[hi,lo===0?hi/2:0,lo]
   const guide=ys.map(v=>`<path class="guide" d="M0 ${y(v)} H1000" vector-effect="non-scaling-stroke"/>`).join('')
   $('#plotCurve').innerHTML=guide+lines.join('')
   const ticks=ys
   $('.plotAxis').innerHTML=ticks.map(v=>`<span style="top:${y(v)/106*100}%">${v}</span>`).join('')
   names=values.length===2?[tr('左耳','Left'),tr('右耳','Right')]:[text(options)]
   $('#signals').innerHTML=names.map((n,i)=>`<span class="line${i}">${n}<b></b></span>`).join('')
   outputs=[...document.querySelectorAll('#signals b')]
   $('#jumpPeak').onclick=()=>go((peakTick+1)/hz)
   $('#jumpPeak').title=((peakTick+1)/hz).toFixed(2)+' s'
   sync(Math.min(duration,video.currentTime))
  }
  document.querySelectorAll('[data-metric]').forEach(b=>b.onclick=()=>choose(b.dataset.metric))
  choose(metric)
  if(video.requestVideoFrameCallback){
   const frame=(_,info)=>{
    if(activePlayer!==video||!video.isConnected)return
    if(!video.paused)sync(Math.min(duration,info.mediaTime))
    video.requestVideoFrameCallback(frame)
   }
   video.requestVideoFrameCallback(frame)
  }
  return sync
 }
 return {panel,mount}
})()
