// Opbygning: S.days har én post pr. dato (styrke, gåtur, mad). S.runs er ugerne i den
// rækkefølge, de er taget: {w: uge i planen, start: dato}. En dag hører til den seneste
// uge, der er begyndt. Alt gemmes kun i telefonens browser (localStorage).
const $=i=>document.getElementById(i),KEY='traening-v2',OLD='traening-v1';
const FOOD=['Protein til hvert måltid','Halv tallerken grøntsager','Vand i stedet for sodavand og juice'];
const day=(d=new Date())=>`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
const dt=(s,n=0)=>{const[y,m,d]=s.split('-').map(Number);return new Date(y,m-1,d+n)},add=(s,n)=>day(dt(s,n));
const fmt=(s,o)=>dt(s).toLocaleDateString('da-DK',o),short=s=>fmt(s,{day:'numeric',month:'short'}),long=s=>fmt(s,{weekday:'long',day:'numeric',month:'long'});
const fresh=()=>({v:2,runs:[],days:{},kg:[],s:null});
const okD=s=>typeof s==='string'&&/^\d{4}-\d\d-\d\d$/.test(s),okW=w=>Number.isInteger(w)&&w>=1&&w<=8,num=Number.isFinite;

// Rens data (også fra en hentet kopi), og flyt den gamle version over
function clean(o){const n=fresh();
n.kg=(o.kg||[]).filter(x=>num(x.t)&&num(x.v)).map(x=>({t:x.t,v:x.v}));
const s=o.s;if(s&&num(s.i)&&num(s.r)&&num(s.n))n.s={i:s.i,r:s.r,n:s.n,w:okW(s.w)?s.w:okW(o.week)?o.week:1};
if(o.v===2){n.runs=o.runs.filter(r=>okW(r.w)&&okD(r.start)).map(r=>({w:r.w,start:r.start})).sort((a,b)=>a.start<b.start?-1:1);
for(const[k,x]of Object.entries(o.days))if(okD(k))n.days[k]={styrke:num(x.styrke)?x.styrke:0,gang:!!x.gang,mad:[0,1,2].filter(i=>(x.mad||[]).includes(i))};return n}
if(!okW(o.week)||!Array.isArray(o.log))throw 0;
const g=k=>n.days[k]??={styrke:0,gang:false,mad:[]};
for(const l of o.log)if(num(l.t)){const x=g(day(new Date(l.t)));if(l.k==='gang')x.gang=true;else x.styrke=Math.max(x.styrke,l.r||1)}
for(const[k,f]of Object.entries(o.food||{}))if(okD(k)&&f.length)g(k).mad=[0,1,2].filter(i=>f.includes(i));
const first=Object.keys(n.days).sort()[0],from=o.from?day(new Date(o.from)):first;
if(first&&from&&first<from)n.runs.push({w:Math.max(1,o.week-1),start:first});
if(from)n.runs.push({w:o.week,start:from});return n}

let S=fresh();
try{const a=localStorage.getItem(KEY),b=localStorage.getItem(OLD);if(a||b)S=clean(JSON.parse(a||b))}catch{}
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(S))}catch{alert('Telefonen kunne ikke gemme.')}};
let tab='uge',sel=day(),timer=null,rest=null,lock=null,open=false,ac;

const block=w=>Math.floor((w-1)/2),rounds=w=>[1,2,2,2,3,3,3,3][w-1],walk=w=>['10','15','20','25-30'][block(w)],rt=n=>n===1?'1 runde':n+' runder';
const list=w=>X.filter(x=>!(x.from>block(w)));
const get=k=>S.days[k]||{styrke:0,gang:false,mad:[]},has=k=>{const x=get(k);return!!(x.styrke||x.gang||x.mad.length)};
const runAt=k=>S.runs.findLastIndex(r=>r.start<=k);
const span=i=>{const r=S.runs[i],nx=S.runs[i+1],t=day();let e=nx?add(nx.start,-1):add(r.start,6);if(!nx&&t>e)e=t;const o=[];for(let k=r.start;k<=e;k=add(k,1))o.push(k);return o};
const sum=i=>span(i).reduce((a,k)=>{const x=get(k);a.s+=x.styrke?1:0;a.g+=x.gang?1:0;a.m+=x.mad.length?1:0;return a},{s:0,g:0,m:0});
const set=(k,f)=>{const x={...get(k)};f(x);S.days[k]=x;if(!has(k))delete S.days[k];save();draw()};
function begin(w,on){const t=day(),i=runAt(t),r=S.runs[i];
S.runs=S.runs.filter(x=>x.start<=t);
if(on>t)S.runs.push({w,start:on});else if(r&&r.start===t)r.w=w;else S.runs.push({w,start:r&&has(t)?add(t,1):t});
S.s=null;save();sel=t;tab='uge';go()}

const pics=x=>`<div class="pics">${x.p.map((p,j)=>`<figure>${pic(p,x.c[j])}<figcaption>${j+1}. ${x.c[j]}</figcaption></figure>`).join('')}</div>`;
const text=x=>`<ol>${x.s.map(s=>`<li>${s}</li>`).join('')}</ol><p><b>Mærk det her:</b> ${x.f}</p><p><b>For hårdt?</b> ${x.l}</p>`;
const STOP='<p class="note">Stop og søg læge, hvis du får trykken for brystet, bliver svimmel eller får usædvanlig åndenød. Ring 112, hvis brystsmerterne ikke går over, eller du får det meget dårligt.</p>';
const did=k=>{const x=get(k),o=[];if(x.styrke)o.push(`styrke (${rt(x.styrke)})`);if(x.gang)o.push('gåtur');if(x.mad.length)o.push(`mad ${x.mad.length} af 3`);const t=o.join(', ');return t?t[0].toUpperCase()+t.slice(1):'Intet registreret'};
const meter=(t,n,m)=>`<div><span>${t}</span><b>${n} af ${m}</b><i><u style="width:${Math.min(100,n/m*100)}%"></u></i></div>`;
const check=(on,a,t,i='')=>`<button class="tog" data-a="${a}" data-i="${i}" aria-pressed="${on}">${t}</button>`;

const editor=i=>{const r=S.runs[i],nx=S.runs[i+1];return`<details><summary>${r.start>day()?'Skift startdag':'Ret ugen'}</summary><label>Uge i planen<select class="fixw">${[1,2,3,4,5,6,7,8].map(w=>`<option value="${w}" ${w===r.w?'selected':''}>Uge ${w}</option>`).join('')}</select></label>
<label>Første dag<input class="fixs" type="date" value="${r.start}" ${i?`min="${add(S.runs[i-1].start,1)}"`:''} ${nx?`max="${add(nx.start,-1)}"`:''}></label><button data-a="fix" data-i="${i}">Gem</button><p class="err" role="alert"></p></details>`};
const views={
uge(){const t=day();
if(!S.runs.length){$('top').innerHTML='<h1>Klar til uge 1?</h1><p>To gange styrke og fem korte gåture.</p>';
$('main').innerHTML='<section><p>Vælg den første dag. Alt, du laver i de 7 dage derfra, bliver gemt under uge 1.</p><label>Første dag<input id="first" type="date" value="'+t+'" min="'+t+'"></label><button class="go big" data-a="first">Gem startdag</button></section>';return}
if(runAt(t)<0){const r=S.runs[0],n=Math.round((dt(r.start)-dt(t))/864e5);$('top').innerHTML=`<h1>Uge ${r.w} begynder ${long(r.start)}</h1><p>${n===1?'I morgen':`Om ${n} dage`}</p>`;
$('main').innerHTML=`<section><p>Du behøver ikke gøre noget før da. Kig eventuelt øvelserne igennem, og prøv bevægelserne uden vægt.</p><button class="go big" data-a="tab" data-t="ovelser">Se øvelserne</button><button data-a="begin" data-w="${r.w}">Start i dag i stedet</button></section>${Object.keys(S.days).some(k=>k<r.start)?'<p>Det, du har registreret før startdagen, er gemt, men tæller ikke med i ugen.</p>':''}${editor(0)}`;return}
if(sel>t||runAt(sel)<0)sel=t;
const i=runAt(sel),r=S.runs[i],ds=span(i),x=get(sel),q=sum(i),cur=i===runAt(t),nx=S.runs[i+1],now=sel===t,n=ds.indexOf(sel)+1;
$('top').innerHTML=`<h1>Uge ${r.w} af 8</h1><p>${short(r.start)} til ${short(ds.at(-1))}</p><div class="strip">${ds.slice(-28).map(k=>{const y=get(k);return`<button data-a="sel" data-d="${k}" ${k>t?'disabled':''} ${k===sel?'aria-current="date"':''} aria-label="${long(k)}: ${did(k)}"><span>${fmt(k,{weekday:'short'}).slice(0,3).replace('.','')}</span><b>${dt(k).getDate()}</b><em>${y.styrke?'S':''}${y.gang?'G':''}</em><em>${y.mad.length?`M${y.mad.length}`:''}</em></button>`}).join('')}</div><p class="key">S: styrke, G: gåtur, M: mad, antal af 3</p>`;
const due=cur&&!nx&&t>=add(r.start,7);
$('main').innerHTML=`${due?`<section class="note"><h2>De 7 dage i uge ${r.w} er gået</h2><p>Du nåede ${q.s} af 2 styrke og ${q.g} af 5 gåture. Var det hårdt, så tag ugen igen.</p>${r.w<8?`<button class="go" data-a="begin" data-w="${r.w+1}">Start uge ${r.w+1}</button>`:''}<button data-a="begin" data-w="${r.w}">Tag uge ${r.w} igen</button></section>`:''}
${cur&&nx?`<p class="note">Uge ${nx.w} begynder ${long(nx.start)}. Det, du laver i dag, hører til uge ${r.w}.</p>${editor(i+1)}`:''}
<section><div class="count"><h2>${now?'I dag':long(sel)}</h2>${now?`<span>Dag ${n}</span>`:'<button data-a="today">Til i dag</button>'}</div>
${now&&!x.styrke?`<button class="go big" data-a="start">${S.s?'Fortsæt styrketræning':`Start styrke, ${rt(rounds(r.w))}`}</button>${!S.s&&rounds(r.w)>1?'<button data-a="one">Dårlig dag: kun én runde</button>':''}`:''}
${x.styrke||!now?check(!!x.styrke,'styrke',x.styrke?`Styrke, ${rt(x.styrke)}`:'Styrke'):''}
${check(x.gang,'gang',`Gåtur, ${walk(r.w)} min.`)}
<h3>Mad</h3>${FOOD.map((f,j)=>check(x.mad.includes(j),'mad',f,j)).join('')}</section>
<section><h2>Hele uge ${r.w}</h2><div class="met">${meter('Styrke',q.s,2)}${meter('Gåture',q.g,5)}${meter('Dage med mad',q.m,7)}</div></section>
${editor(i)}`},
plan(){const t=day(),c=runAt(t);$('top').innerHTML='<h1>De 8 uger</h1><p>Tryk på en uge for at se dagene.</p>';
$('main').innerHTML=`<section>${[1,2,3,4,5,6,7,8].map(w=>{const rs=S.runs.map((r,i)=>i).filter(i=>S.runs[i].w===w),on=c>=0&&S.runs[c].w===w,later=rs.some(i=>S.runs[i].start>t);
const q=rs.map(sum).reduce((a,b)=>({s:a.s+b.s,g:a.g+b.g}),{s:0,g:0});
return`<details ${on?'open':''}><summary><span>Uge ${w}</span><small class="${on?'on':''}">${on?'I gang':later?`Begynder ${short(S.runs[rs.at(-1)].start)}`:rs.length?`${q.s} styrke, ${q.g} ${q.g===1?"gåtur":"gåture"}`:''}</small></summary><p>${rt(rounds(w))} styrke 2 gange. Gåtur på ${walk(w)} min. 5 gange.${w===5?' Dødløft er ny.':''}</p>
${rs.map((i,j)=>`${rs.length>1?`<h3>${j+1}. gang, fra ${short(S.runs[i].start)}</h3>`:''}${span(i).filter(k=>k<=t).map(k=>`<button class="dayrow" data-a="sel" data-d="${k}"><b>${fmt(k,{weekday:'short',day:'numeric',month:'short'})}</b><span>${did(k)}</span></button>`).join('')}`).join('')}
${on||later?'':`<button data-a="ask" data-w="${w}">${rs.length?'Tag ugen igen':`Start uge ${w}`}</button>`}</details>`}).join('')}</section>`},
ovelser(){const i=runAt(day()),w=i<0?1:S.runs[i].w;$('top').innerHTML='<h1>Øvelser</h1><p>En gentagelse er fra billede 1 til 2 og tilbage igen.</p>';
$('main').innerHTML=`<section>${X.map((x,i)=>`<details><summary>${i+1}. ${x.n}</summary><p class="do">${x.do}</p><p>${x.from>block(w)?'Vent med denne til uge 5.':x.w[block(w)]}</p>${pics(x)}${text(x)}</details>`).join('')}</section>${STOP}`},
vaegt(){$('top').innerHTML='<h1>Vægt</h1><p>Vægten svinger fra dag til dag. Se på gennemsnittet.</p>';
const k=S.kg.slice(-7),av=k.length?(k.reduce((s,x)=>s+x.v,0)/k.length).toFixed(1).replace('.',','):'';
$('main').innerHTML=`<section>${av?`<p class="do">${av} kg i snit (${k.length===1?'1 vejning':'seneste '+k.length+' vejninger'})</p>`:''}<div class="row"><input id="kg" inputmode="decimal" placeholder="Vægt i kg" aria-label="Vægt i kg"><button class="go" data-a="kg">Gem vægt</button></div><p id="err" role="alert"></p>${S.kg.map((x,i)=>`<div class="li"><span>${short(day(new Date(x.t)))}: <b>${String(x.v).replace('.',',')} kg</b></span><button data-a="delkg" data-i="${i}">Slet</button></div>`).reverse().join('')}</section>
<section><h2>Sikkerhedskopi</h2><p>Alt findes kun på denne telefon. En kopi har både uger, dage, mad og vægt med.</p><div class="row"><button data-a="export">Gem kopi</button><button data-a="import">Hent kopi</button></div><input id="file" type="file" accept=".json,application/json"></section>`}};

function workout(){const s=S.s,L=list(s.w),b=block(s.w);
if(rest!==null){$('top').innerHTML='<h1>Pause</h1><p>Hvil, til du kan tale normalt.</p>';
$('main').innerHTML=`<div class="time" id="t">${rest}</div><p style="text-align:center">Næste: <b>${L[s.i].n}</b></p><button class="go big" data-a="skip">Jeg er klar</button>`;return}
if(s.i<0){$('top').innerHTML='<h1>Varm op</h1><p>2 minutter</p>';
$('main').innerHTML=`<p class="do">Gå på stedet, og rul med skuldrene.</p><div class="time" id="t">2:00</div><button data-a="hold" data-sec="120">Start uret</button><button class="go big" data-a="ok">Videre til øvelserne</button><button data-a="quit">Fortryd</button>${STOP}`;return}
const x=L[s.i],hold=x.n.startsWith('Planke')?parseInt(x.w[b]):0;
$('top').innerHTML=`<p>Runde ${s.r} af ${s.n}, øvelse ${s.i+1} af ${L.length}</p><h1>${x.n}</h1>`;
$('main').innerHTML=`<div><p class="do">${hold?`Hold i ${hold} sekunder`:x.do}</p>${hold?'':`<p>${x.w[b]}</p>`}</div>${pics(x)}${hold?`<div class="time" id="t">${hold}</div><button data-a="hold" data-sec="${hold}">Start uret</button>`:''}<button class="go big" data-a="ok">Færdig</button><section>${text(x)}</section><p>Stop, mens du stadig kunne tage 2-3 mere.</p><div class="row"><button data-a="pause">Gem, og fortsæt senere</button><button data-a="quit">${s.r>1?'Slut her':'Afbryd'}</button></div>`}
function draw(){clearInterval(timer);if(open&&S.s)workout();else views[tab]();$('nav').style.display=open?'none':'';
document.querySelectorAll('nav button').forEach(b=>b.dataset.tab===tab?b.setAttribute('aria-current','page'):b.removeAttribute('aria-current'))}
const go=()=>{draw();scrollTo(0,0)};
const beep=()=>{try{navigator.vibrate?.(300);const o=ac.createOscillator(),g=ac.createGain();g.gain.value=.15;o.frequency.value=660;o.connect(g).connect(ac.destination);o.start();o.stop(ac.currentTime+.35)}catch{}};
function count(sec,end){clearInterval(timer);const stop=Date.now()+sec*1000,f=()=>{const l=Math.max(0,Math.ceil((stop-Date.now())/1000));if($('t'))$('t').textContent=sec>90?`${Math.floor(l/60)}:${String(l%60).padStart(2,'0')}`:l;if(!l){clearInterval(timer);beep();end?.()}};f();timer=setInterval(f,250)}
const wake=async()=>{try{lock=await navigator.wakeLock?.request('screen')}catch{}};
const close=()=>{open=false;rest=null;lock?.release?.()};
const finish=r=>{S.s=null;close();tab='uge';sel=day();if(r>0)set(sel,x=>{x.styrke=Math.max(x.styrke,r)});else save();go()};
const start=n=>{try{ac??=new(window.AudioContext||window.webkitAudioContext)()}catch{}const w=S.runs[runAt(day())].w;S.s??={i:-1,r:1,n:n||rounds(w),w};open=true;wake();save();go()};
const A={
begin(b){begin(+b.dataset.w)},ask(b){const w=+b.dataset.w;if(!S.runs.length||confirm(`Vil du begynde på uge ${w}? Det, du allerede har lavet, bliver gemt.`))begin(w)},
sel(b){sel=b.dataset.d;const y=tab!=='uge';tab='uge';y?go():draw()},today(){sel=day();draw()},
start(){start()},one(){start(1)},
styrke(){const w=S.runs[runAt(sel)].w;set(sel,x=>{x.styrke=x.styrke?0:rounds(w)})},gang(){set(sel,x=>{x.gang=!x.gang})},
mad(b){const i=+b.dataset.i;set(sel,x=>{x.mad=x.mad.includes(i)?x.mad.filter(j=>j!==i):[...x.mad,i].sort()})},
fix(b){const i=+b.dataset.i,p=b.closest('details'),v=p.querySelector('.fixs').value,lo=i?S.runs[i-1].start:'',hi=S.runs[i+1]?.start||'9999';
if(!okD(v)||v<=lo||v>=hi){p.querySelector('.err').textContent='Startdagen skal ligge efter ugen før og før ugen efter.';return}
S.runs[i]={w:+p.querySelector('.fixw').value,start:v};sel=day();save();go()},
first(){const v=$('first').value;begin(1,okD(v)?v:day())},tab(b){tab=b.dataset.t;go()},
ok(){const s=S.s,L=list(s.w);if(s.i<0){s.i=0;save();return go()}
if(++s.i>=L.length){if(s.r>=s.n)return finish(s.n);s.r++;s.i=0}save();rest=60;go();count(60,A.skip)},
skip(){rest=null;go()},hold(b){count(+b.dataset.sec)},pause(){close();go()},quit(){finish(S.s.r-1)},
kg(){const v=parseFloat($('kg').value.replace(',','.'));if(!(v>30&&v<300)){$('err').textContent='Skriv din vægt i kg, fx 98,5.';return}S.kg.push({t:Date.now(),v:Math.round(v*10)/10});save();draw()},
delkg(b){S.kg.splice(+b.dataset.i,1);save();draw()},
export(){const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify(S)],{type:'application/json'}));a.download=`traening-${day()}.json`;a.click()},
import(){$('file').click()}};
document.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;if(b.dataset.tab){tab=b.dataset.tab;sel=day();go()}else A[b.dataset.a]?.(b)});
document.addEventListener('change',async e=>{if(e.target.id!=='file')return;try{const d=clean(JSON.parse(await e.target.files[0].text()));if(confirm('Vil du erstatte alt på telefonen med kopien?')){S=d;save();draw()}}catch{alert('Filen kunne ikke læses.')}});
let seen=day();document.addEventListener('visibilitychange',()=>{if(document.hidden)return;if(open)return wake();if(seen!==day()){seen=day();sel=seen;draw()}});
save();draw();
if('serviceWorker'in navigator)navigator.serviceWorker.register('sw.js').catch(()=>{});
