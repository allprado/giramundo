// monta a imagem de prévia para compartilhamento (1200 x 630)
import fs from 'fs';import vm from 'vm';import {createRequire} from 'module';const rq=createRequire('/home/claude/map/');
const {feature}=rq('topojson-client');const d3=await import(rq.resolve('d3-geo'));const iso=rq('i18n-iso-countries');
const W='/home/claude/giramundo/app/src/main/assets/www/',c={};vm.createContext(c);for(const f of ['dados.js','avatar.js'])vm.runInContext(fs.readFileSync(W+f,'utf8').replace(/^(const|let) /gm,'var '),c);
const w=JSON.parse(fs.readFileSync('/home/claude/map/node_modules/world-atlas/countries-110m.json')),fc=feature(w,w.objects.countries).features;
const COR={EU:'#9B5DE5',AM:'#FF5D73',AF:'#FFC43D',AS:'#23B98A',OC:'#C3DD32'},CX=600,CY=790,R=450;
const pr=d3.geoOrthographic().rotate([33,26,0]).translate([CX,CY]).scale(R).clipAngle(90).precision(.3),p=d3.geoPath(pr).digits(1);
for(const f of [...fc])if(f.properties.name==='France'&&f.geometry.type==='MultiPolygon'){const g=f.geometry.coordinates.filter(q=>q[0][0][0]<-40);f.geometry.coordinates=f.geometry.coordinates.filter(q=>q[0][0][0]>=-40);fc.push({type:'Feature',id:'328',properties:{name:'Guiana Francesa'},geometry:{type:'MultiPolygon',coordinates:g}})}
const terra=fc.filter(f=>f.properties.name!=='Antarctica').map(f=>{const k=f.id?iso.numericToAlpha2(f.id):'';const o=c.PAISES[k]?c.PAISES[k].o:({GL:'AM',PS:'AS',TW:'AS',EH:'AF',PR:'AM',FK:'AM',NC:'OC'}[k]||(/Somaliland/.test(f.properties.name)?'AF':/Cyprus|Kosovo/.test(f.properties.name)?'EU':''));const d=p(f);return d?`<path d="${d}" fill="${COR[o]||'#D9D2BC'}"/>`:''}).join('');
const L='Giramundo',CL=['#FFD23F','#FF5D73','#C3DD32','#FF9A3C','#5FE3C6','#FFD23F','#FF8AC4','#C3DD32','#FF9A3C'];
const av=(a,cor,ca)=>c.avatarSvg(a,cor,ca);
const A=av({pele:1,cabelo:2,cor:1,cara:1,chapeu:0,extra:0},'#FF7A1A'),B=av({pele:4,cabelo:3,cor:0,cara:1,chapeu:0,extra:1},'#2F5BFF');
const est=Array.from({length:46},(_,i)=>{const r=n=>((Math.sin(i*n+3.1)*43758.5)%1+1)%1;return `<circle cx="${(r(12.9)*1200).toFixed(0)}" cy="${(r(78.2)*400).toFixed(0)}" r="${(.8+r(4.7)*1.3).toFixed(1)}" fill="#FFF9E8" opacity="${(.18+r(9.1)*.4).toFixed(2)}"/>`}).join('');
fs.writeFileSync(process.argv[2],`<!DOCTYPE html><meta charset="utf-8"><style>@font-face{font-family:Lilita;src:url(file://${W}fonts/lilita.woff2)}@font-face{font-family:Nunito;font-weight:900;src:url(file://${W}fonts/nunito900.woff2)}@font-face{font-family:NunitoX;font-weight:900;src:url(file://${W}fonts/nunitoext900.woff2)}
*{margin:0;box-sizing:border-box}body{width:1200px;height:630px;overflow:hidden;position:relative;background:#0F2942}svg.f{position:absolute;inset:0}
h1{position:absolute;top:48px;left:0;width:100%;text-align:center;font:400 134px/1 Lilita;letter-spacing:1px}h2{position:absolute;top:196px;left:0;width:100%;text-align:center;font:900 31px/1.3 Nunito,NunitoX;color:#FFF9E8}
.bb{position:absolute;width:158px;height:158px;top:300px}.bb svg{width:100%;height:100%;display:block;filter:drop-shadow(0 8px 14px rgba(5,20,35,.45))}</style><body>
<svg class="f" width="1200" height="630" viewBox="0 0 1200 630"><defs><radialGradient id="ceu" cx="50%" cy="100%" r="95%"><stop offset="0" stop-color="#1F6E93"/><stop offset=".55" stop-color="#153E5F"/><stop offset="1" stop-color="#0F2942"/></radialGradient><radialGradient id="mar" cx="${CX}" cy="${CY-R*.75}" r="${R*1.2}" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#3CC3DF"/><stop offset="1" stop-color="#1582A6"/></radialGradient></defs>
<rect width="1200" height="630" fill="url(#ceu)"/>${est}<circle cx="${CX}" cy="${CY}" r="${R+22}" fill="#8FE3F5" opacity=".10"/><circle cx="${CX}" cy="${CY}" r="${R+9}" fill="#8FE3F5" opacity=".18"/><circle cx="${CX}" cy="${CY}" r="${R}" fill="url(#mar)"/>
<path d="${p(d3.geoGraticule10())}" fill="none" stroke="#fff" stroke-opacity=".22"/><g stroke="#fff" stroke-width="1.1" stroke-linejoin="round">${terra}</g></svg>
<div class="bb" style="left:118px">${A}</div><div class="bb" style="left:924px">${B}</div>
<svg class="f" width="1200" height="630" viewBox="0 0 1200 630"><path d="M296 352Q600 206 904 352" fill="none" stroke="#FFF9E8" stroke-width="4" stroke-linecap="round" stroke-dasharray="1 13" opacity=".9"/><g transform="translate(600 279) scale(1.35) translate(-32 -20)"><path d="M4 22l10-2 12 1L16 4h7l16 17 16 1c6 .5 6 6 0 6.500l-16 .5L30 38h-6l4-9-14-.500L4 30z" fill="#fff" stroke="#0F2942" stroke-width="2.200" stroke-linejoin="round"/></g></svg>
<h1>${[...L].map((x,i)=>`<span style="color:${CL[i]}">${x}</span>`).join('')}</h1><h2>A volta ao mundo em 194 países</h2></body>`);
