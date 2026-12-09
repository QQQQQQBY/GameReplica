/* Replica gallery: a coverflow of hand-picked replicas, each paired with the original.
   Cards live in window.GALLERY (assets/gallery-data.js); every observation was checked by playing both pages. */
(function(){
  const CARDS = window.GALLERY || [];
  const stage = document.getElementById('galStage');
  const dots = document.getElementById('galDots');
  if(!stage || !CARDS.length) return;
  let cur = 0;
  const TONE = { good:'#16a34a', ok:'#2563eb', warn:'#d97706', bad:'#dc2626' };
  const famOf = g => (window.BENCH_DATA.families.find(f=>f.games.some(x=>x[0]===g))||{});
  const gameName = g => { const r=(famOf(g).games||[]).find(x=>x[0]===g)||[g,g,g]; return L(r[1],r[2]); };
  const sysName = k => (typeof MNAME!=='undefined' && MNAME[k]) || k;
  const isReduced = () => window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;

  function render(){
    stage.innerHTML = CARDS.map((c,i)=>`
      <article class="gcard" data-i="${i}" aria-roledescription="slide" aria-label="${i+1} / ${CARDS.length}">
        <div class="gimg">
          <img src="${c.img}" alt="${L('Original (left) and replica (right)','左：原版；右：复刻')}" loading="${i<3||i>CARDS.length-3?'eager':'lazy'}" draggable="false">
          <span class="glbl l">${L('Original','原版')}</span><span class="glbl r">${L('Replica','复刻')}</span>
        </div>
        <div class="gbody">
          <span class="gtag" style="--tone:${TONE[c.tone]||TONE.ok}">${L(c.tag_en,c.tag_zh)}</span>
          <p class="gtitle">${L(c.en,c.zh)}</p>
          <div class="gfoot">
            <span class="gmeta">${gameName(c.game)} · L${c.level}<br><b style="color:${(typeof MCOLOR!=='undefined'&&MCOLOR[c.sys])||'inherit'}">${sysName(c.sys)}</b></span>
            <button class="gplay" type="button" data-play="${i}">${L('Play side by side','并排试玩')} ▶</button>
          </div>
        </div>
      </article>`).join('');
    dots.innerHTML = CARDS.map((_,i)=>`<button type="button" class="gdot" data-dot="${i}" aria-label="${L('Go to example','跳到样例')} ${i+1}"></button>`).join('');
    layout();
  }
  function offset(i){ let d=i-cur, n=CARDS.length; if(d>n/2) d-=n; if(d<-n/2) d+=n; return d; }
  function layout(){
    const narrow = stage.clientWidth < 640;
    stage.querySelectorAll('.gcard').forEach(el=>{
      const d = offset(+el.dataset.i), a = Math.abs(d);
      const show = narrow ? a<=1 : a<=2;
      const shift = narrow ? 86 : 62;
      el.style.transform = `translateX(calc(-50% + ${d*shift}%)) translateZ(${-a*120}px) rotateY(${-d*16}deg) scale(${1-a*0.1})`;
      el.style.zIndex = 20-a;
      el.style.opacity = show ? (a===0?1:a===1?.72:.4) : 0;
      el.style.pointerEvents = show ? 'auto' : 'none';
      el.classList.toggle('is-center', a===0);
      el.setAttribute('aria-hidden', a===0?'false':'true');
      el.querySelector('.gplay').tabIndex = a===0 ? 0 : -1;
    });
    dots.querySelectorAll('.gdot').forEach((b,i)=>{ b.classList.toggle('active',i===cur); b.setAttribute('aria-current', i===cur?'true':'false'); });
  }
  function go(i){ const n=CARDS.length; cur=((i%n)+n)%n; layout(); }
  window.galGo = go;
  window.galStep = s => go(cur+s);

  function play(c){
    // reuse the demo section's state and its expand dialog
    const fam = famOf(c.game); if(!fam.key) return;
    curFamily=fam.key; curGame=c.game; curLevel=c.level;
    curModels=[c.sys, ...curModels.filter(k=>k!==c.sys)].slice(0,2);
    ensureModels(); renderDemos();
    openExpand(c.sys);
  }

  let swiped=false;
  stage.addEventListener('click', e=>{
    if(swiped){ swiped=false; return; }
    const p = e.target.closest('[data-play]');
    if(p){ e.stopPropagation(); play(CARDS[+p.dataset.play]); return; }
    const card = e.target.closest('.gcard'); if(!card) return;
    const i = +card.dataset.i;
    if(i!==cur) go(i); else play(CARDS[i]);
  });
  dots.addEventListener('click', e=>{ const b=e.target.closest('[data-dot]'); if(b) go(+b.dataset.dot); });
  const wrap = document.getElementById('gallery');
  wrap.addEventListener('keydown', e=>{
    if(e.key==='ArrowLeft'){ e.preventDefault(); galStep(-1); }
    if(e.key==='ArrowRight'){ e.preventDefault(); galStep(1); }
  });
  // swipe
  let x0=null;
  stage.addEventListener('pointerdown', e=>{ x0=e.clientX; }, {passive:true});
  stage.addEventListener('pointerup', e=>{ if(x0===null) return; const dx=e.clientX-x0; x0=null; if(Math.abs(dx)>40){ swiped=true; galStep(dx<0?1:-1); setTimeout(()=>{ swiped=false; },350); } }, {passive:true});
  window.addEventListener('resize', ()=>layout());
  if(isReduced()) stage.classList.add('reduced');
  window.renderGallery = render;
  render();
})();
