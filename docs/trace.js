// Use both extrema for each display column so a brief force drop survives downsampling.
(()=>{
const $=s=>document.querySelector(s);
const range=$('#trace-control'),chart=$('#chart'),ctx=chart.getContext('2d'),panel=$('#plot-area');
const scope=[...document.querySelectorAll('#scope button')],tip=$('#trace-tip');
const surface=document.createElement('canvas'),cache=surface.getContext('2d');
const label=()=>document.documentElement.lang.startsWith('zh');
const clamp=(x,lo,hi)=>Math.max(lo,Math.min(x,hi));
let raw,bad,w,h,ratio,low,high,l=42,r=14,base,top=12,peak=50,zoom=0;
let chosen=-1,frame,loading=false;
const spans=[];
let selected=0;
function describeSpan(){
  if(!spans.length)return;
  const here=new URL(location.href);
  here.hash='evaluation/'+(selected+1);
  $('#interval-address').textContent=here.href;
  const [start,end]=spans[selected],us=(end-start+1)*raw.sampleUs;
  const summary=$('#event-info');
  summary.replaceChildren();
  const title=document.createElement('strong'),time=document.createElement('span');
  title.textContent=(label()?'未达标区间 ':'Interval ')+(selected+1)+' / '+spans.length;
  time.textContent=stamp(start).toFixed(6)+' s · '+us+' µs';
  summary.append(title,time);
  for(const [selector,en,cn]of [['#prev-event','Previous grip violation','上一段'],['#next-event','Next grip violation','下一段']]){
    $(selector).setAttribute('aria-label',label()?cn:en);
  }
}
function changeScope(next,updateURL=true){
  if(!raw)return;
  zoom=next;chosen=-1;
  if(updateURL){
    try{history.replaceState(null,'',zoom===2?'#evaluation/'+(selected+1):'#evaluation')}catch(_){}
  }
  scope.forEach(b=>b.setAttribute('aria-pressed',String(Number(b.dataset.zoom)===zoom)));
  allocate();
}
function selectSpan(i){
  if(!spans.length)return;
  selected=(i+spans.length)%spans.length;
  changeScope(2);
}
$('#prev-event').addEventListener('click',()=>selectSpan(selected-1));
$('#next-event').addEventListener('click',()=>selectSpan(selected+1));
$('#longest').addEventListener('click',()=>{
  const durations=spans.map(([i,j])=>j-i);
  selectSpan(durations.indexOf(Math.max(...durations)));
});
const px=i=>l+(w-l-r)*(i-low)/(high-low);
const py=v=>base-v/peak*(base-top);
const stamp=i=>(raw.beginUs+raw.sampleUs*i)*1e-6;
const line=(c,x,y,X,Y,color,width=1)=>{
  c.beginPath();c.moveTo(x,y);c.lineTo(X,Y);c.strokeStyle=color;c.lineWidth=width;c.stroke();
};
function allocate(){
  const width=panel.clientWidth,height=panel.clientHeight;
  if(!width||!height||!raw)return;
  w=width;h=height;ratio=Math.min(2.5,devicePixelRatio||1);
  for(const c of [chart,surface]){c.width=Math.round(w*ratio);c.height=Math.round(h*ratio)}
  ctx.setTransform(ratio,0,0,ratio,0,0);cache.setTransform(ratio,0,0,ratio,0,0);
  base=h-32;
  low=zoom?Math.max(0,raw.weak[0]-250):0;
  high=raw.n.length-1;
  if(zoom===2&&spans.length){
    const [start,end]=spans[selected];
    low=Math.max(0,start-70);high=Math.min(high,end+70);
  }
  describeSpan();
  range.min=low;range.max=high;
  range.value=clamp(chosen<0?raw.weak[0]:chosen,low,high);
  peak=50;
  if(zoom===2){
    const [i,j]=spans[selected];
    cache.fillStyle='#fde6eb';
    cache.fillRect(px(i-.5),top,px(j+.5)-px(i-.5),base-top);
  }
  cache.font='500 12px Plex, monospace';
  cache.fillStyle='#53637c';
  cache.textAlign='right';
  for(let y=0;y<=peak;y+=10){
    line(cache,l,py(y)+.5,w-r,py(y)+.5,y?'#dee6f2':'#a7b5ce');
    cache.fillText(y,l-11,py(y)+4);
  }
  const num=zoom===2?(w>=480?4:w>=310?3:2):w>=450?5:3;
  for(let i=0;i<=num;i++){
    const ix=Math.round(low+i*(high-low)/num),x=px(ix);
    cache.textAlign=i===0?'left':i===num?'right':'center';
    cache.fillText(stamp(ix).toFixed(zoom===2?4:3),x,base+26);
  }
  const count=w-l-r,yy=raw.n;let prev,prevX;
  if(high-low+1<=count){
    for(let i=low;i<=high;i++){
      if(i>low)line(cache,px(i-1),py(yy[i-1]),px(i),py(yy[i]),'#295d9c',1.45);
      if(bad[i]){
        const width=Math.max(2,px(i+1)-px(i));
        cache.fillStyle='#d53e4b';
        cache.fillRect(px(i)-width*.5,base-3.5,width+.16,7);
      }
    }
  }else for(let x=0;x<count;x++){
    const lo=low+Math.floor(x*(high-low+1)/count),hi=low+Math.floor((x+1)*(high-low+1)/count);
    let a=Infinity,b=-Infinity,violation=false;
    for(let j=lo;j<hi;j++){
      const n=yy[j];if(n<a)a=n;if(n>b)b=n;if(bad[j])violation=true;
    }
    if(!Number.isFinite(a))continue;
    const u=x+l+.5;
    if(prev!==undefined)line(cache,prevX,py(prev),u,py(yy[lo]),'#295d9c',1.27);
    line(cache,u,py(a),u,py(b),zoom?'#3872a9':'#3872a9',1.07);
    if(violation){cache.fillStyle='#d53e4b';cache.fillRect(l+x-.55,base-3.5,2,7)}
    prev=yy[hi-1];prevX=u;
  }
  if(chosen>=0)chosen=clamp(chosen,low,high);
  draw();
}
function draw(){
  if(!raw||!w)return;
  ctx.clearRect(0,0,w,h);ctx.drawImage(surface,0,0,w,h);
  if(chosen<0){tip.style.visibility='hidden';return}
  const x=px(chosen),y=py(raw.n[chosen]);
  ctx.setLineDash([4,4]);line(ctx,x,top,x,base,'#707e9a');ctx.setLineDash([]);
  ctx.beginPath();ctx.arc(x,y,4.5,0,Math.PI*2);ctx.fillStyle=bad[chosen]?'#c62246':'#f8fbff';
  ctx.fill();ctx.strokeStyle='#163454';ctx.lineWidth=1.4;ctx.stroke();
  tip.style.visibility='visible';
  const title=stamp(chosen).toFixed(6)+' s',force=raw.n[chosen].toFixed(4)+' N',pos=raw.mm[chosen].toFixed(3)+' mm';
  const desc=bad[chosen]?label()?'未达标':'Grip violation':label()?'持续夹持':'In contact';
  tip.innerHTML=title+'<br>'+force+'<br>'+pos+'<br>'+desc;
  tip.dataset.low=String(!!bad[chosen]);
  tip.style.left=clamp(x>w/2?x-tip.offsetWidth-13:x+12,0,w-tip.offsetWidth)+'px';
  tip.style.top=clamp(y-tip.offsetHeight-18,3,base-tip.offsetHeight-4)+'px';
  range.value=chosen;range.setAttribute('aria-valuetext',[title,force,pos,desc].join(', '));
}
function pointer(e){
  if(!raw||!w)return;
  const bounds=range.getBoundingClientRect();
  let i=clamp(Math.round(low+(e.clientX-bounds.left)/bounds.width*(high-low)),low,high);
  // Prefer an exact failing sample within one screen pixel of its red tick.
  const reach=high-low>w-l-r?Math.ceil((high-low)/(w-l-r)):0;
  for(let n=0;n<=reach;n++){
    if(i-n>=low&&bad[i-n]){i-=n;break}
    if(i+n<=high&&bad[i+n]){i+=n;break}
  }
  chosen=i;draw();
}
range.addEventListener('pointermove',e=>{if(e.pointerType!=='touch'||e.buttons)pointer(e)});
range.addEventListener('pointerdown',pointer);
range.addEventListener('input',()=>{chosen=Number(range.value);draw()});
range.addEventListener('focus',()=>{if(chosen<0)chosen=Number(range.value);draw()});
range.addEventListener('pointerleave',e=>{if(e.pointerType==='mouse'&&!range.matches(':focus-visible')){chosen=-1;draw()}});
range.addEventListener('blur',()=>{chosen=-1;draw()});
range.addEventListener('keydown',e=>{if(e.key==='Escape'){chosen=-1;draw();range.blur()}});
scope.forEach(btn=>btn.addEventListener('click',()=>changeScope(Number(btn.dataset.zoom))));
const redraw=()=>{cancelAnimationFrame(frame);frame=requestAnimationFrame(allocate)};
window.addEventListener('language',redraw);
document.fonts.ready.then(redraw);new ResizeObserver(redraw).observe(panel);
async function load(){
  if(loading||raw)return;
  loading=true;
  try{
    if(!window.MILLI_TRACE){
      await new Promise((resolve,reject)=>{
        const data=document.createElement('script');
        data.onload=resolve;data.onerror=reject;data.src='./data/contact.js';
        document.head.append(data);
      });
    }
    raw=window.MILLI_TRACE;
    bad=new Uint8Array(raw.n.length);
    raw.weak.forEach(i=>{
      bad[i]=1;
      const prev=spans[spans.length-1];
      if(prev&&prev[1]+1===i)prev[1]=i;else spans.push([i,i]);
    });
    $('#intervals').hidden=!spans.length;allocate();readInterval();
  }catch(_){
    loading=false;raw=null;
    const failed=document.createElement('button');
    failed.className='text-link';failed.textContent=label()?'重新加载曲线':'Reload trace';
    failed.onclick=()=>{failed.remove();range.hidden=false;chart.hidden=false;load()};
    chart.hidden=true;range.hidden=true;panel.append(failed);
  }
}
function readInterval(){
  const deep=location.hash.match(/^#evaluation\/(\d+)$/);
  if(!deep)return;
  if(!raw){load();return}
  const id=Number(deep[1])-1;
  if(!spans[id])return;
  selected=id;changeScope(2,false);
  requestAnimationFrame(()=>$('.signal').scrollIntoView({behavior:'instant',block:'center'}));
}
window.addEventListener('hashchange',readInterval);
if(/^#evaluation\/\d+$/.test(location.hash))readInterval();
if('IntersectionObserver' in window){
  const watch=new IntersectionObserver(obs=>{if(obs.some(n=>n.isIntersecting)){watch.disconnect();load()}},{rootMargin:'640px'});
  watch.observe(panel);
}else load();
})();
