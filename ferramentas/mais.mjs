// Gera perguntas/novas.txt: 25 por país (5 por tema), sem repetir as já existentes
import fs from 'fs';import {createRequire} from 'module';const rq=createRequire('/tmp/geo/');
const c=rq('/home/claude/map/ld.js'),W=rq('world-countries'),CT=rq('countries-and-timezones');
const P=c.PAISES,Q=JSON.parse(fs.readFileSync('/home/claude/map/base.json')),K=Object.keys(P),by={},a3={};W.forEach(w=>{by[w.cca2]=w;a3[w.cca3]=w.cca2});
const D='/home/claude/giramundo/perguntas/mais/';
export const n=s=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,' ').trim();
const h=s=>{let x=2166136261;for(const ch of s)x=Math.imul(x^ch.charCodeAt(0),16777619);x^=x>>>15;x=Math.imul(x,2246822507);return(x^x>>>13)>>>0};
const mist=(a,s)=>[...a].sort((x,y)=>h(s+x)-h(s+y));
const dist=(a,b)=>{const r=Math.PI/180,[p,l]=by[a].latlng,[q,m]=by[b].latlng;return Math.acos(Math.min(1,Math.sin(p*r)*Math.sin(q*r)+Math.cos(p*r)*Math.cos(q*r)*Math.cos((l-m)*r)))*6371};
// distância real entre costas (50m)
const tc=rq('/home/claude/map/node_modules/topojson-client'),wa=JSON.parse(fs.readFileSync('/home/claude/map/node_modules/world-atlas/countries-50m.json')),PT3={};
for(const f of tc.feature(wa,wa.objects.countries).features){const w=W.find(w=>w.ccn3==f.id);if(!w||!P[w.cca2])continue;const v=[];const g=a=>typeof a[0]=='number'?v.push(a):a.forEach(g);g(f.geometry.coordinates);const q=v.filter((_,i)=>v.length<400||i%Math.ceil(v.length/1500)==0).map(([l,p])=>{const r=Math.PI/180;return[Math.cos(p*r)*Math.cos(l*r),Math.cos(p*r)*Math.sin(l*r),Math.sin(p*r)]});if(!PT3[w.cca2]||PT3[w.cca2].length<q.length)PT3[w.cca2]=q}
const mc={};const costa=(a,b)=>{const z=a+b;if(z in mc)return mc[z];if(!PT3[a]||!PT3[b])return mc[z]=dist(a,b);let m=9;for(const p of PT3[a])for(const q of PT3[b]){const d=(p[0]-q[0])**2+(p[1]-q[1])**2+(p[2]-q[2])**2;if(d<m)m=d}return mc[z]=2*Math.asin(Math.sqrt(m)/2)*6371};
// ---------- textos escritos
const bruto={},pool={};
// núcleo da pergunta: rei combina com rei, batalha com batalha
const GR=[[/^(presidente|ditador|premie|chanceler|quem|primeiro|politico)$/,'pol'],[/^(rei|imperador|sultao|emir|xa|czar|principe|principe-bispo|faraos|farao|grao-duque|grao-mestre|mwami|conde|ultimo|unico|xeque|sultaos)$/,'rei'],[/^(presidenta|primeira-ministra)$/,'pol'],[/^(imperatriz|rainha|princesa|gra-duquesa|imperatriz-viuva)$/,'rai'],[/^(general|marechal|capitao|coronel|almirante|sargento|comandante)$/,'mil'],[/^(lider|rebelde|heroi|revolucionario|guerreiro|nacionalista|ativista|escravizado|cacique|chefe)$/,'heroi'],[/^(massacre|atentado|ataque)$/,'mas'],[/^(revolta|levante|rebeliao|protestos|revolucao|insurreicao)$/,'rev'],[/^(escritor|poeta|dramaturgo|autor|romance)$/,'esc'],[/^(ensopado|sopa|caldo|curry)$/,'sopa'],[/^(arroz|prato)$/,'prato'],[/^(cantor|rapper|musico)$/,'cantor'],[/^(montanha|vulcao|pico)$/,'mont'],[/^(praia|balneario)$/,'praia'],[/^(ilha|ilhas|ilhota|arquipelago|atol)$/,'ilha'],[/^(mesquita|catedral|igreja|basilica|templo|mosteiro)$/,x=>x],[/^(corredor|corredora|velocista|maratonista)$/,'corr']];
const nucleo=q=>{const s=q.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[?",]/g,'').split(' ');const w=s[0]=='quem'?'quem':s[1];for(const [r,g] of GR)if(r.test(w))return typeof g=='string'?g:g(w);return w};
for(const f of ['eu','am','af','as','oc']){let k;for(const l of fs.readFileSync(D+f+'.txt','utf8').split('\n')){if(!l.trim())continue;if(l[0]=='@'){k=l.slice(1).trim();if(bruto[k])console.log('PAIS DUPLO',k);bruto[k]=[];continue}
 const p=l.split('|').map(x=>x.trim());bruto[k].push(p);if(p.length==3&&!/^ano/.test(p[2]))(pool[p[2]]=pool[p[2]]||[]).push([p[1],k,nucleo(p[0])]);else if(p.length!=6&&p.length!=3)console.log('CAMPOS',k,l)}}
const EQV=[['Byrek','Burek'],['Hora','Oro','Oro macedônio'],['Machboos kuwaitiano','Majboos']];
function erradas(k,q,certa,cod){
 if(/^ano/.test(cod)){const m=certa.match(/\d+/)[0],y=+m,s=h(k+q),ds=y>1900?[-12,-7,-4,4,8,13,-17]:[-40,-25,-12,15,30,50];const a=mist(ds.map(d=>y+d).filter(v=>v<=2025),k+q).slice(0,4);return a.map(v=>certa.replace(m,v))}
 const jus=new Set([...(Q[k].flat().map(p=>n(p[1]))),...bruto[k].map(p=>n(p[1])),n(certa)]);
 const c0=(pool[cod]||[]).filter(([r,o])=>o!==k&&!jus.has(n(r)));
 // alternativas do mesmo continente e vizinhança primeiro: mais plausíveis
 if(/^(potencia|pais)$/.test(nucleo(q)))return mist(['Reino Unido','França','Japão','Alemanha','Espanha','Portugal','Holanda','Rússia','Estados Unidos','Itália','Turquia'].filter(x=>!jus.has(n(x))&&!(certa=='União Soviética'&&x=='Rússia')),k+q).slice(0,4);const nq=nucleo(q),eq=EQV.find(e=>e.includes(certa))||[];const cand=c0.filter(([r])=>!eq.includes(r)).map(([r,o,m])=>[r,(300+dist(k,o))*(m==nq?.12:1)*(P[o].o==P[k].o?1:1.8)*(.5+(h(k+q+r)%1000)/600),o]).sort((a,b)=>a[1]-b[1]);
 const out=[],os=new Set(),nn=new Set([n(certa)]);for(const [r,,o] of cand){if(nn.has(n(r))||os.has(o))continue;if([...nn].some(z=>z.includes(n(r))||n(r).includes(z)))continue;nn.add(n(r));os.add(o);out.push(r);if(out.length==4)break}
 return out}
// ---------- geografia e curiosidades geradas
const cid={};for(const l of fs.readFileSync('/home/claude/map/cidades.txt','utf8').trim().split('\n')){const i=l.indexOf(' ');cid[l.slice(0,i)]=l.slice(i+1).split(',')}
const area={};for(const k of K)area[k]=by[k].area;Object.assign(area,{RU:17098000,FR:551000});
const fr={};for(const k of K)fr[k]=by[k].borders.map(b=>a3[b]).filter(b=>P[b]);
const nome=k=>P[k].n,cap=k=>c.CAPITAIS[k];
const viz=(k,f)=>K.filter(o=>o!==k&&f(o)).sort((a,b)=>dist(k,a)-dist(k,b));
const semN=new Set('IL JO EG SY LB RS AL MK ME MA DZ MR FR ES NL DK GB KP KR CY AM AZ'.split(' '));
const EQ=new Set('EC CO BR ST GA CG CD UG KE SO ID MV KI GQ'.split(' ')),MER=new Set('GB FR ES DZ ML BF GH TG FJ RU NZ US KI TV WS TO'.split(' '));
const fmt=v=>v>=1e6?(v/1e6).toFixed(1).replace('.',',').replace(',0','')+(v>=2e6?' milhões de km²':' milhão de km²'):v>=1e4?Math.round(v/1000)+' mil km²':v>=1000?(Math.round(v/100)/10).toString().replace('.',',')+' mil km²':v<5?String(+v.toFixed(v<1?2:1)).replace('.',',')+' km²':Math.round(v)+' km²';
const TZ={US:'America/New_York',RU:'Europe/Moscow',CA:'America/Toronto',AU:'Australia/Sydney',MX:'America/Mexico_City',ID:'Asia/Jakarta',KZ:'Asia/Almaty',MN:'Asia/Ulaanbaatar',CD:'Africa/Kinshasa',CL:'America/Santiago',PT:'Europe/Lisbon',ES:'Europe/Madrid',EC:'America/Guayaquil',KI:'Pacific/Tarawa',FM:'Pacific/Pohnpei',PG:'Pacific/Port_Moresby',NZ:'Pacific/Auckland',CN:'Asia/Shanghai',AR:'America/Argentina/Buenos_Aires',UA:'Europe/Kiev',CY:'Asia/Nicosia',DE:'Europe/Berlin',MY:'Asia/Kuala_Lumpur',MH:'Pacific/Majuro',UZ:'Asia/Tashkent',FR:'Europe/Paris'};
const hora=k=>{const z=TZ[k]||CT.getCountry(k).timezones[0],d=new Date('2026-07-15T15:00:00Z');const s=new Intl.DateTimeFormat('en-GB',{timeZone:z,hour:'2-digit',minute:'2-digit',day:'numeric',hour12:false}).formatToParts(d);const g=t=>+s.find(x=>x.type==t).value;return[g('hour')%24,g('minute'),g('day')]};
const hs=([H,m,d])=>H+'h'+(m?String(m).padStart(2,'0'):'')+(d>15?' do dia seguinte':'');
const MO={EUR:'Euro',XCD:'Dólar',XOF:'Franco',XAF:'Franco'};const gen1=['Dólar','Euro','Peso','Libra','Franco','Coroa','Dinar','Rupia','Xelim'];
const cur=k=>{const u=Object.keys(by[k].currencies||{})[0];if(!u)return;if(MO[u])return MO[u];const s=new Intl.DisplayNames('pt-BR',{type:'currency'}).of(u);return s.split(' ')[0]};
const MOEDA={IL:'Shekel',MX:'Peso',TW:null,TJ:'Somoni',TL:'Dólar',HR:'Euro',BG:'Euro',SV:'Dólar',ZW:null,LT:'Euro',PA:null,CU:'Peso',BY:'Rublo',CV:'Escudo',ST:'Dobra',MR:'Ouguiya',ZM:'Kwacha',MW:'Kwacha',GH:'Cedi',MZ:'Metical',KH:'Riel',VN:'Dong',SL:'Leone',BT:'Ngultrum',LS:'Loti',SZ:'Lilangeni',NA:'Dólar',PE:'Sol',CR:'Colón',VE:'Bolívar',CK:'Dólar',KI:'Dólar',TV:'Dólar',NR:'Dólar',PW:'Dólar',FM:'Dólar',MH:'Dólar',EC:'Dólar',BA:'Marco conversível',CZ:'Coroa',KP:'Won',KR:'Won',AF:'Afegane',GQ:'Franco',CD:'Franco',CH:'Franco',LI:'Franco'};
const moeda=k=>k in MOEDA?MOEDA[k]:cur(k);
const TM=[...new Set(K.map(moeda).filter(Boolean))];
const s2=v=>+v.toPrecision(2);const vezes=v=>v>=1e6?String(s2(v/1e6)).replace('.',',')+(v>=2e6?' milhões de vezes':' milhão de vezes'):v>=1000?String(s2(v)/1000).replace('.',',')+' mil vezes':v>=100?s2(v)+' vezes':v<10?String(Math.round(v*2)/2).replace('.',',')+' vezes':Math.round(v)+' vezes';
const geo={
 cidade(k,ja){const r=cid[k].find(x=>!ja.has(n(x)));if(!r)return;const o=mist(viz(k,o=>P[o].o==P[k].o).slice(0,14),k+'c').map(o=>cid[o][h(k+o)%2]).filter(x=>!cid[k].includes(x));return['Qual destas cidades ou vilas fica no país?',r,...o.slice(0,4)]},
 front(k,ja){const f=mist(fr[k],k).filter(x=>!ja.has(n(nome(x))));if(!f.length)return;const o=mist(viz(k,o=>!by[k].borders.includes(by[o].cca3)&&P[o].o==P[k].o).slice(0,9),k+'f');if(o.length<4)return;return['Com qual destes países o país faz fronteira?',nome(f[0]),...o.slice(0,4).map(nome)]},
 nfront(k,ja){if(fr[k].length<4)return;const o=mist(viz(k,o=>!by[k].borders.includes(by[o].cca3)&&P[o].o==P[k].o).slice(1,7),k+'n').find(x=>!ja.has(n(nome(x))));return o&&['Com qual destes países o país NÃO faz fronteira?',nome(o),...mist(fr[k],k+'nn').slice(0,4).map(nome)]},
 perto(k,ja){if(fr[k].length||k=='NZ')return;const v=viz(k,()=>1).slice(0,45).sort((a,b)=>costa(k,a)-costa(k,b)),r=v.find(x=>!ja.has(n(nome(x))));const o=v.filter(x=>costa(k,x)>1.5*costa(k,r)+40).slice(0,8);return['Qual destes países fica mais perto?',nome(r),...mist(o,k).slice(0,4).map(nome)]},
 capital(k,ja){if(!cap(k)||!W.find(w=>w.cca2==k))return;const v=viz(k,o=>cap(o)&&!c.CAPITAL_OBVIA.includes(o)&&dcap(k,o)).sort((a,b)=>dcap(k,a)-dcap(k,b)),r=v[0];if(ja.has(n(cap(r))))return;const o=v.filter(x=>dcap(k,x)>1.5*dcap(k,r)+80).slice(0,9);return['Qual destas capitais fica mais perto da capital do país?',cap(r),...mist(o,k).slice(0,4).map(cap)]},
 longe(k,ja){const v=viz(k,o=>cap(o)&&dcap(k,o)).sort((a,b)=>dcap(k,b)-dcap(k,a));const r=mist(v.slice(0,40),k+'l').find(x=>!ja.has(n(cap(x))));const o=v.filter(x=>dcap(k,x)<.6*dcap(k,r)&&P[x].o!==P[r].o);return['Qual destas capitais fica mais longe da capital do país?',cap(r),...mist(o,k+'l').slice(0,4).map(cap)]},
 maior(k,ja){const a=viz(k,o=>area[o]>1.35*area[k]&&!ja.has(n(nome(o)))).slice(0,7),b=viz(k,o=>area[o]<.75*area[k]).slice(0,9);if(!a.length||b.length<4)return;return['Qual destes países tem área maior que a deste?',nome(mist(a,k)[0]),...mist(b,k).slice(0,4).map(nome)]},
 menor(k,ja){const a=viz(k,o=>area[o]<.7*area[k]&&!ja.has(n(nome(o)))).slice(0,7),b=viz(k,o=>area[o]>1.35*area[k]).slice(0,9);if(!a.length||b.length<4)return;return['Qual destes países tem área menor que a deste?',nome(mist(a,k)[0]),...mist(b,k).slice(0,4).map(nome)]},
 igual(k,ja){const R=o=>Math.abs(Math.log(area[o]/area[k]));const a=K.filter(o=>o!==k&&!ja.has(n(nome(o)))).sort((x,y)=>R(x)-R(y))[0];if(R(a)>.12)return;const o=mist(viz(k,o=>R(o)>.8).slice(0,16),k+'i').slice(0,4);return['Que país tem quase o mesmo tamanho deste?',nome(a),...o.map(nome)]},
 area(k,ja){if(['CY','SO','IL','MA','UA','SD','RU','CN','IN','PK'].includes(k))return;const v=area[k],e=h(k+'a')%3,f=[[.1,.33,3,9],[.05,.2,.5,4],[.3,2.5,7,20]][e];const s=[v,...f.map(x=>v*x)].map(fmt);if(ja.has(n(s[0])))return;return['Qual é a área aproximada do país?',...s]},
 hemi(k){if(EQ.has(k)||MER.has(k))return;const [a,b]=by[k].latlng;const O=['Norte e Leste','Norte e Oeste','Sul e Leste','Sul e Oeste'],r=(a<0?2:0)+(b<0?1:0);return['Em que hemisférios fica o país?',O[r],...O.filter((_,i)=>i!==r),'Nos quatro']},
 conta(k,ja){if(semN.has(k)||fr[k].length!==by[k].borders.length||fr[k].length<2)return;const m=fr[k].length;return['Com quantos países ele faz fronteira por terra?',''+m,...mist([m-2,m-1,m+1,m+2,m+3,m+4].filter(x=>x>0),k).slice(0,4).map(String)]}};
const all=rq('all-the-cities'),CC={};for(const x of all)if(x.featureCode=='PPLC')CC[x.country]=x.loc.coordinates;Object.assign(CC,{BO:[-65.26,-19.03],ZA:CC.ZA,LK:[79.86,6.93],SZ:[31.13,-26.31],TZ:[35.74,-6.17],BJ:[2.6,6.5],CI:[-5.28,6.82],BI:[29.92,-3.43]});
function dcap(a,b){if(!CC[a]||!CC[b])return 0;const r=Math.PI/180,[l,p]=CC[a],[m,q]=CC[b];return Math.acos(Math.min(1,Math.sin(p*r)*Math.sin(q*r)+Math.cos(p*r)*Math.cos(q*r)*Math.cos((l-m)*r)))*6371}
const cu={
 moeda(k,ja){const m=moeda(k);if(!m||ja.has(n(m)))return;const g=gen1.includes(m)?gen1:mist(TM.filter(x=>!gen1.includes(x)&&x!==m),k).slice(0,3).concat(['Dinar','Peso']);return['Que moeda se usa no país?',m,...mist(g.filter(x=>x!==m&&!(x=='Dólar'||x=='Euro')||(g===gen1&&x!==m)),k+'m').slice(0,4)]},
 hora(k){if(k=='BR')return;const t=hora(k);const o=mist([-7,-5,-3,-2,2,3,4,6,9],k+'h').map(d=>{let x=t[2]*24+t[0]+d;return[x%24,t[1],Math.floor(x/24)]}).filter(x=>x[2]>=15&&x[0]!==t[0]).map(hs);return['Em julho, quando é meio-dia em Brasília, que horas são na capital do país?',hs(t),...new Set(o)].slice(0,6)},
 cabe(k,ja){const v=8510000/area[k];if(k=='BR'||v<1.8)return;const f=v<12?[2,3.5,6,10]:[[.1,.4,3,10],[.25,.5,2.5,6],[.08,.3,4,20]][h(k)%3];const s=[v,...f.map(x=>v*x)].map(vezes);return['Quantas vezes o país caberia dentro do Brasil, aproximadamente?',...s]},
 net(k){const t=by[k].tld.find(x=>/^\.[a-z]{2}$/.test(x));const T=K.map(o=>by[o].tld.find(x=>/^\.[a-z]{2}$/.test(x))).filter(x=>x&&x!==t);const o=mist(T.filter(x=>x[1]==t[1]||x[2]==t[2]),k);return['Que final têm os endereços de internet do país?',t,...o.concat(mist(T,k)).filter((x,i,a)=>a.indexOf(x)==i).slice(0,4)]},
 fone(k){const f=o=>{const i=by[o].idd;return i.root+(i.suffixes.length==1?i.suffixes[0]:'')};const t=f(k);if(t=='+1'||k=='BR'&&0)return;const T=[...new Set(K.map(f))].filter(x=>x!==t&&x!='+1'&&x.length==t.length);return['Que código se disca para ligar para o país do exterior?',t,...mist(T,k).slice(0,4)]}};
// ---------- junta
const N={},avis=[];
for(const k of K){const b=bruto[k];if(!b){console.log('FALTA',k);continue}
 const velhas=Q[k].flat(),ja=new Map(velhas.map(p=>[n(p[1]),p[0]])),tudo=n(velhas.map(p=>p[0]).join(' | '));
 const f=b.map(([q,a,...r])=>[q,a,...(r.length==4?r:erradas(k,q,a,r[0]))]);
 for(const p of f){const m=ja.get(n(p[1]));if(m)avis.push(`SAME ${k} «${p[1]}» | ${m} | ${p[0]}`);ja.set(n(p[1]),p[0])}
 const textos=new Set([...velhas,...f].map(p=>n(p[0])));
 const pega=(F,ord,q)=>{const o=[];for(const g of ord){if(o.length==q)break;const p=F[g](k,ja);if(!p||textos.has(n(p[0])))continue;textos.add(n(p[0]));if(p.length!=6||new Set(p.slice(1).map(n)).size!=5&&g!='net'&&g!='fone'){avis.push('GER '+k+' '+g+' '+p.join('|'));continue}o.push(p);ja.set(n(p[1]),p[0])}return o};
 const e=mist(['maior','menor','igual','area','hemi','conta'],k).filter(g=>!(g=='area'&&/ area /.test(tudo))&&!(g=='conta'&&/quantos paises/.test(tudo))&&!(g=='hemi'&&/hemisferio/.test(tudo)));
 const x=h(k+'z')%2?['front','nfront']:['nfront','front'];
 let ge=pega(geo,['cidade',...x.slice(0,1),'perto'],2);if(ge.length<2)ge=ge.concat(pega(geo,[x[1]],2-ge.length));
 ge=ge.concat(pega(geo,['capital'],1));ge=ge.concat(pega(geo,e,5-ge.length));if(ge.length<5)ge=ge.concat(pega(geo,x.filter(g=>!ge.some(p=>g=='nfront'?/NÃO/.test(p[0]):/o país faz/.test(p[0]))).concat(['perto','longe']),5-ge.length));if(ge.length<5)
 if(k=='NR'&&ge.length<5)ge.push(['A que distância da linha do Equador fica a ilha?','Cerca de 60 km','Cerca de 5 km','Cerca de 600 km','Cerca de 2 mil km','Cerca de 6 mil km']);
 const oc=mist(['moeda','hora','cabe'],k).concat(['net','fone']).filter(g=>!(g=='moeda'&&/ moeda |dinheiro/.test(' '+tudo+' '+n(b.map(p=>p[0]).join(' '))+' '))&&!(g=='net'&&/dominio|internet/.test(tudo)));
 const cg=pega(cu,oc,3);
 N[k]=[f.slice(0,5),ge,[...f.slice(5,7),...cg],f.slice(7,12),f.slice(12,17)];
 N[k].forEach((t,i)=>{if(t.length!=5)avis.push('QTD '+k+' '+i+' '+t.length);for(const p of t){if(p.length!=6||p.some(x=>!x))avis.push('OPC '+k+' '+p.join('|'));
  if(new Set(p.slice(1).map(x=>x.toLowerCase())).size!=5)avis.push('DUP '+k+' '+p.join('|'));const a=n(p[1]);if(a.length>3&&(' '+n(p[0])+' ').includes(' '+a+' '))avis.push('LEAK '+k+' '+p[0]+' '+p[1]);
  if(p[0].length>105)avis.push('LONG '+p[0]);if(Math.max(...p.slice(1).map(x=>x.length))>46)avis.push('OPLONG '+k+' '+p.join('|'))}});
 const qs=new Set(velhas.map(p=>n(p[0])));for(const p of N[k].flat()){if(qs.has(n(p[0])))avis.push('TEXTO '+k+' '+p[0]);qs.add(n(p[0]))}
 // perguntas parecidas dentro do país (antigas x novas)
 const sw=new Set('que qual quais de da do das dos o a os as e em no na nos nas um uma pais foi e por para com fica ficam se sao tem ao seu sua mais dele ano quem primeiro primeira capital anos cidade ilha destes'.split(' '));
 const w=p=>new Set(n(p[0]).split(' ').filter(x=>x.length>3&&!sw.has(x)).map(x=>x.slice(0,6)));
 const nv=[...N[k][0],...f.slice(5)];const V=velhas.map(p=>[p,w(p)]);nv.forEach((p,i)=>{const A=w(p);for(const [q,B] of V.concat(nv.slice(0,i).map(z=>[z,w(z)]))){const I=[...A].filter(x=>B.has(x)).length;if(I>=3||(I>=2&&I/Math.min(A.size,B.size)>=.6))avis.push(`PAREC ${k} | ${q[0]} [${q[1]}] | ${p[0]} [${p[1]}]`)}});
}
fs.writeFileSync('/home/claude/map/novas.json',JSON.stringify(N));fs.writeFileSync('/home/claude/giramundo/perguntas/novas.txt',K.map(k=>'@'+k+'\n'+N[k].flat().map(p=>p.join('|')).join('\n')).join('\n')+'\n');fs.writeFileSync('/tmp/avisos.txt',avis.join('\n'));
const ct={};avis.forEach(a=>{const t=a.split(' ')[0];ct[t]=(ct[t]||0)+1});console.log(Object.keys(N).length,Object.values(N).flat(2).length,ct);
