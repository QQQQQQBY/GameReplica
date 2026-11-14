/* ============ GameReplica showcase — app logic ============ */
const D = window.BENCH_DATA;
const MAN = window.DEMO_MANIFEST;

const GAME_META = {
  Game01:{en:'Sokoban',zh:'Sokoban',emoji:'📦'}, Game02:{en:'Rush Hour',zh:'Rush Hour',emoji:'🚗'},
  Game03:{en:'Nonogram',zh:'Nonogram',emoji:'🎨'}, Game05:{en:'Klotski',zh:'Klotski',emoji:'🧩'},
  Game09:{en:'Netwalk',zh:'Netwalk',emoji:'🔌'}, Game11:{en:'Reversi',zh:'Reversi',emoji:'⚫'},
  Game13:{en:'Hanoi',zh:'Hanoi',emoji:'🗼'}, Game25:{en:'Gomoku',zh:'Gomoku',emoji:'⭕'},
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
let curAxis='model', sortKey=5, sortDir=-1;
function switchAxis(a){ curAxis=a; sortKey=5; sortDir=-1;
  document.getElementById('tab-model').classList.toggle('active',a==='model');
  document.getElementById('tab-harness').classList.toggle('active',a==='harness');
  renderLeaderboard(); renderDiff();
}
function renderLeaderboard(){
  const rows = (curAxis==='model'?D.model_axis:D.harness_axis).map(r=>r.slice());
  const cols = [
    {t:L('System','系统'), key:1, num:false},
    {t:L('Rubric','规则'), key:2, num:true, c:'#0891b2'},
    {t:L('Code','实现'), key:3, num:true, c:'#2563eb'},
    {t:L('Vision','视觉'), key:4, num:true, c:'#7c3aed'},
    {t:L('Overall','综合'), key:5, num:true, c:'#6366f1'},
    {t:L('Tokens (M)','Tokens（百万）'), key:6, num:true},
    {t:L('Time (s)','耗时（秒）'), key:7, num:true},
  ];
  rows.sort((a,b)=>{ let x=a[sortKey],y=b[sortKey]; if(x===null)x=-1; if(y===null)y=-1;
    return typeof x==='string'? x.localeCompare(y)*sortDir : (x-y)*sortDir; });
  document.querySelector('#lbTable thead').innerHTML = '<tr><th></th>'+cols.map(c=>
    `<th class="${c.num?'num':''}" onclick="setSort(${c.key})">${c.t}${sortKey===c.key?(sortDir<0?' ▼':' ▲'):''}</th>`).join('')+'</tr>';
  const tb = document.querySelector('#lbTable tbody'); tb.innerHTML='';
  rows.forEach((r,i)=>{
    const rankCls = i===0?'top1':i===1?'top2':i===2?'top3':'';
    const tag = curAxis==='model' ? `<span class="tagpill tag-model">LLM</span>` : `<span class="tagpill tag-harness">harness</span>`;
    const sc=(v,c)=> v===null?'<td class="num">—</td>':
      `<td class="num"><div class="cell-score"><b>${v.toFixed(1)}</b><div class="bar"><span style="width:${Math.max(2,v)}%;background:${c}"></span></div></div></td>`;
    const pl=(v,dec)=> v===null?'<td class="num">—</td>':`<td class="num">${dec!==undefined?v.toFixed(dec):v}</td>`;
    tb.innerHTML += `<tr class="${rankCls}"><td><span class="rank">${i+1}</span></td>`+
      `<td><span class="mname" style="color:${MCOLOR[r[1]]||'#0f172a'}">${r[0]}</span>${tag}</td>`+
      sc(r[2],cols[1].c)+sc(r[3],cols[2].c)+sc(r[4],cols[3].c)+sc(r[5],cols[4].c)+
      pl(r[6], r[6]===null?undefined:2)+pl(r[7])+`</tr>`;
  });
}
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
function renderFamilyChips(){
  document.getElementById('familyChips').innerHTML = D.families.map(f=>
    `<button class="chip family ${f.key===curFamily?'active':''}" aria-pressed="${f.key===curFamily}" onclick="pickFamily('${f.key}')">${f.emoji} ${L(f.en,f.zh)}</button>`).join('');
}
function renderGameChips(){
  document.getElementById('gameChips').innerHTML = familyEntry().games.map(g=>{
    const emoji=GAME_META[g[0]]?.emoji||familyEntry().emoji;
    return `<button class="chip ${g[0]===curGame?'active':''}" aria-pressed="${g[0]===curGame}" onclick="pickGame('${g[0]}')">${emoji} ${L(g[1],g[2])}</button>`;
  }).join('');
}
function renderLevelChips(){
  document.getElementById('levelChips').innerHTML = [1,2,3,4,5].map(l=>
    `<button class="chip lv ${l===curLevel?'active':''}" aria-pressed="${l===curLevel}" onclick="pickLevel(${l})">L${l}</button>`).join('');
}
function renderModelChips(){
  document.getElementById('modelChips').innerHTML = !levelEntry()?.models.length ? `<span class="demo-unavailable">${L('No replicas available for this selection.','当前选择暂无复刻演示。')}</span>` : levelEntry().models.map(k=>
    `<button class="chip mdl ${curModels.includes(k)?'active':''}" onclick="toggleModel('${k}')"
      style="${curModels.includes(k)?`background:${MCOLOR[k]};border-color:${MCOLOR[k]};color:#fff`:''}">${MNAME[k]||k}</button>`).join('');
}
function pickFamily(key){
  if(!D.families.some(f=>f.key===key))return;
  curFamily=key; curGame=familyEntry().games[0][0]; ensureModels(); renderDemos();
}
function pickGame(id){ if(!familyEntry().games.some(g=>g[0]===id))return; curGame=id; ensureModels(); renderDemos(); }
function pickLevel(l){ if(![1,2,3,4,5].includes(l))return; curLevel=l; ensureModels(); renderDemos(); }
function toggleModel(k){ curModels.includes(k)? curModels=curModels.filter(x=>x!==k) : curModels.push(k); renderModelChips(); renderGrid(); }
function ensureModels(){
  const avail=levelEntry()?.models||[];
  curModels = curModels.filter(k=>avail.includes(k));
  if(curModels.length===0){ curModels = ['claude','gpt','codex'].filter(k=>avail.includes(k)); if(curModels.length===0) curModels=avail.slice(0,2); }
}
function base(){ return `${MAN.base||'assets/demos'}/${curGame}/L${curLevel}`; }
function cell(key,isOrig){
  const src = isOrig? levelEntry().original : `${base()}/${key}.html`;
  const name = isOrig? L('Original','原版') : (MNAME[key]||key);
  const badge = isOrig?'badge-orig':(MAXIS[key]==='harness'?'badge-harness':'badge-model');
  const badgeTxt = isOrig? L('ORIGINAL','原版') : (MAXIS[key]==='harness'? L('harness','运行框架'):L('model','模型'));
  const sc = (!isOrig && OVERALL[key]!==undefined)? `<span class="demo-score">${L('Overall','综合')} ${OVERALL[key].toFixed(1)}</span>`:'';
  return `<div class="demo-cell ${isOrig?'orig':''}">
    <div class="demo-head"><span class="t" style="color:${isOrig?'#6366f1':(MCOLOR[key]||'#0f172a')}">${name}</span>
      <span class="badge ${badge}">${badgeTxt}</span></div>
    <div class="frame-box"><iframe loading="lazy" src="${src}" title="${name}"></iframe></div>
    <div class="demo-foot"><a href="${src}" target="_blank">↗ ${L('Open','打开')}</a>${sc}</div></div>`;
}
function renderGrid(){
  const game=familyEntry().games.find(g=>g[0]===curGame);
  document.getElementById('demoSelection').textContent = `${L(familyEntry().en,familyEntry().zh)} · ${L(game[1],game[2])} · L${curLevel}`;
  document.getElementById('demoGrid').innerHTML = levelEntry()
    ? (levelEntry().original ? cell(null,true) : `<div class="demo-original-note">${L('The original is not available for this selection. Available replicas are shown below.','该游戏与难度的原版暂未提供，以下展示已有复刻产物。')}</div>`) + curModels.map(k=>cell(k,false)).join('')
    : `<div class="demo-empty"><h4>${L(game[1],game[2])} · L${curLevel}</h4><p>${L('This demo is not available yet. Choose another game to explore the available originals and replicas.','该难度的演示暂未提供，请选择其他游戏体验已有的原版与复刻版。')}</p></div>`;
}
function renderDemos(){ renderFamilyChips(); renderGameChips(); renderLevelChips(); renderModelChips(); renderGrid(); }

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
  const pt=D.phase_totals, ptot=pt.explore+pt.implement+pt.selfcheck;
  const phaseInfo=[['explore',L('Explore · exploring the original','探索 · 观察原版游戏'),'phase-explore'],
                   ['implement',L('Implement · writing the code','实现 · 编写复刻代码'),'phase-implement'],
                   ['selfcheck',L('Self-check · verifying own output','自检 · 验证复刻结果'),'phase-selfcheck']];
  document.getElementById('phaseBars').innerHTML = phaseInfo.map(p=>{
    const pct=100*pt[p[0]]/ptot;
    return `<div class="smrow ${p[2]}"><div class="k">${p[1]}</div><div class="kb"><i style="width:${pct}%"></i></div><div class="v">${pct.toFixed(0)}%</div></div>`;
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

/* ============ init ============ */
function renderDynamic(){ renderFamilies(); renderLeaderboard(); renderDiff(); renderDemos(); renderFailure(); }
applyLang();
ensureModels();
renderDynamic();
