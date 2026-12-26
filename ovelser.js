const W='#fff',F='#8fa8ff',Y='#ffd23f';
const ln=(p,c,w)=>`<polyline points="${p.map(a=>a.join()).join(' ')}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
const bell=([x,y],s=1)=>`<g transform="translate(${x} ${y}) scale(${s})" fill="${Y}"><rect x="-13" y="-2.5" width="26" height="5"/><rect x="-15" y="-9" width="8" height="18" rx="2"/><rect x="7" y="-9" width="8" height="18" rx="2"/></g>`;
const chair=(x,d,y=120)=>ln([[x,y-44],[x,158]],F,4)+ln([[x,y],[x+42*d,y],[x+42*d,158]],F,4);
const arrow=(d)=>`<path d="${d}" fill="none" stroke="${Y}" stroke-width="4" stroke-linecap="round" marker-end="url(#a)"/>`;
// s skulder, h hofte, k knæ, a ankel, t tå, e albue, n hånd, o hoved; f* = den fjerne side
const man=p=>(p.fa?ln([p.s,...p.fa],F,8):'')+(p.fl?ln([p.h,...p.fl],F,10):'')+ln([p.h,p.k,p.a,p.t],W,11)+ln([p.s,p.h],W,17)+`<circle cx="${p.o[0]}" cy="${p.o[1]}" r="11" fill="${W}"/>`+ln([p.s,p.e,p.n],'#1b3aa6',12)+ln([p.s,p.e,p.n],W,8);
const pic=(p,alt)=>`<svg viewBox="0 0 190 172" role="img" aria-label="${alt}"><defs><marker id="a" viewBox="0 0 10 10" refX="5" refY="5" markerWidth="4" markerHeight="4" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" fill="${Y}"/></marker></defs><path d="M8 162H182" stroke="${F}" stroke-width="3"/>${p.pre||''}${man(p)}${p.post||''}</svg>`;
const sit={o:[75,44],s:[72,64],h:[68,111],k:[106,118],a:[102,154],t:[115,157]};
const rowB={o:[130,56],s:[112,66],h:[70,88],k:[66,122],a:[58,154],t:[71,157],fl:[[86,120],[84,154],[96,157]],fa:[[124,88],[130,112]],pre:chair(168,-1,116)};
const row2={...rowB,e:[91,58],n:[93,84],post:bell([93,84])+arrow('M36 100V64')};
const desk=`<path d="M138 95H188V104H182V160H146V104H138z" fill="${F}"/>`;
const X=[
{n:'Rejs dig fra stolen',do:'8 gentagelser',
 w:['Ingen vægt','Ingen vægt','Hold de 10 kg ind mod brystet','Hold de 10 kg ind mod brystet'],
 p:[{...sit,e:[87,82],n:[77,74],pre:chair(44,1)},{o:[103,15],s:[102,34],h:[100,82],k:[104,118],a:[102,154],t:[115,157],e:[115,54],n:[106,44],pre:chair(44,1),post:arrow('M140 100V62')}],
 c:['Sid forrest på stolen','Rejs dig helt op'],
 s:['Stil stolen op ad en væg, så den ikke glider.','Sæt fødderne fladt på gulvet med hoftebredde imellem.','Kryds armene foran brystet, og læn overkroppen lidt frem.','Pres fødderne i gulvet, og rejs dig helt op.','Sæt dig langsomt igen, mens du tæller til 3.'],
 f:'Forsiden af lårene og ballerne.',l:'Skub fra på lårene med hænderne, eller læg en pude på sædet.'},
{n:'Armbøjning mod køkkenbordet',do:'6-8 gentagelser',
 w:['Ingen vægt','Ingen vægt','Ingen vægt','Ingen vægt. Brug en lavere flade, der står helt fast'],
 p:[{o:[120,40],s:[109,56],h:[81,95],k:[61,124],a:[40,153],t:[51,158],e:[127,74],n:[144,91],pre:desk},{o:[143,61],s:[129,74],h:[94,106],k:[67,130],a:[40,153],t:[51,158],e:[119,96],n:[144,91],pre:desk,post:arrow('M92 62L108 78')}],
 c:['Strakte arme, kroppen skrå','Brystet ned mod kanten'],
 s:['Sæt hænderne på bordkanten, lidt bredere end skuldrene.','Gå baglæns, til kroppen er en lige, skrå linje fra hoved til hæl.','Bøj albuerne, og sænk brystet mod bordkanten.','Skub dig væk fra bordet, til armene er strakte igen.'],
 f:'Brystet og bagsiden af overarmene.',l:'Stå tættere på bordet, eller brug en væg i stedet.'},
{n:'Træk vægten op til siden',do:'8 gentagelser med hver arm',
 w:['10 kg','10 kg','10 kg','10 kg, og sænk den over 3 sekunder'],
 p:[{...rowB,e:[111,90],n:[111,114],post:bell([111,114])},row2],
 c:['Lad armen hænge lige ned','Træk albuen op og bagud'],
 s:['Stil dig foran stolen, og støt den ene hånd på sædet.','Bøj let i knæene, og læn dig frem med lige ryg.','Tag vægten i den frie hånd, og lad armen hænge.','Træk albuen op langs siden, til vægten er ved ribbenene.','Sænk den langsomt. Skift arm, når du har lavet alle.'],
 f:'Øverst på ryggen, bag skulderen.',l:'Tag 4-5 gentagelser, eller brug en rygsæk med et par bøger.'},
{n:'Løft hoften fra gulvet',do:'10 gentagelser',
 w:['Ingen vægt','10 kg på hoften, med et håndklæde under','10 kg på hoften, med et håndklæde under','10 kg på hoften. Hold hoften oppe i 3 sekunder'],
 p:[{o:[31,147],s:[50,150],h:[96,150],k:[122,121],a:[134,154],t:[147,157],e:[72,156],n:[93,157]},{o:[31,147],s:[50,149],h:[94,130],k:[125,118],a:[134,154],t:[147,157],e:[72,156],n:[93,157],post:arrow('M92 112V86')}],
 c:['Lig på ryggen, bøjede knæ','Løft hoften'],
 s:['Læg dig på ryggen på et tæppe.','Bøj knæene, og sæt fødderne fladt på gulvet tæt på bagdelen.','Pres hælene i gulvet, og løft hoften, til skuldre, hofte og knæ danner en lige linje.','Knib ballerne sammen i 1 sekund.','Sænk hoften langsomt. Bruger du vægt, så hold fast i den med begge hænder.'],
 f:'Ballerne og bagsiden af lårene.',l:'Løft kun hoften halvt op.'},
{n:'Pres vægten op over hovedet',do:'10 gentagelser med hver arm',
 w:['2 kg','2 kg','2 kg, og sænk den over 3 sekunder','2 kg, eller de 10 kg med begge hænder, hvis 2 kg er let'],
 p:[{...sit,e:[88,84],n:[96,60],pre:chair(44,1),post:bell([96,60],.7)},{...sit,e:[82,42],n:[88,19],pre:chair(44,1),post:bell([88,19],.7)+arrow('M118 58V28')}],
 c:['Vægten ved skulderen','Stræk armen op'],
 s:['Sid på stolen med ret ryg og begge fødder i gulvet.','Hold vægten ud for skulderen med albuen pegende nedad.','Pres vægten op, til armen næsten er strakt.','Sænk den langsomt til skulderen. Skift arm, når du har lavet alle.'],
 f:'Skulderen.',l:'Gør det uden vægt.'},
{n:'Planke på knæene',do:'Hold i 15 sekunder',
 w:['15 sekunder','15 sekunder','20 sekunder','30 sekunder'],
 p:[{o:[142,124],s:[124,131],h:[80,118],k:[80,154],a:[45,156],t:[36,152],e:[124,155],n:[147,157]},{o:[149,122],s:[131,131],h:[86,142],k:[52,154],a:[22,156],t:[13,152],e:[131,155],n:[154,157],post:arrow('M84 98V120')}],
 c:['Underarme og knæ i gulvet','Sænk hoften, og hold'],
 s:['Stil dig på knæ og underarme med albuerne lige under skuldrene.','Gå lidt bagud med knæene.','Sænk hoften, til kroppen er lige fra knæ til hoved.','Spænd maven, som om nogen vil prikke til den. Hold stillingen, og træk vejret roligt.'],
 f:'Maven. Mærker du det i lænden, så løft hoften lidt.',l:'Hold i 5 sekunder, hvil, og gentag 3 gange.'},
{n:'Dødløft med ret ryg',do:'8 gentagelser',from:2,
 w:['','','10 kg','10 kg, og sænk den over 3 sekunder'],
 p:[{o:[97,15],s:[96,34],h:[96,82],k:[98,118],a:[96,154],t:[109,157],e:[101,58],n:[107,82],post:bell([107,82])},{o:[134,55],s:[116,64],h:[74,88],k:[94,118],a:[90,154],t:[103,157],e:[116,88],n:[114,111],post:bell([114,111])+arrow('M60 66H34')}],
 c:['Stå rank med vægten','Skub hoften bagud'],
 s:['Stå med hoftebredde mellem fødderne, og hold vægten foran lårene med begge hænder.','Bøj let i knæene.','Skub bagdelen bagud, som om du lukker en skuffe med den. Overkroppen følger med frem.','Hold ryggen ret, og lad vægten glide tæt ned langs benene til lige under knæene.','Pres hoften frem, og rejs dig op.'],
 f:'Bagsiden af lårene og ballerne, ikke lænden.',l:'Øv den uden vægt, og sænk kun til midt på låret.'}];
