(() => {
  const $ = (s, base = document) => base.querySelector(s);
  const $$ = (s, base = document) => Array.from(base.querySelectorAll(s));
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
  const menu = $('.menu'), navbar = $('.navbar');
  function showMenu(open) {
    navbar.classList.toggle('open',open);
    menu.setAttribute('aria-expanded', String(open));
    menu.setAttribute('aria-label', open ? 'Close navigation' : 'Open navigation');
  }
  menu.addEventListener('click', (e) => {
    showMenu(!navbar.classList.contains('open'));
    if (!e.detail && navbar.classList.contains('open')) $('.navlinks a').focus();
  });
  document.addEventListener('click', e => {
    if (!menu.contains(e.target) && navbar.classList.contains('open')) showMenu(false);
  });
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && navbar.classList.contains('open')) {
      showMenu(false);
      menu.focus();
    }
  });
  navbar.addEventListener('focusout', e => {
    if(e.relatedTarget && !navbar.contains(e.relatedTarget)) showMenu(false);
  });
  $$('.copy').forEach(btn => {
    let timeout;
    btn.onclick = async () => {
      const message = btn.nextElementSibling;
      try {
        await navigator.clipboard.writeText(btn.dataset.email);
        message.textContent = 'Email copied';
        btn.classList.add('done');
      } catch {
        const range = document.createRange();
        range.selectNodeContents(btn.previousElementSibling);
        const selection = window.getSelection();
        selection.removeAllRanges();
        selection.addRange(range);
        const copied = document.execCommand && document.execCommand('copy');
        message.textContent = copied ? 'Email copied' : 'Email selected. Copy to clipboard.';
        btn.classList.toggle('done', !!copied);
      }
      clearTimeout(timeout);
      timeout = setTimeout(() => { message.textContent = ''; btn.classList.remove('done'); }, 2700);
    };
  });
  // Each intermediate is a separate render of the same CAD assembly.
  const resolveAsset = path => window.portfolioAssets?.[path] ?? path;
  function motion({box, view, picture, total, src, preset, slider, onframe}) {
    const buttons = $$('[data-assembly]',box);
    let current = preset, target = current, request = 0, last = -1, loading, serial = 0;
    const cache = [];
    function prepare() {
      if (loading) return loading;
      const order = [0, total, ...Array.from({length:total-1}, (_,i)=>i+1)];
      loading = Promise.all(order.map(i=>{
        const img = new Image();
        cache[i] = img;
        img.src = resolveAsset(src(i));
        return img.decode().catch(()=>{});
      }));
      return loading;
    }
    function paint(pos) {
      current = Math.min(total,Math.max(0,pos));
      let i = Math.round(current);
      if(last===i) return;
      if(cache[i] && (!cache[i].complete || !cache[i].naturalWidth) && i!==0 && i!==total) return;
      if (i!==preset || last!==-1) picture.src = resolveAsset(src(i));
      last=i;
      if (slider) {slider.value = i;slider.setAttribute('aria-valuetext', Math.round(i*100/total)+'% separated');}
      onframe(i);
    }
    function setButtons(i) {
      buttons.forEach(btn=>btn.setAttribute('aria-pressed', String(i===Number(btn.dataset.assembly))));
    }
    async function go(goal) {
      const token = ++serial;
      cancelAnimationFrame(request);
      target=goal;
      setButtons(target);
      if (reduce.matches || Math.abs(current-goal)<.5) return paint(goal);
      await prepare();
      if (token !== serial) return;
      const start = performance.now(), from = current, duration = 290 + Math.abs(from-target)/total*570;
      function tick(time){
        const t=Math.max(0,Math.min(1,(time-start)/duration));
        paint(from+(target-from)*(.5-.5*Math.cos(t*Math.PI)));
        if(t<1) request=requestAnimationFrame(tick);
      }
      tick(start);
    }
    function scrub(i) {
      ++serial;
      cancelAnimationFrame(request);
      paint(i);
      setButtons(Math.round(current));
    }
    paint(preset);
    setButtons(preset);
    buttons.forEach(b=>b.addEventListener('click',()=>go(Number(b.dataset.assembly))));
    if(slider) slider.addEventListener('input',()=>scrub(Number(slider.value)));
    view.addEventListener('pointerenter', prepare, {once:true});
    box.addEventListener('focusin', prepare, {once:true});
    let drag;
    view.addEventListener('pointerdown', e=>{
      if(e.button!==0 || !e.isPrimary) return;
      prepare();
      view.setPointerCapture(e.pointerId);
      drag={x:e.clientX,origin:current};
    });
    view.addEventListener('pointermove',e=>{
      if(!drag || !view.hasPointerCapture(e.pointerId)) return;
      const dx=e.clientX-drag.x;
      if(Math.abs(dx)>3) scrub(drag.origin+dx*total*1.8/view.offsetWidth);
    });
    view.addEventListener('pointerup',e=>{
      if(!drag) return;
      const dx=e.clientX-drag.x;
      if (Math.abs(dx)<=3) go(target>=total/2 ? 0 : total);
      else if(!slider) go(current===drag.origin ? (dx<0?0:total) : current>total/2?total:0);
      drag=null;
    });
    view.addEventListener('pointercancel',()=>{drag=null;if(!slider)go(current>total/2?total:0)});
    if(!reduce.matches && !navigator.connection?.saveData) {
      const observer=new IntersectionObserver(entries=>{
        if(entries.some(entry=>entry.isIntersecting)) {
          observer.disconnect();
          setTimeout(prepare,800);
        }
      });
      observer.observe(box);
    }
  }
  $$('[data-instrument]').forEach(box=>{
    const picture = $('.device',box), text = picture.alt;
    motion({box,view:$('.render',box),picture,total:25,preset:25,src:i=>'assets/cad/'+i+'.webp',
      onframe:i=>{box.classList.toggle('changing',i<25);picture.alt=i===0?'Illustrative assembled view of the CardioScope digital stethoscope.':text;}});
  });
  $$('[data-fit]').forEach(box=>{
    motion({box,view:$('.fitrender',box),picture:$('.fitrender img',box),total:24,preset:24,slider:$('input',box),
      src:i=>'assets/fit-'+String(i).padStart(2,'0')+'.webp',onframe:i=>{box.dataset.open=i===24?'true':'false';}});
  });
  $$('.compare').forEach(el => {
    const range = $('input',el);
    function change() {
      el.style.setProperty('--cut',range.value+'%');
      range.setAttribute('aria-valuetext', range.value+'% '+$('.beforelab',el).textContent.toLowerCase());
    }
    range.addEventListener('input',change);
    change();
  });
})();

(() => {
  const all = (q, root=document) => Array.from(root.querySelectorAll(q));
  for (const group of all('.switcher')) {
    const tabs = all('[role=tab]',group);
    const setTab = (tab, focus=false) => {
      for (const item of tabs) {
        const selected = item===tab;
        item.setAttribute('aria-selected',String(selected));
        item.tabIndex=selected?0:-1;
        const pane=document.getElementById(item.getAttribute('aria-controls'));
        pane.hidden=!selected;
        if(!selected) pane.querySelectorAll('video').forEach(v=>v.pause());
      }
      if(group.matches('.compareTabs')) {
        tab.parentElement.dispatchEvent(new CustomEvent('samplechange', {detail:tabs.indexOf(tab)}));
      }
      if(focus) tab.focus({preventScroll:true});
    };
    tabs.forEach((tab,index)=>{
      tab.addEventListener('click',()=>setTab(tab));
      tab.addEventListener('keydown',e=>{
        const m={ArrowLeft:(index+tabs.length-1)%tabs.length, ArrowRight:(index+1)%tabs.length, Home:0,End:tabs.length-1};
        if(Object.hasOwn(m,e.key)) {
          e.preventDefault();
          setTab(tabs[m[e.key]],true);
        }
      });
    });
  }

  const viewer=document.createElement('dialog');
  viewer.className='viewer';
  viewer.setAttribute('aria-label','Image viewer');
  viewer.innerHTML='<div class="modalTools"><button class="enlarge" type="button">Zoom in</button><button type="button" aria-label="Close image" class="closeImage"><svg width="22" height="22" aria-hidden="true" viewBox="0 0 24 24" stroke="currentColor" stroke-linecap="round" stroke-width="2"><path d="M5 5l14 14M19 5 5 19"/></svg></button></div><div class="viewpan" tabindex="0"><img alt=""></div>';
  document.body.appendChild(viewer);
  const scroll=viewer.querySelector('.viewpan');
  const img=viewer.querySelector('img');
  const zoom=viewer.querySelector('.enlarge');
  const close=viewer.querySelector('.closeImage');
  let source;
  close.onclick=()=>viewer.close();
  viewer.addEventListener('click', e=>{if(e.target===viewer) viewer.close()});
  viewer.addEventListener('close',()=>{
    viewer.classList.remove('full');
    img.removeAttribute('src');
    if(source) source.focus({preventScroll:true});
  });
  function magnify(e) {
    const b=img.getBoundingClientRect();
    const x=(e.target===img ? (e.clientX-b.left)/b.width : .5), y=(e.target===img ? (e.clientY-b.top)/b.height : .5);
    const on=viewer.classList.toggle('full');
    zoom.textContent=on?'Fit to screen':'Zoom in';
    scroll.scrollLeft=img.clientWidth*x-scroll.clientWidth*.5;
    scroll.scrollTop=img.clientHeight*y-scroll.clientHeight*.5;
  }
  zoom.onclick=magnify;
  img.onclick=magnify;
  all('button.zoom,button.textzoom').forEach(btn=>{
    btn.addEventListener('click',()=>{
      source=btn;
      const art=btn.querySelector('img');
      const name=btn.dataset.art;
      img.src=art?.src || window.portfolioAssets?.[name] || name;
      img.alt=art?.alt || btn.dataset.desc;
      viewer.classList.toggle('dark',btn.matches('.draft,.darkimg') || name?.includes('mating-interface'));
      zoom.textContent='Zoom in';
      viewer.showModal();
      close.focus({preventScroll:true});
    });
  });
  const navs=all('.navlinks,.local').map(nav=>all('a[href^="#"]',nav).map(link=>[link, document.getElementById(link.hash.slice(1))]).filter(p=>p[1]));
  let frame;
  function updateNav(){
    frame=null;
    const top=document.querySelector('.masthead').getBoundingClientRect().bottom;
    const bottom=window.scrollY+window.innerHeight >= document.documentElement.scrollHeight - 3;
    for (const links of navs) {
      let active=null;
      for(const [link, section] of links) {
        if(!section.getClientRects().length)continue;
        const r=section.getBoundingClientRect();
        if((r.top<=top+118 && r.bottom>top+118) || (bottom && section.id==='contact'))active=link;
      }
      links.forEach(([a])=>{
        if(a===active)a.setAttribute('aria-current','location');
        else a.removeAttribute('aria-current');
      });
    }
  }
  const schedule=()=>{if(!frame) frame=requestAnimationFrame(updateNav)};
  ['scroll','resize','load','hashchange'].forEach(name=>window.addEventListener(name,schedule,{passive:true}));
  schedule();
})();

// Enhance the case studies. The static copy contains the key findings.
(() => {
  const file = document.getElementById('logpair');
  if (file) {
    const lab = file.closest('.pairedscores');
    function showScores() {
      const entry = file.selectedOptions[0].dataset;
      for (const row of lab.querySelectorAll('[data-run]')) {
        const value = entry[row.dataset.run] + '%';
        row.querySelector('strong').textContent = value;
        row.querySelector('.rail b').style.width = value;
      }
      lab.querySelector('.verdict').textContent = entry.match === 'false'
        ? 'Only the ESP32-S3 flagged a murmur.'
        : Number(entry.mcu) > 50
          ? 'Both implementations flagged a murmur.'
          : 'Neither implementation flagged a murmur.';
    }
    file.addEventListener('change', showScores);
    showScores();
  }
  const samples = document.querySelector('.compareTabs');
  if (samples) {
    const toggle = samples.querySelector('.inspect');
    toggle.addEventListener('click', () => {
      const expanded = samples.classList.toggle('detail');
      toggle.setAttribute('aria-pressed', String(expanded));
    });
    const tip = samples.parentElement.querySelector('.comparehint');
    const original = tip.textContent;
    const tips = [original, 'Drag across the pale centre. Look for the small dark spot as the grid fades.'];
    samples.querySelector('[role=tablist]').addEventListener('samplechange', event => {
      tip.textContent = tips[event.detail];
    });
  }
  document.querySelectorAll('details.review').forEach(section=>{
    section.addEventListener('toggle',()=>{
      if (!section.open) section.querySelectorAll('video').forEach(el=>el.pause());
    });
  });
})();

document.querySelectorAll('.vena .compare').forEach(box => {
  const slider=box.querySelector('input');
  const adjust=()=>{box.dataset.atEdge=slider.value < 22 ? 'filtered' : slider.value > 78 ? 'original' : 'split';};
  slider.addEventListener('input',adjust);
  adjust();
});

// Every marked dimension and feature has an equivalent keyboard-accessible control.
(() => {
  const all=(root,sel)=>Array.from(root.querySelectorAll(sel));
  for(const panel of all(document,'[data-sheet]')){
    const sheet=panel.querySelector('svg.mechsheet');
    const canvas=panel.querySelector('.paper');
    const buttons=all(panel,'.decision');
    const marks=all(sheet,'[data-region],[data-pick]');
    const zoom=panel.querySelector('.detailZoom');
    const original=[0,0,1680,1188];
    let active=0, enlarged=false, frame=original.slice(), drag, moved=false;
    const number=el=>Number(el.dataset.pick ?? el.dataset.region);
    const setView=(x,y,w,h)=>{
      const clamp=(v,max)=>Math.max(0,Math.min(max,v));
      frame=[clamp(x,1680-w),clamp(y,1188-h),w,h];
      sheet.setAttribute('viewBox',frame.join(' '));
    };
    const position=()=>{
      if(enlarged){
        const [x,y,w]=buttons[active].dataset.crop.split(' ').map(Number);
        setView(x,y,w,w*1188/1680);
      }else setView(...original);
      zoom.setAttribute('aria-pressed',String(enlarged));
      zoom.querySelector('span').textContent=enlarged?'Show full sheet':'Zoom to detail';
      sheet.toggleAttribute('data-enlarged',enlarged);
    };
    function highlight(n){
      for(const item of marks) item.classList.toggle('hovering',number(item)===n && n!==active);
    }
    function select(n){
      active=n;
      for(const [i,button] of buttons.entries()){
        button.setAttribute('aria-pressed',String(i===n));
        document.getElementById(button.getAttribute('aria-controls')).hidden=i!==n;
      }
      highlight(-1);
      for(const item of marks)item.classList.toggle('lit',number(item)===n);
      position();
    }
    function preview(el,n){
      el.addEventListener('pointerenter',()=>highlight(n));
      el.addEventListener('pointerleave',()=>highlight(-1));
    }
    buttons.forEach((btn,i)=>{
      btn.addEventListener('click',()=>select(i));
      preview(btn,i);
    });
    marks.forEach(el=>{
      const n=number(el);
      el.addEventListener('click',()=>{if(!moved)select(n);});
      preview(el,n);
    });
    zoom.addEventListener('click',()=>{enlarged=!enlarged;position()});
    panel.addEventListener('keydown',e=>{
      if(e.key==='Escape'&&enlarged){enlarged=false;position();}
    });
    sheet.addEventListener('pointerdown',e=>{
      moved=false;
      if(!enlarged||e.button!==0)return;
      drag={id:e.pointerId,x:e.clientX,y:e.clientY,x0:frame[0],y0:frame[1],s:frame[2]/canvas.clientWidth};
    });
    sheet.addEventListener('pointermove',e=>{
      if(!drag||drag.id!==e.pointerId)return;
      const dx=e.clientX-drag.x, dy=e.clientY-drag.y;
      if(!moved && Math.hypot(dx,dy)<4)return;
      if(!moved){
        moved=true;sheet.setPointerCapture(e.pointerId);sheet.classList.add('dragged');
      }
      setView(drag.x0-dx*drag.s,drag.y0-dy*drag.s,frame[2],frame[3]);
    });
    const stop=()=>{drag=null;sheet.classList.remove('dragged')};
    for(const event of ['pointerup','pointercancel','lostpointercapture'])sheet.addEventListener(event,stop);
    select(0);
  }
  for(const lab of all(document,'[data-motion]')){
    const angle=lab.querySelector('input');
    // Shortest CAD distance from moving jaw to seated gauge at each 0.25 degree pose.
    const gaps=[0.0, 0.113201, 0.225768, 0.337373, 0.44743, 0.55479, 0.656998, 0.756755, 0.857246, 0.958407, 1.060178, 1.162506, 1.265345, 1.368652, 1.472387, 1.576517, 1.681011, 1.785839, 1.890976, 1.996398, 2.102084, 2.208014, 2.31417, 2.420535, 2.527095];
    function render(){
      const a=Number(angle.value),rad=a*Math.PI/180;
      lab.querySelector('.swing').setAttribute('transform','rotate('+(-a)+' 334 182)');
      lab.querySelector('strong').textContent=a+'°';
      const delta=26*Math.sin(rad)+1.8*(1-Math.cos(rad));
      const gap=gaps[Math.round(a*4)].toFixed(2);
      lab.querySelector('output').value=gap+' mm';
      lab.querySelector('.tip-travel').textContent='Tip rise '+delta.toFixed(2)+' mm';
      angle.setAttribute('aria-valuetext',a+(a===1?' degree':' degrees')+', '+gap+' millimetres of clearance');
    }
    angle.addEventListener('input',render);render();
  }
  for(const lab of all(document,'.weight-lab')){
    const options=all(lab,'[data-bytes]');
    for(const option of options)option.addEventListener('click',()=>{
      const bytes=Number(option.dataset.bytes);
      for(const btn of options)btn.setAttribute('aria-pressed',String(option===btn));
      lab.querySelector('.bytes').textContent=(2.918*bytes).toFixed(3)+' MB';
      lab.querySelector('.bytes-note').textContent='2,918,000 weights × '+bytes+(bytes===1?' byte':' bytes');
      lab.querySelector('.bits-rail b').style.width=bytes*25+'%';
    });
  }
})();
// A direct link can arrive before the typefaces finish changing the section heights.
(() => {
  const hash=location.hash;
  let manual=false;
  function note(){manual=true}
  const events=['wheel','touchstart','pointerdown','keydown'];
  for(const event of events) window.addEventListener(event,note,{once:true,passive:true});
  function settle(){
    for(const event of events) window.removeEventListener(event,note);
    const dest=document.getElementById(hash.slice(1));
    if(!manual && hash && hash===location.hash && dest && dest.getClientRects().length){
      dest.scrollIntoView({behavior:'instant',block:'start'});
    }
    document.documentElement.classList.add('portfolio-ready');
  }
  window.addEventListener('load',()=>document.fonts.ready.then(settle),{once:true});
})();

// Keep earlier links to the former test section working.
if (document.body.classList.contains('vena') && location.hash === '#verification') {
  location.replace('verification.html');
}
(() => {
  function choose(box,name,update){
    const controls=Array.from(box.querySelectorAll('[data-'+name+']'));
    function apply(button){
      for(const other of controls)other.setAttribute('aria-pressed',String(other===button));
      update(button.dataset[name]);
    }
    controls.forEach(button=>button.addEventListener('click',()=>apply(button)));
    apply(controls.find(b=>b.getAttribute('aria-pressed')==='true')||controls[0]);
  }
  for(const box of document.querySelectorAll('[data-face]')){
    const frame=box.querySelector('.group-picture');
    const zoom=box.querySelector('.inspect-face');
    const text=box.querySelector('.face-caption');
    function describe(){
      const edited=frame.classList.contains('rescued');
      const close=frame.classList.contains('enlarged');
      const action=edited?'eyes open':'eyes closed';
      frame.setAttribute('aria-label',close?'Detail of the centre face, '+action+'.':'Group portrait with the person in the centre, '+action+'.');
      text.textContent=edited?'Eyes from the second shot.':'A blink in the centre.';
    }
    choose(box,'look',value=>{frame.classList.toggle('rescued',value==='second');describe()});
    zoom.addEventListener('click',()=>{
      const close=frame.classList.toggle('enlarged');
      zoom.setAttribute('aria-pressed',String(close));
      zoom.querySelector('span').textContent=close?'Full photo':'Inspect eyes';
      describe();
    });
  }
  for(const box of document.querySelectorAll('[data-voice]')){
    choose(box,'level',choice=>{
      const quiet=choice==='whisper';
      box.querySelector('.voice-figure > svg').toggleAttribute('hidden',quiet);
      box.querySelector('.quiet-wave').hidden=!quiet;
      box.querySelector('.voice-caption').textContent=quiet?'Speech is closer to the noise level.':'Speech rises above the noise.';
    });
  }
  // Two edits of a single synthetic recording, with the same endpoint.
  for (const panel of document.querySelectorAll('[data-speech-example]')) {
    const control = Array.from(panel.querySelectorAll('[data-clip]'));
    const head = panel.querySelector('.clip-playhead');
    const transcript = panel.querySelector('[data-transcript]');
    const note = panel.querySelector('[data-playback-note]');
    const reduced = matchMedia('(prefers-reduced-motion: reduce)');
    let playing = null, frame = 0, request = 0;
    const labels = {full: 'Play full clip', late: 'Play late start'};
    function label(btn, text) {
      btn.setAttribute('aria-label', text);
      btn.querySelector('span').textContent = text;
    }
    function finish() {
      ++request;
      cancelAnimationFrame(frame);
      head.hidden = true;
      if (playing) {
        const old = playing;
        playing = null;
        old.pause();
      }
      control.forEach(btn => {
        btn.classList.remove('is-playing');
        label(btn, labels[btn.dataset.clip]);
      });
    }
    for (const btn of control) {
      const mode = btn.dataset.clip;
      const clip = panel.querySelector('[data-sample="' + mode + '"]');
      const start = mode === 'late' ? 206 / 995 : 0;
      function tick() {
        if (playing !== clip || clip.paused || clip.ended || reduced.matches) return;
        if (Number.isFinite(clip.duration) && clip.duration > 0) {
          const fraction = start + (1 - start) * (clip.currentTime / clip.duration);
          head.style.left = (fraction * 100) + '%';
          head.hidden = false;
        }
        frame = requestAnimationFrame(tick);
      }
      const done = () => { if (playing === clip && clip.paused) finish(); };
      clip.addEventListener('ended', done);
      clip.addEventListener('pause', done);
      btn.addEventListener('click', async () => {
        const stop = playing === clip;
        finish();
        if (stop) return;
        const current = request;
        panel.dataset.view = mode;
        control.forEach(b => b.setAttribute('aria-pressed', String(b === btn)));
        transcript.textContent = mode === 'full' ? '“Unmute my mic.”' : '“Mute my mic.”';
        note.hidden = true;
        playing = clip;
        btn.classList.add('is-playing');
        label(btn, mode === 'full' ? 'Stop full clip' : 'Stop late start');
        try {
          clip.currentTime = 0;
          await clip.play();
          if (current === request) tick();
        } catch (error) {
          if (current === request) {
            finish();
            note.hidden = false;
          }
        }
      });
    }
    window.addEventListener('pagehide', finish);
    window.addEventListener('hashchange', () => {
      if (panel.closest('[data-route][hidden]')) finish();
    });
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) finish();
    });
  }
})();
