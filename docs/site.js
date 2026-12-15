(()=>{
'use strict';
const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)];
const icon=id=>'<svg class="ico" aria-hidden="true"><use href="#'+id+'"/></svg>';
const escape=s=>String(s).replace(/[&<>"]/g,n=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'})[n]);
const cat=window.MILLI_CATALOG, {cameras,tasks}=window.MILLI_RECORDS;
const repo='https://github.com/milli-project/milli-project.github.io';
const robots={ac:'AC-One',l5:'L5',panda:'Panda',piper:'PiPER'};
const starts={feed:['From feeder','从料架取件'],handoff:['In-hand start','已夹持起步']};
const camerasText={head:['Head','头部'],left_wrist:['Left wrist','左腕'],right_wrist:['Right wrist','右腕'],wrist_cam:['Wrist','腕部'],robotwin_wrist:['Wrist','腕部']};
const plates=[
 [8,0,'DIN-inspect01-r_verify','Mounting','安装'],
 [5,0,'ICSP-IB03-w_read','Insertion','插接'],
 [6,0,'FFC-detail-l_insert','Locking','锁紧'],
 [4,2,'M3-turn02-w_reindex_1','Loosening','松脱'],
 [15,0,'DP-p1-l_leader','Inspection','检验']
];
const state={cell:1,robot:'ac',task:0,camera:'head',search:''};
const fmt=n=>('0'+n).slice(-2);
let lang='en';
const loc=new URL(location.href);
try{lang=localStorage.getItem('milli.lang')==='zh'?'zh':'en'}catch(_){}
if(['zh','en'].includes(loc.searchParams.get('lang')))lang=loc.searchParams.get('lang');
const zh=()=>lang==='zh', t=(en,cn)=>zh()?cn:en;
const langNodes=$$('[data-zh]').map(el=>[el,el.textContent,el.dataset.zh]);
const images=(n,robot,eye)=>'assets/cameras/'+fmt(n)+'-'+robot+'-'+eye+'.webp';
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
  $('.film-note').textContent=i?t('RJ45 · '+movies[i]+' with CEM-14 at handoff. These earlier simulation demos use a different controller from the fixed-command examples in the snapshot.','RJ45 · '+movies[i]+' 在交接后使用 CEM-14。该录像为早期仿真演示，控制方法与冻结版中的固定指令示例不同。'):t('USB-C · AC-One left arm. The inset shows the left wrist. The controller uses state feedback. Playback is slowed to 0.75×.','USB-C · AC-One 左臂。右上角为左腕相机。仿真使用状态反馈控制，画面以 0.75 倍速播放。');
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
  for(const [link,caption,symbol] of [[meta.paper,t('Paper','论文'),'book'],[meta.simulator,t('Benchmark code','仿真代码'),'github']]){
    if(!link||!publicURL(link))continue;
    const a=document.createElement('a');
    a.className='action optional';a.href=publicURL(link);a.rel='noopener';a.target='_blank';
    a.innerHTML=icon(symbol)+'<span>'+caption+'</span>';$('.actions').append(a);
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
  try{history.replaceState(null,'',group==='robots'?'#robots':'#overview')}catch(_){}
}));
if('IntersectionObserver' in window){
  new IntersectionObserver(([entry])=>{shown=entry.isIntersecting;playPreviews()},{threshold:.02}).observe(previews);
}else shown=true;
document.addEventListener('visibilitychange',playPreviews);
modal.addEventListener('close',playPreviews);
window.addEventListener('hashchange',()=>{
  if(location.hash!=='#robots')return;
  group='robots';showPreviews();$('#overview').scrollIntoView({block:'start'});
});

function plateRow(){
  $('#strip').innerHTML=plates.map(([n,task,image,en,cn])=>'<a class="plate" href="#workcells/'+n+'/'+task+'/ac/head" title="'+t(en,cn)+' · '+subtitle(n)+'"><b>'+en[0]+'</b>'+t(en.slice(1),'<span>'+cn+'</span>')+'</a>').join('<span class="mid" aria-hidden="true">·</span>');
  $$('.plate').forEach((a,k)=>a.addEventListener('click',e=>{
    if(e.metaKey||e.ctrlKey||e.shiftKey)return;
    e.preventDefault();resetSearch();const [n,j]=plates[k];
    select(n,j,'ac','head',true,true)
  }));
}
const baseTask=n=>cat[n][4];
function options(entries,selected){
  return entries.map(([key,name])=>'<option value="'+escape(key)+'"'+(String(selected)===String(key)?' selected':'')+'>'+escape(name)+'</option>').join('');
}
function filterMatches(){
  let q=state.search.trim().toLowerCase().replace(/[\s._-]/g,'');
  return cat.map((c,n)=>{
    if(!n)return null;
    const has=x=>x.toLowerCase().replace(/[\s._-]/g,'').includes(q);
    if(!q||has([fmt(n),c[0],c[1],...Object.keys(cameras[n]).map(r=>robots[r])].join(' ')))return {n,j:0};
    const j=c[4].findIndex(([id,en,cn])=>has([id,en,cn].join(' ')));
    return j<0?null:{n,j};
  }).filter(Boolean);
}
function resetSearch(){state.search='';$('#find').value=''}
function list(){
  const match=filterMatches();
  $('#matches').textContent=match.length+' / 15';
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
const splitsText={dev:['Development','开发'],val:['Validation','验证'],test:['Test','测试'],stress:['Paired stress','配对扰动']};
function caseSheet(element,task,arm){
  const {dt,budget,rows}=roster[task[0]+'|'+arm];
  const splits=Object.keys(splitsText).filter(name=>rows.some(r=>r[1]===name));
  const filters=splits.map(s=>'<button data-split="'+s+'">'+t(...splitsText[s])+' <small>'+rows.filter(r=>r[1]===s).length+'</small></button>').join('');
  const heading=t(task[1],task[2])+' · '+robots[arm];
  const info=t('Physics step','物理步长')+' '+dt+' µs　/　'+t('Time limit','时限')+' '+budget+' s';
  const columns=[['Case ID','用例编号'],['Seed','种子'],['Layout','布局'],['Variant','变体']];
  const table=columns.map(x=>'<span>'+t(...x)+'</span>').join('');
  show('cases',element,'<section class="cases">'+
   '<div class="media-heading"><div><p class="kicker"><span class="cross"></span>'+t('Case list','用例清单')+'　/　'+rows.length+'</p><h3 id="dialog-title">'+escape(heading)+'</h3></div>'+closeButton()+'</div>'+
   '<p class="mono">'+info+'</p><nav class="split-choice" aria-label="'+t('Split','分组')+'">'+filters+'</nav>'+
   '<div class="case-header case-line">'+table+'</div><div id="case-list"></div>'+
   '<p id="pair-info"></p><div class="command"><code id="case-command" dir="ltr"></code><button class="copy-btn" data-copy="case-command">'+icon('copy')+'<span>'+t('Copy','复制')+'</span></button></div>'+
   '<p class="note">'+t('Run this in the website repository to view the case and its paired comparison, if available.','在网站仓库根目录执行这条命令，可查看用例及已有的配对对照。')+' <a style="text-decoration:underline" href="'+repo+'/blob/main/DATA.md" target="_blank" rel="noreferrer">'+t('Instructions','使用说明')+'</a></p></section>');
  const button=$('[data-copy="case-command"]'),area=$('#case-list');
  button.addEventListener('click',()=>copy(button));
  function activate(row){
    const [key,,,,,paired]=row;
    $$('.case-row').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.case===key)));
    const other=paired||rows.find(r=>r[5]===key)?.[0];
    const hint=$('#pair-info');hint.replaceChildren();
    if(other){
      hint.append(paired?t('Matched test case ','对应测试用例 '):t('Matched stress case ','对应扰动用例 '));
      const target=document.createElement('button');
      target.textContent=other;
      target.addEventListener('click',()=>{
        const row=rows.find(r=>r[0]===other);
        filter(row[1],row);
        $('[data-case="'+other+'"]').focus({preventScroll:true});
      });hint.append(target);
    }else hint.textContent=t('Choose a row to inspect a case.','选择一行，查看对应的用例查询命令。');
    $('#case-command').innerHTML='python inspect_case.py <span>'+escape(key)+'</span>';
    clearTimeout(button._delay);
    button.querySelector('span').textContent=t('Copy','复制');
    button.querySelector('use').setAttribute('href','#copy');
  }
  function filter(s,selected){
    $$('[data-split]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.split===s)));
    const subset=rows.filter(row=>row[1]===s);
    area.innerHTML=subset.map(([key,split,seed,layout,variant])=>'<button class="case-line case-row" data-case="'+key+'"><span>'+key+'</span><span>'+seed+'</span><span>'+escape(layout)+'</span><span>'+escape(variant)+'</span></button>').join('');
    area.scrollTop=0;
    $$('.case-row').forEach((b,i)=>b.addEventListener('click',()=>activate(subset[i])));
    activate(selected||subset[0]);
    if(selected){
      const el=$('[data-case="'+selected[0]+'"]');
      area.scrollTop=Math.max(0,el.offsetTop-(area.clientHeight-el.offsetHeight)/2);
    }
  }
  $$('[data-split]').forEach(b=>b.addEventListener('click',()=>filter(b.dataset.split)));
  filter(splits[0]);
}
function viewer(){
  const {cell:n,robot:a,task:j,camera:v}=state;
  const container=$('#viewer');
  fit.hidden=n!==10||!filterMatches().length;
  if(fit.hidden)fit.open=false;
  if(!filterMatches().length){container.innerHTML='';container.hidden=true;return}
  container.hidden=false;
  const descriptions=baseTask(n),eyes=cameras[n][a].views;
  const row=descriptions[j],size=roster[row[0]+'|'+a].rows.length;
  const check=window.MILLI_CHECKS[row[0]]||[cat[n][2],cat[n][3]];
  const sel=(id,title,opts,cur)=>'<label class="selector"><select id="'+id+'" aria-label="'+title+'">'+options(opts,cur)+'</select></label>';
  const robotSelector=n===1?sel('robot',t('Robot','机器人'),Object.keys(cameras[n]).map(k=>[k,robots[k]]),a):'<span class="solo">AC-One</span>';
  const taskSelector=descriptions.length<2?'<strong>'+descriptions[0][zh()?2:1]+'</strong>':sel('task',t('Task','任务'),descriptions.map((x,i)=>[i,x[zh()?2:1]]),j);
  const views=eyes.map(k=>'<button data-eye="'+k+'" aria-pressed="'+(k===v)+'">'+t(...camerasText[k])+'</button>').join('');
  const title=subtitle(n)+' · '+robots[a]+' · '+t(...camerasText[v]);
  const src=images(n,a,v),seed=cameras[n][a].seed;
  const [width,height]=cameras[n][a].dimensions[v],dims=width+' × '+height;
  const reel=n<=2?'<button class="reel" type="button">'+icon('cinema')+t('Demo','演示')+'</button>':'';
  container.innerHTML='<div class="controls">'+robotSelector+'<div class="eye-tabs">'+views+'</div>'+reel+'</div>'+
  '<button id="blowup" aria-label="'+t('Enlarge picture','放大图像')+'" class="sensor" style="aspect-ratio:'+width+'/'+height+'"><img draggable="false" alt="'+title+'" src="'+src+'" width="'+width+'" height="'+height+'"><span>'+icon('expand')+'</span></button>'+
  '<div class="image-meta"><span>'+t('Reset','重置')+'　/　'+seed+'</span><span>'+v+'　/　'+dims+'</span></div>'+
  '<div class="task-select"><span class="kicker">'+t('Task','任务')+' '+(j+1)+' / '+descriptions.length+'</span>'+taskSelector+'</div>'+
  pickTask(n,j)+'<p class="criterion"><b>'+t('Criteria','判据')+'</b> '+t(...check)+'</p>'+
  '<button type="button" class="text-link open-cases" aria-haspopup="dialog">'+icon('crop')+t('Browse '+size+' cases','查看 '+size+' 个用例')+'</button>';
  $('.open-cases').addEventListener('click',e=>caseSheet(e.currentTarget,row,a));
  $('#robot')?.addEventListener('change',e=>{select(n,j,e.target.value,'head');$('#robot').focus({preventScroll:true})});
  $('#task')?.addEventListener('change',e=>{select(n,+e.target.value,a,v);$('#task').focus({preventScroll:true})});
  $$('[data-eye]').forEach(btn=>btn.addEventListener('click',()=>{
    const target=btn.dataset.eye;
    if(v!==target){select(n,j,a,target);$('[data-eye="'+target+'"]').focus({preventScroll:true})}
  }));
  $('#blowup').addEventListener('click',e=>photo(e.currentTarget,src,title,t('Reset seed ','重置种子 ')+seed+'　/　'+dims));
  $('.reel')?.addEventListener('click',e=>film(n===2?0:({ac:1,piper:2,l5:3,panda:4})[a],e.currentTarget));
  if(a==='ac')observations(n);
}
function select(n,j=0,a='ac',v='head',scroll=false,push=false){
  if(!cameras[n])return;
  if(!cameras[n][a]?.views?.includes(v)){a='ac';v='head'}
  if(!baseTask(n)[j])j=0;
  Object.assign(state,{cell:n,task:j,robot:a,camera:v});
  list();viewer();
  try{history[push?'pushState':'replaceState'](null,'','#workcells/'+n+'/'+j+'/'+a+'/'+v)}catch(_){}
  if(scroll)goCell(false);
}
function goCell(init){
  const target=matchMedia('(max-width:760px)').matches?$('.catalog-body'):$('#workcells');
  target.scrollIntoView({behavior:init||motion.matches?'instant':'smooth',block:'start'});
}
function fromUrl(init=false){
  const u=location.hash.match(/^#workcells\/(\d+)\/(\d+)\/(\w+)\/(\w+)$/);
  if(u&&cameras[+u[1]]){
    resetSearch();select(+u[1],+u[2],u[3],u[4]);
    requestAnimationFrame(()=>goCell(init));
  }
}
window.addEventListener('hashchange',()=>fromUrl());
$('.model-link').addEventListener('click',e=>{
  if(e.metaKey||e.ctrlKey||e.shiftKey)return;
  e.preventDefault();resetSearch();select(10,0,'ac','head',true,true);
});

function sequence(){
  const frames=[
    ['1.12','Pickup','取线'],
    ['2.96','Alignment','对准'],
    ['5.42','After release','松爪后']
  ];
  $('#sequence').innerHTML=frames.map(([s,en,cn],k)=>'<button class="step"><img loading="lazy" width="880" height="660" src="assets/field/rj-'+k+'.webp" alt="'+t(en,cn)+'"><span><b>'+t(en,cn)+'</b><small>'+s+' s</small></span></button>').join('');
  $$('.step').forEach((button,i)=>button.addEventListener('click',()=>photo(button,button.querySelector('img').src,t(frames[i][1],frames[i][2]),'AC-One　/　'+t('Head','头部')+'　/　'+frames[i][0]+' s')));
}
function protocol(){
  const splits=[
   [138,'Development','开发'],[138,'Validation','验证'],[296,'Test','测试'],[116,'Paired stress','配对扰动']
  ];
  $('#splits').innerHTML='<div class="bars">'+splits.map(s=>'<i style="flex:'+s[0]+'"></i>').join('')+'</div><ul>'+splits.map(s=>'<li><i></i><b>'+s[0]+'</b><span>'+t(s[1],s[2])+'</span></li>').join('')+'</ul>';
  const faq=[
   ['What can a policy observe?','策略可以观察什么？','Use RGB for language and onboard images, RGB with proprioception for joint and gripper feedback, or proprioception alone for a nonvisual baseline. The state profile exposes simulator ground truth and must be reported separately. AC-One keeps its original head camera. Some other robots use a simulated base mount.','RGB 模式提供语言与机载画面。RGB 加本体状态模式还提供关节和夹爪反馈。也可以只接收本体状态。开放仿真真值的 state 模式需单独报告。AC-One 沿用原装头相机，部分其他本体使用仿真加装的机座相机。'],
   ['Which trials are comparable?','哪些回合可以放在一起比较？','Match the task, robot, start type, observation profile, action representation, control rate and episode budget. Also keep image width, sampling, refresh interval, language and action chunk length constant. Two M3 subtasks begin with a tool in hand. The paired stress cases reuse test seeds while changing one condition.','固定任务、本体、起点、观测、动作表示、控制频率和时限。还应保持图像宽度、采样数、刷新间隔、语言及动作块长度一致。M3 的两项子任务从持有工具开始。配对扰动沿用测试集种子，每次改变一项条件。'],
   ['How is a result verified?','如何复核结果？','Replay the recorded commands in a fresh simulation. The grader recomputes observation digests, rewards, events, physical state and task checks. Missing, altered and diagnostic episodes stay separate. A comparable rate requires the complete verified group. The released cases are visible to researchers.','在新建仿真环境中重放归档指令，重新计算观测摘要、奖励、事件、物理状态和任务判据。缺失、改动与诊断回合需单列。只有整组记录通过复核后，才报告可比较的比例。研究者可以查看全部用例。'],
   ['What do the 36 examples show?','36 条示例说明了什么？','The fixed-command examples exercise each task–robot pair. Of these selected records, 32 satisfy their strict checks. Four RJ45 records retain the cable but miss continuous grip. The examples were selected individually and cannot be pooled to estimate a policy’s success rate. The left-arm trace in the analysis is a separate diagnostic.','每个任务与本体组合各有一条固定指令示例。其中 32 条满足严格判据，4 条网线示例都能保持接头，但夹持不连续。由于样本经过逐条筛选，不能汇总为策略成功率。实验分析里的左臂记录是单独的诊断示例。']
  ];
  $('#notes').innerHTML=faq.map(r=>'<details><summary>'+t(r[0],r[1])+'<i class="plus"></i></summary><p>'+t(r[2],r[3])+'</p></details>').join('');
  const rows=[
   ['file','Research brief','技术简报','PDF · EN / 中文 · 4 pp','data/MILLI-report.pdf?v=academic-1'],
   ['crop','All 688 cases','688 条用例清单','CSV · 166 KB','data/cases.csv'],
   ['crop','36 example records','36 条示例索引','CSV · 5 KB','data/examples.csv'],
   ['github','Website source','网站源码','GitHub',repo],
   ['github','Data dictionary and case lookup','字段说明与用例查询','GitHub',repo+'/blob/main/DATA.md']
  ];
  $('#downloads').innerHTML=rows.map(([ico,en,cn,format,ref])=>'<a href="'+ref+'" '+(ref.startsWith('http')?'target="_blank" rel="noreferrer"':'download')+'>'+icon(ico)+'<b>'+t(en,cn)+'</b><span>'+format+'</span></a>').join('');
}
async function copy(btn){
  const el=document.getElementById(btn.dataset.copy);
  const reset=el.id==='interval-address'?['Copy link','复制链接']:['Copy','复制'];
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
  $('#phone-stations').setAttribute('aria-label',t('Workcell','工位'));
  $('#find').placeholder=t('Search tasks','搜索工位或任务');
  $('#find').setAttribute('aria-label',$('#find').placeholder);
  $('#hamburger').setAttribute('aria-label',t('Menu','菜单'));
  $('.git').title=t('GitHub · Website source','GitHub · 网站源码');
  $('#chart').setAttribute('aria-label',t('Lower of the two contact forces over time','两指中较小的接触力随时间变化'));
  $('#trace-control').setAttribute('aria-label',t('Inspect force by time','按时间查看接触力'));
  $('#navigation').setAttribute('aria-label',t('Main','主导航'));
  $('#strip').setAttribute('aria-label',t('Five assembly skills','五种装配能力'));
  for(const [e,en,cn]of langNodes)if(e.isConnected)e.textContent=t(en,cn);
  const open=$$('#notes details').map(d=>d.open);
  plateRow();optionalResearch();showPreviews();list();viewer();sequence();protocol();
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
