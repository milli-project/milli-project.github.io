/* Multiple cuts, one video decoder. The desktop halves stack on narrow screens. */
(() => {
  'use strict';
  const data = window.MILLI_LIBRARY;
  const names = ['AC-One', 'Dual PiPER', 'Marvin Pro', 'PiPER', 'ARX L5', 'Panda'];
  const slots = [[1, 0, 2], [5, 1, 2]];
  for (let y = 0; y < 3; y++) {
    for (let x = 0; x < 8; x++) {
      if (!slots.some(([a, b, s]) => x >= a && x < a + s && y >= b && y < b + s))
        slots.push([x, y, 1]);
    }
  }
  const icons = {
    play: '<path d="M7 4.8 19 12 7 19.2Z" fill="currentColor" stroke="none"/>',
    pause: '<path d="M8.5 5v14M15.5 5v14" stroke-width="3.6"/>',
    pointer: '<path d="m5 4 14 7-6 2-2 6zM14 14l6 6"/>',
    open: '<path d="M6 18 18 6M6 6h12v12"/>'
  };
  const icon = name => '<svg viewBox="0 0 24 24" aria-hidden="true">' + icons[name] + '</svg>';
  const pad = n => String(n).padStart(2, '0');

  window.MilliWall = function(root, options) {
    const base = options.base || 'library/';
    const version = options.version ? '?v=' + encodeURIComponent(options.version) : '';
    const sequence = options.sequence;
    const duration = sequence ? sequence.frames / sequence.fps : 80 / 25;
    const cuts = sequence ? sequence.groups.length : data.wall.length / slots.length;
    const mobile = matchMedia('(max-width: 700px)');
    const reduce = matchMedia('(prefers-reduced-motion: reduce)');
    const events = new AbortController();
    const on = (el, event, fn) => el.addEventListener(event, fn, {signal: events.signal});
    const $ = s => root.querySelector(s);
    const parts = slots.map(([x,y,size],i) => ({
      x,y,size,i,order:y * 8 + x, mobileOrder: Math.floor(x/4) * 12 + y * 4 + x % 4
    })).sort((a,b) => a.order - b.order);
    const style = ({x,y,size}) => '--x:' + x + ';--y:' + y + ';--s:' + size +
      ';--xm:' + (x % 4) + ';--ym:' + (y + (x >= 4 ? 3 : 0));
    root.classList.add('mw-reel');
    root.innerHTML = '<div class="mw-tracks"><img class="mw-cover" width="1920" height="540" alt="" fetchpriority="high">' +
      '<video tabindex="-1" muted playsinline preload="none" loop aria-hidden="true" disablepictureinpicture></video>' +
      '<canvas aria-hidden="true" width="960" height="1080"></canvas><div class="mw-hits">' +
      parts.map(s => '<a class="mw-hit" style="' + style(s) + '" data-shot="' + s.i +
        '"><span><b></b><small></small>' + icon('open') + '</span></a>').join('') +
      '</div></div><div class="mw-bar"><button type="button" class="mw-toggle"></button>' +
      '<span class="mw-index"></span><div class="mw-cuts">' +
      Array.from({length:cuts}, () => '<button type="button"><i></i></button>').join('') +
      '</div><span class="mw-tip">' + icon('pointer') + '<span></span></span></div>';
    const movie = $('video'), cover = $('img'), canvas = $('canvas'), ctx = canvas.getContext('2d');
    const hits = Array.from(root.querySelectorAll('.mw-hit'));
    const bars = Array.from(root.querySelectorAll('.mw-cuts button'));
    const toggle = $('.mw-toggle');
    let zh = options.zh, current = -1, inView = false, suspended = false, dead = false, failed = false;
    let run = options.play ?? !(reduce.matches || navigator.connection?.saveData);
    let ready = false, frame = 0, pending = null, pressed, serial = 0;
    const lang = (a,b) => zh ? a : b;
    movie.muted = true;
    function draw(source) {
      if (!mobile.matches) return;
      const w = (source.videoWidth || source.naturalWidth) / 2;
      const h = source.videoHeight || source.naturalHeight;
      if (!w || !h) return;
      ctx.drawImage(source,0,0,w,h,0,0,960,540);
      ctx.drawImage(source,w,0,w,h,0,540,960,540);
    }
    function syncSize() {
      const order = mobile.matches ? 'mobileOrder' : 'order';
      parts.slice().sort((a,b) => a[order]-b[order]).forEach(s => {
        $('.mw-hits').append($('[data-shot="' + s.i + '"]'));
      });
      if (ready) draw(movie);
      else if (cover.complete) draw(cover);
    }
    function labels() {
      root.setAttribute('aria-label',lang('任务视频拼图','Task video mosaic'));
      $('.mw-tip span').textContent = lang('点选画面，查看完整回放','Select a clip for the full replay');
      toggle.setAttribute('aria-label',run ? lang('暂停视频墙','Pause video wall') :
        failed ? lang('重试播放','Retry video') : lang('播放视频墙','Play video wall'));
      toggle.title = toggle.getAttribute('aria-label');
      toggle.innerHTML = icon(run ? 'pause' : 'play');
      bars.forEach((b,i) => {
        b.setAttribute('aria-label',lang('第 ' + (i+1) + ' 组画面','Show group ' + (i+1)));
        b.title = b.getAttribute('aria-label');
      });
    }
    function select(index, force=false) {
      if (current === index && !force) return;
      current = index;
      hits.forEach(a => {
        const shot = Number(a.dataset.shot);
        const [key, arm, close] = sequence ? sequence.groups[index][shot] : data.wall[index * slots.length + shot];
        const name = options.name ? options.name(key) : data.scenes[key].name[zh ? 0 : 1];
        const robot = options.robot ? options.robot(arm) :
          zh && arm === 'dual_piper' ? '双臂 PiPER' : names[data.arms.indexOf(arm)];
        const mode = close ? 'close' : 'wide';
        a.querySelector('b').textContent = name;
        a.querySelector('small').textContent = robot;
        a.setAttribute('aria-label', name + ' · ' + robot + lang('，查看回放',', view replay'));
        a.href = options.href(key,arm,mode);
        a.shot = {key, arm, mode};
      });
      bars.forEach((b,i) => {
        b.setAttribute('aria-current', i===index ? 'step':'false');
        b.style.setProperty('--fill', i<index ? 1 : 0);
      });
      $('.mw-index').textContent = pad(index+1) + ' / ' + pad(cuts);
    }
    function still(index) {
      ready = false;
      root.classList.remove('mw-ready');
      cover.src = base + (index === 0 ? 'wall.webp' : 'cuts/' + index + '.webp') + version;
      select(index);
    }
    function paint(seconds) {
      if (dead || pending !== null || movie.readyState < 2 || movie.seeking) return;
      ready = true;
      const where = Math.min(cuts - .00001,seconds/duration);
      select(Math.floor(where));
      bars[current].style.setProperty('--fill',where - current);
      draw(movie);
      root.classList.add('mw-ready');
    }
    function stopClock() {
      if (!frame) return;
      if (movie.cancelVideoFrameCallback) movie.cancelVideoFrameCallback(frame);
      else cancelAnimationFrame(frame);
      frame = 0;
    }
    function tick(now, info) {
      frame = 0;
      if (dead || movie.paused) return;
      paint(info ? info.mediaTime : movie.currentTime);
      frame = movie.requestVideoFrameCallback ?
        movie.requestVideoFrameCallback(tick) : requestAnimationFrame(tick);
    }
    function seek(index) {
      select(index);
      if (!movie.src || !movie.readyState || failed) {
        pending = index;
        still(index);
      } else {
        pending = null;
        movie.currentTime = index * duration + .001;
      }
    }
    function syncPlayback() {
      const id = ++serial;
      if (run && inView && !suspended && !document.hidden && !dead) {
        if (!movie.src || failed) {
          failed = false;
          pending = current;
          movie.src = base + 'wall.mp4' + version;
        }
        movie.play().catch(() => {
          if (!dead && serial===id) {run = false; labels();}
        });
      } else {
        movie.pause();
        stopClock();
      }
    }
    on(cover,'load',() => {if(!ready) draw(cover);});
    on(movie,'loadedmetadata',() => {
      if (pending !== null) {
        const idx = pending; pending = null;
        if (idx) movie.currentTime = idx * duration + .001;
      }
    });
    on(movie,'playing',() => { if (!frame) tick(); });
    on(movie,'seeked',() => paint(movie.currentTime));
    on(movie,'pause',stopClock);
    on(movie,'error',() => {
      if (dead) return;
      failed = true; run = false; still(current); labels();
    });
    on(toggle,'click',() => {run=!run; labels(); syncPlayback();});
    bars.forEach((b,i) => on(b,'click',() => seek(i)));
    for (const a of hits) {
      on(a,'pointerdown',() => {pressed = {a, ...a.shot};});
      on(a,'focus',() => {
        if (a.matches(':focus-visible') && run) {
          run = false; labels(); syncPlayback();
        }
      });
      if (options.open) on(a,'click',ev => {
        if (ev.altKey || ev.metaKey || ev.ctrlKey || ev.shiftKey || ev.button) return;
        ev.preventDefault();
        const shot = ev.detail && pressed?.a === a ? pressed : a.shot;
        pressed = null;
        options.open(shot.key, shot.arm, shot.mode, a);
      });
    }
    const observer = new IntersectionObserver(entries => {
      inView = entries[0].isIntersecting;
      syncPlayback();
    },{threshold:0.06});
    on(document,'visibilitychange',syncPlayback);
    on(mobile,'change',syncSize);
    on(reduce,'change',() => {if(reduce.matches){run=false;labels();syncPlayback();}});
    still(options.group || 0);
    labels(); syncSize(); observer.observe(root);
    return {
      setLanguage(value) {zh = value; labels(); select(current,true);},
      suspend(value) {if(suspended!==value){suspended=value;syncPlayback();}},
      snapshot() {return {group:current,play:run};},
      destroy() {
        dead=true; events.abort(); observer.disconnect(); stopClock();
        movie.pause(); movie.removeAttribute('src'); movie.load();
      }
    };
  };
})();
