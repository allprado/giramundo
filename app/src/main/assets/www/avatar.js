// Avatares desenhados em SVG, montados por partes
const PELE=['#FFDDBF','#F6C29A','#E0A070','#B9763F','#8A5230','#5B3420'];
const CORCAB=['#2A1B17','#6B3E22','#C4752B','#F2C14E','#C0392B','#9B5DE5','#2BC2B0','#E9E4DC'];
const PARTES=[
 {k:'pele',t:'Rosto',n:6},{k:'cabelo',t:'Cabelo',n:7},{k:'cor',t:'Cor',n:8},{k:'cara',t:'Expressão',n:5},{k:'chapeu',t:'Chapéu',n:8},{k:'extra',t:'Extras',n:6}];
const L='#17324D';
function cabeloSvg(e,c,chapeu){
 const s=`fill="${c}" stroke="${L}" stroke-width="2" stroke-linejoin="round"`;
 const curto=`<path d="M25 50C20 18 80 18 75 50C71 39 62 36 50 36C38 36 29 39 25 50Z" ${s}/>`;
 const tras=['','',`<path d="M19 52C15 10 85 10 81 52L84 84H16Z" ${s}/>`,`<circle cx="50" cy="40" r="33" ${s}/>`,chapeu?'':`<circle cx="50" cy="15" r="10" ${s}/>`,'',`<circle cx="17" cy="56" r="10" ${s}/><circle cx="83" cy="56" r="10" ${s}/>`][e];
 const frente=['',curto,`<path d="M25 50C22 18 78 18 75 50C68 40 56 42 45 33C40 41 30 41 25 50Z" ${s}/>`,`<path d="M26 47C22 18 78 18 74 47Q70 36 62 40Q56 32 50 38Q44 32 38 40Q30 36 26 47Z" ${s}/>`,curto,chapeu?'':`<path d="M40 33L36 12L45 20L50 5L55 20L64 12L60 33Q50 29 40 33Z" ${s}/>`,`<path d="M25 50C20 18 80 18 75 50C70 40 58 40 50 30C42 40 30 40 25 50Z" ${s}/>`][e];
 return [tras,frente];
}
function caraSvg(e){
 const o=(x,y)=>`<ellipse cx="${x}" cy="${y||52}" rx="3" ry="4" fill="${L}"/><circle cx="${x+1}" cy="${(y||52)-1.5}" r="1" fill="#fff"/>`;
 const a=`fill="none" stroke="${L}" stroke-width="2.4" stroke-linecap="round"`;
 return [
  o(40)+o(60)+`<path d="M41 62Q50 70 59 62" ${a}/>`,
  `<path d="M36 53Q40 47 44 53M56 53Q60 47 64 53" ${a}/><path d="M39 60H61Q59 73 50 73Q41 73 39 60Z" fill="#8E1F3B" stroke="${L}" stroke-width="2"/><path d="M42 61.500H58V64H42Z" fill="#fff"/>`,
  o(40)+`<path d="M56 53Q60 49 65 53M42 63Q52 70 59 61" ${a}/>`,
  `<circle cx="40" cy="51" r="6" fill="#fff" stroke="${L}" stroke-width="1.800"/><circle cx="60" cy="51" r="6" fill="#fff" stroke="${L}" stroke-width="1.800"/><circle cx="40" cy="51" r="2.500" fill="${L}"/><circle cx="60" cy="51" r="2.500" fill="${L}"/><ellipse cx="50" cy="66" rx="4" ry="5" fill="#8E1F3B" stroke="${L}" stroke-width="2"/>`,
  o(40)+o(60)+`<path d="M35 46L44 47M56 47L65 44M42 65Q53 67 59 60" ${a}/>`,
  o(40)+o(60)+`<path d="M42 68Q50 60 58 68M35 47L43 44M65 47L57 44" ${a}/><path d="M66 57q4 6 0 8q-4-2 0-8z" fill="#59C7F5"/>`
 ][e];
}
function chapeuSvg(e){
 const s=`stroke="${L}" stroke-width="2" stroke-linejoin="round"`;
 return ['',
 `<path d="M30 33C30 8 42 14 50 14C58 14 70 8 70 33Z" fill="#C98B4B" ${s}/><path d="M30 28H70V34H30Z" fill="#7A4A22"/><ellipse cx="50" cy="35" rx="37" ry="6" fill="#C98B4B" ${s}/>`,
 `<path d="M25 37C24 8 76 8 75 37Z" fill="#E63950" ${s}/><path d="M50 37C66 30 88 34 92 41C78 42 64 42 50 40Z" fill="#B3243A" ${s}/><circle cx="50" cy="15" r="3" fill="#fff"/>`,
 `<path d="M27 35L23 10L37 21L50 5L63 21L77 10L73 35Z" fill="#FFC93C" ${s}/><circle cx="50" cy="27" r="3.500" fill="#E63950"/><circle cx="36" cy="28" r="2.500" fill="#2FA8E0"/><circle cx="64" cy="28" r="2.500" fill="#2FA8E0"/>`,
 `<path d="M24 38C22 6 78 6 76 38Z" fill="#2BB3A3" ${s}/><path d="M22 32H78V41H22Z" fill="#fff" ${s}/><circle cx="50" cy="9" r="7" fill="#fff" ${s}/>`,
 `<path d="M20 33C14 12 72 6 82 24C86 32 70 35 50 35C36 35 24 38 20 33Z" fill="#7A3FC4" ${s}/><path d="M50 13L52 7" ${s}/>`,
 `<path d="M22 52C16 10 84 10 78 52" fill="none" stroke="${L}" stroke-width="9"/><path d="M22 52C16 10 84 10 78 52" fill="none" stroke="#FF5D73" stroke-width="5"/><rect x="15" y="44" width="12" height="20" rx="6" fill="#FF5D73" ${s}/><rect x="73" y="44" width="12" height="20" rx="6" fill="#FF5D73" ${s}/>`,
 `<path d="M34 35L50 2L66 35Q50 40 34 35Z" fill="#FF5DA2" ${s}/><circle cx="50" cy="4" r="5" fill="#FFC93C" ${s}/><circle cx="46" cy="22" r="2.500" fill="#fff"/><circle cx="55" cy="28" r="2.500" fill="#fff"/>`][e];
}
function extraSvg(e,c){
 const s=`stroke="${L}" stroke-width="2.400"`;
 return ['',
 `<circle cx="40" cy="52" r="8.500" fill="#ffffff55" ${s}/><circle cx="60" cy="52" r="8.500" fill="#ffffff55" ${s}/><path d="M48.500 51h3" ${s}/>`,
 `<path d="M30 46H49V52Q48 60 40 60Q31 60 30 52ZM51 46H70V52Q69 60 60 60Q52 60 51 52ZM48 48H52" fill="${L}" ${s}/><path d="M34 49l5 0" stroke="#fff" stroke-width="2"/>`,
 `<path d="M50 60C44 55 36 58 35 63C42 65 48 64 50 61C52 64 58 65 65 63C64 58 56 55 50 60Z" fill="${c}" stroke="${L}" stroke-width="1.500"/>`,
 `<path d="M26 54C27 86 73 86 74 54C70 62 62 58 50 58.500C38 58 30 62 26 54ZM41 64Q50 60 59 64Q50 72 41 64Z" fill="${c}" fill-rule="evenodd" stroke="${L}" stroke-width="1.500"/>`,
 `<g fill="#C0562F" opacity=".7"><circle cx="34" cy="59" r="1.300"/><circle cx="38" cy="61" r="1.300"/><circle cx="33" cy="63" r="1.300"/><circle cx="66" cy="59" r="1.300"/><circle cx="62" cy="61" r="1.300"/><circle cx="67" cy="63" r="1.300"/></g>`][e];
}
let _uid=0;
function avatarSvg(a,fundo,cara){
 const [t,f]=cabeloSvg(a.cabelo,CORCAB[a.cor],a.chapeu&&a.chapeu!==6),p=PELE[a.pele],s=`stroke="${L}" stroke-width="2"`,id='av'+(++_uid);
 const boca=caraSvg(cara==null?a.cara:cara);
 return `<svg class="av" viewBox="0 0 100 100" aria-hidden="true"><defs><clipPath id="${id}"><circle cx="50" cy="50" r="48"/></clipPath></defs><circle cx="50" cy="50" r="48" fill="${fundo}"/><g clip-path="url(#${id})">${t}<path d="M14 102C14 82 34 80 50 80C66 80 86 82 86 102Z" fill="#fff" ${s}/><path d="M42 70H58V82Q50 88 42 82Z" fill="${p}" ${s}/><circle cx="26" cy="54" r="5" fill="${p}" ${s}/><circle cx="74" cy="54" r="5" fill="${p}" ${s}/><ellipse cx="50" cy="51" rx="25" ry="27" fill="${p}" ${s}/><circle cx="33" cy="61" r="4" fill="#FF6B6B" opacity=".3"/><circle cx="67" cy="61" r="4" fill="#FF6B6B" opacity=".3"/>${a.extra===4?extraSvg(4,CORCAB[a.cor]):''}${boca}${a.extra!==4?extraSvg(a.extra,CORCAB[a.cor]):''}${f}${chapeuSvg(a.chapeu)}</g><circle cx="50" cy="50" r="47.500" fill="none" stroke="#fff" stroke-width="4"/></svg>`;
}
const avatarAleatorio=()=>{const a={};for(const p of PARTES)a[p.k]=Math.floor(Math.random()*p.n);return a};
