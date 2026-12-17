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
const robots={ac:'AC-One',l5:'L5',panda:'Panda',piper:'PiPER'};
const starts={feed:['From feeder','从料架取件'],handoff:['In-hand start','已夹持起步']};
const camerasText={head:['Head','头部'],left_wrist:['Left wrist','左腕'],right_wrist:['Right wrist','右腕'],hand_camera:['Wrist','腕部'],wrist_cam:['Wrist','腕部'],robotwin_wrist:['Wrist','腕部']};
const state={cell:1,robot:'ac',task:0,camera:'head',drive:'auto',base:false,search:'',axis:''};

const fmt=n=>('0'+n).slice(-2);
let everydayReel;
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
  body.innerHTML=html;modal.dataset.mode=mode;
  modal.showModal();body.scrollTop=0;playPreviews();
  $('.dismiss').focus({preventScroll:true});
  animation=transition(true);
  body.querySelector('.dismiss').addEventListener('click',hide);
}
function hide(){
  if(closing||!modal.open)return;
  closing=true;
  body.querySelector('video')?.pause();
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
const movies=['AC-One','AC-One','PiPER','L5','Panda'];
function film(i,element){
  if(!modal.open){
    show('film',element,'<section class="theater"><div class="media-heading"><h3 id="dialog-title">'+t('Assembly recordings','仿真装配录像')+'</h3>'+closeButton()+'</div><nav id="film-options" aria-label="'+t('Recording','录像')+'">'+movies.map((name,k)=>'<button data-reel="'+k+'">'+(k?'RJ45':'USB-C')+' · '+name+'</button>').join('')+'</nav><div class="screen"><video controls playsinline preload="metadata" controlsList="nodownload"></video></div><p class="film-note"></p></section>');
    $$('[data-reel]').forEach((btn,k)=>btn.addEventListener('click',()=>film(k)));
  }
  const v=$('.screen video');
  $$('[data-reel]').forEach((btn,k)=>btn.setAttribute('aria-pressed',String(k===i)));
  const f='assets/films/demo'+i;
  v.poster=f+'.webp';v.src=f+'.mp4';v.setAttribute('aria-label',(i?'RJ45':'USB-C')+' · '+movies[i]);
  $('.film-note').textContent=i?t('RJ45 · '+movies[i]+' · Earlier simulation recording with CEM-14 after handoff. Camera views are shown for reference.','RJ45 · '+movies[i]+' · 早期仿真录像，交接后由 CEM-14 控制，仅用于展示操作环境与视角。'):t('USB-C · AC-One left arm. The inset shows the wrist camera. This demonstration uses state feedback and plays at 0.75×.','USB-C · AC-One 左臂。右上角为腕部相机。仿真演示使用状态反馈，以 0.75 倍速播放。');
  v.play().catch(()=>{});
}
$('#watch').addEventListener('click',e=>film(0,e.currentTarget));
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
    a.innerHTML=icon(symbol)+'<span>'+caption+'</span>';if(symbol==='github')$('.actions').prepend(a);else $('.actions').append(a);
  }
  const panel=$('#comparisons');
  panel.hidden=!meta.comparisons.length;
  if(!panel.hidden){
    const fields=[['method','Method','方法'],['task','Task','任务'],['robot','Robot','机器人'],['profile','Inputs','输入'],['split','Split','划分'],['seeds','Seeds','种子数'],['score','Strict success','严格成功率']];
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
const phases=[
  ['At the tray','料架旁'],['Lifting the slide','提起玻片'],['Above the stage','移到载台上方'],
  ['On the stage','放置到位'],['Retrieving the slide','取回玻片'],['Clear of the stage','离开载台']
];
const stagePic=k=>'assets/observations/stage-'+k+'.webp';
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
  $('#viewer').append(area);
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

// The gallery crops the original program overlays only in the compact previews.
// The viewer always opens the unmodified recording with its controller notes.
const previews=$('#examples-grid');
let group=location.hash==='#robots'?'robots':'tasks',paused=motion.matches,shown=false,phase=2,slideTimer;
function playPreviews(){
  clearInterval(slideTimer);
  const active=shown&&!document.hidden&&!modal.open&&!paused;
  for(const v of $$('#examples-grid video')){
    if(!active)v.pause();else v.play().catch(()=>{});
  }
  if(active&&group==='tasks'){
    slideTimer=setInterval(()=>{
      phase=(phase+1)%phases.length;
      const node=$('#staged');
      if(node)node.src=stagePic(phase);
    },1500);
  }
  const hint=paused?t('Play previews','播放预览'):t('Pause previews','暂停预览');
  $('#motion').setAttribute('aria-label',hint);$('#motion').title=hint;
  $('#motion use').setAttribute('href',paused?'#play':'#stop');
}
function showPreviews(){
  const many=group==='robots';
  const ids=many?[1,2,3,4]:[0,4,5];
  const captions=many?movies.slice(1).map(n=>[n,t('RJ45 insertion','网线插接')]):[
    [t('USB-C insertion','USB-C 插接'),t('AC-One · Left arm','AC-One · 左臂')],
    [t('Ethernet connection','网线插接'),'Panda · RJ45'],
    [t('Calibration slide','标定玻片取放'),t('AC-One · Keyframes','AC-One · 关键帧')]
  ];
  $('.examples').setAttribute('aria-label',t('Simulation examples','仿真演示'));
  $('.switcher').setAttribute('aria-label',t('Simulation gallery','仿真示例分组'));
  $$('.switcher button').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.set===group)));
  const same=previews.dataset.set===group;
  if(!same){
    previews.dataset.set=group;
    previews.scrollLeft=0;
    previews.innerHTML=ids.map((id,k)=>{
      const path='assets/films/demo'+id;
      const panel=id===5?'<img id="staged" src="'+stagePic(phase)+'" width="720" height="540" alt="">':
       '<video poster="'+path+'.webp" src="'+path+'.mp4" preload="metadata" muted loop playsinline disablepictureinpicture tabindex="-1" aria-hidden="true"></video>';
      return '<button type="button" aria-haspopup="dialog" class="preview preview-'+id+'"><span class="image-window">'+panel+'<span class="open-preview">'+icon(id===5?'expand':'play')+'</span></span><span class="example-name"><i lang="en">('+String.fromCharCode(97+k)+')</i><strong></strong></span><span class="example-note"></span></button>';
    }).join('');
    $$('.preview').forEach((b,k)=>{
      const v=b.querySelector('video');
      if(v){
        v.muted=true;
        v.addEventListener('loadedmetadata',()=>{
          if(v.seekable.length&&v.currentTime<.1)v.currentTime=Math.min(v.duration*.40,many?2.9:(ids[k]===0?2.4:3.2));
        },{once:true});
      }
      b.addEventListener('click',()=>{
        if(ids[k]===5)stills(b,phases.map((row,i)=>({name:t(...row),src:stagePic(i)})),phase,t('Calibration slide · AC-One head camera','标定玻片 · AC-One 头部相机'));
        else film(ids[k],b);
      });
    });
  }
  $$('.preview').forEach((b,k)=>{
    b.querySelector('strong').textContent=captions[k][0];
    b.querySelector('.example-note').textContent=captions[k][1];
    b.setAttribute('aria-label',captions[k].join(' · ')+' · '+(ids[k]===5?t('View six keyframes','查看六张关键帧'):t('Watch the full video','播放完整录像')));
  });
  playPreviews();
}
$('#motion').addEventListener('click',()=>{paused=!paused;playPreviews()});
motion.addEventListener('change',()=>{paused=motion.matches;playPreviews()});
$$('.switcher button').forEach(b=>b.addEventListener('click',()=>{
  if(group===b.dataset.set)return;
  group=b.dataset.set;showPreviews();
  try{history.replaceState(null,'',group==='robots'?'#robots':'#environments')}catch(_){}
}));
if('IntersectionObserver' in window){
  new IntersectionObserver(([entry])=>{shown=entry.isIntersecting;playPreviews()},{threshold:.02}).observe(previews);
}else shown=true;
document.addEventListener('visibilitychange',playPreviews);
modal.addEventListener('close',playPreviews);

// A task may involve multiple physical capabilities. The task identifier remains unique.
const {axes,tasks:inventory}=window.MILLI_MEASURES;
const byId=new Map(inventory.map(row=>[row.id,row]));
const axisByKey=key=>axes.find(a=>a.key===key);
const covers=(item,key)=>!key||item.measures.some(m=>m.axis===key);
const members=key=>inventory.filter(row=>covers(row,key));
const stationHash=row=>'#workcells/'+row.n+'/'+row.j+'/ac/head';
const colLabel=(a)=>t(...a.name);
const taskName=row=>t(...row.name);
const fieldUnit=m=>m.unit==='bool'?t('Required','须满足'):m.unit==='rev'?t('turns','圈'):m.unit;
const valueCell=m=>m.limit?'<strong>'+escape(m.limit)+'</strong> '+escape(fieldUnit(m)):escape(fieldUnit(m));
let currentAxis=axes[0].key;
function renderAxes(){
  const strip=$('#axis-tabs');
  $('#capabilities').setAttribute('aria-label',t('Capabilities and metrics','能力与指标'));
  strip.setAttribute('aria-label',t('Manipulation capabilities','操作能力维度'));
  strip.innerHTML=axes.map(a=>{
    const [name,cn]=a.name, count=members(a.key).length;
    return '<button role="tab" type="button" class="axis" id="tab-'+a.key+'" data-axis="'+a.key+'" aria-controls="metric-panel" aria-selected="false">'+
     '<span class="axis-shot"><img src="assets/observations/'+a.photo+'.webp" width="400" height="300" alt=""></span>'+
     '<span class="axis-heading"><b lang="en">'+name[0]+'</b><span class="axis-word"><strong>'+escape(colLabel(a))+'</strong><small lang="en">'+(zh()?name:count+' tasks')+'</small></span></span>'+
     '</button>';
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
  $('#axis-filter').innerHTML=options([['',t('All capabilities','全部能力')],...axes.map(a=>[a.key,colLabel(a)])],state.axis);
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
  const task=inventory[axis.example-1],selected=task.measures.filter(m=>m.axis===key);
  const panel=$('#metric-panel');
  panel.dataset.axis=key;
  panel.setAttribute('aria-labelledby','tab-'+key);
  const counts=t('Explore '+rows.length+' related tasks','查看 '+rows.length+' 项关联任务');
  panel.innerHTML='<div class="dimension-intro"><h2>'+escape(colLabel(axis))+(zh()?'<span lang="en">'+axis.name[0]+'</span>':'')+'</h2>'+
   '<p>'+escape(t(...axis.description))+'</p>'+
   '<a class="text-link" href="#tasks/'+key+'">'+counts+icon('next')+'</a></div>'+
   '<div class="metric-example"><div class="metric-title"><span>'+t('Selected criteria','判据示例')+'</span><a href="'+stationHash(task)+'">'+escape(t(...axis.title))+icon('next')+'</a></div>'+
   '<dl>'+selected.map(m=>'<div><dt>'+escape(t(...m.label))+'</dt><dd>'+valueCell(m)+'</dd></div>').join('')+'</dl>'+
   '<p>'+escape(t(...axis.note))+'</p></div>';
  if(update){
    try{history.replaceState(null,'','#capabilities/'+key)}catch(_){}
  }
}
function inspectCriterion(opener,row,key){
  const a=axisByKey(key),checks=row.measures.filter(m=>m.axis===key);
  if(!a||!checks.length)return;
  const title=subtitle(row.n)+' · '+taskName(row);
  const lines=checks.map(m=>{
    const display=(m.unit==='bool'||m.limit)?valueCell(m):t('Recorded in ','记录量 · ')+escape(fieldUnit(m));
    return '<div><dt>'+escape(t(...m.label))+'</dt><dd>'+display+'</dd></div>';
  }).join('');
  const fields=checks.map(m=>'<li><span>'+escape(t(...m.label))+'</span><code>'+escape(m.field).replaceAll('.','.<wbr>')+'</code><code>'+escape(m.check).replaceAll('.','.<wbr>')+'</code></li>').join('');
  const detail=t('The fields below are relative to metrics.detail. A check can combine several signals over time.','字段相对于 metrics.detail。一个判据可能同时检查多个信号或一段连续时间。');
  const note=row.preparation?t('This preparatory task contributes to mounting coverage.','这是安装前的准备步骤。'):
      t('These measures apply to this capability. Passing the task requires every check for its version.','这里仅列出该维度的相关指标。任务通过须满足本版本的全部必选判据。');
  show('measures',opener,'<section class="cases measure-card" data-axis="'+key+'">'+
    '<div class="media-heading"><div><p class="dimension-name">'+escape(colLabel(a))+'<span>'+t('Task ','任务 ')+fmt(row.no)+'</span></p>'+
    '<h3 id="dialog-title">'+escape(title)+'</h3></div>'+closeButton()+'</div>'+
    '<p class="mono measure-id">'+escape(row.id)+'</p><dl>'+lines+'</dl><p class="note">'+note+'</p>'+
    '<details><summary>'+t('Report fields','评测报告字段')+'<i class="plus"></i></summary><p class="note">'+detail+'</p>'+
    '<ul><li class="field-label"><span>'+t('Measure','指标')+'</span><span>report_field</span><span>check</span></li>'+fields+'</ul></details>'+
    '<a class="text-link" href="'+stationHash(row)+'">'+t('View workcell and task criteria','查看工位和任务判据')+icon('next')+'</a></section>');
  body.querySelector('.measure-card a').addEventListener('click',e=>{
    if(!e.ctrlKey&&!e.metaKey&&!e.shiftKey&&!e.altKey)hide();
  });
}
function matrix(){
  const note=t('Select a circle to see its measures or a task name to open the workcell. Column totals include direct assessments (filled) and preparation (open).','点圆点看指标，点任务名进入工位。列名旁为关联任务数，含直接考查（实心圆）与准备步骤（空心圆）。');
  const head=axes.map(a=>{
    const num=members(a.key).length;
    return '<th scope="col" data-axis="'+a.key+'"><a href="#capabilities/'+a.key+'">'+escape(colLabel(a))+'</a><span class="col-size" title="'+t(num+' related tasks',num+' 项关联任务')+'">'+num+'</span></th>';
  }).join('');
  const body=inventory.map(row=>{
    const cells=axes.map(a=>{
      const checks=row.measures.filter(m=>m.axis===a.key);
      const desc=checks.map(m=>t(...m.label)).join(zh()?'、':', ');
      return '<td data-axis="'+a.key+'">'+(!checks.length?'':('<button type="button" data-task="'+row.no+'" aria-haspopup="dialog" class="spot'+(row.preparation?' prep':'')+'" title="'+escape(desc)+'" aria-label="'+escape(subtitle(row.n)+' · '+taskName(row)+' · '+colLabel(a)+(row.preparation?t(' · Preparation',' · 准备步骤'):'')+' · '+desc)+'"></button>'))+'</td>';
    }).join('');
    return '<tr><th scope="row"><a href="'+stationHash(row)+'"><span class="no">'+fmt(row.no)+'</span><span class="matrix-site">'+escape(subtitle(row.n))+'</span><span class="matrix-name">'+escape(taskName(row))+'</span></a></th>'+cells+'</tr>';
  }).join('');
  $('#matrix-content').innerHTML='<div class="matrix-head"><p>'+note+'</p><a class="text-link" href="data/dimensions.csv" download>'+icon('crop')+t('Download CSV','下载 CSV')+'</a></div>'+
     '<div class="matrix-scroll" tabindex="0"><table><caption class="sr">'+t('Tasks by capability','任务与能力维度对应关系')+'</caption>'+
     '<thead><tr><th scope="col">'+t('Workcell and task','工位与任务')+'</th>'+head+'</tr></thead><tbody>'+body+'</tbody></table></div>';
  $('.matrix-scroll').addEventListener('click',e=>{
    const button=e.target.closest('button.spot');
    if(button)inspectCriterion(button,inventory[+button.dataset.task-1],button.closest('td').dataset.axis);
  });
}
const allTasksAt=(n,key=state.axis)=>inventory.filter(row=>row.n===n&&covers(row,key));
function taskIndicators(task){
  const tags=axes.filter(a=>covers(task,a.key));
  const top=tags.map(a=>'<a data-axis="'+a.key+'" href="#capabilities/'+a.key+'">'+colLabel(a)+'</a>').join('');
  const hint=task.preparation?'<span>'+t('Preparation step','准备步骤')+'</span>':'';
  const table=task.measures.map(m=>{
    const a=axisByKey(m.axis);
    return '<tr data-axis="'+a.key+'"><td>'+colLabel(a)+'</td><th scope="row">'+escape(t(...m.label))+'</th><td>'+valueCell(m)+'</td></tr>';
  }).join('');
  return '<div class="task-axes">'+top+hint+'</div><div class="metric-list"><table><caption class="sr">'+t('Selected measures for ','任务指标 · ')+escape(taskName(task))+'</caption>'+
   '<thead><tr><th scope="col">'+t('Capability','维度')+'</th><th scope="col">'+t('Measure','指标')+'</th><th scope="col">'+t('Limit or unit','阈值或单位')+'</th></tr></thead><tbody>'+table+'</tbody></table>'+
   '<p>'+t('Selected checks for this task version. A unit alone indicates a reported quantity.','列出本任务版本的部分判据。只标单位的项目为记录量，未在此单列阈值。')+'</p></div>';
}
function applyAxis(key,jump){
  if(key&&!axisByKey(key))return;
  state.axis=key;resetSearch();$('#axis-filter').value=key;
  const valid=allTasksAt(state.cell);
  const row=valid.find(x=>x.j===state.task)||valid[0]||members(key)[0];
  Object.assign(state,{cell:row.n,task:row.j,robot:'ac',camera:'head',drive:'auto',base:false});
  list();viewer();
  if(jump)requestAnimationFrame(()=>$('#workcells').scrollIntoView({block:'start',behavior:motion.matches?'instant':'smooth'}));
}
$('#axis-filter').addEventListener('change',e=>{
  applyAxis(e.target.value,false);
  if(state.axis)showAxis(state.axis,false);
  try{history.replaceState(null,'',state.axis?'#tasks/'+state.axis:'#workcells')}catch(_){}
});
$('a[href="#matrix"]').addEventListener('click',()=>{$('#matrix').open=true});
$('#matrix').addEventListener('toggle',()=>{
  if(!$('#matrix').open&&location.hash==='#matrix'){
    try{history.replaceState(null,'','#capabilities/'+currentAxis)}catch(_){}
  }
});

const baseTask=n=>cat[n][4];
function options(entries,selected){
  return entries.map(([key,name])=>'<option value="'+escape(key)+'"'+(String(selected)===String(key)?' selected':'')+'>'+escape(name)+'</option>').join('');
}
function filterMatches(){
  let q=state.search.trim().toLowerCase().replace(/[\s._-]/g,'');
  return cat.map((c,n)=>{
    if(!n)return null;
    const has=x=>x.toLowerCase().replace(/[\s._-]/g,'').includes(q);
    const rows=allTasksAt(n);if(!rows.length)return null;
    if(!q||has([fmt(n),c[0],c[1],...Object.keys(cameras[n]).map(r=>robots[r])].join(' ')))return {n,j:rows[0].j};
    const hit=rows.find(row=>has([row.id,...row.name,...row.measures.flatMap(m=>[...m.label,m.field])].join(' ')));
    return hit?{n,j:hit.j}:null;

  }).filter(Boolean);
}
function resetSearch(){state.search='';$('#find').value=''}
function list(){
  const match=filterMatches();
  const all=members(state.axis);
  const count=all.length;
  $('#coverage').textContent=t(count+' tasks in '+new Set(all.map(r=>r.n)).size+' workcells',count+' 项任务 · '+new Set(all.map(r=>r.n)).size+' 个工位');
  $('#matches').textContent=match.length+' / '+new Set(all.map(r=>r.n)).size;
  $('#phone-stations').innerHTML=options(match.map(({n})=>[n,fmt(n)+'　'+subtitle(n)]),state.cell);
  $('.selector.phone').hidden=!match.length;
  $('#stations').innerHTML=match.map(({n,j})=>'<button data-cell="'+n+'" data-task="'+j+'" aria-pressed="'+(n===state.cell)+'"><span class="no">'+fmt(n)+'</span><span>'+subtitle(n)+'</span><span class="row-mark"></span></button>').join('')||'<p class="empty">'+t('No matching workcell.','没有匹配的工位。')+' <button class="link" id="clear-search">'+t('Show all','显示全部')+'</button></p>';
  $('#clear-search')?.addEventListener('click',()=>{resetSearch();list();viewer();$('#find').focus()});
  $$('[data-cell]').forEach(b=>b.addEventListener('click',()=>{select(+b.dataset.cell,+b.dataset.task);$('[data-cell="'+state.cell+'"]').focus({preventScroll:true})}));
}
$('#phone-stations').addEventListener('change',e=>{
  const dest=filterMatches().find(o=>o.n===+e.target.value);
  if(dest)select(dest.n,dest.j);
});
$('#find').addEventListener('input',e=>{
  state.search=e.target.value;
  const found=filterMatches();
  if(found.length){
    const match=found.find(x=>x.n===state.cell)||found[0];
    if(match.n!==state.cell||match.j!==state.task)select(match.n,match.j);
    else{list();viewer()}
  }else{list();viewer()}
});
$('#find').addEventListener('keydown',e=>{if(e.key==='Escape'){resetSearch();list();viewer()}});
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
function viewer(){
  const {cell:n,robot:a,task:j,camera:v}=state;
  const container=$('#viewer');
  fit.hidden=n!==10||!filterMatches().length;
  if(fit.hidden)fit.open=false;
  if(!filterMatches().length){container.innerHTML='';container.hidden=true;return}
  container.hidden=false;
  const optics=viewFor(n,a,state.base);
  const descriptions=baseTask(n),eyes=optics.views,available=allTasksAt(n);
  const row=descriptions[j],id=row[0]+'|'+a;
  const extras=release.extra[id]||[],count=(roster[id]?.rows.length||0)+extras.length;
  const excluded=extras.filter(r=>r[6]).length;
  const size=count-excluded;
  const casesLabel=excluded?t(size+' runnable · '+excluded+' excluded',size+' 条可运行 · '+excluded+' 条排除'):t('Browse '+size+' cases','查看 '+size+' 个用例');
  const check=window.MILLI_CHECKS[row[0]]||[cat[n][2],cat[n][3]];
  const sel=(id,title,opts,cur)=>'<label class="selector"><select id="'+id+'" aria-label="'+title+'">'+options(opts,cur)+'</select></label>';
  const robotSelector=Object.keys(cameras[n]).length>1?sel('robot',t('Robot','机器人'),Object.keys(cameras[n]).map(k=>[k,robots[k]]),a):'<span class="solo">AC-One</span>';
  const taskSelector=available.length<2?'<strong>'+escape(taskName(available[0]))+'</strong>':sel('task',t('Task','任务'),available.map(r=>[r.j,taskName(r)]),j);
  const views=eyes.map(k=>'<button data-eye="'+k+'" aria-pressed="'+(k===v)+'">'+t(...camerasText[k])+'</button>').join('');
  const primary=release.hands[optics.caseKey||optics.key]?.[0]||'both';
  const activeHand=state.drive==='auto'?primary:state.drive;
  const title=subtitle(n)+' · '+robots[a]+' · '+t(...camerasText[v])+
    (a==='ac'?' · '+t('Control arm ','操作臂 ')+armName(activeHand):'');
  const shared=!!optics.key,src=images(n,a,v,shared,state.drive),seed=optics.seed;
  const from=shared?t('Shared layout','共享摆位'):t('Reset seed','重置种子');
  const toggle=a==='ac'&&release.shared[n]?'<button type="button" id="source-toggle">'+(shared?t('View base reset','查看基础摆位'):t('View shared layout','查看共享摆位'))+'</button>':'';
  const [width,height]=optics.dimensions[v],dims=width+' × '+height;
  const reel=n===1||(n===2&&a==='ac')?'<button class="reel" type="button">'+icon('cinema')+t('Demo','演示')+'</button>':'';
  container.innerHTML='<div class="controls">'+robotSelector+'<div role="group" aria-label="'+t('Camera','观察视角')+'" class="eye-tabs">'+views+'</div>'+reel+'</div>'+
  armControl(optics,a)+
  '<button id="blowup" aria-label="'+t('Enlarge picture','放大图像')+'" class="sensor" style="aspect-ratio:'+width+'/'+height+'"><img draggable="false" alt="'+title+'" src="'+src+'" width="'+width+'" height="'+height+'"><span>'+icon('expand')+'</span></button>'+
  '<div class="image-meta"><span>'+from+'　/　'+seed+'</span>'+toggle+'<span>'+v+'　/　'+dims+'</span></div>'+
  '<div class="task-select"><span class="kicker">'+t('Task','任务')+' '+(available.findIndex(r=>r.j===j)+1)+' / '+available.length+'</span>'+taskSelector+'</div>'+
  pickTask(n,j)+taskIndicators(byId.get(row[0]))+'<p class="criterion"><b>'+t('Criteria','判据')+'</b> '+t(...check)+'</p>'+
  '<button type="button" class="text-link open-cases" aria-haspopup="dialog">'+icon('crop')+casesLabel+'</button>';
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
  $('#robot')?.addEventListener('change',e=>{const next=e.target.value;
    const dest=viewFor(n,next,false);
    select(n,j,next,dest.views.includes(v)?v:dest.views.find(x=>x!=='head')||'head');$('#robot').focus({preventScroll:true})});
  $('#task')?.addEventListener('change',e=>{select(n,+e.target.value,a,v);$('#task').focus({preventScroll:true})});
  $$('[data-eye]').forEach(btn=>btn.addEventListener('click',()=>{
    const target=btn.dataset.eye;
    if(v!==target){select(n,j,a,target,false,false,state.base,state.drive);$('[data-eye="'+target+'"]').focus({preventScroll:true})}
  }));
  $('#blowup').addEventListener('click',e=>photo(e.currentTarget,src,title,from+' '+seed+'　/　'+dims));
  $('.reel')?.addEventListener('click',e=>film(n===2?0:({ac:1,piper:2,l5:3,panda:4})[a],e.currentTarget));
  if(a==='ac'){observations(n);if(n===1||n===2)example(n)}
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
  const caption=usb?t('Both images use the same recorded pose, wrist camera and lighting. Only the finger surfaces change. These frames come from a separate recording.','同一条存档，同一姿态、左腕视角与光照。只更改随夹指运动的表面材质。两图与上方重置画面分开记录。'):t('At 4.140 s, all three views show the same recorded right-arm pose. The plug stayed seated, but one finger lost contact on nine 25 µs steps. This fixed-command example passed six of seven checks and is outside the scored registry.','三路画面对应同一个时刻（4.140 秒），来自右臂操作的历史记录。插头在回拉后保持到位，但一根夹指有九个 25 微秒的时步失力，七项判据只通过六项。此固定指令示例不计入登记集成绩。');
  const box=document.createElement('section');box.className='case-example';
  box.innerHTML='<h4>'+title+'</h4><div class="example-views'+(usb?'':' triple')+'">'+slides.map(f=>'<button type="button"><img loading="lazy" src="'+f.src+'" alt=""><span>'+f.name+'</span></button>').join('')+'</div><p>'+caption+'</p><a download href="data/'+(usb?'example-views':'rj45-example')+'.json?v=mounted-1">'+t('Download the record','下载示例记录')+' · JSON</a>';
  box.querySelectorAll('button').forEach((btn,i)=>btn.addEventListener('click',()=>stills(btn,slides,i,title)));
  $('#viewer').append(box);
}
function select(n,j=0,a='ac',v='head',scroll=false,push=false,base=false,drive='auto'){
  if(!cameras[n])return;
  if(!Object.prototype.hasOwnProperty.call(cameras[n],a)){a='ac';v='head'}
  base=!!(a==='ac'&&release.shared[n]&&(base||!viewFor(n,a,false).views.includes(v)&&cameras[n][a].views.includes(v)));
  if(!viewFor(n,a,base).views.includes(v))v='head';
  if(!baseTask(n)[j])j=0;
  if(!covers(byId.get(baseTask(n)[j][0]),state.axis)){state.axis='';$('#axis-filter').value='';}
  if(drive!==viewFor(n,a,base).alternate)drive='auto';
  Object.assign(state,{cell:n,task:j,robot:a,camera:v,base,drive});
  list();viewer();
  try{history[push?'pushState':'replaceState'](null,'','#workcells/'+n+'/'+j+'/'+a+'/'+v+(base?'/base':'')+(drive==='auto'?'':'/'+drive)+(state.axis?'/'+state.axis:''))}catch(_){}
  if(scroll)goCell(false);
}
function goCell(init){
  const target=matchMedia('(max-width:760px)').matches?$('#filters'):$('#workcells');
  target.scrollIntoView({behavior:init||motion.matches?'instant':'smooth',block:'start'});
}
function fromUrl(init=false){
  const hash=location.hash;
  const match=hash.match(/^#(capabilities|tasks)\/([a-z]+)$/);
  const jump=element=>requestAnimationFrame(()=>element.scrollIntoView({behavior:init||motion.matches?'instant':'smooth',block:'start'}));
  if(match&&axisByKey(match[2])){
    showAxis(match[2],false);
    if(match[1]==='tasks'){applyAxis(match[2],false);jump($('#workcells'))}else jump($('#capabilities'));
    return;
  }
  if(hash==='#matrix'){$('#matrix').open=true;jump($('#matrix'));return}
  if(hash==='#robots'){group='robots';showPreviews();jump($('#environments'));return}
  if(/^#evaluation\/\d+$/.test(hash)){jump($('#evaluation'));return}
  if(hash==='#workcells'&&state.axis){applyAxis('',false);jump($('#workcells'));return}
  const u=hash.match(/^#workcells\/(\d+)\/(\d+)\/(\w+)\/(\w+)(?:\/(base))?(?:\/(left|right))?(?:\/([a-z]+))?$/);
  if(u&&cameras[+u[1]]){
    state.axis=axisByKey(u[7])?u[7]:'';
    $('#axis-filter').value=state.axis;

    resetSearch();select(+u[1],+u[2],u[3],u[4],false,false,!!u[5],u[6]);
    requestAnimationFrame(()=>goCell(init));
  }
}
window.addEventListener('hashchange',()=>fromUrl());
// Browsers do not dispatch hashchange for a repeated fragment link.
document.addEventListener('click',e=>{
  if(e.defaultPrevented||e.button||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return;
  const a=e.target.closest('a[href^="#"]');
  if(!a||a.hash!==location.hash||!/^#(?:(?:workcells|capabilities|tasks)\/|robots$)/.test(a.hash))return;
  e.preventDefault();fromUrl();
});
$('.model-link').addEventListener('click',e=>{
  if(e.metaKey||e.ctrlKey||e.shiftKey)return;
  e.preventDefault();resetSearch();select(10,0,'ac','head',true,true);
});

function protocol(){
  const splits=[
   [138,'Development','开发'],[138,'Validation','验证'],[296,'Test','测试'],[116,'Paired stress','配对扰动']
  ];
  $('#splits').innerHTML='<div class="bars">'+splits.map(s=>'<i style="flex:'+s[0]+'"></i>').join('')+'</div><ul>'+splits.map(s=>'<li><i></i><b>'+s[0]+'</b><span>'+t(s[1],s[2])+'</span></li>').join('')+'</ul>';
  const faq=[
   ['What do the example records show?','如何理解正反例覆盖？','Archived AC-One examples pass all checks for 32 of 33 tasks. In RJ45, one finger lost contact during insertion. There is a negative example for each task, including two early stops and two evaluated prefixes. These are checks on individual records. Only complete comparison groups support a success rate.','32 项任务有 AC-One 严格正例。网线插入时曾出现单指失力，尚缺严格正例。33 项均有反例，其中 2 条中止、2 条为截段重判。这是单条记录的覆盖情况，只有完整的可比组才能用于计算成功率。'],
   ['What can a policy observe?','策略可以观察什么？','Use RGB for language and onboard images, RGB with proprioception for joint and gripper feedback, or proprioception alone for a nonvisual baseline. The state profile exposes simulator ground truth and must be reported separately. AC-One supplies its head and both wrists on all 686 runnable cases. The operating arm is selected separately. Single-arm robots supply two views.','RGB 模式提供语言与机载画面。RGB 加本体状态模式还提供关节和夹爪反馈。也可以只接收本体状态。开放仿真真值的 state 模式需单独报告。AC-One 的 686 条可运行用例均提供头部、左腕和右腕三路画面。操作臂单独选择。单臂机器人提供两路。'],
   ['Which trials are comparable?','哪些回合可以放在一起比较？','Match the version, task, robot, arm setting, start type, observation profile, action representation, control rate and episode budget. Also keep image width, sampling, refresh interval, language and action chunk length constant. Two M3 subtasks begin with a tool in hand. The paired stress cases reuse test seeds while changing one condition.','固定版本、任务、本体、操作臂设置、起点、观测、动作表示、控制频率和时限。还应保持图像宽度、采样数、刷新间隔、语言及动作块长度一致。M3 的两项子任务从持有工具开始。配对扰动沿用测试集种子，每次改变一项条件。'],
   ['How is a result verified?','如何复核结果？','Replay the recorded commands in a fresh simulation. The grader recomputes observation digests, rewards, events, physical state and task checks. Missing, altered and diagnostic episodes stay separate. A comparable rate requires the complete verified group. The released cases are visible to researchers.','在新建仿真环境中重放归档指令，重新计算观测摘要、奖励、事件、物理状态和任务判据。缺失、改动与诊断回合需单列。只有整组记录通过复核后，才报告可比较的比例。研究者可以查看全部用例。'],
   ['Which actions can a method return?','可以使用哪些动作接口？','A method may send joint targets, absolute end-effector poses in the robot base frame or pose increments in the base or tool frame. The gripper command is an absolute opening. Single actions and bounded action chunks are supported. Each method supplies its own decision logic.','支持关节目标、基座坐标系下的绝对末端位姿，以及基座或工具坐标系下的位姿增量。夹爪指令为绝对开口量。可以发送单步动作或在规定长度内提交动作块。决策方法由研究者自行选择。']
  ];
  $('#notes').innerHTML=faq.map(r=>'<details><summary>'+t(r[0],r[1])+'<i class="plus"></i></summary><p>'+t(r[2],r[3])+'</p></details>').join('');
  const rows=[
   ['github','MILLI source and setup guide','仿真源码与运行指南','GitHub',meta.simulator+(zh()?'/blob/main/README.zh-CN.md':'')],
   ['file','Package checksums','发行包校验值','SHA-256 · v1.3.0',meta.simulator+'/releases/download/v1.3.0/MILLI-v1.3.0-SHA256SUMS.txt'],
   ['github','Linux and macOS installation','Linux 和 macOS 安装指南','GitHub',meta.simulator+'/blob/main/docs/platforms'+(zh()?'.zh-CN':'')+'.md'],
   ['github','Windows installation','Windows 安装指南','GitHub',meta.simulator+'/blob/main/docs/windows'+(zh()?'.zh-CN':'')+'.md'],
   ['file','Capability and metric guide','能力与指标手册','PDF · EN / 中文','data/MILLI-report.pdf?v=public-1'],
   ['dots','Task–capability matrix','任务与能力矩阵','CSV · 33 × 5','data/dimensions.csv'],
   ['crop','Task metrics and criteria','任务指标与判据',t('CSV · 127 entries','CSV · 127 条'),'data/metrics.csv'],
   ['crop','Registry, control arms and cameras','登记用例、操作臂与机载相机',t('CSV · 948 entries','CSV · 948 条'),'data/registry.csv?v=mounted-1'],
   ['crop','Base cases','基础用例',t('CSV · 688 cases','CSV · 688 条'),'data/cases.csv'],
   ['crop','M3 instruction revisions','M3 指令修订','CSV · EN / 中文','data/m3-instructions.csv'],
   ['crop','Shared-layout view index','共享摆位视图索引',t('CSV · 27 images','CSV · 27 张'),'data/shared-views.csv?v=mounted-1'],
   ['crop','AC-One arm and camera index','AC-One 操作臂与机载视角',t('CSV · 33 images','CSV · 33 张'),'data/ac-views.csv?v=mounted-1'],
   ['crop','Example coverage by task','逐任务正反例覆盖',t('CSV · 33 tasks','CSV · 33 项'),'data/examples.csv'],

   ['github','Website source','网站源码','GitHub',repo],
   ['github','Data dictionary and case lookup','字段说明与用例查询','GitHub',repo+'/blob/main/DATA.md']
  ];
  $('#downloads').innerHTML=rows.map(([ico,en,cn,format,ref])=>'<a href="'+ref+'" '+(ref.startsWith('http')?'target="_blank" rel="noreferrer"':'download')+'>'+icon(ico)+'<b>'+t(en,cn)+'</b><span>'+format+'</span></a>').join('');
}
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
  const everyday=$('#everyday-preview');
  if(everyday){
    const libraryURL=()=>'./everyday/'+(location.protocol==='file:'?'index.html':'')+'?lang='+lang+'#library';
    everyday.href=libraryURL();
    if(everydayReel) everydayReel.setLanguage(zh());
    else if(window.MilliWall) everydayReel=window.MilliWall($('#home-reel'),{
      zh:zh(),base:'./everyday/library/',
      href:(key,arm,mode)=>libraryURL()+'/'+[key,arm,mode].join('/')
    });
  }
  document.title=t('MILLI · A Benchmark for Fine-Grained Robotic Manipulation','MILLI · 机器人精细操作评测基准');
  $('#language').textContent=t('中文','EN');$('#language').lang=t('zh-CN','en');
  $('#language').setAttribute('aria-label',t('用中文阅读','Read in English'));
  $('#phone-stations').setAttribute('aria-label',t('Workcell','工位'));
  $('.solid').href='data/MILLI-report.pdf?v=public-1'+(zh()?'#page=4':'');
  $('#find').placeholder=t('Search tasks or metrics','搜索工位、任务或指标');
  $('#find').setAttribute('aria-label',$('#find').placeholder);
  $('#hamburger').setAttribute('aria-label',t('Menu','菜单'));
  $('.git').title=t('GitHub · Website source','GitHub · 网站源码');

  $('#navigation').setAttribute('aria-label',t('Main','主导航'));

  for(const [e,en,cn]of langNodes)if(e.isConnected)e.textContent=t(en,cn);
  if(zh()){
    const line=$('.scope-line');
    line.innerHTML=line.textContent.split(/(?<=，)/).map(s=>'<span>'+escape(s)+'</span>').join('');
  }
  const open=$$('#notes details').map(d=>d.open);
  renderAxes();matrix();optionalResearch();showPreviews();list();viewer();protocol();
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
