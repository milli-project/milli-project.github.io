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
  range.min=low;range.max=high;
  range.value=clamp(chosen<0?raw.weak[0]:chosen,low,high);
  peak=50;
  cache.font='500 12px Plex, monospace';
  cache.fillStyle='#c4c8be';
  cache.textAlign='right';
  for(let y=0;y<=peak;y+=10){
    line(cache,l,py(y)+.5,w-r,py(y)+.5,y?'#41433f':'#72736b');
    cache.fillText(y,l-11,py(y)+4);
  }
  const num=w>=450?5:3;
  for(let i=0;i<=num;i++){
    const ix=Math.round(low+i*(high-low)/num),x=px(ix);
    cache.textAlign=i===0?'left':i===num?'right':'center';
    cache.fillText(stamp(ix).toFixed(3),x,base+26);
  }
  const count=w-l-r,yy=raw.n;let prev;
  for(let x=0;x<count;x++){
    const lo=low+Math.floor(x*(high-low+1)/count),hi=low+Math.floor((x+1)*(high-low+1)/count);
    let a=Infinity,b=-Infinity,violation=false;
    for(let j=lo;j<hi;j++){
      const n=yy[j];if(n<a)a=n;if(n>b)b=n;if(bad[j])violation=true;
    }
    if(!Number.isFinite(a))continue;
    const u=x+l+.5;
    if(prev!==undefined)line(cache,u-1,py(prev),u,py(yy[lo]),'#ebede8',1.27);
    line(cache,u,py(a),u,py(b),zoom?'#d5d8d4':'#d8dbd6',1.07);
    if(violation){cache.fillStyle='#ff6936';cache.fillRect(l+x-.55,base-3.5,2,7)}
    prev=yy[hi-1];
  }
  if(chosen>=0)chosen=clamp(chosen,low,high);
  draw();
}
function draw(){
  if(!raw||!w)return;
  ctx.clearRect(0,0,w,h);ctx.drawImage(surface,0,0,w,h);
  if(chosen<0){tip.style.visibility='hidden';return}
  const x=px(chosen),y=py(raw.n[chosen]);
  ctx.setLineDash([4,4]);line(ctx,x,top,x,base,'#bdc1ba');ctx.setLineDash([]);
  ctx.beginPath();ctx.arc(x,y,4.5,0,Math.PI*2);ctx.fillStyle=bad[chosen]?'#ff6232':'#f7f7ee';
  ctx.fill();ctx.strokeStyle='#121311';ctx.lineWidth=1.4;ctx.stroke();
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
  // Prefer an exact failing sample within one screen pixel of its orange tick.
  const reach=Math.ceil((high-low)/(w-l-r));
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
scope.forEach(btn=>btn.addEventListener('click',()=>{
  zoom=Number(btn.dataset.zoom);chosen=-1;
  scope.forEach(b=>b.setAttribute('aria-pressed',String(b===btn)));allocate();
}));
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
    bad=new Uint8Array(raw.n.length);raw.weak.forEach(i=>bad[i]=1);allocate();
  }catch(_){
    loading=false;raw=null;
    const failed=document.createElement('button');
    failed.className='text-link';failed.textContent=label()?'重新加载曲线':'Reload trace';
    failed.onclick=()=>{failed.remove();range.hidden=false;chart.hidden=false;load()};
    chart.hidden=true;range.hidden=true;panel.append(failed);
  }
}
if('IntersectionObserver' in window){
  const watch=new IntersectionObserver(obs=>{if(obs.some(n=>n.isIntersecting)){watch.disconnect();load()}},{rootMargin:'640px'});
  watch.observe(panel);
}else load();
})();
