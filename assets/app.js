/* ============ GameReplica showcase — app logic ============ */
const D = window.BENCH_DATA;
const MAN = window.DEMO_MANIFEST;

const GAME_EMOJI = {
  Game01:'📦', Game02:'🚗', Game03:'🎨', Game04:'💡', Game05:'🧩',
  Game06:'🌈', Game07:'🌉', Game08:'🔁', Game09:'🔌', Game10:'➰',
  Game11:'⚫', Game12:'⚪', Game23:'🔴', Game24:'🟡', Game25:'⭕',
  Game13:'🗼', Game14:'🥛', Game15:'🧪', Game16:'🐸', Game17:'⛵',
  Game18:'🔢', Game19:'⚖️', Game20:'🏙️', Game21:'➗', Game22:'🔲',
};
const MCOLOR = {
  claude:'#6366f1', gpt:'#10b981', grok:'#f59e0b', glm:'#ec4899', kimi:'#8b5cf6',
  deepseek:'#64748b', doubao:'#ef4444', qwen:'#059669', qwen38max:'#7c3aed', codex:'#0ea5e9', hermes:'#14b8a6',
  openclaw:'#a855f7', openhands:'#f97316'
};
const MNAME = {}; const MAXIS = {};
MAN.models.forEach(m=>{MNAME[m.key]=m.name;MAXIS[m.key]=m.axis;});
const OVERALL = {};
[...D.model_axis, ...D.harness_axis].forEach(r=>{ if(OVERALL[r[1]]===undefined) OVERALL[r[1]]=r[5]; });

const OUTCOME_META = [
  ['F1','#E07A5F','No output','无输出'],['F2','#9E3D72','Unrecognizable','无法辨认'],
  ['F3','#BDBDBD','Rule violation','规则错误'],['F4','#4B86C4','Visual mismatch','视觉不符'],
  ['F5','#1F4E79','Faithful','忠实复刻'],
];

/* ---- language ---- */
let LANG = 'en';
try { if(localStorage.getItem('bench_lang')==='zh') LANG='zh'; } catch {}
function L(en,zh){ return LANG==='zh'?zh:en; }
function applyLang(){
  document.documentElement.lang = LANG;
  const lb = document.getElementById('langBtn');
  if(lb){ lb.textContent = LANG==='zh'?'English':'中文'; lb.setAttribute('aria-label',LANG==='zh'?'Switch to English':'切换为中文'); }
}
function toggleLang(){ LANG = LANG==='zh'?'en':'zh'; try { localStorage.setItem('bench_lang',LANG); } catch {} applyLang(); renderDynamic(); }

/* ============ FAMILIES ============ */
function renderFamilies(){
  const el=document.getElementById('famGrid'); if(!el)return;
  el.innerHTML = D.families.map(f=>`
    <div class="fam">
      <div class="top"><span class="em">${f.emoji}</span><div>
        <h4>${L(f.en,f.zh)}</h4></div></div>
      <p>${L(f.desc_en,f.desc_zh)}</p>
      <div class="games">${f.games.map(g=>`<span class="g">${L(g[1],g[2])}</span>`).join('')}</div>
    </div>`).join('');
}

/* ============ LEADERBOARD ============ */
let curAxis='model', sortKey=5, sortDir=-1, curView='scores', lvSortKey=7, lvSortDir=-1;
function switchAxis(a){ curAxis=a; sortKey=5; sortDir=-1;
  document.getElementById('tab-model').classList.toggle('active',a==='model');
  document.getElementById('tab-harness').classList.toggle('active',a==='harness');
  renderLeaderboard(); renderDiff();
}
function renderLeaderboard(){
  if(curView==='levels') return renderLevelTable();
  const rows = (curAxis==='model'?D.model_axis:D.harness_axis).map(r=>r.slice());
  const cols = [
    {t:L('System','系统'), key:1, num:false},
    {t:L('Rule','规则'), key:2, num:true, c:'#db2777', tip:L('Agreement between the agent\'s rule list and the reference rules','智能体规则清单与参考规则的一致程度')},
    {t:L('Impl','实现'), key:3, num:true, c:'#6366f1', tip:L('Share of reference rules implemented in the replica\'s code','复刻代码实现的参考规则比例')},
    {t:L('Visual','视觉'), key:4, num:true, c:'#0891b2', tip:L('Visual checklist score from screenshots of both pages','基于两边截图的视觉检查得分')},
    {t:L('Overall','综合'), key:5, num:true, c:'#0f172a', tip:L('Mean of Rule, Impl and Visual','规则、实现、视觉三者平均')},
    {t:L('Tokens (M)','Tokens（百万）'), key:6, num:true},
    {t:L('Time (s)','耗时（秒）'), key:7, num:true},
  ];
  rows.sort((a,b)=>{ let x=a[sortKey],y=b[sortKey]; if(x===null)x=-1; if(y===null)y=-1;
    return typeof x==='string'? x.localeCompare(y)*sortDir : (x-y)*sortDir; });
  document.querySelector('#lbTable thead').innerHTML = '<tr><th></th>'+cols.map(c=>
    `<th class="${c.num?'num':''}" onclick="setSort(${c.key})"${c.tip?` title="${c.tip}"`:''}>${c.t}${sortKey===c.key?(sortDir<0?' ▼':' ▲'):''}</th>`).join('')+`<th class="num nosort">${L('Demos','演示')}</th></tr>`;
  const tb = document.querySelector('#lbTable tbody'); tb.innerHTML='';
  rows.forEach((r,i)=>{
    const rankCls = i===0?'top1':i===1?'top2':i===2?'top3':'';
    const tag = curAxis==='model' ? `<span class="tagpill tag-model">${L('model','模型')}</span>` : `<span class="tagpill tag-harness">${L('scaffold','智能体框架')}</span>`;
    const sd=(D.sd||{})[r[1]]||[];
    const pm=(i,dec)=> sd[i]===undefined?'':`<span class="sd">±${sd[i].toFixed(dec)}</span>`;
    const sc=(v,c,i)=> v===null?'<td class="num">—</td>':
      `<td class="num"><div class="cell-score"><b>${v.toFixed(1)}</b>${pm(i,1)}<div class="bar"><span style="width:${Math.max(2,v)}%;background:${c}"></span></div></div></td>`;
    const pl=(v,dec,i)=> v===null?'<td class="num">—</td>':`<td class="num">${dec!==undefined?v.toFixed(dec):v}${pm(i,dec||0)}</td>`;
    tb.innerHTML += rowOpen(r[1],rankCls)+`<td><span class="rank">${i+1}</span></td>`+
      `<td><span class="mname" style="color:${MCOLOR[r[1]]||'#0f172a'}">${r[0]}</span>${tag}</td>`+
      sc(r[2],cols[1].c,0)+sc(r[3],cols[2].c,1)+sc(r[4],cols[3].c,2)+sc(r[5],cols[4].c,3)+
      pl(r[6], r[6]===null?undefined:2, 4)+pl(r[7], undefined, 5)+demoTd(r[1])+`</tr>`;
  });
}
/* ---- leaderboard view 2: Overall score at each difficulty level (Tables II and IV) ---- */
function renderLevelTable(){
  const axisRows = curAxis==='model'?D.model_axis:D.harness_axis;
  const lv = curAxis==='model'?D.levels_model:D.levels_harness;
  const sdl = (curAxis==='model'?D.sd_levels_model:D.sd_levels_harness)||{};
  const sdAll = k => ((D.sd||{})[k]||[])[3];
  // row: [name, key, L1..L5, All, relative change L1->L5 in %]
  const rows = axisRows.map(r=>{ const v=lv[r[1]]||[]; return [r[0], r[1], ...v, r[5], v.length? 100*(v[4]-v[0])/v[0] : null]; });
  rows.sort((a,b)=>{ const x=a[lvSortKey], y=b[lvSortKey];
    return typeof x==='string'? x.localeCompare(y)*lvSortDir : ((x??-1e9)-(y??-1e9))*lvSortDir; });
  const head = [[L('System','系统'),1,false],['L1',2,true],['L2',3,true],['L3',4,true],['L4',5,true],['L5',6,true],[L('All','全部'),7,true],[L('L1→L5 change','L1→L5 变化'),8,true]];
  document.querySelector('#lbTable thead').innerHTML = '<tr><th></th>'+head.map(h=>
    `<th class="${h[2]?'num':''}" onclick="setLvSort(${h[1]})">${h[0]}${lvSortKey===h[1]?(lvSortDir<0?' ▼':' ▲'):''}</th>`).join('')+`<th class="num nosort">${L('Demos','演示')}</th></tr>`;
  const cellBg = v => `background:rgba(99,102,241,${(0.04+0.26*v/80).toFixed(3)})`;
  const tb = document.querySelector('#lbTable tbody');
  tb.innerHTML = rows.map((r,i)=>{
    const rankCls = i===0?'top1':i===1?'top2':i===2?'top3':'';
    const lvCells = [0,1,2,3,4].map(j=>{ const v=r[2+j]; const s=(sdl[r[1]]||[])[j];
      return `<td class="num lvcell" style="${cellBg(v)}"><b>${v.toFixed(1)}</b>${s===undefined?'':`<span class="sd">±${s.toFixed(1)}</span>`}</td>`; }).join('');
    const ch = r[8];
    const chCls = ch===null?'':(ch<=-30?'chg bad':ch<=-10?'chg mid':'chg ok');
    return rowOpen(r[1],rankCls)+`<td><span class="rank">${i+1}</span></td>`+
      `<td><span class="mname" style="color:${MCOLOR[r[1]]||'#0f172a'}">${r[0]}</span></td>`+lvCells+
      `<td class="num"><b>${r[7].toFixed(1)}</b>${sdAll(r[1])===undefined?'':`<span class="sd">±${sdAll(r[1]).toFixed(1)}</span>`}</td>`+
      `<td class="num"><span class="${chCls}">${ch===null?'—':(ch>0?'+':'')+ch.toFixed(1)+'%'}</span></td>`+demoTd(r[1])+`</tr>`;
  }).join('');
}
function setLvSort(k){ if(lvSortKey===k) lvSortDir*=-1; else {lvSortKey=k; lvSortDir=-1;} renderLeaderboard(); }
function switchView(v){ curView=v;
  document.getElementById('view-scores').classList.toggle('active',v==='scores');
  document.getElementById('view-levels').classList.toggle('active',v==='levels');
  document.getElementById('view-scores').setAttribute('aria-pressed',v==='scores');
  document.getElementById('view-levels').setAttribute('aria-pressed',v==='levels');
  renderLeaderboard();
  const dw=document.getElementById('diffWrap'); if(dw) dw.hidden = v!=='levels';
}

/* ---- leaderboard <-> demos ---- */
function rowOpen(key,cls){
  return `<tr class="${cls} lb-row" data-key="${key}" tabindex="0" title="${L('Show this system in the demos','在演示区查看该系统')}" onclick="goDemo('${key}')" onkeydown="if(event.key==='Enter')goDemo('${key}')">`;
}
function demoTd(key){
  return `<td class="num"><button class="demo-go" type="button" onclick="event.stopPropagation();goDemo('${key}')">▶ ${L('Play','试玩')}</button></td>`;
}
function hasSys(g,l,key){ return !!g.levels.find(x=>x.level===l)?.models.includes(key); }
function goDemo(key){
  // keep the current game and level when this system has a replica there; otherwise take the nearest one that does
  let g=gameEntry(curGame), lvl=curLevel;
  if(!(g && hasSys(g,lvl,key))){
    const sameGame = g && g.levels.find(x=>x.models.includes(key));
    if(sameGame){ lvl=sameGame.level; }
    else {
      const order=[...MAN.games].sort((a,b)=> (b.levels.some(x=>x.original)?1:0)-(a.levels.some(x=>x.original)?1:0));
      for(const gg of order){ const hit=gg.levels.find(x=>x.models.includes(key)); if(hit){ g=gg; lvl=hit.level; break; } }
    }
  }
  if(!g) return;
  const fam=D.families.find(f=>f.games.some(x=>x[0]===g.id)); if(!fam) return;
  curFamily=fam.key; curGame=g.id; curLevel=lvl;
  const avail=levelEntry()?.models||[];
  curModels=[key, ...curModels.filter(k=>k!==key && avail.includes(k))].slice(0,2);
  if(curModels.length===1 && key!=='claude' && avail.includes('claude')) curModels.push('claude');
  renderDemos(); syncUrl(); scrollToDemos();
  setTimeout(()=>flash(document.querySelector(`#demoGrid .demo-cell[data-key="${key}"]`)),350);
}
function goLeaderboard(key){
  if(OVERALL[key]===undefined) return;
  const axis = D.model_axis.some(r=>r[1]===key) && MAXIS[key]!=='harness' ? 'model' : 'harness';
  switchAxis(axis);
  document.getElementById('leaderboard').scrollIntoView({behavior:'smooth',block:'start'});
  setTimeout(()=>flash(document.querySelector(`#lbTable tr[data-key="${key}"]`)),450);
}
function flash(el){ if(!el) return; el.classList.remove('flash'); void el.offsetWidth; el.classList.add('flash'); }
function setSort(k){ if(sortKey===k) sortDir*=-1; else {sortKey=k; sortDir=-1;} renderLeaderboard(); }

/* ============ DIFFICULTY CHART ============ */
function renderDiff(){
  const el=document.getElementById('diffChart'); if(!el)return;
  const series = curAxis==='model'? D.levels_model : D.levels_harness;
  const W=780,H=310, pl=44,pr=52,pt=22,pb=34, iw=W-pl-pr, ih=H-pt-pb;
  const yMax=80;
  const x=i=> pl + iw*i/4;
  const y=v=> pt + ih*(1 - v/yMax);
  let svg=`<svg viewBox="0 0 ${W} ${H}" style="width:100%;height:auto;font-family:inherit">`;
  // grid + y labels
  for(let g=0;g<=80;g+=20){ svg+=`<line x1="${pl}" y1="${y(g)}" x2="${W-pr}" y2="${y(g)}" stroke="#eef2ff"/>`+
    `<text x="${pl-8}" y="${y(g)+4}" text-anchor="end" font-size="11" fill="#94a3b8">${g}</text>`; }
  // x labels
  for(let i=0;i<5;i++) svg+=`<text x="${x(i)}" y="${H-12}" text-anchor="middle" font-size="12" font-weight="700" fill="#475569">L${i+1}</text>`;
  // lines
  Object.keys(series).forEach(k=>{
    const pts=series[k].map((v,i)=>`${x(i)},${y(v)}`).join(' ');
    const c=MCOLOR[k]||'#999';
    svg+=`<polyline points="${pts}" fill="none" stroke="${c}" stroke-width="2.5" stroke-linejoin="round"/>`;
    series[k].forEach((v,i)=> svg+=`<circle cx="${x(i)}" cy="${y(v)}" r="3.5" fill="${c}"/>`);
    // end label
    const lastI=series[k].length-1;
    svg+=`<text x="${x(lastI)+6}" y="${y(series[k][lastI])+4}" font-size="10.5" font-weight="700" fill="${c}">${series[k][lastI].toFixed(0)}</text>`;
  });
  svg+='</svg>';
  el.innerHTML=svg;
  const cap=document.getElementById('diffCap');
  if(cap) cap.textContent = curAxis==='model'
    ? L('Each point is the average over the 25 games at that level. From L1 to L5, Claude Opus 4.8 loses 4.9%, while Grok v4.5 and GLM-5.3-Flash lose more than half. Kimi K3 and Deepseek-Flash start near the floor and lose 33% and 63%.',
        '每个点是该难度下 25 个游戏的平均分。从 L1 到 L5，Claude Opus 4.8 只下降 4.9%，Grok v4.5 和 GLM-5.3-Flash 下降了一半以上。Kimi K3 和 Deepseek-Flash 起点接近下限，分别下降 33% 和 63%。')
    : L('Each point is the average over the 25 games at that level, with the model fixed to Claude Opus 4.8. From L1 to L5, Claude Code and Codex lose 4.9% and 6.1%, Hermes loses 11.0%, and OpenHands and OpenClaw lose 15.1% and 24.2%.',
        '每个点是该难度下 25 个游戏的平均分，模型固定为 Claude Opus 4.8。从 L1 到 L5，Claude Code 和 Codex 分别下降 4.9% 和 6.1%，Hermes 下降 11.0%，OpenHands 和 OpenClaw 分别下降 15.1% 和 24.2%。');
  document.getElementById('diffLegend').innerHTML = Object.keys(series).map(k=>{
    const name = curAxis==='model'? (D.model_axis.find(r=>r[1]===k)||[MNAME[k]])[0] : (D.harness_axis.find(r=>r[1]===k)||[MNAME[k]])[0];
    return `<span><i style="background:${MCOLOR[k]}"></i>${name}</span>`;
  }).join('');
}

/* ============ DEMOS ============ */
let curFamily=D.families[0].key, curGame=D.families[0].games[0][0], curLevel=1, curModels=[];
function familyEntry(){ return D.families.find(f=>f.key===curFamily); }
function gameEntry(id){ return MAN.games.find(g=>g.id===id); }
function levelEntry(){ return gameEntry(curGame)?.levels.find(l=>l.level===curLevel); }
function hasOriginal(id){ return !!gameEntry(id)?.levels.some(l=>l.original); }
function gameEmoji(id){ return GAME_EMOJI[id]||familyEntry().emoji; }

function renderFamilyChips(){
  const opts = D.families.map(f=>`<option value="${f.key}" ${f.key===curFamily?'selected':''}>${f.emoji} ${L(f.en,f.zh)}</option>`).join('');
  document.getElementById('familyChips').innerHTML =
    `<select class="demo-select" aria-label="${L('Mechanic family','机制类别')}" onchange="pickFamily(this.value)">${opts}</select>` +
    D.families.map(f=>
    `<button class="chip family ${f.key===curFamily?'active':''}" aria-pressed="${f.key===curFamily}" onclick="pickFamily('${f.key}')" title="${L(f.en,f.zh)}">${f.emoji} ${L(FAMSHORT[f.key][0],FAMSHORT[f.key][1])}</button>`).join('');
}
function renderGameChips(){
  const games = familyEntry().games;
  const star = id => hasOriginal(id) ? ' ★' : '';
  const opts = games.map(g=>`<option value="${g[0]}" ${g[0]===curGame?'selected':''}>${gameEmoji(g[0])} ${L(g[1],g[2])}${star(g[0])}</option>`).join('');
  document.getElementById('gameChips').innerHTML =
    `<select class="demo-select" aria-label="${L('Game','游戏')}" onchange="pickGame(this.value)">${opts}</select>` +
    games.map(g=>{
      const orig = hasOriginal(g[0]);
      return `<button class="chip ${g[0]===curGame?'active':''}" aria-pressed="${g[0]===curGame}" onclick="pickGame('${g[0]}')"
        title="${orig?L('Original available','提供原版'):L('Replicas only','仅有复刻版')}">${gameEmoji(g[0])} ${L(g[1],g[2])}${orig?`<span class="star" aria-label="${L('original available','提供原版')}">★</span>`:''}</button>`;
    }).join('');
}
function renderLevelChips(){
  document.getElementById('levelChips').innerHTML = [1,2,3,4,5].map(l=>
    `<button class="chip lv ${l===curLevel?'active':''}" aria-pressed="${l===curLevel}" onclick="pickLevel(${l})">L${l}</button>`).join('');
}
function renderModelChips(){
  document.getElementById('modelChips').innerHTML = !levelEntry()?.models.length ? `<span class="demo-unavailable">${L('No replica is available for this selection.','当前选择暂无复刻版。')}</span>` : levelEntry().models.map(k=>
    `<button class="chip mdl ${curModels.includes(k)?'active':''}" aria-pressed="${curModels.includes(k)}" onclick="toggleModel('${k}')"
      style="${curModels.includes(k)?`background:${MCOLOR[k]};border-color:${MCOLOR[k]};color:#fff`:''}"
      ${OVERALL[k]===undefined?`title="${L('Extra run outside the paper\'s experiments.','论文实验之外的额外运行。')}"`:''}>${MNAME[k]||k}${OVERALL[k]===undefined?`<span class="xtra">${L('not in paper','论文外')}</span>`:''}</button>`).join('');
}
function pickFamily(key){
  if(!D.families.some(f=>f.key===key))return;
  curFamily=key; curGame=familyEntry().games[0][0]; ensureModels(); renderDemos(); syncUrl();
}
function pickGame(id){ if(!familyEntry().games.some(g=>g[0]===id))return; curGame=id; ensureModels(); renderDemos(); syncUrl(); }
function pickLevel(l){ if(![1,2,3,4,5].includes(l))return; curLevel=l; ensureModels(); renderDemos(); syncUrl(); }
function toggleModel(k){ curModels.includes(k)? curModels=curModels.filter(x=>x!==k) : curModels.push(k); renderModelChips(); renderGrid(); syncUrl(); }
function ensureModels(){
  const avail=levelEntry()?.models||[];
  curModels = curModels.filter(k=>avail.includes(k));
  if(curModels.length===0){ curModels = ['claude','gpt'].filter(k=>avail.includes(k)); if(curModels.length===0) curModels=avail.slice(0,2); }
}

/* ---- shareable URL state: #demos?f=slide&g=Game01&l=1&s=claude,gpt ---- */
function demoHash(){ return `#demos?f=${curFamily}&g=${curGame}&l=${curLevel}&s=${curModels.join(',')}`; }
function syncUrl(){ try { history.replaceState(null,'',demoHash()); } catch {} }
function readUrl(){
  const h=location.hash; if(!h.startsWith('#demos?')) return false;
  const p=new URLSearchParams(h.slice(7));
  const g=p.get('g'), l=Number(p.get('l'));
  const fam = D.families.find(f=>f.key===p.get('f')) || D.families.find(f=>f.games.some(x=>x[0]===g));
  if(fam){ curFamily=fam.key; curGame = fam.games.some(x=>x[0]===g) ? g : fam.games[0][0]; }
  if([1,2,3,4,5].includes(l)) curLevel=l;
  curModels=(p.get('s')||'').split(',').filter(Boolean);
  ensureModels();
  return true;
}
function copyDemoLink(){
  const url = location.origin + location.pathname + demoHash();
  const btn = document.getElementById('copyLinkBtn');
  const done = ok => { if(!btn) return; const old=btn.innerHTML;
    btn.textContent = ok ? L('✓ Link copied','✓ 已复制链接') : url; setTimeout(()=>{ btn.innerHTML=old; }, ok?1800:6000); };
  try { navigator.clipboard.writeText(url).then(()=>done(true),()=>done(false)); } catch { done(false); }
  syncUrl();
}

/* ---- fit each live page into its preview box, whatever size it renders at ---- */
const FRAME_VW=560, FRAME_VH=560;   // virtual viewport the game is laid out in before scaling
function fitFrame(f){
  const box=f.parentElement; if(!box) return;
  const bw=box.clientWidth, bh=box.clientHeight; if(!bw||!bh) return;
  // Grow the virtual viewport until the page no longer overflows it. Pages that centre
  // wide content overflow on both sides, but scrollWidth only reports the right half,
  // so after the first pass the missing width is estimated as twice the remainder.
  let cw=FRAME_VW, ch=FRAME_VH;
  try {
    const d=f.contentDocument;
    for(let i=0;i<6;i++){
      f.style.width=cw+'px'; f.style.height=ch+'px';
      const de=d&&d.documentElement; if(!de) break;
      const sw=Math.max(de.scrollWidth, d.body?d.body.scrollWidth:0);
      const sh=Math.max(de.scrollHeight, d.body?d.body.scrollHeight:0);
      if(sw<=cw+1 && sh<=ch+1) break;
      if(sw>cw+1) cw = i===0 ? sw : Math.min(4000, 2*sw-cw);
      if(sh>ch+1) ch = i===0 ? sh : Math.min(4000, 2*sh-ch);
    }
  } catch {}
  f.style.width=cw+'px'; f.style.height=ch+'px';
  const s=Math.min(bw/cw, bh/ch, 1.4);
  f.style.transform=`translate(${Math.max(0,(bw-cw*s)/2)}px,${Math.max(0,(bh-ch*s)/2)}px) scale(${s})`;
}
function markEmpty(f){
  // Weak replicas are shown exactly as delivered; flag near-empty ones so they don't look like a loading bug.
  try { const b=f.contentDocument&&f.contentDocument.body; const box=f.parentElement; if(!b||!box) return;
    const n=b.querySelectorAll('*').length, txt=(b.innerText||'').trim().length;
    const empty = n<4 && txt<40 && !b.querySelector('canvas,svg,img');
    box.classList.toggle('is-empty', empty);
    if(empty) box.setAttribute('data-empty', L('Almost empty page','几乎为空的页面'));
  } catch {}
}
function onFrameLoad(f){ f.dataset.readyAt=Date.now(); fitFrame(f); f.classList.add('ready'); setTimeout(()=>{ fitFrame(f); markEmpty(f); },400); }
/* Some replicas call focus() while loading, which makes the browser scroll the page to that iframe.
   Undo jumps caused by a freshly loading iframe taking focus when the user did not scroll or click. */
(function(){
  let lastY=window.scrollY, userTs=0;
  const mark=()=>{ userTs=Date.now(); };
  ['wheel','touchstart','touchmove','keydown','pointerdown'].forEach(e=>window.addEventListener(e,mark,{passive:true,capture:true}));
  window.addEventListener('blur',()=>{ const ae=document.activeElement; if(ae&&ae.tagName==='IFRAME'&&Date.now()-userTs<600) ae.dataset.userFocus='1'; });
  window.addEventListener('scroll',()=>{
    const ae=document.activeElement, now=Date.now();
    if(ae && ae.tagName==='IFRAME' && ae.dataset.userFocus!=='1' && now-userTs>400 &&
       (!ae.dataset.readyAt || now-ae.dataset.readyAt<1500) && Math.abs(window.scrollY-lastY)>40){
      const y=lastY; ae.blur(); window.scrollTo({top:y,behavior:'instant'}); return;
    }
    lastY=window.scrollY;
  },{passive:true});
})();
function refitAll(){ document.querySelectorAll('#demoGrid iframe, #demoDialogBody iframe').forEach(fitFrame); }
let refitQueued=false;
function queueRefit(){ if(refitQueued) return; refitQueued=true; requestAnimationFrame(()=>{ refitQueued=false; refitAll(); }); }
if(window.ResizeObserver){ const ro=new ResizeObserver(queueRefit);
  ['demoGrid','demoDialogBody'].forEach(id=>{ const el=document.getElementById(id); if(el) ro.observe(el); }); }
else window.addEventListener('resize', queueRefit);
function frameBox(src,title,lazy){
  return `<div class="frame-box" data-loading="${L('Loading…','加载中…')}"><iframe ${lazy?'loading="lazy"':''} src="${src}" title="${title}" onload="onFrameLoad(this)"></iframe></div>`;
}

function base(){ return `${MAN.base||'assets/demos'}/${curGame}/L${curLevel}`; }
function cellInfo(key){
  const isOrig = !key;
  return { isOrig,
    src: isOrig? levelEntry().original : `${base()}/${key}.html`,
    name: isOrig? L('Original','原版') : (MNAME[key]||key),
    color: isOrig? '#6366f1' : (MCOLOR[key]||'#0f172a') };
}
function cell(key){
  const c=cellInfo(key);
  const badge = c.isOrig?'badge-orig':(MAXIS[key]==='harness'?'badge-harness':'badge-model');
  const badgeTxt = c.isOrig? L('ORIGINAL','原版') : OVERALL[key]===undefined ? L('not in paper','论文外') : (MAXIS[key]==='harness'? L('scaffold','智能体框架'):L('model','模型'));
  const sc = (!c.isOrig && OVERALL[key]!==undefined)
    ? `<span class="demo-score" title="${L('Overall score of this system averaged over all 125 tasks.','该系统在全部 125 个任务上的平均综合分。')}">${L('System avg','系统均分')} ${OVERALL[key].toFixed(1)}</span>`:'';
  const nameEl = (!c.isOrig && OVERALL[key]!==undefined)
    ? `<button class="t name-link" type="button" style="color:${c.color}" title="${L('See this system on the leaderboard','在排行榜中查看该系统')}" onclick="goLeaderboard('${key}')">${c.name} <span class="to-lb">↑ ${L('Leaderboard','排行榜')}</span></button>`
    : `<span class="t" style="color:${c.color}">${c.name}</span>`;
  return `<div class="demo-cell ${c.isOrig?'orig':''}" data-key="${key||'original'}">
    <div class="demo-head">${nameEl}
      <span class="badge ${badge}">${badgeTxt}</span></div>
    ${frameBox(c.src,c.name,true)}
    <div class="demo-foot"><button class="link-btn" type="button" onclick="openExpand('${key||''}')">⤢ ${L('Expand','放大')}</button><a href="${c.src}" target="_blank" rel="noopener">↗ ${L('Open','新窗口')}</a>${sc}</div></div>`;
}
function renderGrid(){
  const game=familyEntry().games.find(g=>g[0]===curGame);
  document.getElementById('demoSelection').textContent = `${L(familyEntry().en,familyEntry().zh)} · ${L(game[1],game[2])} · L${curLevel}`;
  document.getElementById('demoGrid').innerHTML = levelEntry()
    ? (levelEntry().original ? cell(null) : `<div class="demo-original-note">${L('The original is not available for this game, so only the replicas are shown. Games marked ★ include the original.','该游戏暂未提供原版，下面只展示复刻版。标 ★ 的游戏可以与原版对比。')}</div>`) + curModels.map(k=>cell(k)).join('')
    : `<div class="demo-empty"><h4>${L(game[1],game[2])} · L${curLevel}</h4><p>${L('There is no demo for this level yet. Please choose another game or level.','这个难度暂时没有演示，请选择其他游戏或难度。')}</p></div>`;
}
function renderDemos(){ renderFamilyChips(); renderGameChips(); renderLevelChips(); renderModelChips(); renderGrid(); }

/* ---- expanded view: the replica next to the original, at a readable size ---- */
function openExpand(key){
  const dlg=document.getElementById('demoDialog'); if(!dlg||!levelEntry()) return;
  const game=familyEntry().games.find(g=>g[0]===curGame);
  const panes=[];
  if(levelEntry().original) panes.push(cellInfo(null));
  if(key) panes.push(cellInfo(key));
  document.getElementById('demoDialogTitle').textContent = `${L(game[1],game[2])} · L${curLevel}` + (key ? (levelEntry().original ? ` · ${L('Original vs.','原版 vs.')} ${MNAME[key]||key}` : ` · ${MNAME[key]||key}`) : '');
  document.getElementById('demoDialogBody').innerHTML = panes.map(c=>
    `<div class="dlg-pane"><div class="dlg-label" style="color:${c.color}">${c.name} <a href="${c.src}" target="_blank" rel="noopener" style="font-size:.78rem;margin-left:6px">↗ ${L('Open','新窗口')}</a></div>${frameBox(c.src,c.name,false)}</div>`).join('');
  if(typeof dlg.showModal==='function') dlg.showModal(); else dlg.setAttribute('open','');
  queueRefit();
}
function closeExpand(){ const dlg=document.getElementById('demoDialog'); if(!dlg) return; if(dlg.close) dlg.close(); else { dlg.removeAttribute('open'); clearExpand(); } }
function clearExpand(){ const b=document.getElementById('demoDialogBody'); if(b) b.innerHTML=''; }
(function(){ const dlg=document.getElementById('demoDialog'); if(!dlg) return;
  dlg.addEventListener('close', clearExpand);
  dlg.addEventListener('click', e=>{ if(e.target===dlg) closeExpand(); });
})();

/* ============ FAILURE ============ */
function tot(o){ return (o.F1||0)+(o.F2||0)+(o.F3||0)+(o.F4||0)+(o.F5||0); }
function renderFailure(){
  document.getElementById('failLegend').innerHTML = OUTCOME_META.map(o=>
    `<span><i style="background:${o[1]}"></i>${o[0]} · ${L(o[2],o[3])}</span>`).join('');
  const keys = Object.keys(D.outcome).sort((a,b)=> D.outcome[b].F5/tot(D.outcome[b]) - D.outcome[a].F5/tot(D.outcome[a]));
  document.getElementById('outcomeBars').innerHTML = keys.map(k=>{
    const o=D.outcome[k], t=tot(o);
    const segs=OUTCOME_META.map(m=>{ const v=o[m[0]]||0; if(!v)return'';
      const pct=100*v/t; return `<div style="width:${pct}%;background:${m[1]}" title="${m[0]} ${v}">${pct>7?`<span>${v}</span>`:''}</div>`;}).join('');
    return `<div class="ob-row"><div class="ob-name" style="color:${MCOLOR[k]||'#0f172a'}">${MNAME[k]||k}</div><div class="ob-bar">${segs}</div></div>`;
  }).join('');
  const SM_ZH={"Manual PNG decode": "手动解析 PNG", "Rule misreading": "规则误读", "Under-exploration": "探索不足", "Exploration exhaustion": "探索耗尽预算", "No code written": "未编写代码", "Logic/render error": "逻辑或渲染错误", "Wrong file written": "写入错误文件", "Other": "其他", "Self-check false-positive": "自检误判成功", "No self-check": "未执行自检", "Detected, not fixed": "发现问题但未修复"};
  let flat=[]; for(const ph in D.phase_submode) for(const sm in D.phase_submode[ph]) flat.push([sm,D.phase_submode[ph][sm]]);
  flat.sort((a,b)=>b[1]-a[1]); flat=flat.filter(x=>x[0]!=='Other').slice(0,8);
  const mx=Math.max(...flat.map(x=>x[1]));
  document.getElementById('submodeBars').innerHTML = flat.map(x=>{
    const pct=100*x[1]/mx;
    return `<div class="smrow"><div class="k">${L(x[0],SM_ZH[x[0]]||x[0])}</div><div class="kb"><i style="width:${pct}%;background:#f59e0b"></i></div><div class="v">${x[1]}</div></div>`;
  }).join('');
}

/* ============ citation ============ */
function copyBibtex(){
  const txt=document.getElementById('bibtex').textContent, btn=document.getElementById('bibBtn');
  const done=ok=>{ if(!btn) return; const old=btn.innerHTML; btn.textContent= ok? L('✓ Copied','✓ 已复制') : L('Select the text to copy','请手动选中复制'); setTimeout(()=>btn.innerHTML=old,1800); };
  try { navigator.clipboard.writeText(txt).then(()=>done(true),()=>done(false)); } catch { done(false); }
}


/* ============ OVERVIEW ============ */
function donutSvg(parts, center, sub){
  // parts: [{v, c}] ; drawn as stroke segments on a circle of r=42 (circumference ~263.9)
  const r=42, C=2*Math.PI*r, tot=parts.reduce((a,p)=>a+p.v,0); let off=0;
  const segs=parts.map(p=>{ const len=C*p.v/tot; const gap=parts.length>1?1.2:0;
    const s=`<circle class="seg" cx="60" cy="60" r="${r}" fill="none" stroke="${p.c}" stroke-width="20" stroke-dasharray="${Math.max(0,len-gap)} ${C}" stroke-dashoffset="${-off}" transform="rotate(-90 60 60)"><title>${p.t||''}</title></circle>`;
    off+=len; return s; }).join('');
  return `<svg viewBox="0 0 120 120" role="img" aria-label="${center} ${sub}">${segs}<circle cx="60" cy="60" r="30" fill="#fff"/><text x="60" y="61" text-anchor="middle" font-size="17" font-weight="900" fill="#0f172a">${center}</text><text x="60" y="75" text-anchor="middle" font-size="7" font-weight="700" letter-spacing=".6" fill="#64748b">${sub}</text></svg>`;
}
const FAMSHORT={slide:['Spatial rearrangement','空间重排'],path:['Path connection','路径连接'],board:['Board games','回合棋类'],plan:['Sequential planning','顺序规划'],fill:['Grid filling','网格填充']};
const DIMC={rule:'#db2777',impl:'#6366f1',visual:'#0891b2'};
const shortName=n=>n.replace('Claude Opus 4.8','Claude Opus').replace('Deepseek-Flash','Deepseek').replace('GLM-5.3-Flash','GLM-5.3');
function ovOpenGame(f,g){ pickFamily(f); pickGame(g); scrollToDemos(); }
function renderOverview(){
  if(!document.getElementById('ovF1')) return;
  // families
  const FAMC={slide:'#6366f1',path:'#0891b2',board:'#334155',plan:'#ea580c',fill:'#db2777'};
  document.getElementById('ovFams').innerHTML=
    `<div class="fam-head"><h4>${L('25 games in five mechanic families','25 个游戏，分属五类机制')}</h4><span>${L('★ original playable in the demos · click a game to open it','★ 演示区可玩原版 · 点击游戏即可打开')}</span></div>`+
    `<div class="fam-cards">`+D.families.map(f=>`<div class="fam-card" style="--c:${FAMC[f.key]||'#6366f1'}">
      <div class="fh" title="${L(f.en,f.zh)}"><span class="fi">${f.emoji}</span><span><b>${L(FAMSHORT[f.key][0],FAMSHORT[f.key][1])}</b><small>${L(f.desc_en,f.desc_zh)}</small></span></div>
      <ul>${f.games.map(g=>`<li><button type="button" onclick="ovOpenGame('${f.key}','${g[0]}')"><span class="ge">${GAME_EMOJI[g[0]]||'🎮'}</span><span class="gn">${L(g[1],g[2])}</span>${hasOriginal(g[0])?`<span class="gs" title="${L('Original available','提供原版')}">★</span>`:''}</button></li>`).join('')}</ul>
    </div>`).join('')+`</div>`;
  // finding 1: dot plot of Rule / Impl / Visual per model
  const dims=[['rule',2,L('Rule','规则')],['impl',3,L('Impl','实现')],['visual',4,L('Visual','视觉')]];
  document.getElementById('ovF1').innerHTML=
    `<div class="dp-leg">${dims.map(d=>`<span><i style="background:${DIMC[d[0]]}"></i>${d[2]}</span>`).join('')}</div>`+
    D.model_axis.map(r=>{const v=dims.map(d=>r[d[1]]); const lo=Math.min(...v), hi=Math.max(...v);
      return `<div class="dp-row"><span title="${r[0]}">${shortName(r[0])}</span><div class="dp-track"><span class="ln" style="left:${lo}%;width:${hi-lo}%"></span>${dims.map(d=>`<i style="left:${r[d[1]]}%;background:${DIMC[d[0]]}" title="${r[0]} · ${d[2]} ${r[d[1]]}"></i>`).join('')}</div></div>`;}).join('')+
    `<div class="dp-axis"><span></span><div><span>0</span><span>50</span><span>100</span></div></div>`;
  // finding 2: Impl range across models vs across scaffolds
  const rg=(rows,c,title)=>{const v=rows.map(r=>r[3]); const lo=Math.min(...v), hi=Math.max(...v);
    return `<div class="rg-row" style="--c:${c}"><div class="rg-h"><span>${title}</span><b>${(hi-lo).toFixed(1)} ${L('pts','分')}</b></div><div class="rg-track"><span class="rg-span" style="left:${lo}%;width:${hi-lo}%"></span>${rows.map(r=>`<i style="left:${r[3]}%;background:${MCOLOR[r[1]]||c}" title="${r[0]} · Impl ${r[3]}"></i>`).join('')}</div></div>`;};
  document.getElementById('ovF2').innerHTML=
    rg(D.model_axis,'#6366f1',L('6 models, scaffold fixed','6 个模型，框架固定'))+
    rg(D.harness_axis,'#a855f7',L('5 scaffolds, model fixed','5 种框架，模型固定'))+
    `<div class="dp-axis" style="grid-template-columns:0 1fr"><span></span><div><span>0</span><span>${L('Impl score','实现得分')}</span><span>100</span></div></div>`;
  // finding 3: Overall by level, L1 to L5
  const W=330,H=170,x0=26,x1=250,yT=10,yB=140,ym=80;
  const X=i=>x0+(x1-x0)*i/4, Y=v=>yB-(yB-yT)*v/ym;
  const HL={claude:1,grok:1};
  let g='';
  [0,20,40,60,80].forEach(v=>{g+=`<line x1="${x0}" x2="${x1}" y1="${Y(v)}" y2="${Y(v)}" stroke="#eef2f7"/><text x="${x0-6}" y="${Y(v)+3}" text-anchor="end" font-size="9" fill="#94a3b8">${v}</text>`;});
  [0,1,2,3,4].forEach(i=>{g+=`<text x="${X(i)}" y="${yB+15}" text-anchor="middle" font-size="9.5" font-weight="700" fill="#64748b">L${i+1}</text>`;});
  const keys=Object.keys(D.levels_model).sort((a,b)=>(HL[a]?1:0)-(HL[b]?1:0));
  keys.forEach(k=>{const v=D.levels_model[k], c=MCOLOR[k]||'#64748b', on=HL[k];
    const nm=(D.model_axis.find(r=>r[1]===k)||[k])[0];
    g+=`<polyline points="${v.map((y,i)=>X(i)+','+Y(y)).join(' ')}" fill="none" stroke="${c}" stroke-width="${on?2.6:1.6}" stroke-linejoin="round" opacity="${on?1:.45}"><title>${nm}: ${v.join(' → ')}</title></polyline>`;
    if(on){ v.forEach((y,i)=>{g+=`<circle cx="${X(i)}" cy="${Y(y)}" r="2.8" fill="${c}"/>`;});
      const chg=Math.round(100*(v[4]-v[0])/v[0]*10)/10;
      g+=`<text x="${X(4)+8}" y="${Y(v[4])-2}" font-size="10" font-weight="800" fill="${c}">${shortName(nm).split(' ')[0]}</text><text x="${X(4)+8}" y="${Y(v[4])+10}" font-size="9.5" font-weight="700" fill="${c}">${chg>0?'+':''}${Math.abs(chg)<10?chg.toFixed(1):Math.round(chg)}%</text>`; }
  });
  document.getElementById('ovF3').innerHTML=`<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="${L('Overall score by level','各难度综合得分')}">${g}</svg>`;
  // outcome bar
  const od=D.outcome_dist, tot=od.total;
  const tiers=OUTCOME_META.map(m=>({k:m[0],c:m[1],n:od[m[0]],name:L(m[2],m[3])}));
  document.getElementById('ovOutcome').innerHTML=
    `<div class="ov-bar-wrap"><span class="ov-end" style="background:${tiers[0].c}" aria-hidden="true">✕</span>`+
    `<div class="ov-bar" onclick="document.getElementById('failure').scrollIntoView({behavior:'smooth'})" title="${L('See the failure analysis','查看失败分析')}">`+
    tiers.map(x=>`<i style="width:${100*x.n/tot}%;background:${x.c};${x.k==='F3'?'color:#1f2937':''}" title="${x.k} ${x.name}: ${x.n}">${x.n/tot>0.08?x.n:''}</i>`).join('')+
    `</div><span class="ov-end" style="background:${tiers[4].c}" aria-hidden="true">✓</span></div>`+
    `<div class="ov-bar-lbl"><span>${L('No output','无输出')}</span><span>${L('Faithful','忠实复刻')}</span></div>`+
    `<div class="ov-tiers">`+tiers.map(x=>`<div class="ov-tier" style="--c:${x.k==='F3'?'#6b7280':x.c}"><b>${(100*x.n/tot).toFixed(1)}%</b>${x.k} · ${x.name}</div>`).join('')+`</div>`;
  // phases
  const PH=[['explore','🔍','#2563eb',L('Exploration','探索'),L('observing the game to infer its rules','观察游戏、推断规则')],
            ['implement','🛠️','#be185d',L('Implementation','实现'),L('writing or editing the replica','编写或修改复刻代码')],
            ['selfcheck','✅','#16a34a',L('Self-check','自检'),L('rendering and verifying the replica','渲染并检查复刻')]];
  const pt=D.phase_totals, ptot=PH.reduce((a,p)=>a+pt[p[0]],0);
  document.getElementById('ovPhaseDonut').innerHTML=donutSvg(PH.map(p=>({v:pt[p[0]],c:p[2],t:p[3]})),String(ptot),L('FAILURES','条失败'));
  document.getElementById('ovPhaseLegend').innerHTML=PH.map(p=>
    `<button class="ov-li" type="button" style="--c:${p[2]}" onclick="document.getElementById('failure').scrollIntoView({behavior:'smooth'})"><span class="ic">${p[1]}</span><span><span class="nm">${p[3]} · ${(100*pt[p[0]]/ptot).toFixed(1)}%</span><br><span class="pc">${pt[p[0]]} · ${p[4]}</span></span></button>`).join('');
}

/* ============ init ============ */
function renderDynamic(){ renderOverview(); renderFamilies(); renderLeaderboard(); renderDiff(); renderDemos(); renderFailure(); if(window.renderGallery) renderGallery(); }
applyLang();
const demoFromUrl = readUrl();
if(!demoFromUrl) ensureModels();
renderDynamic();
function scrollToDemos(){ const el=document.getElementById('demos'); if(el) el.scrollIntoView({behavior:'instant', block:'start'}); }
if(demoFromUrl){ scrollToDemos(); window.addEventListener('load', scrollToDemos, {once:true}); }
window.addEventListener('hashchange', ()=>{ if(readUrl()){ renderDemos(); scrollToDemos(); } });
