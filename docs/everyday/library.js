/* Browse the selected trials. Load only the reel, one deliberate hover preview and the active replay. */
(() => {
  'use strict';
  const catalog = window.MILLI_LIBRARY;
  const {scenes,arms,groups,labels} = catalog;
  const order = Object.keys(scenes);
  const featured = [
    'keycap','yellow-leaf','mac-usb','cabinet-stocked','jotter-change','pods','remote','shirt-button',
    'chest-stocked','bottle','p52','lens','zipper','mac-mag','binder','x230','zip-bag','cabinet',
    'jotter','earbuds','stapler','lint-filter','chest','laptop-usbc','door-key','change-refill',
    'ear-tip','lockbox','refill','laptop-power'
  ];
  const strings = [
    ['AC-One','AC-One'],['双臂 PiPER','Dual PiPER'],['天机 Marvin Pro','Tianji Marvin Pro'],
    ['单臂 PiPER','PiPER'],['ARX L5','ARX L5'],['Franka Panda','Franka Panda']
  ];
  const short = ['AC-One','Dual PiPER','Marvin Pro','PiPER','L5','Panda'];
  const state = {query:'',category:'',arm:'',kind:'',layout:'matrix',speed:1,advance:false};
  const pad = n => String(n).padStart(2,'0');
  const clock = sec => pad(Math.floor(sec/60)) + ':' + pad(Math.floor(sec%60));
  const path = (key,arm,mode) => '#library/' + [key,arm,mode].join('/');
  const modes = ['wide','close','split','compare'];
  const nRuns = order.length * arms.length;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  const mobile = matchMedia('(max-width: 700px)');
  const portrait = matchMedia('(max-width: 600px) and (orientation: portrait)');
  const svgPaths = {
    search:'<circle cx="10" cy="10" r="6.5"/><path d="m15 15 6 6"/>',
    matrix:'<path d="M3 4h18v16H3zM3 12h18M9 4v16M15 4v16"/>',
    grid:'<path d="M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z"/>',
    down:'<path d="m6 9 6 6 6-6"/>',
    previous:'<path d="m15 5-7 7 7 7"/>',
    next:'<path d="m9 5 7 7-7 7"/>',
    back:'<path d="M5 5v14M18 5l-11 7 11 7z"/>',
    forward:'<path d="M19 5v14M6 5l11 7-11 7z"/>',
    shrink:'<path d="M4 9h5V4M4 15h5v5m6 0v-5h5m0-6h-5V4"/>',
    info:'<circle cx="12" cy="12" r="9"/><path d="M12 11v5m0-9v.5"/>',
    again:'<path d="M4 11a8 8 0 1 1 2 7M4 5v6h6"/>',
    link:'<path d="m9 15 6-6M10 6l2-2a5.6 5.6 0 1 1 8 8l-2 2M6 10l-2 2a5.6 5.6 0 1 0 8 8l2-2"/>',
    up:'<path d="M5 11l7-7 7 7m-7-7v16"/>'
  };
  const icon = (s) => '<svg aria-hidden="true" viewBox="0 0 24 24">' +
    (svgPaths[s] || '<use href="#i-'+s+'"/>') + '</svg>';
  const attr = s => String(s).replaceAll('&','&amp;').replaceAll('"','&quot;').replaceAll('<','&lt;');
  const btn = (id,svg,label,extra='') => '<button type="button" data-do="'+id+'" aria-label="'+
    attr(label)+'" title="'+attr(label)+'" '+extra+'>'+icon(svg)+'</button>';
  const normalize = s => s.toLowerCase().replace(/[\s·./_-]+/g,'');
  const pct = n => Math.max(0,Math.min(100,n*100))+'%';
  const baseTitle = english => (english ? 'Library' : '影像库') + ' · MILLI Everyday';
  let savedWall;

  window.MilliLibrary = (panel,english) => {
    const $ = s => panel.querySelector(s);
    const dialog = document.querySelector('#screening');
    const D = s => dialog.querySelector(s);
    const tr = (zh,en) => english ? en : zh;
    const text = pair => pair[Number(english)];
    const robot = b => text(strings[arms.indexOf(b)]);
    const title = k => text(scenes[k].name);
    const result = (key,b) => scenes[key].runs[b];
    const group = key => text(groups[scenes[key].group]);
    const sheets = [
      tr('全景','Wide'),tr('特写','Close-up'),tr('双视角','Both views'),tr('六机对比','Compare six')
    ];
    const session = new AbortController();
    const on = (el,evt,handler) => el.addEventListener(evt,handler,{signal:session.signal});
    const choice = (id,caption,items,active) => '<label class="lib-select"><select aria-label="' +
      caption + '" id="' + id + '"><option value="">' + caption + '</option>' +
      items.map(([value,name]) => '<option value="'+value+'"'+(value===active?' selected':'')+'>'+name+'</option>').join('')+
      '</select>'+icon('down')+'</label>';
    let byKey = [], playlist = [], active, player, trigger, wall, destroyed=false;
    let previewTimer, preview, redraw;
    let lastFrame=0, resumeAfterSeek=false, resumeAfterBackground=false;
    const home = (location.protocol==='file:'?'../index.html':'../')+'?lang='+(english?'en':'zh');
    const guide = 'https://github.com/milli-project/MILLI/blob/1149261fe2001ab1c94d9d094a2b4ce03121526f/';
    const metrics = [
      [order.length,tr('日常场景','Scenes')],[arms.length,tr('机器人','Robots')],[nRuns,tr('仿真回放','Replays')]
    ];
    panel.innerHTML =
      '<div class="lib-head"><div><a class="lib-kicker" href="'+home+'#library">'+tr('← 浏览全部 63 项任务','← All 63 MILLI tasks')+'</a>'+
      '<h1>'+tr('日常任务回放','Everyday <em>replays</em>')+'</h1></div><dl>'+
      metrics.map(([n,label])=>'<div><dt>'+label+'</dt><dd>'+n+'</dd></div>').join('')+'</dl></div>'+
      '<div id="library-wall" role="region"></div>'+
      '<section class="lib-browser" aria-labelledby="browse-title">'+
      '<div class="lib-toolbar"><div class="lib-section"><h2 id="browse-title">'+tr('全部回放','Replay index')+'</h2>'+
      '<span class="lib-counter" aria-live="polite" aria-atomic="true"></span></div>'+
      '<div class="lib-filters"><label class="lib-find">'+icon('search')+'<input type="search" id="lib-find" '+
      'aria-label="'+tr('搜索场景或机器人','Search scenes or robots')+'" placeholder="'+tr('搜索场景或机器人','Search scenes or robots')+'" spellcheck="false"></label>'+
      choice('lib-category',tr('全部类别','All categories'),groups.map((g,i)=>[String(i),text(g)]),state.category)+
      choice('lib-arm',tr('全部机器人','All robots'),arms.map(b=>[b,robot(b)]),state.arm)+
      choice('lib-kind',tr('全部记录','All runs'),[
        ['bimanual',tr('双臂均参与','Both arms used')],['repeat',tr('同布局复测','Retested')],['after',tr('松手后观察','Release check')],
        ['miss',tr('未保持','Not retained')],['original',tr('原版六项','Original six')]],state.kind)+
      '<div class="lib-layout" role="group" aria-label="'+tr('浏览方式','View as')+'">'+
      btn('matrix','matrix',tr('按机器人对照','Robot matrix'))+btn('cards','grid',tr('按场景浏览','Scene cards'))+'</div></div></div>'+
      '<div class="lib-summary"><button type="button" data-do="reset">'+icon('x')+tr('清除筛选','Clear filters')+'</button>'+
      '<span class="lib-active"></span></div><div class="lib-results"></div>'+
      '<div class="lib-bottom"><details><summary>'+icon('info')+tr('这些录像如何产生','About these replays')+icon('down')+'</summary>'+
      '<p>'+tr('每个场景和机器人组合各选一条 MuJoCo 仿真回放。控制器使用已知物体位姿，控制频率 50 Hz，物理仿真频率 2 kHz，视频为 25 帧／秒。外部相机只供回看。','One MuJoCo replay is shown for each scene and robot pair. Scripted controllers used known object poses at 50 Hz. Physics ran at 2 kHz. External cameras recorded the action at 25 fps for review.')+'</p>'+
      '<p>'+tr('180 条记录中，43 条来自相同初始布局下的复测。6 条 MagSafe 3 回放都没有在松手后保持就位。这里的结果描述所选轨迹，不能用来估计策略成功率。','Of the 180 selected trials, 43 were rerun from the same initial layouts. None of the six MagSafe 3 plugs stayed seated after release. These selected trajectories cannot estimate policy success rates.')+'</p>'+
      '<p>'+tr('日常和工业任务共用一套评测。以下回放保留录制时的判定结果。','Everyday and Industrial tasks share one evaluation protocol. These recordings preserve their original outcomes.')+'</p>'+
      '<p>'+tr('在播放器内，按 K 播放或暂停，用左右方向键跳转 2 秒。按逗号或句点逐帧查看。按住 Shift 再按方向键可切换回放。','Press K to play or pause, or use the arrow keys to skip two seconds. Comma and period step one frame at a time. Hold Shift and press an arrow key to change replays.')+'</p>'+
      '<p><a href="'+guide+'docs/'+tr('everyday-extension.zh-CN.md','everyday-extension.md')+'" target="_blank" rel="noopener">'+
      tr('查看任务定义与图纸','Task definitions and drawings')+'</a> · '+
      '<a href="'+guide+'THIRD_PARTY.md#everyday-household-extension" target="_blank" rel="noopener">'+
      tr('素材来源与许可','Credits and licenses')+'</a></p></details>'+
      '<button type="button" data-do="top">'+tr('回到顶部','Back to top')+icon('up')+'</button></div></section>';
    $('#lib-find').value = state.query;
    document.querySelector('#foot').innerHTML = '<p>'+tr(
      'MuJoCo 仿真 · 每组展示一条所选轨迹，含 43 条复测。','MuJoCo simulation · One selected trajectory per pair, including 43 reruns.')+
      '</p><a href="https://github.com/milli-project/MILLI/tree/1149261fe2001ab1c94d9d094a2b4ce03121526f" target="_blank" rel="noopener">'+
      tr('查看评测代码','Benchmark code')+icon('open')+'</a>';
    const stats = $('.lib-counter');
    function thumb(key,b) {
      const r = result(key,b);
      const label = title(key) + ' · ' + robot(b) + ' · ' + (r.frames/25).toFixed(2) + ' s';
      return '<a class="lib-thumb" href="'+path(key,b,mobile.matches?'close':'split')+'" data-clip="'+key+'" data-arm="'+b+
        '" aria-label="'+attr(label)+'" aria-haspopup="dialog"><img loading="lazy" decoding="async" alt="" width="440" height="330" src="library/stills/'+key+'/'+b+'.webp">'+
        '<i>'+icon('play')+'</i><span class="lib-length">'+clock(r.frames/25)+'</span>'+
        '<span class="lib-mobile-robot">'+short[arms.indexOf(b)]+'</span></a>';
    }
    function compareLink(key) {
      return '<a class="lib-compare" href="'+path(key,'ac','compare')+'" data-six="'+key+'" aria-haspopup="dialog" aria-label="'+
        attr(tr('六机对比','Compare six')+' · '+title(key))+'">'+icon('matrix')+tr('六机对比','Compare six')+'</a>';
    }
    function card(key,list) {
      const b = list[0], r = result(key,b), solo = list.length===1;
      const url = !solo && b==='ac' ? 'covers/'+key : 'stills/'+key+'/'+b;
      return '<article><a class="lib-cover" href="'+path(key,b,mobile.matches?'close':'split')+'" data-clip="'+key+'" data-arm="'+b+'" aria-haspopup="dialog">'+
        '<div><img alt="" width="704" height="528" loading="lazy" decoding="async" src="library/'+url+'.webp">'+
        '<span class="lib-cover-label">'+(solo ? clock(r.frames/25) : list.length+tr(' 条回放',' replays'))+'</span><i>'+icon('play')+'</i></div>'+
        '<h3>'+title(key)+'</h3></a><div class="lib-card-meta"><span>'+(solo ? robot(b) : group(key))+'</span>'+compareLink(key)+'</div></article>';
    }
    function clearPreview(){
      clearTimeout(previewTimer);
      if(preview) {
        preview.pause();
        preview.removeAttribute('src');
        preview.load();
        preview.remove();
        preview=null;
      }
    }
    // Deliberate pointer hover can load one clip, never the whole matrix.
    function preparePreview(link) {
      clearPreview();
      if(reduce.matches || navigator.connection?.saveData || !matchMedia('(hover:hover) and (pointer:fine)').matches) return;
      previewTimer=setTimeout(()=>{
        if(dialog.open || document.hidden || !link.matches(':hover') || !link.isConnected)return;
        const {clip,arm}=link.dataset;
        const v=preview=document.createElement('video');
        v.muted=true; v.playsInline=true; v.tabIndex=-1;
        v.disablePictureInPicture=true;
        v.setAttribute('aria-hidden','true');
        v.addEventListener('loadedmetadata',()=>{
          if(preview!==v)return;
          const marks=result(clip,arm).marks;
          const center=marks[Math.max(0,Math.floor((marks.length-1)/2))][0]/25;
          v.currentTime=Math.max(0,center-1.25);
        },{once:true});
        v.addEventListener('seeked',()=>{
          if(preview!==v)return;
          v.play().then(()=>v.classList.add('show-preview')).catch(()=>{});
        },{once:true});
        v.addEventListener('ended',()=>{if(v===preview)clearPreview();});
        v.src='library/clips/'+clip+'/'+arm+'.mp4';
        (link.querySelector('div')||link).append(v);
      },380);
    }
    function showResults() {
      clearPreview();
      const search = state.query.trim().toLowerCase().split(/\s+/).map(normalize);
      playlist = []; byKey = [];
      for(const key of featured) {
        const item = scenes[key];
        if(state.category!=='' && String(item.group)!==state.category) continue;
        const list = arms.filter(b=>{
          if(state.arm && state.arm!==b) return false;
          const r=item.runs[b];
          if(state.kind==='repeat'&&!r.repeat || state.kind==='bimanual'&&!r.both ||
             state.kind==='after'&&!r.after || state.kind==='miss'&&r.ok ||
             state.kind==='original'&&!order.slice(-6).includes(key)) return false;
          const haystack=normalize([key,...item.name,...item.description,...groups[item.group],b,...strings[arms.indexOf(b)]].join(' '));
          return search.every(term=>haystack.includes(term));
        });
        if(!list.length)continue;
        byKey.push([key,list]);
        list.forEach(b=>playlist.push([key,b]));
      }
      const filtered = !!(state.query || state.arm || state.category || state.kind);
      const count = playlist.length;
      const matrix = state.layout==='matrix' && !state.arm && !byKey.every(([,ls])=>ls.length===1);
      const bothViews = byKey.some(([,ls])=>ls.length>1);
      $('.lib-layout').hidden = !bothViews;
      for (const b of panel.querySelectorAll('.lib-layout button'))
        b.setAttribute('aria-pressed',String(b.dataset.do===state.layout));
      stats.textContent = filtered ? count+' / '+nRuns : tr(nRuns+' 条',nRuns+' clips');
      $('.lib-summary').hidden = !filtered;
      $('.lib-active').textContent = filtered && count ? tr(byKey.length+' 个场景',byKey.length+' '+(byKey.length===1?'scene':'scenes')) : '';
      const out = $('.lib-results');
      out.className = 'lib-results ' + (matrix ? 'lib-matrix' : 'lib-cards');
      if(!count) {
        out.innerHTML = '<p class="lib-empty">'+tr('没有匹配的回放。请更换关键词或清除筛选。','No matching replays. Try a different search or clear filters.')+'</p>';
      } else if(!matrix) out.innerHTML=byKey.map(([k,ls])=>card(k,ls)).join('');
      else {
        out.innerHTML = '<div class="lib-mhead"><span>'+tr('操作场景','Scene')+'</span>'+
          arms.map(b=>'<span>'+robot(b)+'</span>').join('')+'</div>'+
          byKey.map(([k,ls])=>'<article class="lib-row"><div class="lib-row-head"><small>'+pad(featured.indexOf(k)+1)+' / '+group(k)+'</small>'+
            '<h3>'+title(k)+'</h3>'+compareLink(k)+'</div>'+
            arms.map(b=>ls.includes(b)?thumb(k,b):'<div class="lib-gap" aria-hidden="true"></div>').join('')+'</article>').join('');
      }
    }

    function routeTo(key,b,mode,external=false) {
      const hash = path(key,b,mode);
      if(location.hash===hash || external) return;
      if(dialog.open) history.replaceState(history.state,'',hash);
      else history.pushState({fromLibrary:true},'',hash);
    }
    function open(key,b,mode,origin=null,external=false) {
      if(!order.includes(key)||!arms.includes(b)||!modes.includes(mode))return;
      const wasOpen = dialog.open;
      clearPreview();
      const changedMode = wasOpen && active.key===key && (active.b===b || active.mode==='compare');
      if(changedMode && active.mode===mode && active.b===b)return;
      if(changedMode && mode!=='compare' && active.mode!=='compare' && active.b===b){
        // Both views live in the same frame. Switching the crop keeps
        // the original stream, playback state and decoded timestamp.
        routeTo(key,b,mode,external);
        active.mode=mode;
        dialog.className='film '+mode;
        dialog.querySelectorAll('[data-mode]').forEach(el=>el.setAttribute('aria-pressed',String(el.dataset.mode===mode)));
        if(redraw)redraw(true);
        return;
      }
      const seekTo = changedMode ? (player?.currentTime || 0) : 0;
      const auto = changedMode ? player && !player.paused : (!reduce.matches || !!origin);
      routeTo(key,b,mode,external);
      active = {key,b,mode};
      if(!wasOpen) {
        trigger = origin;
        wall.suspend(true);
        document.documentElement.classList.add('lib-lock');
      }
      disposeMedia();
      const item = scenes[key], r = result(key,b), six = mode==='compare';
      const duration = (six ? Math.max(...arms.map(a=>result(key,a).frames)) : r.frames)/25;
      const source = 'library/' + (six?'compare/'+key:'clips/'+key+'/'+b)+'.mp4';
      document.title=title(key)+' · '+(six?sheets[3]:robot(b))+' · MILLI Everyday';
      const label=tr('关闭播放器','Close player');
      const tag = six ? '6 '+tr('种机器人','robots') : robot(b);
      const chapters = six ? [] : r.marks;
      const armSelect = '<select id="film-robot" aria-label="'+tr('选择机器人','Choose robot')+'">'+
        arms.map(a=>'<option value="'+a+'"'+(a===b?' selected':'')+'>'+robot(a)+'</option>').join('')+'</select>';
      const chapterHTML = chapters.map(([frame,z]) =>
        '<button type="button" data-jump="'+frame+'"><span>'+(frame/25).toFixed(2)+' s</span>'+
        tr(z,labels[z])+icon('next')+'</button>').join('');
      const badge = six ? '' : '<strong class="film-verdict'+(!r.ok?' missed':'')+'">'+
        icon(r.ok?'check':'minus')+(r.ok?tr('录制时通过','Original check passed'):tr('松手后未保持','Not retained after release'))+'</strong>';
      const note = six ?
        '<p class="film-note">'+tr('六机同时起播，先结束的画面会停在末帧。点选画面查看该机的完整操作。','All six start together. Shorter runs hold their last frame. Select a robot to inspect its run.')+'</p>' :
        '<div class="film-meta">'+badge+
        '<span>Seed '+item.seed+'</span><span>'+r.end+tr(' 步',' steps')+'</span>'+
        (r.repeat?'<span>'+tr('同布局复测','Same-layout retest')+'</span>':'')+
        (r.both?'<span>'+tr('双臂均参与','Both arms used')+'</span>':'')+
        (r.after?'<span>'+tr('松手后 3 秒','3 s after release')+' · '+(r.held?tr('保持','Held'):tr('未保持','Not held'))+'</span>':'')+
        '</div>';
      const objMetrics = six ? '' : '<dl class="film-values">'+r.metrics.map(([z,v])=>
        '<div><dt>'+tr(z,labels[z])+'</dt><dd>'+(v==='是'?tr(v,'Yes'):v==='否'?tr(v,'No'):v)+'</dd></div>').join('')+'</dl>';
      const tileLabel = (a,i) => {
        const row = result(key,a);
        return '<button type="button" data-solo="'+a+'" aria-label="'+attr(robot(a)+' · '+title(key))+'">'+
          '<span>'+short[i]+'</span><small>'+(!row.ok?tr('未保持','Not held'):'')+'</small></button>';
      };
      const stageExtra = six ? '<div class="film-six">'+arms.map(tileLabel).join('')+'</div>' :
        '<div class="film-halves"><span>'+sheets[0]+'</span><span>'+sheets[1]+'</span></div>';
      const prevNext = '<div class="film-skip">'+btn('prev','previous',six?tr('上一场景','Previous scene'):tr('上一条','Previous clip'))+
        btn('next','next',six?tr('下一场景','Next scene'):tr('下一条','Next clip'))+'</div>';
      const control = '<div class="film-controls">'+btn('play','play',tr('播放','Play'))+
        '<output class="film-time">00:00 / '+clock(duration)+'</output>'+
        '<div class="film-scrub"><input type="range" min="0" step=".001" value="0" max="'+duration+
        '" aria-label="'+tr('播放位置','Seek')+'"><div>'+
        chapters.map(([frame])=>'<i style="left:'+pct(frame/25/duration)+'"></i>').join('')+'</div></div>'+
        '<select aria-label="'+tr('播放速度','Speed')+'" id="film-rate">'+
        [.25,.5,.75,1,1.5,2].map(n=>'<option value="'+n+'"'+(state.speed===n?' selected':'')+'>'+n+'×</option>').join('')+'</select>'+
        btn('full','expand',tr('全屏','Fullscreen'))+'</div>';
      dialog.className = 'film '+mode;
      dialog.innerHTML =
        '<div class="film-header"><div><span class="film-kicker">'+group(key)+' · '+tag+'</span>'+
        '<h2 id="clip-title">'+title(key)+'</h2></div>'+prevNext+btn('close','x',label,'autofocus')+'</div>'+
        '<div class="film-tabs"><div role="group" aria-label="'+tr('切换视角','Choose a view')+'">'+
        modes.map((m,i)=>'<button type="button" data-mode="'+m+'" aria-pressed="'+(mode===m)+'">'+
          (m==='compare'?icon('matrix'):'')+sheets[i]+'</button>').join('')+'</div>'+
        (!six?'<label class="lib-select">'+armSelect+icon('down')+'</label>':'')+
        '<label class="film-auto"><input type="checkbox" id="film-auto" '+(state.advance?'checked':'')+'>'+
        tr('连续播放','Play next')+'</label></div>'+
        '<div class="film-body"><div class="film-projector"><div class="film-image" data-do="toggle">'+
        '<video playsinline muted preload="auto" aria-label="'+attr(title(key)+' · '+tag)+'"></video>'+
        '<canvas aria-hidden="true"></canvas>'+stageExtra+'<div class="film-paused">'+icon('play')+'</div>'+
        '<div class="film-failure" hidden>'+tr('视频暂时无法播放。','Video unavailable.')+'<button type="button" data-do="retry">'+tr('重试','Retry')+'</button></div>'+
        '</div>'+control+'</div>'+
        '<div class="film-about"><p class="film-desc">'+text(item.description)+'</p>'+
        '<a class="lib-kicker" href="'+home+'#workcells/everyday/'+key+'/'+b+'">'+tr('查看当前任务判据 →','Current task criteria →')+'</a>'+
        (six?'':'<div class="film-marks" aria-label="'+tr('关键动作','Key moments')+'">'+chapterHTML+'</div>')+
        note+objMetrics+'</div></div>'+
        '<div class="film-foot"><span>'+tr('仿真回放','Simulation replay')+' · 50 Hz · 25 fps · '+duration.toFixed(2)+' s</span>'+
        (order.slice(-6).includes(key)?'<a href="#cameras/'+key+'/'+b+'/head/operation">'+tr('查看机载相机','Mounted cameras')+icon('open')+'</a>':'')+
        '<button type="button" data-do="copy">'+icon('link')+'<span>'+tr('复制链接','Copy link')+'</span></button></div>';
      if(!wasOpen) {
        dialog.showModal();
        if(!reduce.matches && origin) {
          const a=origin.getBoundingClientRect(), rect=dialog.getBoundingClientRect();
          const x=a.left+a.width/2-(rect.left+rect.width/2);
          const y=a.top+a.height/2-(rect.top+rect.height/2);
          dialog.animate([{opacity:.18,transform:'translate('+x*.32+'px,'+y*.32+'px) scale(.68)'},{opacity:1,transform:'none'}],
            {duration:270,easing:'cubic-bezier(.18,.8,.24,1)'});
        }
      } else {
        D('[data-mode="'+mode+'"]').focus({preventScroll:true});
      }
      dialog.scrollTop=0;
      const video=player=D('video');
      const scrub=D('.film-scrub input'), time=D('.film-time'), play=D('[data-do="play"]');
      const projector=D('.film-projector'), chapterNodes=Array.from(dialog.querySelectorAll('[data-jump]'));
      const tiles=Array.from(dialog.querySelectorAll('[data-solo]'));
      let currentChapter=-2, lastSecond=-1;
      const canvas=D('canvas');
      let previousVideoFrame=-1;
      redraw=(force=false)=>{
        const reflow = portrait.matches && (active?.mode==='split' || active?.mode==='compare');
        if(!reflow || player!==video || video.readyState<2 || video.seeking)return;
        const frame=Math.floor(video.currentTime*25+.0001);
        if(!force && previousVideoFrame===frame)return;
        previousVideoFrame=frame;
        const cols=six?3:2, target=six?2:1;
        const width=video.videoWidth/cols, height=video.videoHeight/(six?2:1);
        if(canvas.width!==width*target || canvas.height!==height*(six?3:2)){
          canvas.width=width*target;
          canvas.height=height*(six?3:2);
        }
        const ctx=canvas.getContext('2d');
        for(let i=0;i<(six?6:2);i++){
          ctx.drawImage(video,i%cols*width,Math.floor(i/cols)*height,width,height,
            i%target*width,Math.floor(i/target)*height,width,height);
        }
      };
      function renderFrame() {
        if(player!==video)return;
        if(redraw)redraw();
        const t=video.currentTime;
        const second=Math.floor(t);
        if(lastSecond!==second){
          time.textContent=clock(t)+' / '+clock(duration);
          scrub.setAttribute('aria-valuetext',clock(t)+' / '+clock(duration));
          lastSecond=second;
        }
        if(!resumeAfterSeek) scrub.value=t;
        scrub.style.setProperty('--played',pct(t/duration));
        const chapter=chapters.filter(([f])=>f<=t*25+.1).length-1;
        if(chapter!==currentChapter){
          chapterNodes.forEach((el,i)=>el.setAttribute('aria-current',String(i===chapter)));
          currentChapter=chapter;
        }
        tiles.forEach((el,i)=>el.classList.toggle('ended',t>=result(key,arms[i]).frames/25));
      }
      function frame() {
        lastFrame=0;
        if(player!==video || video.paused)return;
        renderFrame();
        lastFrame=requestAnimationFrame(frame);
      }
      function paintControl() {
        if(video!==player)return;
        const name=video.ended?tr('重新播放','Replay'):video.paused?tr('播放','Play'):tr('暂停','Pause');
        play.setAttribute('aria-label',name); play.title=name;
        play.innerHTML=icon(video.ended?'again':video.paused?'play':'pause');
        projector.classList.toggle('paused',video.paused&&!resumeAfterSeek);
        if(lastFrame)cancelAnimationFrame(lastFrame);
        lastFrame=0;
        if(!video.paused)frame(); else renderFrame();
      }
      video.addEventListener('loadedmetadata',()=>{
        if(player===video && seekTo>0)video.currentTime=Math.min(seekTo,duration-.04);
      });
      video.addEventListener('loadeddata',()=>{
        if(video===player){projector.classList.add('loaded');redraw(true);}
      });
      video.addEventListener('error',()=>{
        if(player!==video)return;
        D('.film-failure').hidden=false;
        projector.classList.add('loaded');
      });
      video.addEventListener('ended',()=>{
        if(player!==video)return;
        paintControl();
        if(state.advance && !document.hidden) move(1,true);
      });
      video.addEventListener('play',paintControl);
      video.addEventListener('pause',paintControl);
      video.addEventListener('timeupdate',renderFrame);
      video.addEventListener('seeked',()=>{if(video===player){redraw(true);renderFrame();}});
      scrub.addEventListener('pointerdown',e=>{
        scrub.setPointerCapture(e.pointerId);
        resumeAfterSeek=!video.paused;
        video.pause();
      });
      scrub.addEventListener('input',()=>{video.currentTime=Number(scrub.value);renderFrame();});
      scrub.addEventListener('lostpointercapture',()=>{
        if(resumeAfterSeek && video===player) playVideo(video);
        resumeAfterSeek=false;
      });
      video.muted=true;
      video.src=source;
      video.defaultPlaybackRate=state.speed;
      video.playbackRate=state.speed;
      paintControl();
      if(auto)playVideo(video);
    }
    function playVideo(video){
      if(!video)return;
      if(video.ended)video.currentTime=0;
      video.play().catch(()=>{
        if(player===video)D('.film-projector').classList.add('paused');
      });
    }
    function disposeMedia(){
      const v=player;player=null;redraw=null;
      if(lastFrame)cancelAnimationFrame(lastFrame);
      lastFrame=0;resumeAfterSeek=false;resumeAfterBackground=false;
      if(v){v.pause();v.removeAttribute('src');v.load();}
    }
    function close(returnFocus=true){
      if(!dialog.open)return;
      disposeMedia();active=null;
      dialog.close();dialog.replaceChildren();
      document.documentElement.classList.remove('lib-lock');
      if(!destroyed) {
        document.title=baseTitle(english);
        wall.suspend(false);
        if(returnFocus&&trigger?.isConnected) trigger.focus({preventScroll:true});
      }
    }
    function dismiss(){
      if(history.state?.fromLibrary) {
        close();
        history.back();
      } else {history.replaceState(null,'','#library');close();}
    }
    function move(delta,keepPlaying=false) {
      if(!active)return;
      const {key,b,mode}=active;
      const six=mode==='compare';
      let list=six ? byKey.map(([k])=>[k,b]) : playlist;
      if(!list.some(([k,a])=>k===key&&a===b))
        list=six ? featured.map(k=>[k,b]) : featured.flatMap(k=>arms.map(a=>[k,a]));
      const i=list.findIndex(([k,a])=>k===key&&a===b);
      if(keepPlaying && i===list.length-1)return;
      const [k,a]=list[(i+delta+list.length)%list.length];
      if(k===key&&b===a){if(!keepPlaying){player.currentTime=0;playVideo(player);}return;}
      open(k,a,mode);
      if(keepPlaying&&player.paused)playVideo(player);
    }
    function follow(){
      const [,key,b,mode]=location.hash.slice(1).split('/');
      if(order.includes(key)){
        open(key,arms.includes(b)?b:'ac',modes.includes(mode)?mode:mobile.matches?'close':'split',null,true);
      }else close();
    }

    async function fullScreen(){
      const target=D('.film-projector');
      try{
        if(document.fullscreenElement)await document.exitFullscreen();
        else if(target.requestFullscreen)await target.requestFullscreen();
        else if(player.webkitEnterFullscreen)player.webkitEnterFullscreen();
        else target.classList.toggle('film-max');
      }catch{ target.classList.toggle('film-max'); }
    }
    async function copyLink(button){
      const label=button.querySelector('span');
      const original=label.textContent;
      try{
        await navigator.clipboard.writeText(location.href);
        label.textContent=tr('已复制','Copied');
        setTimeout(()=>{label.textContent=original;},1800);
      } catch {
        const input=document.createElement('input');
        input.value=location.href;input.type='url';input.readOnly=true;
        input.setAttribute('aria-label',tr('回放链接','Replay link'));
        button.replaceWith(input);
        input.focus();input.select();
      }
    }
    on(portrait,'change',()=>{if(redraw)redraw(true);});
    on(panel,'pointerover',event=>{
      const link=event.target.closest('[data-clip]');
      if(link && !link.contains(event.relatedTarget))preparePreview(link);
    });
    on(panel,'pointerout',event=>{
      const link=event.target.closest('[data-clip]');
      if(link && !link.contains(event.relatedTarget))clearPreview();
    });
    on(window,'scroll',clearPreview);
    on(panel,'click',event=>{
      const el=event.target.closest('a[data-clip],a[data-six],button[data-do]');
      if(!el||event.metaKey||event.ctrlKey||event.shiftKey||event.altKey)return;
      const {clip,arm,six,do:action}=el.dataset;
      if(clip||six){
        event.preventDefault();
        open(clip||six,arm||'ac',six?'compare':mobile.matches?'close':'split',el);
      }else if(action==='reset'){
        state.query=state.category=state.arm=state.kind='';
        panel.querySelectorAll('.lib-filters input,.lib-filters select').forEach(el=>{el.value='';});
        showResults();
        $('#lib-find').focus({preventScroll:true});
      }else if(action==='top')window.scrollTo({top:0,behavior:reduce.matches?'instant':'smooth'});
      else if(action==='cards'||action==='matrix'){state.layout=action;showResults();}
    });
    on($('#lib-find'),'input',e=>{state.query=e.target.value;showResults();});
    ['arm','category','kind'].forEach(key=>on($('#lib-'+key),'change',e=>{
      state[key]=e.target.value;showResults();
    }));
    on(dialog,'cancel',e=>{e.preventDefault();dismiss();});
    on(dialog,'click',event=>{
      if(!active)return;
      if(event.target===dialog){
        const r=dialog.getBoundingClientRect();
        if(event.clientX<r.left||event.clientX>r.right||event.clientY<r.top||event.clientY>r.bottom)dismiss();
        return;
      }
      const el=event.target.closest('button,[data-do="toggle"]');
      if(!el||!player)return;
      const {do:action,mode,solo,jump}=el.dataset;
      if(action==='close')dismiss();
      else if(action==='play'||action==='toggle'){if(player.paused)playVideo(player);else player.pause();}
      else if(action==='prev'||action==='next')move(action==='prev'?-1:1);
      else if(action==='full')fullScreen();
      else if(action==='retry'){D('.film-failure').hidden=true;player.load();playVideo(player);}
      else if(action==='copy')copyLink(el);
      else if(mode)open(active.key,active.b,mode);
      else if(solo)open(active.key,solo,'close');
      else if(jump!==undefined){player.currentTime=Number(jump)/25;playVideo(player);}
    });
    on(dialog,'change',event=>{
      const el=event.target;
      if(!active)return;
      if(el.id==='film-robot')open(active.key,el.value,active.mode);
      if(el.id==='film-rate'){state.speed=Number(el.value); player.playbackRate=state.speed;}
      if(el.id==='film-auto')state.advance=el.checked;
    });
    on(dialog,'keydown',event=>{
      if(!player||event.target.closest('select,input')||event.ctrlKey||event.metaKey||event.altKey)return;
      if(event.key==='Escape'&&D('.film-max')){event.preventDefault();D('.film-max').classList.remove('film-max');return;}
      if(event.key==='ArrowLeft'||event.key==='ArrowRight') {
        event.preventDefault();
        const n=event.key==='ArrowRight'?1:-1;
        if(event.shiftKey)move(n);
        else player.currentTime=Math.max(0,Math.min(player.duration||0,player.currentTime+n*2));
      }else if(event.key==='k'||event.key===' '&&!event.target.closest('button,a')){
        event.preventDefault(); D('[data-do="play"]').click();
      }else if(event.key===','||event.key==='.'){
        event.preventDefault();player.pause();
        player.currentTime=Math.max(0,Math.min(player.duration||0,player.currentTime+(event.key===','?-1:1)/25));
      }else if(event.key==='f')fullScreen();
    });
    on(document,'fullscreenchange',()=>{
      const button=D('[data-do="full"]');
      if(!button)return;
      button.innerHTML=icon(document.fullscreenElement?'shrink':'expand');
      button.title=document.fullscreenElement ? tr('退出全屏','Exit fullscreen') : tr('全屏','Fullscreen');
      button.setAttribute('aria-label',button.title);
    });
    on(document,'visibilitychange',()=>{
      clearPreview();
      if(!player)return;
      if(document.hidden){resumeAfterBackground=!player.paused;player.pause();}
      else if(resumeAfterBackground){resumeAfterBackground=false;playVideo(player);}
    });
    wall=window.MilliWall($('#library-wall'),{zh:!english,href:path,open,...savedWall});
    showResults();
    follow();
    return {
      english,follow,
      destroy(){
        destroyed=true;clearPreview();session.abort();savedWall=wall.snapshot();
        wall.destroy();close(false);
      }
    };
  };
})();
