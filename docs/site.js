(()=>{
'use strict';
const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)];
const icon=id=>'<svg class="ico" aria-hidden="true"><use href="#'+id+'"/></svg>';
const escape=s=>String(s).replace(/[&<>"]/g,n=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'})[n]);
const cat=window.MILLI_CATALOG, {cameras,tasks}=window.MILLI_RECORDS;
const release=window.MILLI_RELEASE;
for(const [n,group] of Object.entries(release.shared)){
  for(const [robot,entry] of Object.entries(group)){
    if(robot!=='ac')cameras[n][robot]=entry;
  }
}
const repo='https://github.com/milli-project/milli-project.github.io';
const robots=window.MILLI_UNIFIED.robot_names;
const starts={feed:['From feeder','从料架取件'],handoff:['In-hand start','已夹持起步']};
const camerasText={head:['Head','头部'],left_wrist:['Left wrist','左腕'],right_wrist:['Right wrist','右腕'],hand_camera:['Wrist','腕部'],wrist_cam:['Wrist','腕部'],robotwin_wrist:['Wrist','腕部']};
const state={grid:false,page:0,key:'rj45',domain:'',arm:'',cell:1,robot:'ac',task:0,camera:'head',drive:'auto',base:false,search:'',axis:''};

const fmt=n=>('0'+n).slice(-2);
let lang='en';
const loc=new URL(location.href);
try{lang=localStorage.getItem('milli.lang')==='zh'?'zh':'en'}catch(_){}
if(['zh','en'].includes(loc.searchParams.get('lang')))lang=loc.searchParams.get('lang');
const zh=()=>lang==='zh', t=(en,cn)=>zh()?cn:en;
const langNodes=$$('[data-zh]').map(el=>[el,el.textContent,el.dataset.zh]);
const images=(n,robot,eye,shared,drive)=>'assets/cameras/'+fmt(n)+'-'+robot+'-'+eye+
  (shared?'-shared':drive==='auto'?'':'-'+drive)+'.webp'+(robot==='ac'&&n<=5?'?v=mounted-1':'');
const armName=side=>({left:t('Left','左臂'),right:t('Right','右臂'),both:t('Both arms','双臂'),single:t('Single arm','单臂')})[side];
function armControl(optics,robot){
  if(robot!=='ac')return '';
  const key=optics.caseKey||optics.key;
  const [primary]=release.hands[key]||['both'];
  const label=t('Control arm','操作臂');
  let choice='<strong>'+armName(primary)+'</strong>';
  if(optics.alternate){
    const group=[['auto',armName(primary)+t(' · Auto',' · 自动')],[optics.alternate,armName(optics.alternate)]];
    choice='<div class="drive-switch" role="group" aria-label="'+label+'">'+group.map(([id,text])=>
      '<button type="button" data-drive="'+id+'" aria-pressed="'+(state.drive===id)+'">'+text+'</button>').join('')+'</div>';
  }
  return '<div class="drive-row"><span class="drive-label">'+label+'</span>'+choice+
    (key?'<span class="drive-id">'+escape(key)+'</span>':'')+'</div>';
}
const viewFor=(n,a,base)=>(!base&&release.shared[n]?.[a])||cameras[n]?.[a];
const subtitle=(n)=>cat[n][zh()?1:0];
const modal=$('#overlay'), body=$('#modal-body');
const motion=matchMedia('(prefers-reduced-motion: reduce)');
function mobileNav(show){
  $('#hamburger').setAttribute('aria-expanded',String(show));
  $('#hamburger use').setAttribute('href',show?'#close':'#menu');
  $('.mast').classList.toggle('open',show);
}
$('#hamburger').addEventListener('click',()=>mobileNav(!$('.mast').classList.contains('open')));
document.addEventListener('click',e=>{if(!e.target.closest('#hamburger'))mobileNav(false)});
document.addEventListener('keydown',e=>{
  if(e.key==='Escape'&&$('.mast').classList.contains('open')){mobileNav(false);$('#hamburger').focus()}
});
$('#navigation').addEventListener('keydown',e=>{if(e.key==='Escape')mobileNav(false)});
let opener,animation,closing=false;
const closeButton=()=>'<button class="icon-btn dismiss" type="button" aria-label="'+t('Close','关闭')+'">'+icon('close')+'</button>';
function transition(inward){
  const el=body, from=opener?.getBoundingClientRect(),to=el.getBoundingClientRect();
  if(motion.matches||!from||from.bottom<0||from.top>innerHeight||!to.width||!el.animate)return null;
  const same=modal.dataset.mode==='photo';
  const dx=from.left+from.width/2-to.left-to.width/2,dy=from.top+from.height/2-to.top-to.height/2;
  const origin={transform:same?'translate('+dx+'px,'+dy+'px) scale('+Math.min(1,from.width/to.width)+')':'translateY(13px) scale(.99)',opacity:same?.62:0};
  const dest={transform:'none',opacity:1};
  return el.animate(inward?[origin,dest]:[dest,origin],{duration:same?(inward?490:320):220,easing:'cubic-bezier(.24,.07,.16,1)',fill:'both'});
}
function show(mode,element,html){
  if(modal.open)return;
  opener=element;
  $('#viewer video')?.pause();
  body.innerHTML=html;modal.dataset.mode=mode;
  modal.showModal();body.scrollTop=0;playPreviews();
  $('.dismiss').focus({preventScroll:true});
  animation=transition(true);
  body.querySelector('.dismiss').addEventListener('click',hide);
}
function hide(){
  if(closing||!modal.open)return;
  closing=true;
  body.querySelectorAll('video').forEach(v=>v.pause());
  animation?.cancel();animation=transition(false);
  modal.classList.add('closing');
  const finish=()=>{
    animation?.cancel();modal.close();body.replaceChildren();closing=false;
    modal.classList.remove('closing');
    if(opener?.isConnected)opener.focus({preventScroll:true});
  };
  if(animation)animation.finished.then(finish,finish);else finish();
}
modal.addEventListener('cancel',e=>{e.preventDefault();hide()});
modal.addEventListener('click',e=>{if(e.target===modal)hide()});
function photo(element,src,title,sub){
  show('photo',element,'<div class="photo"><div class="media-heading"><h3 id="dialog-title">'+escape(title)+'</h3>'+closeButton()+'</div><img alt="'+escape(title)+'" src="'+src+'"><p class="mono">'+escape(sub)+'</p></div>');
}
// A blank entry has no visible link or placeholder. Links go only to reviewed public URLs.
const meta=window.MILLI_RESEARCH;
function publicURL(value){
  try{const u=new URL(value,location.href);return u.protocol==='https:'||u.origin===location.origin&&u.protocol==='http:'?u.href:''}catch(_){return ''}
}
const localText=value=>Array.isArray(value)?t(value[0],value[1]||value[0]):value;
function optionalResearch(){
  const names=$('#byline');
  names.hidden=!meta.authors.length&&!meta.affiliations.length;
  names.innerHTML=[meta.authors,meta.affiliations].map((group,j)=>
    '<p>'+group.map(entry=>{
      const link=entry.url&&publicURL(entry.url),name=escape(localText(entry.name));
      const label=link?'<a href="'+escape(link)+'">'+name+'</a>':name;
      return label+(entry.indices?.length?'<sup>'+escape(entry.indices.join(','))+'</sup>':'');
    }).join(j?'　·　':'　')+'</p>').join('');
  $$('.optional').forEach(n=>n.remove());
  for(const [link,caption,symbol] of [[meta.paper,t('Paper','论文'),'book'],[meta.simulator,t('Code','源码'),'github']]){
    if(!link||!publicURL(link))continue;
    const a=document.createElement('a');
    a.className='action optional';a.href=publicURL(link);a.rel='noopener';a.target='_blank';
    a.innerHTML=icon(symbol)+'<span>'+caption+'</span>';$('.actions').append(a);
  }
  const panel=$('#comparisons');
  panel.hidden=!meta.comparisons.length;
  if(!panel.hidden){
    const fields=[['method','Method','方法'],['task','Task','任务'],['robot','Robot','机器人'],['profile','Inputs','输入'],['split','Split','划分'],['seeds','Seeds','种子数'],['score','Functional success','功能成功率']];
    panel.innerHTML='<h3>'+t('Policy comparisons','策略对比')+'</h3><div class="table-wrap"><table class="results"><thead><tr>'+fields.map(([,en,cn])=>'<th scope="col">'+t(en,cn)+'</th>').join('')+'</tr></thead><tbody>'+
     meta.comparisons.map(row=>{
      const score=row.passed+' / '+row.trials+' ('+(100*row.passed/row.trials).toFixed(1)+'%)';
      const data={...row,score};
      return '<tr>'+fields.map(([key])=>{
        const value=escape(localText(data[key]));
        return key==='method'?'<th scope="row"><a href="'+escape(publicURL(row.source))+'">'+value+'</a></th>':'<td>'+value+'</td>';
      }).join('')+'</tr>';
     }).join('')+'</tbody></table></div>';
  }
  const matched=$('#matched-media');
  matched.hidden=!meta.matchedMedia.length;
  if(!matched.hidden){
    matched.innerHTML='<h3>'+t('Matched simulation and robot views','仿真与实机对照')+'</h3>'+
      meta.matchedMedia.map(e=>'<p>'+escape(localText(e.title))+'</p><div class="paired">'+['simulation','robot'].map((key,i)=>
       '<figure><video playsinline controls preload="metadata" src="'+escape(publicURL(e[key]))+'"></video><figcaption>'+[t('Simulation','仿真'),t('Physical robot','实机')][i]+'</figcaption></figure>').join('')+'</div>').join('');
  }
}

// The still sequences are discrete camera observations, never interpolated footage.
const frameIDs=["RJ-atlas15-start","RJ-atlas15-ready","RJ-atlas15-pick","RJ-atlas15-scan002","USB-Cfine-h_0","USB-Cfine-h_rest","USB-Cfine-w_grip","USB-Cfine-w_align","USB-Aproof01-h_0","USB-Aproof01-h_rest","USB-Aproof01-w_grip","USB-Aproof01-w_align","M3-turn02-h_rest","M3-turn02-h_terminal","M3-turn02-w_reindex_1","M3-turn02-w_seat","ICSP-IB03-h_before","ICSP-IB03-h_take","ICSP-IB03-w_enter","ICSP-IB03-w_read","FFC-view2-h_survey","FFC-view2-h_terminal","FFC-detail-l_insert","FFC-detail-r_close","M2-front-h_look","M2-front-h_turn","M2-front-l_aim","M2-front-r_5330","DIN-DINv2-h_view","DIN-DINv2-h_check","DIN-DINv2-l_hang","DIN-DINv2-r_5380","PT-pt04-h_1800","PT-pt04-h_check","PT-pt04-l_lead","PT-pt04-r_press2","SP-s01-h_rest","SP-s01-h_transfer","SP-s01-l_seat","SP-s01-r_contract","OR-s25-h_reset","OR-s25-h_audit","OR-s25-l_capture","OR-s25-r_press","OP-v05-h_reset","OP-v05-h_audit","OP-v05-l_edge","OP-v05-r_turn2","WP-r1-h_rest","WP-r1-h_above","WP-r1-l_loaded","WP-r1-r_hold2","MS-v2a0-h_above","MS-v2a0-h_parked","MS-v2a1-l_loaded","MS-v2a2-r_open","DP-p1-h_rest","DP-p1-h_sample2","DP-p1-l_loaded","DP-p1-r_sample1"];
function stills(button,slides,k,heading){
  const side=(id,tip)=>'<button type="button" class="icon-btn" data-step="'+id+'" aria-label="'+tip+'">'+icon(id)+'</button>';
  show('photo',button,'<div class="photo gallery"><div class="media-heading"><h3 id="dialog-title">'+escape(heading)+'</h3>'+closeButton()+'</div><img id="gallery-img" alt=""><div class="photo-controls">'+side('prev',t('Previous image','上一张'))+'<p aria-live="polite"></p>'+side('next',t('Next image','下一张'))+'</div></div>');
  const img=$('#gallery-img'),caption=$('.photo-controls p');
  function advance(delta){
    k=(k+delta+slides.length)%slides.length;
    img.src=slides[k].src;
    img.alt=heading+' · '+slides[k].name;
    caption.textContent=(k+1)+' / '+slides.length+'　'+slides[k].name;
  }
  $$('[data-step]').forEach(b=>b.addEventListener('click',()=>advance(b.dataset.step==='prev'?-1:1)));
  $('.gallery').addEventListener('keydown',e=>{
    if(e.key==='ArrowLeft'||e.key==='ArrowRight'){
      e.preventDefault();advance(e.key==='ArrowLeft'?-1:1);
    }
  });
  advance(0);
}
function observations(n){
  const frames=frameIDs.slice((n-1)*4,n*4).map((name,i)=>({name,src:'assets/observations/'+fmt(n)+'-'+fmt(i+1)+'.webp'}));
  const title=t('Archived task views','工位过程记录')+' · AC-One';
  const area=document.createElement('section');area.className='contact-sheet';
  area.innerHTML='<h4>'+title+'</h4><div>'+frames.map((f,i)=>'<button aria-label="'+t('View frame ','查看画面 ')+(i+1)+' · '+f.name+'"><img loading="lazy" width="360" height="270" src="'+f.src+'" alt=""></button>').join('')+'</div><p>'+
   t('Selected onboard images from this workcell. Views may come from separate runs and differ from the reset above.','选自本工位的机载相机，可能来自不同回合，和上方的重置画面分开记录。')+'</p>';
  [...area.querySelectorAll('button')].forEach((b,k)=>b.addEventListener('click',()=>stills(b,frames,k,subtitle(n)+' · AC-One')));
  $('.reset-panel').append(area);
}
const fit=$('#fit');
fit.addEventListener('toggle',()=>{
  if(!fit.open||fit.dataset.ready)return;
  const loader=document.createElement('script');loader.src='./drawing.js';
  fit.dataset.ready='true';
  loader.onerror=()=>{delete fit.dataset.ready};
  document.head.append(loader);
});
$('a[href="#cite"]').addEventListener('click',()=>{$('#cite').open=true});
function citeLink(){if(location.hash==='#cite')$('#cite').open=true}
window.addEventListener('hashchange',citeLink);citeLink();

// The gallery and mosaic pause independently when offscreen or covered by a dialog.
const previews=$('#examples-grid'),previewToggle=$('#motion');
let group='tasks',galleryVisible=!('IntersectionObserver' in window);
let galleryPaused=motion.matches||!!navigator.connection?.saveData;
document.addEventListener('playing',e=>{
  if(e.target.matches('.image-window video,.grid-frame video'))e.target.classList.add('playing');
},true);
function playPreviews(){
  wall.suspend(modal.open);
  const active=galleryVisible&&!document.hidden&&!modal.open&&!galleryPaused;
  for(const video of previews.querySelectorAll('video')){
    if(active)video.play().catch(()=>{});
    else video.pause();
  }
  const label=galleryPaused?t('Play previews','播放预览'):t('Pause previews','暂停预览');
  previewToggle.setAttribute('aria-label',label);
  previewToggle.title=label;
  previewToggle.innerHTML=icon(galleryPaused?'play':'stop');
}
function showPreviews(){
  const entries=group==='robots'?byKey.get('rj45').replay_robots.map(arm=>['rj45',arm]):
    group==='lens'?byKey.get('lens').replay_robots.map(arm=>['lens',arm]):
    ['usb-c','lens','s01','slide-cycle','zipper','s17'].map(key=>[key,byKey.get(key).replay_robots[0]]);
  $('.examples').setAttribute('aria-label',t('Simulation examples','仿真演示'));
  $('.switcher').setAttribute('aria-label',t('Simulation gallery','仿真示例分组'));
  $$('.switcher button').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.set===group)));
  previews.dataset.set=group;
  previews.scrollLeft=0;
  previews.innerHTML=entries.map(([key,arm])=>{
    const row=byKey.get(key);
    const title=group==='tasks'?taskName(row).split(' · ')[0]:robots[arm];
    const note=domainName(row.domain)+' · '+(group==='tasks'?robots[arm]:row.station?'RJ45':t('Lens','镜头'));
    return `<button type="button" aria-haspopup="dialog" class="preview"><span class="image-window">${mediaTile(key,arm)}
      <span class="open-preview">${icon('play')}</span></span><span class="example-name"><strong>${escape(title)}</strong></span>
      <span class="example-note">${note}</span></button>`;
  }).join('');
  $$('.preview').forEach((button,i)=>button.addEventListener('click',()=>{
    const [key,arm]=entries[i],row=byKey.get(key);
    film(row,arm,button);
  }));
  const coverage=new Map();
  for(const [id,name] of Object.entries(robots)){
    const count=inventory.filter(row=>row.robots.includes(id)).length;
    if(!coverage.has(count))coverage.set(count,[]);
    coverage.get(count).push(`<a href="#robots/${id}">${escape(name)}</a>`);
  }
  $('#robot-coverage').innerHTML=[...coverage].sort(([a],[b])=>b-a).map(([count,links])=>
    `<div><strong>${t(count+' tasks',count+' 项任务')}</strong><div>${links.join('')}</div></div>`).join('');
  playPreviews();
}
previewToggle.addEventListener('click',()=>{
  galleryPaused=!galleryPaused;
  playPreviews();
});
if('IntersectionObserver' in window){
  new IntersectionObserver(([entry])=>{
    galleryVisible=entry.isIntersecting;
    playPreviews();
  },{threshold:.02}).observe(previews);
}
motion.addEventListener('change',()=>{
  galleryPaused=motion.matches||!!navigator.connection?.saveData;
  playPreviews();
});
$$('.switcher button').forEach(b=>b.addEventListener('click',()=>{
  if(group===b.dataset.set)return;
  group=b.dataset.set;showPreviews();
  try{history.replaceState(null,'',group==='tasks'?'#environments':'#robots'+(group==='lens'?'/lens':''))}catch(_){}
}));
document.addEventListener('visibilitychange',playPreviews);
modal.addEventListener('close',playPreviews);

// Use protocol IDs for selection. Workcell numbers are legacy media routes.
const unified=window.MILLI_UNIFIED, {scenes}=window.MILLI_LIBRARY;
const {axes}=window.MILLI_MEASURES;
const axisByKey=key=>axes.find(a=>a.key===key);
const colLabel=a=>t(...a.name);
const taskName=row=>row[lang];
const domainLabels={industrial:['Industrial','工业'],everyday:['Everyday','日常'],scientific:['Scientific','科学']};
const domainName=key=>t(...domainLabels[key]);
const byKey=new Map(unified.tasks.map(row=>[row.task,row]));
const collections=Object.keys(domainLabels).map(key=>unified.tasks.filter(row=>row.domain===key));
const industrial=collections[0];
// Interleave the three domains without changing native IDs or CSV order.
const inventory=Array.from({length:Math.max(...collections.map(rows=>rows.length))},(_,i)=>
  collections.map(rows=>rows[i])).flat().filter(Boolean);
const covers=(row,key)=>!key||Object.hasOwn(row.criteria,key);
const members=key=>inventory.filter(row=>covers(row,key));
const stationHash=(row,arm='ac')=>row.station?
  `#workcells/${row.station}/${row.sub}/${arm}/head`:`#workcells/${row.domain}/${row.task}/${replayArm(row,arm)}`;
const wall=window.MilliWall($('#mosaic'),{
  base:'assets/mosaic/',version:'scientific-1',sequence:window.MILLI_MOSAIC,zh:zh(),
  name:key=>taskName(byKey.get(key)),robot:arm=>robots[arm],
  href:(key,arm)=>stationHash(byKey.get(key),arm),
  open:(key,arm,mode,element)=>film(byKey.get(key),arm,element)
});
// All media consumers resolve a task and robot through the same recording index.
function replayArm(row,arm){
  return row.replay_robots.includes(arm)?arm:row.replay_robots[0];
}
function recording(row,arm='ac'){
  arm=replayArm(row,arm);
  if(row.science){
    const path='assets/scientific/'+row.task;
    const {frames,chapters}=row.science;
    return {arm,src:path+'.mp4',thumb:path+'.webp',poster:path+'.webp',layout:'single',
      fps:50,frames,speed:1,marks:chapters.map(([frame,en,cn])=>[frame,t(en,cn)])};
  }
  const scene=scenes[row.task],run=scene?.runs[arm];
  if(run){
    const folder='everyday/library/';
    const thumb=folder+'stills/'+row.task+'/'+arm+'.webp';
    return {arm,src:folder+'clips/'+row.task+'/'+arm+'.mp4',thumb,layout:'dual',seed:scene.seed,
      fps:25,frames:run.frames,speed:1,marks:run.marks,metrics:run.metrics,retained:run.ok};
  }
  const take=window.MILLI_REPLAYS[row.task]?.[arm];
  if(take.demo!==undefined){
    const path='assets/films/demo'+take.demo;
    return {...take,arm,src:path+'.mp4',thumb:path+'.webp',layout:'single'};
  }
  const path='assets/replays/'+row.task+'/'+arm;
  return {...take,arm,src:path+'.mp4',thumb:path+'-thumb.webp',poster:path+'.webp'};
}
const still=(row,arm)=>recording(row,arm).thumb;
const replayLabel=(row,reel)=>taskName(row)+' · '+robots[reel.arm];
function reelNote(reel){
  const notes=[t('Simulation replay','仿真回放'),robots[reel.arm]];
  if(reel.seed!=null)notes.push(t('Seed ','种子 ')+reel.seed);
  if(reel.speed!==1)notes.push(t('Source sped up ','原录像已加速至 ')+reel.speed+'×');
  if(reel.nativeStrict===false)notes.push(t('Seated, but failed the original contact quality checks','已插接并保持，未通过全部原生接触质量检查'));
  if(reel.retained===false)notes.push(t('Not retained after release','松手后未保持'));
  if(reel.demo!==undefined)notes.push(t('CEM-14 after handoff','交接后由 CEM-14 操作'));
  return notes.join(' · ');
}
function mediaTile(key,arm='ac'){
  const reel=recording(byKey.get(key),arm);
  return `<video class="tile-${reel.layout}" poster="${reel.thumb}" src="${reel.src}" preload="none" muted loop playsinline disablepictureinpicture tabindex="-1" aria-hidden="true"></video>`;
}
function previewItem(button){
  stopPreview();
  if(!button||motion.matches||navigator.connection?.saveData)return;
  const frame=button.querySelector('.grid-frame');
  const start=setTimeout(()=>{
    frame.insertAdjacentHTML('beforeend',mediaTile(button.dataset.key,state.arm||'ac'));
    const video=frame.querySelector('video');
    video.play().catch(()=>{});
  },230);
  stopPreview=()=>{
    stopPreview=()=>{};
    clearTimeout(start);
    const video=frame.querySelector('video');
    if(video){video.pause();video.remove()}
  };
}
function film(row,arm,element){
  const reel=recording(row,arm);
  show('film',element,`<section class="theater"><div class="media-heading">
    <h3 id="dialog-title">${escape(taskName(row))}</h3>${closeButton()}</div>
    <nav aria-label="${t('Robot','机器人')}">${row.replay_robots.map(id=>
      `<button data-reel="${id}" aria-pressed="${id===reel.arm}">${robots[id]}</button>`).join('')}</nav>
    <div class="player-host"></div>
    <a class="text-link task-link">${t('View task','查看任务')}${icon('next')}</a></section>`);
  const link=body.querySelector('.task-link');
  let dispose;
  function load(id){
    dispose?.();
    for(const button of body.querySelectorAll('[data-reel]'))button.setAttribute('aria-pressed',String(button.dataset.reel===id));
    link.href=stationHash(row,id);
    dispose=player(body.querySelector('.player-host'),row,recording(row,id),true);
  }
  body.querySelectorAll('[data-reel]').forEach(button=>button.addEventListener('click',()=>load(button.dataset.reel)));
  modal.addEventListener('close',()=>dispose?.(),{once:true});
  link.addEventListener('click',hide);
  load(reel.arm);
}

function formatTime(s){
  const cs=Math.round(s*100);
  return Math.floor(cs/6000)+':'+((cs%6000)/100).toFixed(2).padStart(5,'0');
}
const viewLabels=()=>({
  all:t('All views','全部视角'),main:t('Main','主视角'),detail:t('Detail','细节'),
  left:t('Left wrist','左腕'),right:t('Right wrist','右腕')
});
const actionButton=(key,name,symbol)=>`<button type="button" data-action="${key}" aria-label="${name}" title="${name}">${icon(symbol)}</button>`;
let rate=1;
// Project one encoded recording into different crops, keeping time and seeking identical.
function player(host,row,reel,inDialog=false,initial='all'){
  const {layout,fps}=reel;
  const views=layout==='triple'?['all','main','left','right']:layout==='dual'?['all','main','detail']:['all'];
  const names=viewLabels();
  const title=escape(replayLabel(row,reel));
  const note=layout==='triple'?t('Head · left and right wrists','头部 · 左腕与右腕'):
    layout==='dual'?(reel.mounted?t('Head · wrist','头部 · 腕部'):t('Wide · close-up','全景 · 近景')):t('Observer camera','观察相机');
  const viewPicker=views.length>1?`<label class="selector view-selector"><select aria-label="${t('Camera view','画面视角')}" data-views>
    ${options(views.map(v=>[v,names[v]]),views.includes(initial)?initial:'all')}</select></label>`:'';
  const marks=reel.marks||[];
  const chapterPicker=marks.length>7;
  const markers=chapterPicker?`<label class="chapter-menu selector">
    <select data-chapters aria-label="${t('Jump to a chapter','跳转至动作节点')}">
      ${options(marks.map(([frame,name])=>[frame,formatTime(frame/fps)+'  ·  '+stageName(name)]),0)}
    </select></label>`:marks.map(([frame,name])=>`<button type="button" data-frame="${frame}"><span>${(frame/fps).toFixed(2)}s</span>${escape(stageName(name))}</button>`).join('');
  host.innerHTML=`<div class="deck" data-layout="${layout}" tabindex="0" role="group" aria-label="${title}">
    <div class="projector">
      <video class="task-film" playsinline muted preload="metadata" aria-label="${title}"${reel.poster?' poster="'+reel.poster+'"':''}></video>
      <button type="button" class="screen-play" data-action="toggle" aria-label="${t('Play','播放')}">${icon('play')}</button>
      <div class="retry" hidden><span>${t('Could not load the recording.','录像加载失败。')}</span><button type="button" data-action="retry">${t('Retry','重试')}</button></div>
    </div>
    <div class="transport">
      ${actionButton('play',t('Play','播放'),'play')}
      <output class="clock" aria-live="off"></output>
      <input type="range" min="0" value="0" step="1" max="${reel.frames-1}" aria-label="${t('Seek by frame','按帧定位')}">
      ${actionButton('back',t('Previous frame (,)','上一帧（,）'),'back-frame')}
      ${actionButton('next',t('Next frame (.)','下一帧（.）'),'next-frame')}
      <label class="selector"><select aria-label="${t('Playback speed','播放速度')}" data-speed>${options([.25,.5,.75,1,1.5,2].map(n=>[n,n+'×']),rate)}</select></label>
      ${actionButton('expand',t('Fullscreen','全屏'),'expand')}
    </div>
  </div>
  <div class="player-caption"><span>${note}</span><span class="frame-no"></span></div>
  ${markers?`<div class="chapters" aria-label="${t('Key moments','关键时刻')}">${markers}</div>`:''}
  <p class="take-info">${escape(reelNote(reel))}</p>`;
  const find=selector=>host.querySelector(selector);
  const toolbar=inDialog?host:host.parentElement.querySelector('.player-tools');
  toolbar.insertAdjacentHTML(inDialog?'afterbegin':'beforeend',viewPicker);
  const view=toolbar.querySelector('[data-views]');
  const deck=find('.deck'),video=find('video'),range=find('input'),play=find('[data-action="play"]');
  const output=find('.clock'),frameNo=find('.frame-no'),speed=find('[data-speed]');
  const menu=find('[data-chapters]');
  menu?.addEventListener('change',()=>seek(+menu.value));
  const chapters=[...host.querySelectorAll('[data-frame]')];
  let last=-1,userPaused=false,disposed=false;
  function setView(){
    deck.dataset.view=view?.value||'all';
    const labels={main:layout==='dual'&&!reel.mounted?t('Wide','全景'):t('Head','头部'),detail:reel.mounted?t('Wrist','腕部'):t('Close-up','近景')};
    find('.player-caption span').textContent=deck.dataset.view==='all'?note:labels[view.value]||names[view.value];
  }
  setView();
  view?.addEventListener('change',setView);
  function update(){
    const n=Math.min(reel.frames-1,Math.floor(video.currentTime*fps+.001));
    if(n===last)return;
    last=n;range.value=n;
    output.textContent=formatTime(n/fps);
    frameNo.textContent=t('Frame ','帧 ')+(n+1)+' / '+reel.frames+' · '+fps+' fps';
    range.setAttribute('aria-valuetext',frameNo.textContent);
    if(menu)menu.selectedIndex=Math.max(0,marks.findLastIndex(([frame])=>frame<=n));
    const current=chapters.filter(b=>+b.dataset.frame<=n).at(-1);
    for(const btn of chapters)btn.classList.toggle('passed',btn===current);
  }
  function status(){
    const stopped=video.paused||video.ended;
    deck.classList.toggle('playing',!stopped);
    play.innerHTML=icon(stopped?'play':'stop');
    play.title=stopped?t('Play','播放'):t('Pause','暂停');
    play.setAttribute('aria-label',play.title);
    find('.screen-play').setAttribute('aria-label',play.title);
  }
  function start(){
    if(!disposed&&!document.hidden&&!userPaused&&(inDialog||!modal.open))video.play().catch(status);
  }
  function seek(frame){
    userPaused=true;
    video.pause();
    video.currentTime=(Math.min(reel.frames-1,Math.max(0,frame))+.1)/fps;
    update();
  }
  function action(key){
    if(key==='toggle'||key==='play'){
      userPaused=!video.paused;
      if(userPaused)video.pause();else start();
    }else if(key==='back'||key==='next')seek(last+(key==='next'?1:-1));
    else if(key==='retry'){
      find('.retry').hidden=true;video.load();userPaused=false;start();
    }else if(key==='expand'){
      if(document.fullscreenElement)document.exitFullscreen();
      else if(deck.requestFullscreen)deck.requestFullscreen().catch(()=>{});
      else if(video.webkitEnterFullscreen)video.webkitEnterFullscreen();
      else if(!inDialog)film(row,reel.arm,find('[data-action="expand"]'));
    }
  }
  const click=e=>{
    const btn=e.target.closest('button');
    if(btn?.dataset.action)action(btn.dataset.action);
    else if(btn?.hasAttribute('data-frame'))seek(+btn.dataset.frame);
  };
  host.addEventListener('click',click);
  deck.addEventListener('keydown',e=>{
    if(e.target.matches('input,select')||e.ctrlKey||e.altKey||e.metaKey)return;
    const key={',':'back','.':'next',k:'toggle',K:'toggle',ArrowLeft:'back',ArrowRight:'next'}[e.key];
    if(key){e.preventDefault();action(key)}
  });
  range.addEventListener('input',()=>seek(+range.value));
  speed.addEventListener('change',()=>{rate=+speed.value;video.playbackRate=rate});
  for(const event of ['timeupdate','seeked','loadedmetadata','ended'])video.addEventListener(event,update);
  for(const event of ['play','pause','ended'])video.addEventListener(event,status);
  video.addEventListener('error',()=>{if(!disposed)find('.retry').hidden=false});
  let visibleHere=inDialog;
  function sync(){
    if(!visibleHere||document.hidden||(!inDialog&&modal.open))video.pause();
    else if(!video.ended&&!motion.matches&&!navigator.connection?.saveData)start();
  }
  const observer=new IntersectionObserver(([entry])=>{visibleHere=entry.isIntersecting;sync()},{threshold:.25});
  observer.observe(deck);
  document.addEventListener('visibilitychange',sync);
  modal.addEventListener('close',sync);
  video.src=reel.src;video.defaultPlaybackRate=rate;video.playbackRate=rate;
  status();update();
  if(inDialog)start();
  return ()=>{
    disposed=true;observer.disconnect();
    host.removeEventListener('click',click);
    document.removeEventListener('visibilitychange',sync);
    modal.removeEventListener('close',sync);
    video.pause();video.removeAttribute('src');video.load();
  };
}

const comparisonDefaults=[
  ['usb-c','mac-usb'],['rj45','zipper'],['slide-cycle','lens'],
  ['m3-loosen','cabinet'],['gauge-inspect','keycap']
];
// Compare any two tasks, or all recorded robots for a task, without leaving the collection.
function compare(row,arm,button,allRobots=false){
  const alternate=inventory.find(r=>r.domain!==row.domain&&Object.keys(row.criteria).some(key=>covers(r,key)));
  const other=comparisonDefaults.find(entry=>entry.includes(row.task))?.find(key=>key!==row.task);
  const selected=other||alternate?.task||row.task;
  const available=row.replay_robots;
  show('compare',button,`<section class="comparison">
    <div class="media-heading"><h3 id="dialog-title">${t('Compare replays','对比回放')}</h3>${closeButton()}</div>
    <div class="compare-tools">
      <label class="selector"><select aria-label="${t('Compare with','对比对象')}" id="partner">
        ${available.length>1?`<option value="all">${t('Same task · All '+available.length+' robots','同一任务 · '+available.length+' 种机器人')}</option>`:''}
        ${options(inventory.map(r=>[r.task,domainName(r.domain)+' · '+taskName(r)]),selected)}</select></label>
      <label class="selector"><select id="partner-bot" aria-label="${t('Second robot','对比机器人')}"></select></label>
    </div>
    <div class="compare-grid"></div>
    <div class="transport">${actionButton('play',t('Play','播放'),'play')}<output class="clock"></output>
      <input aria-label="${t('Compare at time','对比时刻')}" type="range" min="0" step="any" value="0">
      ${actionButton('back',t('Previous frame','上一帧'),'back-frame')}
      ${actionButton('next',t('Next frame','下一帧'),'next-frame')}
    </div>
    <p>${t('Recordings start together at zero. Shorter replays hold their last frame.','从各自的第 0 秒同时播放，先结束的录像停在末帧。')}</p>
  </section>`);
  const partner=$('#partner'),robot=$('#partner-bot'),grid=$('.compare-grid');
  const time=body.querySelector('input'),play=body.querySelector('[data-action=play]');
  const clock=body.querySelector('.clock');
  if(allRobots&&available.length>1)partner.value='all';
  let films=[],timer,playing=false,session=0;
  function stop(){
    session++;
    playing=false;
    cancelAnimationFrame(timer);
    films.forEach(v=>v.pause());
    play.innerHTML=icon('play');play.title=t('Play','播放');play.setAttribute('aria-label',play.title);
  }
  function seek(sec){
    stop();
    time.value=Math.min(+time.max,Math.max(0,sec));
    clock.textContent=formatTime(+time.value);
    for(const v of films)v.currentTime=Math.min(+time.value,+v.dataset.end);
  }
  function run(){
    if(+time.value>=+time.max-.01)seek(0);
    const ticket=++session;
    playing=true;
    play.innerHTML=icon('stop');play.title=t('Pause','暂停');play.setAttribute('aria-label',play.title);
    const active=films.filter(v=>+time.value<+v.dataset.end);
    const tick=()=>{
      if(!playing||session!==ticket)return;
      const current=Math.max(...films.map(v=>v.currentTime));
      time.value=current;clock.textContent=formatTime(current);
      if(active.every(v=>v.ended||v.error)){stop();return}
      timer=requestAnimationFrame(tick);
    };
    // Buffer the initial frames together before starting the shared transport.
    const ready=v=>new Promise(resolve=>{
      if(v.readyState>=2||v.error){resolve();return}
      v.addEventListener('loadeddata',resolve,{once:true});
      v.addEventListener('error',resolve,{once:true});
    });
    Promise.all(active.map(ready)).then(async()=>{
      if(session!==ticket)return;
      await Promise.all(active.map(v=>v.play().catch(()=>{})));
      if(!playing||session!==ticket)return;
      if(active.every(v=>v.paused)){stop();return}
      tick();
    });
  }
  function render(resetRobot){
    stop();
    const all=partner.value==='all',right=byKey.get(partner.value);
    robot.parentElement.hidden=all;
    if(!all&&resetRobot){
      const choices=right.replay_robots;
      robot.innerHTML=options(choices.map(id=>[id,robots[id]]),choices.find(id=>id!==arm&&row===right)||choices[0]);
    }
    const entries=all?available.map(id=>[row,id]):[[row,arm],[right,robot.value]];
    grid.dataset.count=entries.length;
    const durations=[];
    grid.innerHTML=entries.map(([r,id])=>{
      const reel=recording(r,id),end=reel.frames/reel.fps;
      durations.push(end);
      return `<figure><div class="compare-shot" data-layout="${reel.layout}">
        <video playsinline muted preload="auto" data-end="${end}" src="${reel.src}" aria-label="${escape(replayLabel(r,reel))}"></video>
        <span hidden>${t('Video unavailable','录像加载失败')}</span></div>
        <figcaption><a href="${stationHash(r,id)}">${escape(all?robots[id]:replayLabel(r,reel))}${icon('next')}</a></figcaption></figure>`;
    }).join('');
    films=[...grid.querySelectorAll('video')];
    for(const v of films)v.addEventListener('error',()=>{v.nextElementSibling.hidden=false});
    grid.querySelectorAll('a').forEach(a=>a.addEventListener('click',hide));
    time.max=Math.max(...durations);time.value=0;clock.textContent=formatTime(0);
    if(!motion.matches&&!navigator.connection?.saveData)run();
  }
  const fps=recording(row,arm).fps;
  play.onclick=()=>playing?stop():run();
  body.querySelector('[data-action=back]').onclick=()=>seek(+time.value-1/fps);
  body.querySelector('[data-action=next]').onclick=()=>seek(+time.value+1/fps);
  time.oninput=()=>seek(+time.value);
  partner.onchange=()=>render(true);robot.onchange=()=>render(false);
  modal.addEventListener('close',stop,{once:true});
  render(true);
}
const stageNames={
  start:['Start','开始'],end:['End','结束'],align:['Align','对准'],cone:['Cone','导锥'],edge:['Edge','边缘'],
  extract:['Extract','取出'],held:['Hold','保持'],hook:['Hook','钩住'],insert:['Insert','插入'],land:['Land','落下'],
  latch:['Latch','扣合'],leader:['Lead','引导'],lift:['Lift','抬起'],lock:['Lock','锁定'],pick:['Pick','拾取'],
  pinch:['Grip','夹持'],probe0:['Probe 1','触测 1'],probe1:['Probe 2','触测 2'],probe2:['Probe 3','触测 3'],
  raised:['Raise','提起'],release:['Release','松开'],return:['Return','归还'],seal:['Seal','密封'],
  seat:['Seat','落座'],seat1:['Seat 1','落座 1'],seat2:['Seat 2','落座 2'],seat3:['Seat 3','落座 3'],
  slide:['Slide','滑动'],thread:['Thread','接合'],turn:['Turn','旋转'],turn_11:['Turn 11','第 11 转'],turn_23:['Turn 23','第 23 转'],
  withdraw:['Withdraw','撤回'],above_feed:['Above feeder','料架上方'],approach_cap:['Approach','接近'],
  lower_feed:['Lower','下放'],rack_wait:['At rack','架旁'],unload_key:['Release key','放回扳手']
};
function stageName(label){
  const name=stageNames[label.split('.').at(-1)];
  return name?t(...name):zh()?label:window.MILLI_LIBRARY.labels[label]||label;
}

const ruleText=value=>escape(zh()?value:window.MILLI_RULES_EN?.[value]||value);
const axisRules=(row,key)=>row.rules.filter(r=>r.score_axis===key);
// Selected outcomes from milli-63-v4. A single rule can constrain several quantities.
// Each row keeps its rule key so tests can check the threshold and scoring axis.
const examples={
  mounting:[
    {task:'lens-seat',fields:[
      ['final_seat','Radial offset','径向偏心','≤ 50','µm'],
      ['final_seat','Absolute height error','高度绝对误差','< 12','µm'],
      ['final_seat','Lens tilt','镜片倾角','< 0.08','°']
    ],note:['In the final 150 ms, each of the three supports must carry more than 6% of the lens weight.','最后 150 ms 内，三个支点各自承受的载荷都须超过镜片自重的 6%。']},
    {task:'lens',fields:[
      ['lateral_mm','Lateral offset','横向偏差','< 0.88','mm'],
      ['height_mm','Absolute height error','高度绝对误差','< 0.42','mm'],
      ['tilt_deg','Lens tilt','镜头倾角','< 1.2','°']
    ],note:['Final alignment requires credit for lifting or inserting the lens. A lift must clear the camera body by more than 7 mm.','提起或插入镜头至少有一项得分，终态对位才可得分。提起时镜头相对机身的高度须超过 7 mm。']}
  ],
  insertion:[
    {task:'usb-c',fields:[
      ['depth','Absolute depth error','插入深度绝对误差','< 0.040','mm'],
      ['alignment','Lateral offset','横向偏移','< 0.18','mm'],
      ['alignment','Angular error','姿态角误差','< 1.5','°']
    ],note:['Depth accounts for backing plate motion. Alignment in the final 200 ms requires credit for depth, contact or retention.','插深误差已扣除背托位移。插深、触点接触或卡扣保持至少有一项得分，末段 200 ms 的对位才可得分。']},
    {task:'mac-usb',fields:[
      ['insertion_depth','Depth error','插深偏差','[−0.5, +0.36]','mm'],
      ['lateral_mm','Radial offset','径向偏移','< 0.18','mm'],
      ['orientation','Angular error','姿态角误差','< 3','°']
    ],note:['Either plug orientation is valid. The plug must stay in place for at least 0.24 s after release.','插头正反两面均可插入。松手后插头须保持配合至少 0.24 s。']}
  ],
  locking:[
    {task:'ffc',fields:[
      ['locked','Absolute lid angle','翻盖角度绝对值','< 3','°'],
      ['locked','Minimum cam force','最小凸轮接触力','> 0.005','N'],
      ['stable','Axial cable drift','排线端轴向漂移','< 15','µm']
    ],note:['The cam must hold the cable for the final 100 ms. Drift can score only if the lock earns credit.','最后 100 ms 内，凸轮须持续压紧排线。只有锁紧判据得分，排线漂移这一项才可得分。']},
    {task:'bottle',fields:[
      ['clockwise_deg','Net tightening angle','净旋紧角度','≥ 450','°'],
      ['gap_mm','Cap clearance','瓶盖与瓶口间隙','[−0.08, 0.14)','mm'],
      ['lateral_mm','Radial offset','径向偏差','< 0.18','mm']
    ],note:['Count rotation along the thread. The final cap tilt must stay below 0.95°.','只计算沿螺纹旋进的净转角。终态瓶盖倾角须小于 0.95°。']}
  ],
  loosening:[
    {task:'m3-loosen',fields:[
      ['undo.angle','Net reverse turns','反拧净圈数','11.6–12.4','rev'],
      ['undo.depth','Remaining depth','剩余插深','6.00 ± 0.15','mm'],
      ['undo.drift','Depth variation','末段深度极差','< 10','µm']
    ],note:['Turns and drift require credit for hex key engagement, rotation under load or thread pitch.','扳手入孔、承力转动或螺距至少有一项得分，反拧圈数和插深极差才可得分。']},
    {task:'cabinet',fields:[
      ['turned','Lock rotation','锁芯转角','≥ 80','°'],
      ['open_deg','Door opening angle','柜门开角','≥ 40','°'],
      ['open_hold_s','Continuous hold','连续保持时间','≥ 0.3','s']
    ],note:['Turn the lock with the key seated. After unlocking, keep the door at or above 40° with the key in or out.','钥匙到位后转动锁芯。开锁后柜门须持续保持至少 40° 的开角，钥匙可保留或抽出。']}
  ],
  inspection:[
    {task:'gauge-inspect',fields:[
      ['gauge_addresses','Probe position error','触测径向误差','≤ 0.25','mm'],
      ['gauge_settled','Stable dwell per touch','每次稳定触测时长','≥ 80','ms'],
      ['gauge_settled','Probe force','稳定触测力','(0.30, 0.56)','N']
    ],note:['Probe the three sites in order. One immediate repeat is allowed and must meet the same limits.','按顺序触测三点。全程允许一次原位即时复测，复测也须满足相同阈值。']},
    {task:'keycap',fields:[
      ['pressed','Key travel under pressure','按键下压行程','> 2','mm'],
      ['returned','Residual travel after release','松手后行程绝对值','< 0.18','mm']
    ],note:['Press the seated keycap while holding it, then release it and check that the key springs back.','夹持已就位的键帽向下按压，松开后检查按键是否回弹。']}
  ]
};
// Scientific limits apply to the full task. They do not award per-skill points.
const scienceExamples={mounting:'s02',insertion:'s17',locking:'s03',loosening:'s13',inspection:'s08'};
for(const [key,task] of Object.entries(scienceExamples)){
  const d=byKey.get(task).science;
  examples[key].push({task,fields:[
    ['limit',...d.metric,'≤ '+d.limit,d.unit],
    ['reading','Recorded value','回放实测值',reading(d.value),d.unit]
  ],note:d.acceptance});
}
let exampleDomain='';
function selectExample(axis,domain){
  const sample=examples[axis.key].find(s=>byKey.get(s.task).domain===domain);
  const row=byKey.get(sample.task);
  const title=domain==='industrial'?t(...axis.title):taskName(row);
  for(const b of $$('[data-example-domain]'))b.setAttribute('aria-pressed',String(b.dataset.exampleDomain===domain));
  const values=sample.fields.map(([rule,en,cn,limit,unit])=>
    `<div data-rule="${rule}"><dt>${escape(t(en,cn))}</dt><dd><strong>${escape(limit)}</strong> ${unit==='rev'?t('turns','圈'):unit}</dd></div>`).join('');
  $('.metric-example').innerHTML=`<div class="metric-title"><span>${t('Selected criteria','判据示例')}</span>
    <a href="${stationHash(row)}">${escape(title)}${icon('next')}</a></div>
    <dl>${values}</dl><p>${escape(t(...(sample.note||axis.note)))}</p>`;
}
$('#metric-panel').addEventListener('click',e=>{
  const button=e.target.closest('[data-example-domain]');
  if(!button)return;
  exampleDomain=button.dataset.exampleDomain;
  selectExample(axisByKey(currentAxis),exampleDomain);
});
const tabImages={insertion:'mac-usb',locking:'s03',loosening:'cabinet',inspection:'s08'};
let currentAxis=axes[0].key, matrixDomain='';
function renderAxes(){
  const strip=$('#axis-tabs');
  $('#capabilities').setAttribute('aria-label',t('Capabilities and metrics','能力与指标'));
  strip.setAttribute('aria-label',t('Manipulation capabilities','操作能力维度'));
  strip.innerHTML=axes.map(a=>{
    const count=members(a.key).length;
    const image=tabImages[a.key];
    const src=image?still(byKey.get(image)):'assets/observations/'+a.photo+'.webp';
    return `<button role="tab" type="button" class="axis" id="tab-${a.key}" data-axis="${a.key}" aria-controls="metric-panel" aria-selected="false">
      <span class="axis-shot"><img src="${src}" width="400" height="300" alt=""></span>
      <span class="axis-heading"><b lang="en">${a.name[0][0]}</b><span class="axis-word"><strong>${escape(colLabel(a))}</strong><small>${t(count+' tasks',count+' 项任务')}</small></span></span>
    </button>`;
  }).join('');
  $$('.axis').forEach((b,i)=>{
    b.addEventListener('click',()=>showAxis(b.dataset.axis,true));
    b.addEventListener('keydown',e=>{
      const next={ArrowRight:(i+1)%5,ArrowLeft:(i+4)%5,Home:0,End:4}[e.key];
      if(next===undefined)return;
      e.preventDefault();const dest=$$('.axis')[next];
      dest.focus({preventScroll:true});showAxis(dest.dataset.axis,true);
    });
  });
  const any=t('All skills','全部能力');
  $('#axis-filter').setAttribute('aria-label',t('Capability','能力'));
  $('#axis-filter').innerHTML=options([['',any],...axes.map(a=>[a.key,colLabel(a)])],state.axis);
  $('#robot-filter').setAttribute('aria-label',t('Robot filter','筛选机器人'));
  $('#robot-filter').innerHTML=options([['',t('All robots','全部机器人')],...Object.entries(robots)],state.arm);
  showAxis(currentAxis,false);
}
function showAxis(key,update){
  const axis=axisByKey(key);
  if(!axis)return;
  currentAxis=key;
  $$('.axis').forEach(tab=>{
    const active=tab.dataset.axis===key;
    tab.setAttribute('aria-selected',String(active));
    tab.tabIndex=active?0:-1;
  });
  const rows=members(key);
  const panel=$('#metric-panel');
  panel.dataset.axis=key;
  panel.setAttribute('aria-labelledby','tab-'+key);
  const counts=t('Explore '+rows.length+' related tasks','查看 '+rows.length+' 项关联任务');
  const domains=examples[key].map(sample=>{
    const {domain}=byKey.get(sample.task);
    const count=rows.filter(r=>r.domain===domain).length;
    return `<button type="button" data-example-domain="${domain}" aria-controls="example-criteria">${domainName(domain)} <span>${count}</span></button>`;
  }).join('');
  panel.innerHTML=`<div class="dimension-intro"><h2>${escape(colLabel(axis))}${zh()?'<span lang="en">'+axis.name[0]+'</span>':''}</h2>
    <p>${escape(t(...axis.description))}</p>
    <div class="example-domains" role="group" aria-label="${t('Example by domain','切换示例领域')}">${domains}</div>
    <a class="text-link" href="#tasks/${key}">${counts}${icon('next')}</a></div>
    <div class="metric-example" id="example-criteria" aria-live="polite"></div>`;
  // Start with the domain pictured on the tab. Keep the reader's explicit choice.
  selectExample(axis,exampleDomain||(byKey.get(tabImages[key])?.domain||'industrial'));
  if(update){
    try{history.replaceState(null,'','#capabilities/'+key)}catch(_){}
  }
}
function outcomeLabel(rule){
  if(!rule.score_axis||rule.group===rule.score_axis)return '';
  const label=rule.group==='verification'?t('Verification','外部验收'):t('Final state','终态');
  return `<small class="outcome-label">${label}</small>`;
}
function ruleLine(rule){
  const unit=zh()&&rule.unit&&rule.unit!=='bool'?' · '+ruleText(rule.unit):'';
  return `<div><dt>${outcomeLabel(rule)}${ruleText(rule.requirement)}</dt><dd>${ruleText(rule.window)}${unit}</dd></div>`;
}
function reading(value){
  if(value==null)return '—';
  return Number(value.toPrecision(4)).toString().replace('e-','e−');
}
function measurement(d,value){
  return value==null?'—':reading(value)+(['°','%'].includes(d.unit)?'':' ')+d.unit;
}
function scienceReading(d){
  const trial=d.episodes.find(e=>e.role==='primary');
  return `<dl class="instrument-reading">
    <div><dt>${escape(t(...d.metric))}</dt><dd>≤ ${measurement(d,d.limit)}</dd></div>
    <div><dt>${t('Recorded value','回放实测值')} · ${trial.id}</dt><dd>${measurement(d,trial.value)}</dd></div>
    </dl><p class="note">${escape(t(...d.acceptance))}</p>`;
}
function scienceTrials(d){
  const lines=d.episodes.map(e=>{
    const status=e.passed?t('Pass','通过'):t('Fail','未通过');
    const failure=e.passed?'':`<small>${e.within==null?t('No valid reading. ','无有效读数。'):''}${escape(t(...e.failed))}</small>`;
    const id=e.role==='primary'?`<button type="button" data-primary aria-label="${t('Play trial ','播放回合 ')}${e.id}">${e.id}${icon('play')}</button>`:e.id;
    return `<tr data-episode="${e.id}"><th scope="row">${id}</th>
      <td>${measurement(d,e.value)}</td><td><strong class="${e.passed?'accepted':'rejected'}">${status}</strong>${failure}</td></tr>`;
  }).join('');
  return `<details class="gates trials"><summary>${t('Acceptance records · '+d.episodes.length+' trials','逐回合验收 · '+d.episodes.length+' 条记录')}<i class="plus"></i></summary>
    <table><thead><tr><th scope="col">${t('Trial','回合')}</th><th scope="col">${t('Reading','实测值')}</th>
    <th scope="col">${t('Result and failed checks','结果与未满足条件')}</th></tr></thead><tbody>${lines}</tbody></table>
    <p class="note">${t('Select the play symbol to watch the recorded trial. The CSV preserves full precision.','点击播放图标查看对应回合。CSV 保留原始数值精度。')}</p>
    <a class="text-link" href="data/scientific.csv" download>${t('All 316 trials · CSV','全部 316 条记录 · CSV')}</a></details>`;
}
function scienceGuide(row){
  const skills=axes.filter(a=>covers(row,a.key));
  return `<section class="task-score instrument"><div><h4>${t('Acceptance criteria','验收条件')}</h4>
    <a href="#acceptance">${t('How trials are verified','验收方法')}${icon('next')}</a></div>
    <ul>${skills.map(a=>`<li data-axis="${a.key}">${colLabel(a)}</li>`).join('')}</ul>
    ${scienceReading(row.science)}</section>${scienceTrials(row.science)}`;
}
function inspectCriterion(opener,row,key){
  const a=axisByKey(key),checks=axisRules(row,key);
  const fields=checks.map(r=>`<li><code>${escape(r.key)}</code><code>${escape(r.source)}</code>
    <code>${escape(r.requires.join(', ')||'—')}</code>
    ${r.credit_evidence.length?`<span class="evidence">${t('Credit requires a positive score on at least one of','以下至少一项得分须大于零')} <code>${escape(r.credit_evidence.join(', '))}</code></span>`:''}</li>`).join('');
  const d=row.science;
  const content=d?`<p class="mono measure-id">${d.id} · ${escape(d.instrument)}</p>
    <p>${escape(t(...d.instruction))}</p>${scienceReading(d)}`:
    `<p class="mono measure-id">${unified.version} · ${escape(row.task)}</p><dl>${checks.map(ruleLine).join('')}</dl>
    <p class="note">${t('Each check contributes once to this skill. Final state and verification checks need positive evidence from the skill’s direct checks. Safety is reported separately.','每条判据仅计入本能力一次。终态和外部验收计分前，本能力至少一条直接判据须有正分。安全合规率单独报告。')}</p>
    <details><summary>${t('Evidence and prerequisites','证据与前置条件')}<i class="plus"></i></summary>
    <ul><li class="field-label"><span>${t('Check','判据')}</span><span>${t('Source','来源')}</span><span>${t('Requires','前置条件')}</span></li>${fields}</ul></details>`;
  show('measures',opener,`<section class="cases measure-card" data-axis="${key}">
    <div class="media-heading"><div><p class="dimension-name">${escape(colLabel(a))}<span>${domainName(row.domain)}</span></p>
    <h3 id="dialog-title">${escape(taskName(row))}</h3></div>${closeButton()}</div>
    ${content}
    <a class="text-link" href="${stationHash(row)}">${t('View task','查看任务')}${icon('next')}</a></section>`);
  body.querySelector('.measure-card a').addEventListener('click',e=>{
    if(!e.ctrlKey&&!e.metaKey&&!e.shiftKey&&!e.altKey)hide();
  });
}
function domainButtons(selected){
  return ['',...Object.keys(domainLabels)].map(key=>`<button type="button" data-domain="${key}" aria-pressed="${key===selected}">${key?domainName(key):t('All','全部')} <span>${key?unified.by_domain[key]:inventory.length}</span></button>`).join('');
}
function matrix(){
  const rows=inventory.filter(row=>!matrixDomain||row.domain===matrixDomain);
  const note=t('Select a dot for the physical checks, or a task to open its recording and criteria.','点圆点查看物理判据，点任务名称查看画面与详情。');
  const head=axes.map(a=>{
    const num=rows.filter(row=>covers(row,a.key)).length;
    return `<th scope="col" data-axis="${a.key}"><a href="#capabilities/${a.key}">${escape(colLabel(a))}</a><span class="col-size">${num}</span></th>`;
  }).join('');
  const body=rows.map(row=>{
    const cells=axes.map(a=>{
      const label=escape(taskName(row)+' · '+colLabel(a));
      return `<td data-axis="${a.key}">${covers(row,a.key)?`<button type="button" data-task="${row.task}" aria-haspopup="dialog" class="spot" title="${label}" aria-label="${label}"></button>`:''}</td>`;
    }).join('');
    return `<tr><th scope="row"><a href="${stationHash(row)}"><small>${domainName(row.domain)}</small><span>${escape(taskName(row))}</span></a></th>${cells}</tr>`;
  }).join('');
  $('#matrix-content').innerHTML=`<div class="matrix-head"><div class="segments" role="group" aria-label="${t('Matrix domain','矩阵领域')}">${domainButtons(matrixDomain)}</div>
    <a class="text-link" href="data/unified.csv" download>${icon('crop')}${t('All '+inventory.length+' tasks · CSV','全部 '+inventory.length+' 项 · CSV')}</a></div>
    <p class="matrix-note">${note}</p><div class="matrix-scroll" tabindex="0"><table><caption class="sr">${t('Tasks by capability','任务与能力维度对应关系')}</caption>
    <thead><tr><th scope="col">${t('Domain and task','领域与任务')}</th>${head}</tr></thead><tbody>${body}</tbody></table></div>`;
}
$('#matrix-content').addEventListener('click',e=>{
  const button=e.target.closest('button.spot');
  if(button)inspectCriterion(button,byKey.get(button.dataset.task),button.closest('td').dataset.axis);
  const domain=e.target.closest('[data-domain]');
  if(domain){
    matrixDomain=domain.dataset.domain;matrix();
    $('#matrix-content [aria-pressed=true]').focus({preventScroll:true});
  }
});
function acceptanceGates(row){
  const groups=[
    ['quality',t('Required for functional success','功能成功的必要条件')],
    ['verification',t('Required verification','必要的外部验收')],
    ['safety',t('Safety compliance','安全合规')]
  ];
  const sections=groups.map(([key,label])=>{
    const rules=row.rules.filter(r=>!r.score_axis&&r.group===key);
    if(!rules.length)return '';
    return `<h4>${label}</h4><dl>${rules.map(ruleLine).join('')}</dl>`;
  }).join('');
  if(!sections)return '';
  return `<details class="gates"><summary>${t('Additional checks and safety','其他判据与安全合规')}<i class="plus"></i></summary>${sections}</details>`;
}
function taskIndicators(row){
  const tags=axes.filter(a=>covers(row,a.key));
  const table=tags.flatMap(a=>axisRules(row,a.key).map(r=>`<tr data-axis="${a.key}"><td><a href="#capabilities/${a.key}">${colLabel(a)}</a></td><th scope="row">${outcomeLabel(r)}${ruleText(r.requirement)}</th><td>${ruleText(r.window)}${zh()&&r.unit&&r.unit!=='bool'?'<br>'+ruleText(r.unit):''}</td></tr>`)).join('');
  return `<div class="metric-list"><table><caption class="sr">${escape(taskName(row))}</caption>
    <thead><tr><th scope="col">${t('Skill','能力')}</th><th scope="col">${t('Physical check','物理判据')}</th><th scope="col">${t('Window','时段及单位')}</th></tr></thead><tbody>${table}</tbody></table>
    <p>${t('Functional success requires every applicable skill, quality and verification check. Safety is reported separately.','功能成功须通过所有适用的能力判据、质量条件和外部验收。安全合规率单独统计。')}</p></div>${acceptanceGates(row)}`;
}

function options(entries,selected){
  return entries.map(([key,name])=>'<option value="'+escape(key)+'"'+(String(selected)===String(key)?' selected':'')+'>'+escape(name)+'</option>').join('');
}
const normalized=s=>s.toLowerCase().replace(/[\s._-]/g,'');
const searchIndex=new Map(inventory.map(row=>[row.task,normalized([
  row.task,row.native_id,row.siteId,row.en,row.zh,row.domain,...domainLabels[row.domain],
  ...(row.science?[row.science.instrument,...row.science.field,...row.science.metric,...row.science.instruction,
    ...row.science.acceptance,...row.science.episodes.map(e=>e.id)]:[]),
  covers(row,'mounting')?'安装定位':'',covers(row,'inspection')?'主动检验':'',...row.robots.flatMap(r=>[r,robots[r]]),
  ...row.rules.flatMap(r=>[r.key,r.requirement,window.MILLI_RULES_EN[r.requirement]]),
  ...axes.filter(a=>covers(row,a.key)).flatMap(a=>a.name)
].join(' '))]));
function filterMatches(){
  const query=normalized(state.search);
  return inventory.filter(row=>(!state.domain||state.domain===row.domain)&&covers(row,state.axis)&&
    (!state.arm||row.robots.includes(state.arm))&&(!query||searchIndex.get(row.task).includes(query)));
}
function resetSearch(){state.search='';$('#find').value=''}
// The film grid and detail view share filters and task selection.
const collection=$('#workcells');
const pageSize=12;
function gridPage(rows){
  const pages=Math.ceil(rows.length/pageSize);
  state.page=Math.max(0,Math.min(state.page,pages-1));
  const start=state.page*pageSize;
  $('#page-nav').hidden=pages<2;
  $('#page-nav').innerHTML=`<button type="button" data-step="-1" aria-label="${t('Previous page','上一页')}" ${state.page===0?'disabled':''}>${icon('prev')}</button>
    <span>${state.page+1} / ${pages}</span>
    <button type="button" data-step="1" aria-label="${t('Next page','下一页')}" ${state.page>=pages-1?'disabled':''}>${icon('next')}</button>`;
  return rows.slice(start,start+pageSize).map(row=>{
    return `<button type="button" data-key="${row.task}" class="library-item">
      <span class="grid-frame"><img src="${still(row,state.arm||'ac')}" alt="" loading="lazy">
        <span>${icon('play')}${t('Replay','回放')}${state.arm?' · '+robots[replayArm(row,state.arm)]:''}</span></span>
      <small>${domainName(row.domain)}</small><strong>${escape(taskName(row))}</strong>
    </button>`;
  }).join('');
}
function openGrid(page=0,push=false){
  state.page=page;state.grid=true;
  list();viewer();recordRoute('#library',push);
}
function goLibrary(){
  $('#filters').scrollIntoView({block:'start',behavior:motion.matches?'instant':'smooth'});
}
$('#page-nav').addEventListener('click',e=>{
  const step=e.target.closest('button')?.dataset.step;
  if(step){
    openGrid(state.page+Number(step));goLibrary();
    $('#stations button').focus({preventScroll:true});
  }
});
$('#layout').addEventListener('click',e=>{
  const dest=e.target.closest('button')?.dataset.layout;
  if(!dest)return;
  if(dest==='grid'){
    const index=filterMatches().findIndex(r=>r.task===state.key);
    openGrid(Math.floor(index/pageSize),true);
  }else{
    state.grid=false;
    const rows=filterMatches(),pageRows=rows.slice(state.page*pageSize,(state.page+1)*pageSize);
    const current=pageRows.find(row=>row.task===state.key)||pageRows[0];
    if(current)choose(current,state.arm||'ac',true);else applyFilters();
  }
  $('#layout [aria-pressed=true]').focus({preventScroll:true});
});
let stopPreview=()=>{};
for(const event of ['pointerover','focusin']){
  $('#stations').addEventListener(event,e=>{
    const button=e.target.closest('.library-item');
    if(button&&e.pointerType!=='touch'&&!button.contains(e.relatedTarget)&&
       (event!=='focusin'||button.matches(':focus-visible')))previewItem(button);
  });
}
for(const event of ['pointerout','focusout']){
  $('#stations').addEventListener(event,e=>{
    const button=e.target.closest('.library-item');
    if(button&&!button.contains(e.relatedTarget))stopPreview();
  });
}
document.addEventListener('visibilitychange',()=>{if(document.hidden)stopPreview()});
motion.addEventListener('change',()=>{if(motion.matches)stopPreview()});

const rail=$('.index-list');
function revealSelectedTask(){
  const active=$('#stations [aria-pressed=true]');
  if(!active?.offsetHeight)return;
  const top=active.offsetTop-$('.search').offsetHeight;
  if(top<rail.scrollTop||active.offsetTop+active.offsetHeight>rail.scrollTop+rail.clientHeight)
    rail.scrollTop=Math.max(0,top-rail.clientHeight*.25);
}
// A shorter task, a collapsed panel or a smaller window can hide the selected row.
if(window.ResizeObserver)new ResizeObserver(revealSelectedTask).observe(rail);

let railKey;
function list(){
  stopPreview();
  collection.classList.toggle('is-grid',state.grid);
  $('#layout').setAttribute('aria-label',t('Task view','任务视图'));
  for(const b of $$('#layout button')){
    b.setAttribute('aria-pressed',String((b.dataset.layout==='grid')===state.grid));
    b.setAttribute('aria-label',b.textContent.trim());
    b.title=b.textContent.trim();
  }
  $('#page-nav').hidden=true;
  const match=filterMatches();
  $('#domains').setAttribute('aria-label',t('Task domain','任务领域'));
  $('#domains').innerHTML=domainButtons(state.domain);
  $('#axis-filter').value=state.axis;
  $('#robot-filter').value=state.arm;
  const note=$('#replay-note');
  note.hidden=!state.arm||!match.some(row=>!row.replay_robots.includes(state.arm));
  note.textContent=note.hidden?'':t(
    `${robots[state.arm]} supports these tasks. No recordings are available for this robot. Previews show AC-One.`,
    `${robots[state.arm]} 支持这些任务，暂未收录该机型的回放。预览使用 AC-One 的录像。`);
  $('#coverage').textContent=t(match.length+(match.length===1?' task':' tasks'),match.length+' 项任务');
  $('#matches').textContent=match.length+' / '+inventory.length;
  // Changing the active task keeps the existing rail, thumbnails and scroll position.
  const key=JSON.stringify([lang,state.arm,match.map(row=>row.task)]);
  if(!state.grid&&railKey===key){
    for(const b of $$('#stations [data-key]'))b.setAttribute('aria-pressed',String(b.dataset.key===state.key));
    $('#phone-stations').value=state.key;
  }else{
    railKey=state.grid?null:key;
    $('#phone-stations').innerHTML=options(match.map(row=>[row.task,domainName(row.domain)+' · '+taskName(row)]),state.key);
    $('.selector.phone').hidden=!match.length;
    $('#stations').innerHTML=(state.grid?gridPage(match):match.map(row=>`<button data-key="${row.task}" aria-pressed="${row.task===state.key}">
      <img alt="" loading="lazy" src="${still(row,state.arm||'ac')}"><span><small>${domainName(row.domain)}</small>${escape(taskName(row))}</span><span class="row-mark"></span>
      </button>`).join(''))||`<p class="empty">${t('No matching tasks.','没有匹配的任务。')} <button class="link" id="clear-search">${t('Reset filters','清除筛选')}</button></p>`;
  }
  revealSelectedTask();
}
function resetFilters(){
  state.grid=false;state.page=0;
  state.axis=state.domain=state.arm='';
  resetSearch();
}
function applyFilters(){
  if(state.grid){openGrid();return}
  const rows=filterMatches();
  const row=rows.find(r=>r.task===state.key)||rows[0];
  if(row)choose(row,state.arm||state.robot);
  else{list();viewer();recordRoute('#workcells')}
}
function applyAxis(key){
  resetFilters();state.axis=key;applyFilters();
}
function choose(row,arm='ac',push=false){
  arm=replayArm(row,arm);
  if(row.station)select(row.station,row.sub,arm,'head',false,push);
  else{
    Object.assign(state,{key:row.task,cell:null,task:0,robot:arm,camera:'split',drive:'auto',base:false});
    list();viewer();recordRoute(stationHash(row,arm),push);
  }
}
function recordRoute(hash,push=false){
  const filters=new URLSearchParams();
  if(state.grid&&state.page)filters.set('page',state.page+1);
  if(state.domain)filters.set('domain',state.domain);
  if(state.arm)filters.set('robot',state.arm);
  if(state.axis)filters.set('capability',state.axis);
  if(state.search)filters.set('q',state.search);
  try{history[push?'pushState':'replaceState'](null,'',hash+(filters.size?'?'+filters:''))}catch(_){}
}
$('#stations').addEventListener('click',e=>{
  if(e.target.closest('#clear-search')){const grid=state.grid;resetFilters();state.grid=grid;applyFilters();$('#find').focus();return}
  const button=e.target.closest('[data-key]');
  if(!button)return;
  if(state.grid){
    state.grid=false;
    choose(byKey.get(button.dataset.key),state.arm||'ac',true);
    goLibrary();
    $('#viewer').setAttribute('tabindex','-1');$('#viewer').focus({preventScroll:true});
    return;
  }
  choose(byKey.get(button.dataset.key),state.arm||state.robot);
  $('#stations [aria-pressed=true]').focus({preventScroll:true});
});
$('#phone-stations').addEventListener('change',e=>choose(byKey.get(e.target.value),state.arm||state.robot));
$('#domains').addEventListener('click',e=>{
  const button=e.target.closest('button');
  if(!button)return;
  state.domain=button.dataset.domain;applyFilters();
  $('#domains [aria-pressed=true]').focus({preventScroll:true});
});
$('#axis-filter').addEventListener('change',e=>{
  state.axis=e.target.value;
  if(state.axis)showAxis(state.axis,false);
  applyFilters();
});
$('#robot-filter').addEventListener('change',e=>{state.arm=e.target.value;applyFilters()});
$('#find').addEventListener('input',e=>{state.search=e.target.value;applyFilters()});
$('#find').addEventListener('keydown',e=>{if(e.key==='Escape'){resetSearch();applyFilters()}});

const baseTask=n=>cat[n][4];
function taskHeader(row){
  return `<header class="task-header"><small>${domainName(row.domain)} · ${row.science?row.science.id+' · '+escape(t(...row.science.field)):escape(row.native_id)}</small>
    <h3>${escape(taskName(row))}</h3></header>`;
}
function robotSelector(row,arm){
  if(row.replay_robots.length===1)return '<span class="solo">'+robots[arm]+'</span>';
  return `<label class="selector"><select id="robot" aria-label="${t('Robot','机器人')}">${options(row.replay_robots.map(k=>[k,robots[k]]),arm)}</select></label>`;
}
function bindRobot(row){
  $('#robot')?.addEventListener('change',e=>{
    const next=e.target.value;
    if(state.arm&&row.replay_robots.includes(state.arm))state.arm=next;
    if(row.station){
      const {views}=viewFor(row.station,next,false);
      select(row.station,row.sub,next,views.includes(state.camera)?state.camera:views.find(x=>x!=='head')||'head');
    }else choose(row,next);
    $('#robot').focus({preventScroll:true});
  });
}
function pickTask(n,j){
  const row=baseTask(n)[j],record=tasks[row[0]];
  const initial=t(...starts[record.start]);
  return '<h4 class="task-instructions">'+escape(t(row[3],row[4]||record.zh))+'</h4><p class="task-tag">'+escape(row[0])+'　·　'+initial+'</p>';
}
const roster=window.MILLI_ROSTER;
const splitsText={
  matched:['Shared','共享摆位'],specific:['Robot-specific','本体专项'],tolerance:['Tolerance','公差'],
  fault:['Faulty parts','故障件'],unavailable:['Excluded','已排除'],dev:['Development','开发'],val:['Validation','验证'],test:['Test','测试'],stress:['Paired stress','配对扰动']};
function caseSheet(element,task,arm){
  const id=task[0]+'|'+arm,base=roster[id],ext=release.extra[id]||[];
  const rows=[...(base?.rows||[]),...ext];
  const ready=rows.filter(row=>!row[6]).length;
  const splits=Object.keys(splitsText).filter(name=>rows.some(r=>r[1]===name));
  const filters=splits.map(s=>'<button data-split="'+s+'">'+t(...splitsText[s])+' <small>'+rows.filter(r=>r[1]===s).length+'</small></button>').join('');
  const heading=t(task[1],task[2])+' · '+robots[arm];
  const info=ext.length?t(ready+' runnable · '+(rows.length-ready)+' excluded',ready+' 条可运行 · '+(rows.length-ready)+' 条排除'):t('Physics step','物理步长')+' '+base.dt+' µs　/　'+t('Time limit','时限')+' '+base.budget+' s';
  const columns=[['Case ID','用例编号'],['Seed','种子'],['Layout','布局'],['Variant','变体']];
  const table=columns.map(x=>'<span>'+t(...x)+'</span>').join('');
  show('cases',element,'<section class="cases">'+
   '<div class="media-heading"><div><p class="kicker"><span class="cross"></span>'+t('Case list','用例清单')+'　/　'+rows.length+'</p><h3 id="dialog-title">'+escape(heading)+'</h3></div>'+closeButton()+'</div>'+
   '<p class="mono">'+info+'</p><nav class="split-choice" aria-label="'+t('Split','分组')+'">'+filters+'</nav>'+
   '<div class="case-header case-line">'+table+'</div><div id="case-list"></div>'+
   '<p id="case-target" hidden></p><div id="case-rig"></div><p id="pair-info" aria-live="polite"></p><div class="command"><code id="case-command" dir="ltr"></code><button class="copy-btn" data-copy="case-command">'+icon('copy')+'<span>'+t('Copy','复制')+'</span></button></div>'+
   '<p class="note">'+t('Run this in the website repository to view the case and its paired comparison, if available.','在网站仓库根目录执行这条命令，可查看用例及已有的配对对照。')+' <a style="text-decoration:underline" href="'+repo+'/blob/main/DATA.md" target="_blank" rel="noreferrer">'+t('Instructions','使用说明')+'</a></p></section>');
  const button=$('[data-copy="case-command"]'),area=$('#case-list');
  button.addEventListener('click',()=>copy(button));
  function activate(row){
    const [key,,,,,paired]=row;
    $$('.case-row').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.case===key)));
    const others=paired?[paired]:rows.filter(r=>r[5]===key).map(r=>r[0]);
    const extended=key.includes('/');
    const sensors=extended?row[7]:release.sensors[id];
    const details=$('.cases .mono');
    details.textContent=(!extended&&ext.length? t('Base','基础')+' · '+base.dt+' µs · '+base.budget+' s':info);
    const targetName=window.MILLI_MEASURES.targets[key];
    const caseTarget=$('#case-target');
    caseTarget.hidden=!targetName;
    caseTarget.textContent=targetName?t('Assigned target  ','指定目标　')+targetName:'';
    const rig=$('#case-rig');
    rig.replaceChildren();
    if(sensors){
      const channels=document.createElement('span');
      channels.textContent=t('Cameras','机载相机')+'　'+sensors.split(' + ').map(c=>t(...camerasText[c])).join(' · ');
      rig.append(channels);
      const routing=release.hands[extended?key:'base/'+key];
      if(routing){
        const [primary,options]=routing,action=document.createElement('span');
        action.textContent=t('Default control','默认操作臂')+'　'+armName(primary)+
          (options.length>1?t('　·　Available ','　·　可选 ')+options.map(armName).join(' / '):
           primary==='both'?'':t(' only','（仅此臂）'));
        rig.append(action);
      }
    }
    rig.hidden=!sensors;
    const hint=$('#pair-info');hint.replaceChildren();
    if(others.length){
      const prompt=extended
        ? (paired?t('Reference layout','参考摆位'):t('Variants','公差与故障件'))
        : (paired?t('Matched test case','对应测试用例'):t('Matched stress case','对应扰动用例'));
      hint.append(prompt+' ');
      for(const other of others){
        const partner=rows.find(r=>r[0]===other);
        const target=document.createElement('button');
        target.textContent=extended&&!paired?partner[4]:other;
        target.title=other;
        target.addEventListener('click',()=>{
          filter(partner[1],partner);
          $('[data-case="'+other+'"]').focus({preventScroll:true});
        });
        hint.append(target,' ');
      }
    }else if(row[6]){
      hint.textContent=row[6]==='view'?t('Excluded from scoring. Visibility in the required view is insufficient.','不计分。目标在规定视野内的可见性不足。'):t('Excluded from scoring. No feasible inverse kinematics solution was found.','不计分。此摆位未找到可用的逆运动学解。');
    }
    hint.hidden=!hint.childNodes.length;
    $('#case-command').innerHTML='python inspect_case.py <span>'+escape(key)+'</span>';
    clearTimeout(button._delay);
    button.querySelector('span').textContent=t('Copy','复制');
    button.querySelector('use').setAttribute('href','#copy');
  }
  function filter(s,selected){
    $$('[data-split]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.split===s)));
    const subset=rows.filter(row=>row[1]===s);
    area.innerHTML=subset.map(([key,split,seed,layout,variant])=>'<button class="case-line case-row" data-case="'+key+'"><span>'+escape(key).replaceAll('/','/<wbr>')+'</span><span>'+seed+'</span><span>'+escape(layout)+'</span><span>'+escape(variant)+'</span></button>').join('');
    area.scrollTop=0;
    $$('.case-row').forEach((b,i)=>b.addEventListener('click',()=>activate(subset[i])));
    activate(selected||subset[0]);
    if(selected){
      const el=$('[data-case="'+selected[0]+'"]');
      area.scrollTop=Math.max(0,el.offsetTop-(area.clientHeight-el.offsetHeight)/2);
    }
  }
  $$('[data-split]').forEach(b=>b.addEventListener('click',()=>filter(b.dataset.split)));
  const photo=viewFor(state.cell,arm,state.base);
  const active=photo?.key||photo?.caseKey?.replace(/^base\//,'');
  const selected=active&&rows.find(r=>r[0]===active);
  filter(selected?selected[1]:(base?'dev':splits[0]),selected||undefined);
}
function scoreGuide(row){
  const skills=axes.filter(a=>covers(row,a.key));
  const terminal=row.rules.some(r=>r.score_axis&&r.score_axis!==r.group);
  const summary=skills.map(a=>{
    const n=axisRules(row,a.key).length;
    return `<li><button type="button" data-axis="${a.key}" data-score="${a.key}" aria-haspopup="dialog">${colLabel(a)} <span>${t(n+(n===1?' check':' checks'),n+' 条判据')}</span>${icon('next')}</button></li>`;
  }).join('');
  return `<section class="task-score"><div><h4>${t('Scoring this task','本任务如何计分')}</h4><a href="#evaluation">${t('Scoring formulas','评分公式')}${icon('next')}</a></div>
    <ul>${summary}</ul><p>${skills.length>1?t('Average the checks for each skill, then average the skills equally.','先计算每项能力的判据均分，再对各项能力等权平均。'):t('The episode score is the mean of these checks.','本回合得分为这些判据的平均分。')}
    ${terminal?t('Final state and verification checks need evidence of progress in the same skill.','终态与外部验收计分须有同一能力的实际进展为证。'):''}</p></section>`;
}
let disposePlayer=()=>{};
let requestedView='';
function viewer(){
  const {cell:n,robot:a}=state;
  const container=$('#viewer'),row=byKey.get(state.key);
  disposePlayer();
  const empty=state.grid||!filterMatches().length;
  fit.hidden=empty||n!==10;
  if(fit.hidden)fit.open=false;
  container.hidden=empty;
  if(empty){container.replaceChildren();return}
  container.dataset.selection=row.task+'/'+a;
  const reel=recording(row,a);
  const instruction=n?pickTask(n,state.task):row.science?
    `<h4 class="task-instructions">${escape(t(...row.science.instruction))}</h4><p class="task-tag">${row.science.id} · ${escape(row.science.instrument)}</p>`:
    `<h4 class="task-instructions">${escape(scenes[row.task].description[zh()?0:1])}</h4><p class="task-tag">${escape(row.native_id)}</p>`;
  container.innerHTML=taskHeader(row)+`<div class="controls replay-controls">
    <div class="player-tools">${robotSelector(row,a)}</div>
    <button class="compare-link" type="button" aria-haspopup="dialog">${icon('compare')}${t('Compare','对比')}</button></div>
    <div class="player-host"></div>${instruction}${row.science?scienceGuide(row):scoreGuide(row)+taskIndicators(row)}
    <div class="record-details"></div>`;
  bindRobot(row);
  for(const b of $$('.task-score [data-score]'))b.onclick=()=>inspectCriterion(b,row,b.dataset.score);
  const compareButton=$('.compare-link');
  compareButton.onclick=()=>compare(row,reel.arm,compareButton);
  disposePlayer=player(container.querySelector('.player-host'),row,reel,false,requestedView);
  if(requestedView==='compare')compare(row,reel.arm,compareButton,true);
  requestedView='';
  container.querySelector('[data-primary]')?.addEventListener('click',e=>film(row,a,e.currentTarget));
  if(n)resetViews(row);
  else if(reel.metrics){
    const details=container.querySelector('.record-details');
    details.innerHTML=`<details class="gates"><summary>${t('Measurements from this replay','本次录像的测量值')}<i class="plus"></i></summary>
      <dl>${reel.metrics.map(([name,value])=>`<div><dt>${escape(stageName(name))}</dt><dd>${escape(zh()?value:({'是':'Yes','否':'No'}[value]||value))}</dd></div>`).join('')}</dl></details>`;
  }
}

// A reset image and a recorded trajectory may have different seeds and control arms.
function resetViews(selected){
  const {cell:n,robot:a,task:j,camera:v}=state;
  const container=$('.record-details');
  const optics=viewFor(n,a,state.base);
  const descriptions=baseTask(n),eyes=optics.views;
  const row=descriptions[j],id=row[0]+'|'+a;
  const extras=release.extra[id]||[],count=(roster[id]?.rows.length||0)+extras.length;
  const excluded=extras.filter(r=>r[6]).length;
  const size=count-excluded;
  const casesLabel=excluded?t(size+' runnable · '+excluded+' excluded',size+' 条可运行 · '+excluded+' 条排除'):t('Browse '+size+' cases','查看 '+size+' 个用例');
  const views=eyes.map(k=>'<button data-eye="'+k+'" aria-pressed="'+(k===v)+'">'+t(...camerasText[k])+'</button>').join('');
  const primary=release.hands[optics.caseKey||optics.key]?.[0]||'both';
  const activeHand=state.drive==='auto'?primary:state.drive;
  const title=subtitle(n)+' · '+robots[a]+' · '+t(...camerasText[v])+
    (a==='ac'?' · '+t('Control arm ','操作臂 ')+armName(activeHand):'');
  const shared=!!optics.key,src=images(n,a,v,shared,state.drive),seed=optics.seed;
  const from=shared?t('Shared layout','共享摆位'):t('Reset seed','重置种子');
  const toggle=a==='ac'&&release.shared[n]?'<button type="button" id="source-toggle">'+(shared?t('View base reset','查看基础摆位'):t('View shared layout','查看共享摆位'))+'</button>':'';
  const [width,height]=optics.dimensions[v],dims=width+' × '+height;
  container.innerHTML=`<details class="reset-panel gates"><summary>${t('Reset images and recorded cases','初始视图与归档用例')}<i class="plus"></i></summary>
    <div class="controls"><span>${robots[a]}</span><div role="group" aria-label="${t('Camera','相机')}" class="eye-tabs">${views}</div></div>`+
  armControl(optics,a)+
  '<button id="blowup" aria-label="'+t('Enlarge picture','放大图像')+'" class="sensor" style="aspect-ratio:'+width+'/'+height+'"><img draggable="false" alt="'+title+'" src="'+src+'" width="'+width+'" height="'+height+'"><span>'+icon('expand')+'</span></button>'+
  '<div class="image-meta"><span>'+from+'　/　'+seed+'</span>'+toggle+'<span>'+v+'　/　'+dims+'</span></div>'+
  '<button type="button" class="text-link open-cases" aria-haspopup="dialog">'+icon('crop')+casesLabel+'</button>';
  const reset=$('.reset-panel');
  reset.open=v!=='head'||state.drive!=='auto'||state.base;
  $('.open-cases').addEventListener('click',e=>caseSheet(e.currentTarget,row,a));
  $$('[data-drive]').forEach(btn=>btn.addEventListener('click',()=>{
    const next=btn.dataset.drive;
    if(next===state.drive)return;
    select(n,j,a,v,false,false,state.base,next);
    $('[data-drive="'+next+'"]').focus({preventScroll:true});
  }));
  $('#source-toggle')?.addEventListener('click',()=>{
    const dest=viewFor(n,a,shared);
    select(n,j,a,dest.views.includes(v)?v:dest.views[0],false,false,shared);
    $('#source-toggle').focus({preventScroll:true});
  });
  $$('[data-eye]').forEach(btn=>btn.addEventListener('click',()=>{
    const target=btn.dataset.eye;
    if(v!==target){select(n,j,a,target,false,false,state.base,state.drive);$('[data-eye="'+target+'"]').focus({preventScroll:true})}
  }));
  $('#blowup').addEventListener('click',e=>photo(e.currentTarget,src,title,from+' '+seed+'　/　'+dims));
  if(a==='ac'){observations(n);if(n===1||n===2)example(n)}
  reset.addEventListener('toggle',()=>{if(reset.open)$('#viewer video')?.pause()});
}
function example(n){
  const usb=n===2;
  const title=usb?t('USB-C · Calibrated left fingers','USB-C · 左指表面标定'):t('RJ45 · A seated plug can still fail','RJ45 · 已插到底，为什么未通过？');
  const slides=usb?[
    {name:t('Calibrated · 2.475 s','标定后 · 2.475 秒'),src:'assets/observations/usb-left.webp'},
    {name:t('Original · 2.475 s','原配置 · 2.475 秒'),src:'assets/observations/usb-previous.webp'}
  ]:['head','left_wrist','right_wrist'].map(eye=>({
    name:t(...camerasText[eye]),
    src:'assets/observations/rj45-feed'+(eye==='right_wrist'?'':'-'+eye)+'.webp'
  }));
  const caption=usb?t('Both images use the same recorded pose, wrist camera and lighting. Only the finger surfaces change. These frames come from a separate recording.','同一条存档，同一姿态、左腕视角与光照。只更改随夹指运动的表面材质。两图与上方重置画面分开记录。'):t('At 4.140 s, all three views show the same recorded right-arm pose. The plug stayed seated, but one finger lost contact on nine 25 µs steps. This historical example passed six of seven original checks. The v2 grip rule permits this brief interruption.','三路画面对应同一个时刻（4.140 秒），来自右臂操作的历史记录。插头在回拉后保持到位，但一根夹指有九个 25 微秒的时步失力，七项判据只通过六项。按旧版判据评定。新版 v2 允许这一短暂中断。');
  const box=document.createElement('section');box.className='case-example';
  box.innerHTML='<h4>'+title+'</h4><div class="example-views'+(usb?'':' triple')+'">'+slides.map(f=>'<button type="button"><img loading="lazy" src="'+f.src+'" alt=""><span>'+f.name+'</span></button>').join('')+'</div><p>'+caption+'</p><a download href="data/'+(usb?'example-views':'rj45-example')+'.json?v=mounted-1">'+t('Download the record','下载示例记录')+' · JSON</a>';
  box.querySelectorAll('button').forEach((btn,i)=>btn.addEventListener('click',()=>stills(btn,slides,i,title)));
  $('.reset-panel').append(box);
}
function select(n,j=0,a='ac',v='head',scroll=false,push=false,base=false,drive='auto'){
  if(!cameras[n])return;
  if(!Object.hasOwn(cameras[n],a)){a='ac';v='head'}
  base=!!(a==='ac'&&release.shared[n]&&(base||!viewFor(n,a,false).views.includes(v)&&cameras[n][a].views.includes(v)));
  if(!viewFor(n,a,base).views.includes(v))v='head';
  if(!baseTask(n)[j])j=0;
  const row=industrial.find(r=>r.station===n&&r.sub===j);
  state.key=row.task;
  if(drive!==viewFor(n,a,base).alternate)drive='auto';
  Object.assign(state,{cell:n,task:j,robot:a,camera:v,base,drive});
  const resetOnly=$('.reset-panel')&&$('#viewer').dataset.selection===row.task+'/'+a;
  if(resetOnly&&!requestedView){
    const wasOpen=$('.reset-panel').open;
    resetViews(row);
    if(wasOpen)$('.reset-panel').open=true;
    list();
  }else{list();viewer()}
  recordRoute('#workcells/'+n+'/'+j+'/'+a+'/'+v+(base?'/base':'')+(drive==='auto'?'':'/'+drive),push);
  if(scroll)goCell(false);
}
function goCell(init){
  const target=$('#filters');
  target.scrollIntoView({behavior:init||motion.matches?'instant':'smooth',block:'start'});
}
function fromUrl(init=false){
  const [hash,query]=location.hash.split('?');
  const jump=element=>requestAnimationFrame(()=>element.scrollIntoView({behavior:init||motion.matches?'instant':'smooth',block:'start'}));
  const match=hash.match(/^#(capabilities|tasks)\/([a-z]+)$/);
  if(match&&axisByKey(match[2])){
    showAxis(match[2],false);
    if(match[1]==='tasks'){applyAxis(match[2]);jump($('#workcells'))}else jump($('#capabilities'));
    return;
  }
  if(hash==='#matrix'){
    if(matrixDomain){matrixDomain='';matrix()}
    jump($('#matrix'));return;
  }
  if(hash==='#robots'||hash==='#robots/lens'){
    group=hash==='#robots'?'robots':'lens';showPreviews();jump($('#environments'));return;
  }
  const robot=hash.match(/^#robots\/(\w+)$/);
  if(robot&&Object.hasOwn(robots,robot[1])){
    resetFilters();state.arm=robot[1];applyFilters();jump($('#workcells'));return;
  }
  if(/^#evaluation\/\d+$/.test(hash)){jump($('#evaluation'));return}
  if(hash!=='#library'&&!/^#workcells(?:$|\/)/.test(hash))return;
  resetFilters();
  const params=new URLSearchParams(query);
  if(Object.hasOwn(domainLabels,params.get('domain')))state.domain=params.get('domain');
  if(Object.hasOwn(robots,params.get('robot')))state.arm=params.get('robot');
  if(axisByKey(params.get('capability')))state.axis=params.get('capability');
  state.search=params.get('q')||'';
  $('#find').value=state.search;
  if(hash==='#library'){
    openGrid(Math.max(0,parseInt(params.get('page'),10)-1||0));jump($('#workcells'));return;
  }
  const u=hash.match(/^#workcells\/(\d+)\/(\d+)\/(\w+)\/(\w+)(?:\/(base))?(?:\/(left|right))?(?:\/([a-z]+))?$/);
  const named=hash.match(/^#workcells\/(everyday|scientific)\/([\w-]+)(?:\/(\w+))?$/);
  if(u&&axisByKey(u[7]))state.axis=u[7];
  const target=u&&cameras[+u[1]]?industrial.find(r=>r.station===+u[1]&&r.sub===+u[2]):
    named&&inventory.find(r=>r.domain===named[1]&&r.task===named[2]);
  if(target&&!filterMatches().includes(target))resetFilters();
  if(state.axis)showAxis(state.axis,false);
  requestedView=params.get('view')||'';
  if(target&&u)select(+u[1],+u[2],state.arm||u[3],u[4],false,false,!!u[5],u[6]);
  else if(target)choose(target,target.replay_robots.includes(state.arm)?state.arm:named[3]);
  else if(query)applyFilters();
  else{list();viewer();jump($('#workcells'));return}
  const trial=params.get('trial');
  if(target?.science&&target.science.episodes.some(e=>e.id===trial)){
    const details=$('#viewer .trials');
    details.open=true;
    const highlight=[...details.querySelectorAll('[data-episode]')].find(tr=>tr.dataset.episode===trial);
    highlight.classList.add('highlight');
    history.replaceState(null,'',location.hash+(location.hash.includes('?')?'&':'?')+'trial='+encodeURIComponent(trial));
    requestAnimationFrame(()=>highlight.scrollIntoView({block:'center',behavior:'instant'}));
    return;
  }
  requestAnimationFrame(()=>goCell(init));
}
window.addEventListener('hashchange',()=>fromUrl());
// Browsers do not dispatch hashchange for a repeated fragment link.
document.addEventListener('click',e=>{
  if(e.defaultPrevented||e.button||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return;
  const a=e.target.closest('a[href^="#"]');
  if(!a||a.hash!==location.hash||!/^#(?:workcells|capabilities|tasks|robots|matrix|library)(?:\/|$)/.test(a.hash))return;
  e.preventDefault();fromUrl();
});

// Evaluation and resources
function protocol(){
  const base=meta.simulator, revision=unified.revision, version=unified.version;
  const docs=page=>base+'/blob/'+revision+'/docs/'+page+t('.md','.zh-CN.md');
  const packages=base+'/releases/download/v1.3.0/MILLI-v1.3.0-';
  $('#protocol-guide').href=docs('evaluation');
  for(const link of $$('.install-platforms .installer')) link.href=base+'/archive/'+revision+'.zip';
  $('#points-source').textContent=unified.points.version;
  $('#points-source').href=base+'/blob/'+revision+'/milli_eval/points.py';
  $('#points-tests').href=base+'/blob/'+revision+'/tools/test_points.py';
  $('#bib').textContent=`@misc{milli2026,
  title = {{MILLI}},
  year = {2026},
  howpublished = {Robotic manipulation benchmark},
  note = {Evaluation protocol ${version}, commit ${revision.slice(0,7)}},
  url = {${base}/tree/${revision}}
}`;

  const splits=[
    [138,'Development','开发'],[138,'Validation','验证'],[296,'Test','测试'],[116,'Paired stress','配对扰动']
  ];
  $('#splits').innerHTML='<div class="bars">'+splits.map(s=>'<i style="flex:'+s[0]+'"></i>').join('')+'</div><ul>'+
    splits.map(s=>'<li><i></i><b>'+s[0]+'</b><span>'+t(s[1],s[2])+'</span></li>').join('')+'</ul>';

  function files(target,rows){
    $(target).innerHTML=rows.map(([ico,en,cn,format,ref])=>{
      const external=ref.startsWith('https:');
      const attrs=external?'target="_blank" rel="noreferrer"':ref.startsWith('data/')?'download':'';
      return '<a href="'+escape(ref)+'" '+attrs+'>'+icon(ico)+'<b>'+t(en,cn)+'</b><span>'+format+'</span></a>';
    }).join('');
  }
  files('#unified-files',[
    ['dots','Task–capability matrix','任务与能力矩阵','CSV · '+unified.tasks.length+' × '+Object.keys(unified.by_dimension).length,'data/unified.csv'],
    ['file','Scientific acceptance records','科学任务验收记录','CSV · 316','data/scientific.csv'],
    ['github','Evaluation plans and scorecards','评测计划与计分说明',version,docs('evaluation')],
    ['github','MILLI source and setup guide','仿真源码与安装指南','GitHub · main',base+(zh()?'/blob/main/README.zh-CN.md':'')],
    ['github','Website source','网站源码','GitHub',repo],
    ['file','Data dictionary and case lookup','字段说明与用例查询','GitHub',repo+'/blob/main/DATA.md']
  ]);
  files('#package-files',[
    ['file','Windows x64 with prebuilt libraries','Windows x64 预编译包','ZIP',packages+'windows-x64.zip'],
    ['file','Source and assets for Linux and macOS','Linux 和 macOS 源码与资产','ZIP',packages+'source.zip'],
    ['file','Package checksums','发行包校验值','SHA-256',packages+'SHA256SUMS.txt'],
    ['github','Linux and macOS installation','Linux 和 macOS 安装指南','GitHub',docs('platforms')],
    ['github','Windows installation','Windows 安装指南','GitHub',docs('windows')]
  ]);
  files('#industrial-files',[
    ['file','Capability and metric guide','能力与指标手册','PDF · EN / 中文','data/MILLI-report.pdf?v=public-1'],
    ['dots','Original capability matrix','原版任务与能力矩阵','CSV · 33 × 5','data/dimensions.csv'],
    ['crop','Task metrics and criteria','任务指标与判据',t('CSV · 127 entries','CSV · 127 条'),'data/metrics.csv'],
    ['crop','Registry, control arms and cameras','登记用例、操作臂与机载相机',t('CSV · 948 entries','CSV · 948 条'),'data/registry.csv?v=mounted-1'],
    ['crop','Base cases','基础用例',t('CSV · 688 cases','CSV · 688 条'),'data/cases.csv'],
    ['crop','M3 instruction revisions','M3 指令修订','CSV · EN / 中文','data/m3-instructions.csv'],
    ['crop','Shared-layout view index','共享摆位视图索引',t('CSV · 27 images','CSV · 27 张'),'data/shared-views.csv?v=mounted-1'],
    ['crop','AC-One arm and camera index','AC-One 操作臂与机载视角',t('CSV · 33 images','CSV · 33 张'),'data/ac-views.csv?v=mounted-1'],
    ['crop','Examples by task','逐任务正反例覆盖',t('CSV · 33 tasks','CSV · 33 项'),'data/examples.csv']
  ]);
  files('#everyday-files',[
    ['github','Task instructions and checks','任务说明与判据','GitHub',docs('everyday')],
    ['github','Additional task definitions','更多任务定义','GitHub',docs('everyday-extension')],
    ['file','Media notes','影像说明','TXT','./everyday/READ-ME.txt']
  ]);
}
// End evaluation and resources
async function copy(btn){
  const el=document.getElementById(btn.dataset.copy);
  const reset=['Copy','复制'];
  let success=false;
  try{await navigator.clipboard.writeText(el.textContent);success=true}catch(_){
    const range=document.createRange();range.selectNodeContents(el);
    const selection=window.getSelection();selection.removeAllRanges();selection.addRange(range);
    try{success=document.execCommand('copy')}catch(_){}
  }
  btn.querySelector('span').textContent=success?t('Copied','已复制'):t('Select & copy','请手动复制');
  btn.querySelector('use').setAttribute('href',success?'#check':'#copy');
  clearTimeout(btn._delay);btn._delay=setTimeout(()=>{btn.querySelector('span').textContent=t(...reset);btn.querySelector('use').setAttribute('href','#copy')},1900);
}
$$('[data-copy]').forEach(btn=>btn.addEventListener('click',()=>copy(btn)));
function translate(){
  document.documentElement.lang=t('en','zh-CN');
  document.title=t('MILLI · A Benchmark for Fine-Grained Robotic Manipulation','MILLI · 机器人精细操作评测基准');
  $('#language').textContent=t('中文','EN');$('#language').lang=t('zh-CN','en');
  $('#language').setAttribute('aria-label',t('用中文阅读','Read in English'));
  $('#phone-stations').setAttribute('aria-label',t('Task','任务'));
  $('#find').placeholder=t('Search tasks or checks','搜索任务或判据');
  $('#find').setAttribute('aria-label',$('#find').placeholder);
  $('#hamburger').setAttribute('aria-label',t('Menu','菜单'));
  $('.git').title=t('GitHub · MILLI benchmark','GitHub · MILLI 基准源码');

  $('#navigation').setAttribute('aria-label',t('Main','主导航'));

  for(const [e,en,cn]of langNodes)if(e.isConnected)e.textContent=t(en,cn);
  if(zh()){
    const line=$('.scope-line');
    line.innerHTML=line.textContent.split(/(?<=，)/).map(s=>'<span>'+escape(s)+'</span>').join('');
  }
  const open=$$('#notes details').map(d=>d.open);
  const openTrials=$('.trials')?.open;
  const currentTrial=$('.trials .highlight')?.dataset.episode;
  const matrixTop=$('.matrix-scroll')?.scrollTop||0;
  wall.setLanguage(zh());
  renderAxes();matrix();optionalResearch();showPreviews();list();viewer();protocol();
  if(openTrials&&$('.trials')){
    $('.trials').open=true;
    $$('.trials tr').find(tr=>tr.dataset.episode===currentTrial&&currentTrial)?.classList.add('highlight');
  }
  $$('.matrix-scroll').forEach(el=>el.scrollTop=matrixTop);
  $$('#notes details').forEach((d,i)=>d.open=!!open[i]);
  window.dispatchEvent(new Event('language'));
}
$('#language').addEventListener('click',()=>{
  lang=t('zh','en');
  try{
    const next=new URL(location.href);
    next.searchParams.set('lang',lang);history.replaceState(null,'',next);
    localStorage.setItem('milli.lang',lang);
  }catch(_){}
  translate();
});
let ticking=false;
function followScroll(){
  if(ticking)return;ticking=true;
  requestAnimationFrame(()=>{
    const links=$$('#navigation a');
    const seen=links.filter(a=>$(a.getAttribute('href')).getBoundingClientRect().top<=145);
    const here=(scrollY+innerHeight>=document.documentElement.scrollHeight-3)?links.at(-1):seen.at(-1);
    links.forEach(a=>a===here?a.setAttribute('aria-current','location'):a.removeAttribute('aria-current'));
    ticking=false;
  });
}
window.addEventListener('scroll',followScroll,{passive:true});
window.addEventListener('resize',followScroll);
translate();fromUrl(true);followScroll();
})();
