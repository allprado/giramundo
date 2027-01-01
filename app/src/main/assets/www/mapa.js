// Mapa interativo em canvas: arrastar, pinça, toque
const CONT={EU:{n:'Europa',c:'#9B5DE5',v:[1035,215,4.300]},AM:{n:'América',c:'#FF5D73',v:[545,470,1.500]},AF:{n:'África',c:'#FFC43D',v:[1055,520,2.200]},AS:{n:'Ásia',c:'#23B98A',v:[1420,340,2.100]},OC:{n:'Oceania',c:'#C3DD32',v:[1700,600,2.300]}};
const W=2000,H=1020;
const Mapa=(()=>{
 const cv=document.getElementById('mapa'),g=cv.getContext('2d'),box=document.getElementById('mapaBox');
 const esfera=new Path2D(ESFERA),grade=new Path2D(GRADE),gelo=new Path2D(ANTARTICA); // a Antártica é só desenho: não entra nas listas nem recebe toque
 const terra=new Path2D(),paises={},todos={};
 for(const [k,d] of MAPA){todos[k]=new Path2D(d);if(PAISES[k])paises[k]=todos[k];else terra.addPath(todos[k])}
 const ordemPinos=Object.keys(PAISES).sort((a,b)=>(MUNDO[b]?MUNDO[b][3]:0)-(MUNDO[a]?MUNDO[a][3]:0));
 const porArea=Object.keys(todos).sort((a,b)=>MUNDO[a][3]-MUNDO[b][3]);
 let marcas=null,rotulos=null,visiveis=[]; // desafio do mapa: sem cores de continente, listas ou bandeiras
 const bandeiras={};
 let vw=0,vh=0,dpr=1,x=W/2,y=H/2,z=1,base=null,suja=true,estado=()=>0,ativo=false,aoTocar=null,destaque=null,quadro=0,nitidoEm=0,rem=16;
 const prontas=Promise.all(Object.keys(PAISES).map(k=>new Promise(ok=>{const im=new Image();im.onload=()=>{const c=document.createElement('canvas');c.width=c.height=96;const q=c.getContext('2d');q.beginPath();q.arc(48,48,48,0,7);q.clip();q.drawImage(im,-16,0,128,96);bandeiras[k]=c;ok()};im.onerror=ok;im.src=window.FLAGS?FLAGS[k]:'flags/'+k+'.webp'})));
 const esc=()=>vw/W*1.0*z;
 function pintar(q,f){f=f||1;
  q.fillStyle='#38C1DC';q.fill(esfera);q.strokeStyle='rgba(255,255,255,.28)';q.lineWidth=1.200*f;q.stroke(grade);
  q.lineJoin='round';q.save();q.clip(esfera);q.strokeStyle='rgba(9,92,120,.35)';q.lineWidth=5*f;q.stroke(gelo);q.fillStyle='#F7FCFF';q.fill(gelo);q.strokeStyle='#A9CFE0';q.lineWidth=1.100*f;q.stroke(gelo);q.restore();
  q.fillStyle='#5E93AC';q.font='34px Lilita, Nunito, sans-serif';q.textAlign='center';q.textBaseline='middle';q.fillText('Antártica',1040,972);
  q.strokeStyle='rgba(9,92,120,.35)';q.lineWidth=5*f;q.stroke(terra);for(const k in paises)q.stroke(paises[k]);
  if(marcas){for(const k in todos){q.fillStyle=marcas[k]||'#FFE08A';q.fill(todos[k]);q.strokeStyle='#A9791F';q.lineWidth=1.100*f;q.stroke(todos[k])}return}
  q.fillStyle='#F4EBD0';q.fill(terra);q.strokeStyle='#CDBE94';q.lineWidth=.8*f;q.stroke(terra);
  for(const k in paises){const e=estado(k);q.fillStyle=e?'#F4EBD0':CONT[PAISES[k].o].c;q.fill(paises[k]);q.strokeStyle=e?'#CDBE94':'#fff';q.lineWidth=(e?.8:1.300)*f;q.stroke(paises[k])}
 }
 function refazer(){if(!base){base=document.createElement('canvas');base.width=2400;base.height=1224}const q=base.getContext('2d');q.setTransform(1,0,0,1,0,0);q.clearRect(0,0,2400,1224);q.setTransform(1.2,0,0,1.2,0,0);pintar(q);suja=false}
 function limitar(){z=Math.max(1,Math.min(26,z));const e=esc(),mx=vw/2/e,my=vh/2/e;x=2*mx>=W?W/2:Math.max(mx,Math.min(W-mx,x));y=2*my>=H?H/2:Math.max(my,Math.min(H-my,y))}
 const raio=()=>rem*Math.min(1.500,.72*Math.pow(z,.42));
 function desenhar(nitido){
  if(!vw)return;if(suja)refazer();const e=esc()*dpr,ox=vw*dpr/2-x*e,oy=vh*dpr/2-y*e;
  g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,cv.width,cv.height);
  if(nitido){g.setTransform(e,0,0,e,ox,oy);pintar(g,Math.pow(z,-.55))}else g.drawImage(base,ox,oy,W*e,H*e);
  if(destaque&&todos[destaque]){g.setTransform(e,0,0,e,ox,oy);g.fillStyle='rgba(255,255,255,.45)';g.fill(todos[destaque]);g.strokeStyle='#17324D';g.lineWidth=2.500/Math.sqrt(z);g.stroke(todos[destaque])}
  g.setTransform(dpr,0,0,dpr,0,0);const r=raio();
  // em pouco zoom, só cabem as bandeiras que não se sobrepõem; as outras surgem ao aproximar
  visiveis=[];const postos=[];if(!marcas)for(const k of ordemPinos){const p=PAISES[k],px=vw/2+(p.x-x)*esc(),py=vh/2+(p.y-y)*esc();if(px<-40||py<-40||px>vw+40||py>vh+40)continue;if(k!==destaque&&postos.some(o=>Math.hypot(o[0]-px,o[1]-py)<r*1.850))continue;postos.push([px,py]);visiveis.push(k)}
  const lista=visiveis.slice().sort((a,b)=>(a===destaque)-(b===destaque)||(estado(a)?0:1)-(estado(b)?0:1)||PAISES[a].y-PAISES[b].y);
  for(const k of lista){const p=PAISES[k],px=vw/2+(p.x-x)*esc(),py=vh/2+(p.y-y)*esc();if(px<-40||py<-40||px>vw+40||py>vh+40)continue;const s=estado(k),R=k===destaque?r*1.500:s?r*.72:r;
   g.beginPath();g.arc(px,py+R*.14,R*1.180,0,7);g.fillStyle='rgba(10,50,75,.35)';g.fill();
   g.beginPath();g.arc(px,py,R*1.160,0,7);g.fillStyle=s?(s.cor):'#fff';g.fill();
   if(s){g.strokeStyle='#fff';g.lineWidth=R*.28;g.lineCap='round';g.beginPath();if(s.ok){g.moveTo(px-R*.5,py);g.lineTo(px-R*.1,py+R*.42);g.lineTo(px+R*.55,py-R*.4)}else{g.moveTo(px-R*.4,py-R*.4);g.lineTo(px+R*.4,py+R*.4);g.moveTo(px+R*.4,py-R*.4);g.lineTo(px-R*.4,py+R*.4)}g.stroke()}
   else if(bandeiras[k])g.drawImage(bandeiras[k],px-R,py-R,2*R,2*R);
  }
  if(rotulos)for(const o of rotulos){const t=rem*(o.g>1?2.300:o.g?1.600:1.250),px=vw/2+(MUNDO[o.k][1]-x)*esc(),py=vh/2+(MUNDO[o.k][2]-y)*esc();if(o.g<2&&(px<0||py<0||px>vw||py>vh))continue;
   g.font=t+'px Lilita, Nunito, sans-serif';const w=g.measureText(o.t).width+t*1.100,h=t*1.550,cx=Math.max(w/2+6,Math.min(vw-w/2-6,px)),cy=Math.max(h/2+6,Math.min(vh-h-t,py-h*.5-t*.9)),l=cx-w/2,c=cy-h/2,q=h*.32;
   g.beginPath();g.moveTo(l+q,c);g.arcTo(l+w,c,l+w,c+h,q);g.arcTo(l+w,c+h,l,c+h,q);const bx=Math.max(l+q+t*.4,Math.min(l+w-q-t*.4,px));g.lineTo(bx+t*.4,c+h);g.lineTo(bx,c+h+t*.6);g.lineTo(bx-t*.4,c+h);g.arcTo(l,c+h,l,c,q);g.arcTo(l,c,l+w,c,q);g.closePath();
   g.lineJoin='round';g.strokeStyle='#fff';g.lineWidth=o.g>1?rem*.4:rem*.25;g.stroke();g.fillStyle=o.c;g.fill();g.fillStyle='#fff';g.textAlign='center';g.textBaseline='middle';g.fillText(o.t,cx,cy+t*.05)}
 }
 function pedir(){if(!quadro)quadro=requestAnimationFrame(()=>{quadro=0;desenhar(false);clearTimeout(nitidoEm);nitidoEm=setTimeout(()=>desenhar(true),160)})}
 function medir(){rem=parseFloat(getComputedStyle(document.documentElement).fontSize);if(!box.offsetWidth)return;vw=box.offsetWidth;vh=box.offsetHeight;dpr=Math.min(2,window.devicePixelRatio||1);cv.width=vw*dpr;cv.height=vh*dpr;limitar();pedir()}
 let anim=0;
 function voar(nx,ny,nz,ms){return new Promise(ok=>{cancelAnimationFrame(anim);const a=[x,y,Math.log(z)],b=[nx,ny,Math.log(nz)],t0=performance.now();const f=t=>{const p=Math.max(0,Math.min(1,(t-t0)/ms)),s=p<.5?4*p*p*p:1-Math.pow(-2*p+2,3)/2;x=a[0]+(b[0]-a[0])*s;y=a[1]+(b[1]-a[1])*s;z=Math.exp(a[2]+(b[2]-a[2])*s);limitar();pedir();if(p<1)anim=requestAnimationFrame(f);else ok()};anim=requestAnimationFrame(f)})}
 function achar(px,py){
  const e=esc(),mx=x+(px-vw/2)/e,my=y+(py-vh/2)/e,perto=[];
  if(marcas){g.save();g.setTransform(1,0,0,1,0,0);let r=porArea.find(k=>g.isPointInPath(todos[k],mx,my));if(!r){g.lineWidth=rem*2.200/e;r=porArea.find(k=>g.isPointInStroke(todos[k],mx,my))}g.restore();return{k:r||null}}
  for(const k of visiveis){const p=PAISES[k],d=Math.hypot((p.x-mx)*e,(p.y-my)*e);if(d<raio()*1.250)perto.push([d,k])}
  perto.sort((a,b)=>a[0]-b[0]);
    if(perto.length)return{k:perto[0][1]};
  g.save();g.setTransform(1,0,0,1,0,0);let r=porArea.find(k=>g.isPointInPath(todos[k],mx,my));if(!r){g.lineWidth=rem*1.800/e;r=porArea.find(k=>PAISES[k]&&g.isPointInStroke(todos[k],mx,my))}g.restore();
  if(!PAISES[r]){let m=rem*1.700;for(const k in PAISES){const p=PAISES[k],d=Math.hypot((p.x-mx)*e,(p.y-my)*e);if(d<m){m=d;r=k}}}return{k:PAISES[r]?r:null}}
 const dedos=new Map();let ini=null,moveu=0,dist0=0;
 const virado=()=>document.body.classList.contains('virado');
 const deitado=()=>document.body.classList.contains('deitado'); // página girada 90° porque o aparelho está em pé
 const pos=e=>{const b=cv.getBoundingClientRect(),dx=e.clientX-b.left,dy=e.clientY-b.top,p=deitado()?[dy,vh-dx]:[dx,dy];return virado()?[vw-p[0],vh-p[1]]:p};
 cv.addEventListener('pointerdown',e=>{cancelAnimationFrame(anim);try{cv.setPointerCapture(e.pointerId)}catch(_){}dedos.set(e.pointerId,pos(e));if(dedos.size===1){moveu=0;ini=pos(e)}else moveu=99;dist0=0});
 cv.addEventListener('pointermove',e=>{if(!dedos.has(e.pointerId))return;const a=dedos.get(e.pointerId),p=pos(e),es=esc();
  if(dedos.size===1){moveu=Math.max(moveu,Math.hypot(p[0]-ini[0],p[1]-ini[1]));if(moveu>9){x-=(p[0]-a[0])/es;y-=(p[1]-a[1])/es}dedos.set(e.pointerId,p)}
  else{dedos.set(e.pointerId,p);const [u,v]=[...dedos.values()],d=Math.hypot(u[0]-v[0],u[1]-v[1]),cx=(u[0]+v[0])/2,cy=(u[1]+v[1])/2;if(dist0)zoomEm(cx,cy,d/dist0,(p[0]-a[0])/2,(p[1]-a[1])/2);dist0=d}
  limitar();pedir()});
 function zoomEm(px,py,f,dx,dy){const e=esc(),mx=x+(px-vw/2)/e,my=y+(py-vh/2)/e;z=Math.max(1,Math.min(26,z*f));const n=esc();x=mx-(px+(dx||0)-vw/2)/n;y=my-(py+(dy||0)-vh/2)/n}
 const solta=e=>{const p=dedos.get(e.pointerId);if(!p)return;dedos.delete(e.pointerId);dist0=0;if(e.type==='pointerup'&&moveu<=9&&ativo&&aoTocar&&!dedos.size){const r=achar(p[0],p[1]);if(r.zoom){Som.voo();voar(r.zoom[0],r.zoom[1],Math.max(4,z*2),500)}else if(r.k)aoTocar(r.k)}};
 cv.addEventListener('pointerup',solta);cv.addEventListener('pointercancel',solta);
 cv.addEventListener('wheel',e=>{e.preventDefault();const p=pos(e);zoomEm(p[0],p[1],e.deltaY<0?1.150:.87);limitar();pedir()},{passive:false});
 return{prontas,medir,pedir,voar,atualizar(){suja=true;pedir()},definirEstado(f){estado=f;suja=true},tocar(f){aoTocar=f},ativar(v){ativo=v;box.classList.toggle('ativo',v)},
  destacar(k){destaque=k;pedir()},irPais(k,ms){const p=PAISES[k];const m=MUNDO[k]||[0,p.x,p.y,30],a=m[3],q=p&&!marcas?[p.x,p.y]:[m[1],m[2]];return voar(q[0],q[1],a>3e6?1.800:a>5e5?3:a>5e4?5.500:a>3e3?9:16,ms||900)},
  mudo(m,r){marcas=m;rotulos=r||null;suja=true;document.body.classList.toggle('mudo',!!m);pedir()},irCont(c){const v=CONT[c].v;return voar(...v,700)},todo(){return voar(W/2,H/2,1,700)},
  zoom(f){const n=Math.max(1,Math.min(26,z*f));voar(x,y,n,250)},ponto(k){const p=PAISES[k]&&!marcas?PAISES[k]:{x:MUNDO[k][1],y:MUNDO[k][2]},b=cv.getBoundingClientRect(),s=virado()?-1:1;const lx=vw/2+s*(p.x-x)*esc(),ly=vh/2+s*(p.y-y)*esc();return deitado()?[b.left+vh-ly,b.top+lx]:[b.left+lx,b.top+ly]},base(){if(suja||!base)refazer();return base}}
})();
