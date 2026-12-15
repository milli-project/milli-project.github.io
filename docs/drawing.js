// The site illustration is deliberately separate from calibrated observations.
(()=>{
  const $=s=>document.querySelector(s);
  const box=$('#model'), slider=$('#explode'), play=$('#run-model'), label=play.querySelector('span');
  const canvas=$('#object'),poster=$('#poster'),path=$('#centreline'), shadow=$('.ground');
  const designs=window.MILLI_ANCHORS;
  const ns='http://www.w3.org/2000/svg';
  const reduced=window.matchMedia('(prefers-reduced-motion: reduce)');
  const clamp=(n,a=0,b=1)=>Math.min(b,Math.max(a,n));
  const parts=[...box.querySelectorAll('[data-part]')].map(el=>{
    const key=el.dataset.part;
    const line=document.createElementNS(ns,'path'),mark=document.createElementNS(ns,'circle');
    mark.setAttribute('r','3.4');
    $('#leaders').append(line,mark);
    return {el,key,line,mark};
  });
  let drawing=null,frame=0,yaw=0,angle=0,p=0,moving=0,dir=1,drag=null,queued=0,played=0,last=0,still=-1;
  const tr=(a,b)=>document.documentElement.lang.startsWith('zh')?b:a;
  const files=n=>'assets/model/view-'+n+'.webp';
  function controls(){
    box.classList.toggle('assembled',p>.91);
    if(drawing)box.title=tr('Drag to rotate. Double-click to reset the view.','拖动旋转，双击重置角度。');
    const atEnd=played?dir<0:p>.48;
    const text=moving?tr('Pause','暂停'):(atEnd?tr('Explode','分解'):tr('Assemble','装配'));
    if(label.textContent!==text)label.textContent=text;
    play.querySelector('use').setAttribute('href',moving?'#stop':'#play');
    slider.value=Math.round(p*1000);
    slider.setAttribute('aria-label',tr('Assembly progress','装配进度'));
    slider.setAttribute('aria-valuetext',Math.round(p*100)+'%');
    slider.style.setProperty('--fill',(p*100)+'%');
    poster.alt=tr('Exploded drawing of the 6004 bearing on a spindle','6004 轴承和立轴装配示意图');
    box.parentNode.setAttribute('aria-label',tr('Bearing assembly illustration','轴承装配示意图'));
  }
  function annotate(pts){
    const w=box.clientWidth,h=box.clientHeight;
    if(!pts||w===0||h===0)return;
    for(const [k,v]of Object.entries({x1:pts.top[0]+'%',y1:pts.top[1]+'%',x2:pts.bottom[0]+'%',y2:pts.bottom[1]+'%'}))path.setAttribute(k,v);
    path.style.opacity=String(1-clamp(p*1.6));
    shadow.style.left=(12+17*p)+'%';
    const narrow=w<465;
    for(const {el,key,line,mark}of parts){
      const finished=key==='assembled';
      const opacity=finished?clamp((p-.92)*13):clamp(1-p*4.3);
      el.style.opacity=opacity;
      // After seating the journal is hidden under the retaining ring.
      // The nominal clearance is a dimension of the fit, not of a visible part.
      for(const node of [line,mark])node.style.opacity=finished?0:opacity;
      if(!opacity||finished)continue;
      const right=key==='bearing';
      const pt=pts[key];
      const x=pt[0]*w*.01, y=pt[1]*h*.01;
      const end=el.offsetLeft+(right?-8:el.offsetWidth+8),height=el.offsetTop-(narrow?0:8);
      let mid=end+(x-end)*(narrow?.16:.44);
      line.setAttribute('d','M '+end+' '+height+' H '+mid+' L '+x+' '+y);
      mark.setAttribute('cx',x);mark.setAttribute('cy',y);
    }
  }
  function paint(){
    queued=0;
    const i=Math.round(p*24);
    let pts;
    if(drawing){
      try{pts=drawing.render(p,yaw,angle,(moving||drag)?Math.min(1.3,820/Math.max(1,canvas.clientWidth)):0)}catch(_){fallback()}
    }
    if(!pts&&i!==still){poster.src=files(i);still=i}
    annotate(pts||designs[i]);controls();
  }
  function later(){if(!queued)queued=requestAnimationFrame(paint)}
  function fallback(){
    drawing=null;still=-1;box.classList.remove('live');
    canvas.hidden=true;box.removeAttribute('title');later();
  }
  function stop(){
    if(frame)cancelAnimationFrame(frame);
    moving=0;frame=0;last=0;
  }
  function tick(t){
    if(!moving)return;
    if(last)p=clamp(p+dir*Math.min(t-last,120)/2600);
    last=t;
    if((dir>0&&p>=1)||(dir<0&&p<=0)){stop();played=0}
    paint();
    if(moving)frame=requestAnimationFrame(tick);
  }
  function set(n){stop();p=clamp(n);played=0;dir=1;later()}
  play.addEventListener('click',()=>{
    if(moving){stop();controls();later();return}
    if(!played)dir=(p>.48)?-1:1;
    if(reduced.matches){set(dir===1?1:0);return}
    moving=1;played=1;frame=requestAnimationFrame(tick);
  });
  slider.addEventListener('input',()=>set(+slider.value/1000));
  slider.addEventListener('keydown',e=>{
    const direction={ArrowLeft:-1,ArrowDown:-1,ArrowRight:1,ArrowUp:1}[e.key];
    if(direction){e.preventDefault();set(p+direction*(e.shiftKey?.2:.05))}
  });
  box.addEventListener('pointerdown',e=>{
    if(!drawing||e.target.closest('.scrubber,.model-link')||e.button!==0)return;
    drag={x:e.clientX,y:e.clientY,yaw,angle};
    box.setPointerCapture(e.pointerId);box.classList.add('dragging');
  });
  box.addEventListener('pointermove',e=>{
    if(!drag)return;
    yaw=drag.yaw+(e.clientX-drag.x)*.013;
    angle=clamp(drag.angle+(e.clientY-drag.y)*.06,-7,8);
    later();
  });
  function done(){if(!drag)return;drag=null;box.classList.remove('dragging');later()}
  box.addEventListener('pointerup',done);box.addEventListener('pointercancel',done);
  box.addEventListener('lostpointercapture',done);
  box.addEventListener('dblclick',e=>{if(!e.target.closest('.scrubber,.model-link')){yaw=0;angle=0;later()}});
  canvas.addEventListener('webglcontextlost',fallback);
  window.addEventListener('language',later);
  new ResizeObserver(later).observe(box);
  document.fonts.ready.then(later);
  document.addEventListener('visibilitychange',()=>{if(document.hidden&&moving){stop();later()}});
  paint();
  if(location.protocol==='file:'){fallback();return}
  import('./mechanism.js').then(mod=>{
    drawing=mod.createDrawing(canvas);paint();
    if(drawing)box.classList.add('live');
  }).catch(fallback);
})();
