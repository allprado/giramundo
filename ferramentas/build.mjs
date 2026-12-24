import fs from 'fs';
import * as tc from 'topojson-client'; import * as ts from 'topojson-simplify'; import * as tsv from 'topojson-server';
import {geoPath,geoCentroid,geoArea} from 'd3-geo'; import {geoNaturalEarth1} from 'd3-geo';
import { execFileSync } from 'child_process';
let w=JSON.parse(fs.readFileSync('node_modules/world-atlas/countries-50m.json'));
let fc=tc.feature(w,w.objects.countries);
const get=n=>fc.features.find(f=>f.properties.name===n);
// Crimeia: reconhecida pela ONU e pelo Brasil como parte da Ucrânia
const ru=get('Russia'),ua=get('Ukraine');
const isC=p=>{const c=geoCentroid({type:'Polygon',coordinates:p});return c[0]>32&&c[0]<37&&c[1]>44&&c[1]<46.5};
const cr=ru.geometry.coordinates.filter(isC);console.log('crimeia',cr.length);
if(cr.length){ru.geometry.coordinates=ru.geometry.coordinates.filter(p=>!isC(p));
 ua.geometry=ua.geometry.type==='Polygon'?{type:'MultiPolygon',coordinates:[ua.geometry.coordinates,...cr]}:{type:'MultiPolygon',coordinates:[...ua.geometry.coordinates,...cr]};}
fc.features=fc.features.filter(f=>f.properties.name!=='Antarctica');
const iso=(await import('i18n-iso-countries')).default;const DN=new Intl.DisplayNames(['pt-BR'],{type:'region'});
const junta=(a,b)=>{const A=get(a),B=get(b);if(!A||!B)return console.log('sem',a,b);const mp=g=>g.type==='Polygon'?[g.coordinates]:g.coordinates;A.geometry={type:'MultiPolygon',coordinates:[...mp(A.geometry),...mp(B.geometry)]};fc.features=fc.features.filter(f=>f!==B)};
junta('Somalia','Somaliland');junta('Cyprus','N. Cyprus');
const ONU=new Set('AF AL DZ AD AO AG AR AM AU AT AZ BS BH BD BB BY BE BZ BJ BT BO BA BW BR BN BG BF BI CV KH CM CA CF TD CL CN CO KM CG CD CR CI HR CU CY CZ DK DJ DM DO EC EG SV GQ ER EE SZ ET FJ FI FR GA GM GE DE GH GR GD GT GN GW GY HT HN HU IS IN ID IR IQ IE IL IT JM JP JO KZ KE KI KW KG LA LV LB LS LR LY LI LT LU MG MW MY MV ML MT MH MR MU MX FM MD MC MN ME MA MZ MM NA NR NP NL NZ NI NE NG KP MK NO OM PK PW PA PG PY PE PH PL PT QA KR RO RU RW KN LC VC WS SM ST SA SN RS SC SL SG SK SI SB SO ZA SS ES LK SD SR SE CH SY TJ TZ TH TL TG TO TT TN TR TM TV UG UA AE GB US UY UZ VU VE VN YE ZM ZW'.split(' '));
const NOMES={CD:'República Democrática do Congo',CG:'República do Congo',MM:'Mianmar',CZ:'República Tcheca',MK:'Macedônia do Norte',GB:'Reino Unido',PS:'Palestina',CI:'Costa do Marfim',NL:'Países Baixos',SZ:'Essuatíni',KG:'Quirguistão',LA:'Laos',FM:'Micronésia',HK:'Hong Kong',MO:'Macau',IR:'Irã',VN:'Vietnã',KE:'Quênia',YE:'Iêmen',TM:'Turcomenistão',UZ:'Uzbequistão',TJ:'Tadjiquistão',BH:'Bahrein',BY:'Belarus',BF:'Burkina Faso',BA:'Bósnia e Herzegovina'};
let semiso=0;for(const f of fc.features){f.properties.code=f.id?iso.numericToAlpha2(f.id):'';f.properties.km2=geoArea(f)*6371*6371;if(!f.properties.code||(f.properties.code==='AU'&&f.properties.km2<1e6))f.properties.code='_'+(semiso++);f.properties.cen=geoCentroid(f.geometry.type==='MultiPolygon'?{type:'Polygon',coordinates:f.geometry.coordinates.slice().sort((a,b)=>geoArea({type:'Polygon',coordinates:b})-geoArea({type:'Polygon',coordinates:a}))[0]}:f)}

let t=tsv.topology({c:fc},1e5); t=ts.presimplify(t); t=ts.simplify(t,0.025);
fc=tc.feature(t,t.objects.c);
const M={
PT:['Portugal','EU',-8.1,39.6],ES:['Spain','EU',-3.7,40],FR:['France','EU',2.5,46.8],GB:['United Kingdom','EU',-1.6,53.2],DE:['Germany','EU',10.3,51],IT:['Italy','EU',12.5,42.8],GR:['Greece','EU',22,39.4],RU:['Russia','EU',45,57],NL:['Netherlands','EU',5.6,52.7],NO:['Norway','EU',9,61.3],
BR:['Brazil','AM',-53,-10],AR:['Argentina','AM',-65,-35],CL:['Chile','AM',-71,-30],PE:['Peru','AM',-75.5,-9.5],CO:['Colombia','AM',-73,4],BO:['Bolivia','AM',-64.5,-17],MX:['Mexico','AM',-102,23.5],US:['United States of America','AM',-98,39.5],CA:['Canada','AM',-105,57],CU:['Cuba','AM',-78.5,21.8],
EG:['Egypt','AF',29.5,26.5],MA:['Morocco','AF',-6.5,32],ZA:['South Africa','AF',23,-30.5],NG:['Nigeria','AF',8,9.5],KE:['Kenya','AF',37.8,0.6],ET:['Ethiopia','AF',39.5,8.8],TZ:['Tanzania','AF',34.8,-6.3],MG:['Madagascar','AF',46.8,-19.5],SN:['Senegal','AF',-14.7,14.6],AO:['Angola','AF',17.7,-12.4],
CN:['China','AS',103,35],JP:['Japan','AS',138.3,36.5],IN:['India','AS',78.5,22],KR:['South Korea','AS',127.8,36.3],TH:['Thailand','AS',101,15.8],VN:['Vietnam','AS',108,13.8],ID:['Indonesia','AS',113.8,-0.8],NP:['Nepal','AS',84,28.3],IR:['Iran','AS',54,32.5],TR:['Turkey','AS',35,39],
AU:['Australia','OC',134,-25],NZ:['New Zealand','OC',172,-42.5],PG:['Papua New Guinea','OC',144.2,-6.5],FJ:['Fiji','OC',178,-17.8],SB:['Solomon Is.','OC',160,-9.4],VU:['Vanuatu','OC',167,-15.8],WS:['Samoa','OC',-172.2,-13.7],TO:['Tonga','OC',-175,-20.5],SE:['Sweden','EU',15.5,62],CH:['Switzerland','EU',8.2,46.8],IE:['Ireland','EU',-8,53.2],BE:['Belgium','EU',4.6,50.6],PL:['Poland','EU',19.3,52.1],
UY:['Uruguay','AM',-56,-32.8],VE:['Venezuela','AM',-66,7.2],PY:['Paraguay','AM',-58.3,-23.3],EC:['Ecuador','AM',-78.5,-1.4],JM:['Jamaica','AM',-77.3,18.1],
MZ:['Mozambique','AF',37.5,-15.5],CV:['Cabo Verde','AF',-23.7,15.6],GH:['Ghana','AF',-1.2,7.9],TN:['Tunisia','AF',9.4,34.3],NA:['Namibia','AF',17,-22],
SA:['Saudi Arabia','AS',44.5,24],AE:['United Arab Emirates','AS',54.3,23.8],PH:['Philippines','AS',121.5,14.5],KH:['Cambodia','AS',104.9,12.6],MN:['Mongolia','AS',103.5,46.8],
FM:['Micronesia','OC',158.2,6.9],MH:['Marshall Is.','OC',170,8.8],NR:['Nauru','OC',166.9,-.5],TV:['Tuvalu','OC',178.5,-7.8],CK:['Cook Is.','OC',-169.3,-18.6],KI:['Kiribati','OC',173,1.4],PW:['Palau','OC',134.5,7.4]};
const PTN=JSON.parse(fs.readFileSync('nomes.json'));
const proj=geoNaturalEarth1().rotate([-11,0]).fitExtent([[10,10],[1990,1010]],{type:'Sphere'}).precision(.5);
const path=geoPath(proj).digits(1);
const by={};for(const k in M)by[M[k][0]]=k;
const out=[],MUNDO={};const T=5;
for(const f of fc.features){const pr=f.properties,k=pr.code,d=path(f);if(!d)continue;if(by[pr.name]&&by[pr.name]!==k)console.log('CODIGO?',pr.name,k);
 let nome=NOMES[k]||(k[0]!=='_'?DN.of(k):({Kosovo:'Kosovo'}[pr.name]||'Território sem nome no mapa'));if(PTN[k])nome=PTN[k][0];const [x,y]=proj(pr.cen);const alvo=ONU.has(k)&&pr.km2>=2500?1:0;out.push([k,d]);MUNDO[k]=[nome,+x.toFixed(1),+y.toFixed(1),Math.round(pr.km2),alvo]}
console.log('sem geometria:',Object.keys(M).filter(k=>!MUNDO[k]),'alvos',Object.values(MUNDO).filter(m=>m[4]).length,'ONU ausentes',[...ONU].filter(k=>!MUNDO[k]).join(' '));
console.log(Object.entries(MUNDO).map(([k,m])=>k+':'+m[0]+(m[4]?'*':'')).join(' | '));
const Q={};const ler=(f,fn)=>{let c,i=0;for(const l of fs.readFileSync('../giramundo/perguntas/'+f+'.txt','utf8').split('\n')){if(!l.trim())continue;if(l[0]=='@'){c=l.slice(1).trim();i=0;continue}fn(c,i++,l.split('|').map(s=>s.trim()))}};
for(const f of ['europa','america','africa','asia','oceania','novos'])ler(f,(c,i,p)=>{Q[c]=Q[c]||[[],[],[],[],[]];Q[c][Math.floor(i/5)].push(p)});
for(const f of ['extras1','extras2'])ler(f,(c,i,p)=>{Q[c][Math.min(4,Math.floor(i/2))].push(i<10?[...p,1]:p)});
// países restantes: 14 perguntas (a de capital ou continente é gerada) ou 15 quando não há capital sorteável
const RESTO={EU:'AL AD AT BY BA BG HR CY CZ DK EE FI HU IS LV LI LT LU MT MD MC ME MK RO SM RS SK SI UA',AM:'AG BS BB BZ CR DM DO SV GD GT GY HT HN KN LC NI PA SR TT VC',AF:'DZ BJ BW BF BI CM CF TD KM CG CD CI DJ ER GQ SZ GA GM GN GW LS LR LY MW ML MR MU NE RW ST SC SL SO SS SD TG UG ZM ZW',AS:'AF AM AZ BH BD BT BN GE IQ IL JO KZ KP KW KG LA LB MY MV MM OM PK QA SG LK SY TJ TL TM UZ YE'};
const NC={EU:'Europa',AM:'América',AF:'África',AS:'Ásia',OC:'Oceania'},CONTDE={};for(const c in RESTO)for(const k of RESTO[c].split(' '))CONTDE[k]=c;
const {CAPITAIS,CAPITAL_OBVIA}=new Function(fs.readFileSync('../giramundo/app/src/main/assets/www/capitais.js','utf8')+';return{CAPITAIS,CAPITAL_OBVIA}')();
const lug=k=>MUNDO[k]?[MUNDO[k][1],MUNDO[k][2]]:proj([M[k][2],M[k][3]]);
const bruto={};for(const f of ['resto1','resto2','resto3'])ler(f,(c,i,p)=>{(bruto[c]=bruto[c]||[]).push(p)});
for(const k in CONTDE){const b=bruto[k];if(!b||!MUNDO[k])throw k;if(b.length===14){let g;if(CAPITAL_OBVIA.includes(k))g=['Em que continente fica o país?',NC[CONTDE[k]],...Object.values(NC).filter(x=>x!==NC[CONTDE[k]])];
  else{if(!CAPITAIS[k])throw 'cap '+k;const [x,y]=lug(k);g=['Qual é a capital do país?',CAPITAIS[k],...Object.keys(CAPITAIS).filter(o=>o!==k&&CAPITAIS[o]&&!CAPITAL_OBVIA.includes(o)).sort((a,b)=>Math.hypot(lug(a)[0]-x,lug(a)[1]-y)-Math.hypot(lug(b)[0]-x,lug(b)[1]-y)).slice(0,4).map(o=>CAPITAIS[o])]}b.splice(3,0,g)}
 if(b.length!==15)throw 'n '+k;Q[k]=[0,1,2,3,4].map(t=>b.slice(t*3,t*3+3).map((p,i)=>i?p:[...p,1]))}
// 25 perguntas extras por país (5 por tema), geradas por mais.mjs a partir de perguntas/mais
ler('novas',(c,i,p)=>Q[c][Math.floor(i/5)].push(p));for(const k in Q)if(Q[k].some(t=>t.length<8))throw 'novas '+k;
if(Object.keys(bruto).length!==Object.keys(CONTDE).length)throw 'sobra';
const C={};for(const k in CONTDE)C[k]={n:MUNDO[k][0],o:CONTDE[k],x:MUNDO[k][1],y:MUNDO[k][2]};
for(const k in M){const [x,y]=proj([M[k][2],M[k][3]]);C[k]={n:PTN[k][0],o:M[k][1],x:+x.toFixed(1),y:+y.toFixed(1)}}
const www='../giramundo/app/src/main/assets/www/';fs.mkdirSync(www+'flags',{recursive:true});fs.mkdirSync(www+'fonts',{recursive:true});
fs.writeFileSync(www+'dados.js','const MAPA='+JSON.stringify(out)+';\nconst ESFERA='+JSON.stringify(path({type:'Sphere'}))+';\nconst GRADE='+JSON.stringify(path({type:'MultiLineString',coordinates:[-160,-130,-100,-70,-40,-10,20,50,80,110,140,170].map(x=>Array.from({length:35},(_,i)=>[x,-85+i*5])).concat([-60,-30,0,30,60].map(y=>Array.from({length:72},(_,i)=>[-168.9+i*5,y])))}))+';\nconst PAISES='+JSON.stringify(C)+';\n// código: [nome, x, y, área em km², pode ser sorteado no desafio do mapa]\nconst MUNDO='+JSON.stringify(MUNDO)+';\n');
fs.writeFileSync(www+'perguntas.js','// [pergunta, resposta certa, 4 alternativas erradas, 1 se for fácil]; temas: Pontos Turísticos, Geografia, Curiosidades, História, Cultura\nconst PERGUNTAS={\n'+Object.entries(Q).map(([k,v])=>k+':[\n'+v.map(t=>' ['+t.map(q=>JSON.stringify(q)).join(',\n  ')+']').join(',\n')+']').join(',\n')+'};\n');
let fs2=0;
for(const [a,b] of [['lilita-one/files/lilita-one-latin-400-normal','lilita'],['nunito/files/nunito-latin-700-normal','nunito700'],['nunito/files/nunito-latin-900-normal','nunito900'],['nunito/files/nunito-vietnamese-700-normal','nunitovi700'],['nunito/files/nunito-vietnamese-900-normal','nunitovi900'],['nunito/files/nunito-latin-ext-700-normal','nunitoext700'],['nunito/files/nunito-latin-ext-900-normal','nunitoext900']])fs.copyFileSync('node_modules/@fontsource/'+a+'.woff2',www+'fonts/'+b+'.woff2');
fs.writeFileSync('extra_flags.json',JSON.stringify(Object.keys(C)));console.log('flags',fs2);execFileSync('ls',['-la',www],{stdio:'inherit'});
