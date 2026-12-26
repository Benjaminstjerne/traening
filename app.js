// Alt gemmes kun i telefonens browser (localStorage). Intet sendes nogen steder.
const $=i=>document.getElementById(i),KEY='traening-v1';
const fresh=()=>({week:1,from:0,log:[],kg:[],food:{},s:null});
let S=fresh(),tab='idag',timer=null,rest=null,lock=null,one=false;
try{S={...S,...JSON.parse(localStorage.getItem(KEY)||'{}')}}catch{}
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(S))}catch{alert('Telefonen kunne ikke gemme.')}};
const block=()=>Math.min(3,Math.floor((S.week-1)/2)),rounds=()=>[1,2,2,2,3,3,3,3][S.week-1],walk=()=>['10','15','20','25-30'][block()];
const day=(d=new Date())=>`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
const nice=t=>new Date(t).toLocaleDateString('da-DK',{weekday:'short',day:'numeric',month:'short'});
const list=()=>X.filter(x=>!(x.from>block()));
const done=k=>S.log.filter(l=>l.k===k&&l.t>=S.from).length;
const FOOD=['Protein til hvert måltid','Halv tallerken grøntsager','Vand i stedet for sodavand og juice'];
const pics=x=>`<div class="pics">${x.p.map((p,j)=>`<figure>${pic(p,x.c[j])}<figcaption>${j+1}. ${x.c[j]}</figcaption></figure>`).join('')}</div>`;
const text=x=>`<ol>${x.s.map(s=>`<li>${s}</li>`).join('')}</ol><p><b>Mærk det her:</b> ${x.f}</p><p><b>For hårdt?</b> ${x.l}</p>`;
const STOP='<p class="note">Stop og søg læge, hvis du får trykken for brystet, bliver svimmel eller får usædvanlig åndenød. Ring 112, hvis brystsmerterne ikke går over, eller du får det meget dårligt.</p>';
const dots=(n,m)=>`<span class="dots" role="img" aria-label="${n} af ${m}">${Array.from({length:m},(_,i)=>`<i class="${i<n?'on':''}"></i>`).join('')}</span>`;

const views={
idag(){const a=done('styrke'),g=done('gang'),f=S.food[day()]||[];
$('top').innerHTML=`<h1>Uge ${S.week} af 8</h1><p>${rounds()===1?'1 runde':rounds()+' runder'} styrke og ${walk()} minutters gåture</p>`;
$('main').innerHTML=`<section><div class="count"><h2>Styrke</h2>${dots(a,2)}</div>
<button class="go big" data-a="start">${S.s?'Fortsæt træningen':'Start træning'}</button>${!S.s&&rounds()>1?'<button data-a="one">Dårlig dag: kun én runde</button>':''}</section>
<section><div class="count"><h2>Gåtur, ${walk()} min.</h2>${dots(g,5)}</div><button class="big" data-a="walk">Jeg har gået en tur</button></section>
<section><h2>Mad i dag</h2>${FOOD.map((t,i)=>`<button class="tog" data-a="food" data-i="${i}" aria-pressed="${f.includes(i)}">${t}</button>`).join('')}</section>
<section><h2>${a>=2?'Klar til at gå videre?':'Skift uge'}</h2><p>Var ugen for hård, så tag den en gang til. Det tæller også.</p><div class="row"><button data-a="again">Gentag uge ${S.week}</button>${S.week<8?`<button class="${a>=2?'go':''}" data-a="next">Gå til uge ${S.week+1}</button>`:''}</div>${S.week>1?`<button data-a="prev">Tilbage til uge ${S.week-1}</button>`:''}</section>`},
ovelser(){$('top').innerHTML='<h1>Øvelser</h1><p>En gentagelse er fra billede 1 til 2 og tilbage igen.</p>';
$('main').innerHTML=`<section>${X.map((x,i)=>`<details><summary>${i+1}. ${x.n}</summary><p class="do">${x.do}</p><p>${x.from>block()?'Vent med denne til uge 5.':x.w[block()]}</p>${pics(x)}${text(x)}</details>`).join('')}</section>${STOP}`},
log(){$('top').innerHTML='<h1>Log</h1><p>Vægten svinger fra dag til dag. Se på gennemsnittet.</p>';
const k=S.kg.slice(-7),av=k.length?(k.reduce((s,x)=>s+x.v,0)/k.length).toFixed(1).replace('.',','):'';
$('main').innerHTML=`<section><h2>Vægt</h2>${av?`<p class="do">${av} kg i snit (${k.length===1?'1 vejning':'seneste '+k.length+' vejninger'})</p>`:''}<div class="row"><input id="kg" inputmode="decimal" placeholder="Vægt i kg" aria-label="Vægt i kg"><button class="go" data-a="kg">Gem vægt</button></div><p id="err" role="alert"></p>${S.kg.map((x,i)=>`<div class="li"><span>${nice(x.t)}: <b>${String(x.v).replace('.',',')} kg</b></span><button data-a="delkg" data-i="${i}">Slet</button></div>`).reverse().slice(0,12).join('')}</section>
<section><h2>Træning</h2>${S.log.length?S.log.map((x,i)=>`<div class="li"><span>${nice(x.t)}: <b>${x.k==='gang'?'Gåtur':'Styrke'}</b>${x.r?', '+(x.r===1?'1 runde':x.r+' runder'):''}</span><button data-a="del" data-i="${i}">Slet</button></div>`).reverse().slice(0,30).join(''):'<p>Din første træning eller gåtur kommer til at stå her.</p>'}</section>
<section><h2>Sikkerhedskopi</h2><p>Loggen findes kun på denne telefon.</p><div class="row"><button data-a="export">Gem kopi</button><button data-a="import">Hent kopi</button></div><input id="file" type="file" accept=".json,application/json"></section>`},
};
function workout(){const L=list(),s=S.s;
if(rest!==null){$('top').innerHTML='<h1>Pause</h1><p>Hvil, til du kan tale normalt.</p>';
const n=L[s.i];$('main').innerHTML=`<div class="time" id="t">${rest}</div><p style="text-align:center">Næste: <b>${n.n}</b></p><button class="go big" data-a="skip">Jeg er klar</button>`;return}
if(s.i<0){$('top').innerHTML='<h1>Varm op</h1><p>2 minutter</p>';
$('main').innerHTML=`<p class="do">Gå på stedet, og rul med skuldrene.</p><div class="time" id="t">2:00</div><button data-a="hold" data-sec="120">Start uret</button><button class="go big" data-a="ok">Videre til øvelserne</button><button data-a="quit">Fortryd</button>${STOP}`;return}
const x=L[s.i],hold=x.n.startsWith('Planke')?parseInt(x.w[block()]):0;
$('top').innerHTML=`<p>Runde ${s.r} af ${s.n}, øvelse ${s.i+1} af ${L.length}</p><h1>${x.n}</h1>`;
$('main').innerHTML=`<div><p class="do">${hold?`Hold i ${hold} sekunder`:x.do}</p>${hold?'':`<p>${x.w[block()]}</p>`}</div>${pics(x)}${hold?`<div class="time" id="t">${hold}</div><button data-a="hold" data-sec="${hold}">Start uret</button>`:''}<button class="go big" data-a="ok">Færdig</button><section>${text(x)}</section><p>Stop, mens du stadig kunne tage 2-3 mere.</p><div class="row"><button data-a="pause">Gem, og fortsæt senere</button><button data-a="quit">${s.r>1?'Slut her':'Afbryd'}</button></div>`}
let open=false;
function draw(){clearInterval(timer);open&&S.s?workout():views[tab]();$('nav').hidden=open;$('nav').style.display=open?'none':'';
document.querySelectorAll('nav button').forEach(b=>b.dataset.tab===tab?b.setAttribute('aria-current','page'):b.removeAttribute('aria-current'));}
const go=()=>{draw();scrollTo(0,0)};
let ac;const beep=()=>{try{navigator.vibrate?.(300);const o=ac.createOscillator(),g=ac.createGain();g.gain.value=.15;o.frequency.value=660;o.connect(g).connect(ac.destination);o.start();o.stop(ac.currentTime+.35)}catch{}};
function count(sec,end){clearInterval(timer);const stop=Date.now()+sec*1000,f=()=>{const l=Math.max(0,Math.ceil((stop-Date.now())/1000));if($('t'))$('t').textContent=sec>90?`${Math.floor(l/60)}:${String(l%60).padStart(2,'0')}`:l;if(!l){clearInterval(timer);beep();end?.()}};f();timer=setInterval(f,250)}
const wake=async()=>{try{lock=await navigator.wakeLock?.request('screen')}catch{}};
const finish=r=>{if(r>0)S.log.push({k:'styrke',t:Date.now(),r});S.s=null;open=false;rest=null;lock?.release?.();save();tab='idag';go()};
const A={
start(){ac??=new (window.AudioContext||window.webkitAudioContext)();S.s??={i:-1,r:1,n:one?1:rounds()};one=false;open=true;wake();save();go()},
one(){one=true;A.start()},
ok(){const L=list(),s=S.s;if(s.i<0){s.i=0;save();return go()}
if(++s.i>=L.length){if(s.r>=s.n)return finish(s.n);s.r++;s.i=0}
save();rest=60;go();count(60,A.skip)},
skip(){rest=null;go()},hold(b){count(+b.dataset.sec)},
pause(){open=false;rest=null;lock?.release?.();go()},quit(){finish(S.s.r-1)},
walk(){S.log.push({k:'gang',t:Date.now()});save();draw()},
food(b){const d=day(),i=+b.dataset.i,f=S.food[d]||[];S.food[d]=f.includes(i)?f.filter(x=>x!==i):[...f,i];save();draw()},
again(){S.from=Date.now();S.s=null;save();go()},next(){S.week++;A.again()},prev(){S.week--;A.again()},
kg(){const v=parseFloat($('kg').value.replace(',','.'));if(!(v>30&&v<300)){$('err').textContent='Skriv din vægt i kg, fx 98,5.';return}S.kg.push({t:Date.now(),v:Math.round(v*10)/10});save();draw()},
del(b){S.log.splice(+b.dataset.i,1);save();draw()},delkg(b){S.kg.splice(+b.dataset.i,1);save();draw()},
export(){const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify(S)],{type:'application/json'}));a.download=`traening-${day()}.json`;a.click()},
import(){$('file').click()}};
document.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;if(b.dataset.tab){tab=b.dataset.tab;go()}else A[b.dataset.a]?.(b)});
document.addEventListener('change',async e=>{if(e.target.id!=='file')return;try{const d=JSON.parse(await e.target.files[0].text());
const num=n=>Number.isFinite(n);if(!(d.week>=1&&d.week<=8&&Array.isArray(d.log)&&Array.isArray(d.kg)))throw 0;
if(!confirm('Vil du erstatte loggen på telefonen med kopien?'))return;
S={...fresh(),week:Math.floor(d.week),from:num(d.from)?d.from:0,log:d.log.filter(l=>num(l.t)&&['styrke','gang'].includes(l.k)).map(l=>({k:l.k,t:l.t,...(num(l.r)?{r:l.r}:{})})),kg:d.kg.filter(x=>num(x.t)&&num(x.v)).map(x=>({t:x.t,v:x.v}))};save();draw()}catch{alert('Filen kunne ikke læses.')}});
document.addEventListener('visibilitychange',()=>{if(!document.hidden){if(open)wake();else draw()}});
draw();
if('serviceWorker'in navigator)navigator.serviceWorker.register('sw.js').catch(()=>{});
