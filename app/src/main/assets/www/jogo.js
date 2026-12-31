'use strict';
const TEMPO=15,TEMPO_MAPA=20,VALOR=[5,4,3,2,1],METAS=[30,100,10], // mínimo, máximo e passo da meta de pontos
 $=s=>document.querySelector(s);
const TEMAS=[
 {n:'Pontos Turísticos',c:'#E8466A',i:'<path d="M12 2l9 5v2H3V7zM5 11h3v7H5zM10.500 11h3v7h-3zM16 11h3v7h-3zM3 19.500h18V22H3z"/>'},
 {n:'Geografia',c:'#12966B',i:'<path d="M1 20L9 5l4 7 2.500-4L23 20z"/><circle cx="18" cy="5" r="2.300"/>'},
 {n:'Curiosidades',c:'#D9730D',i:'<path d="M12 1.500a7.500 7.500 0 0 0-4.200 13.700c.8.6 1.200 1.300 1.200 2.300h6c0-1 .4-1.700 1.200-2.300A7.500 7.500 0 0 0 12 1.500zM9 19h6v1.500a3 3 0 0 1-6 0z"/>'},
 {n:'História',c:'#7A4FD0',i:'<path d="M5 2h14v3h-1.500c0 3.500-1.500 5.500-3.700 7 2.200 1.500 3.700 3.500 3.700 7H19v3H5v-3h1.500c0-3.500 1.500-5.500 3.700-7C8 10.500 6.500 8.500 6.500 5H5z"/>'},
 {n:'Cultura',c:'#1577C9',i:'<path d="M9 3l12-2v14.500a3.500 3.500 0 1 1-2.500-3.300V6L11.500 7.200V18.500A3.500 3.500 0 1 1 9 15.200z"/>'}];
const CORES=['#FF7A1A','#2F5BFF'],LETRAS='ABCDE';
const esq=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const guarda={ler(k){try{return JSON.parse(localStorage.getItem(k))}catch(e){return null}},por(k,v){try{v==null?localStorage.removeItem(k):localStorage.setItem(k,JSON.stringify(v))}catch(e){}}};
const espera=ms=>new Promise(r=>setTimeout(r,ms)),sorteia=n=>Math.floor(Math.random()*n);
function embaralha(a){for(let i=a.length-1;i>0;i--){const j=sorteia(i+1);[a[i],a[j]]=[a[j],a[i]]}return a}
let S=null,sessao=0,usadas=guarda.ler('gm_usadas2')||{},cron=null,tela='inicio';
const av=(i,cara)=>avatarSvg(S.p[i].av,'rgba(255,255,255,.35)',cara),nm=i=>esq(S.p[i].nome);
const urlB=k=>window.FLAGS?FLAGS[k]:`flags/${k}.webp`,bandeira=k=>`style="background-image:url(${urlB(k)})"`;
const pontos=n=>n+(n===1?' ponto':' pontos');
const icone=(t,extra)=>`<svg viewBox="0 0 24 24" fill="#fff" ${extra||''}>${TEMAS[t].i}</svg>`;

/* modo mesa: cada painel fica de frente para seu dono e o centro vira para quem deve agir */
let mesa=!!guarda.ler('gm_mesa'),ator=0;
let comMapa=false; // no modo mesa o fundo é o tabuleiro; o mapa só aparece quando é preciso achar um país
function fundo(m){comMapa=m;const b=document.body,on=mesa&&tela==='jogo'&&!m,antes=b.classList.contains('tab');b.classList.toggle('tab',on);if(on&&!antes)Tab.desenhar()}
function orientar(i){ator=i;document.body.classList.toggle('mesa',mesa);document.body.classList.toggle('virado',mesa&&i===1&&tela==='jogo')}
function mudarMesa(v){mesa=v;guarda.por('gm_mesa',v?1:null);$('#mesa').checked=v;orientar(ator);if(v&&S&&tela==='jogo')Tab.arrumar();fundo(comMapa);if(aoVirarMesa)aoVirarMesa()}
function botoesMusica(){const on=Som.estado().musica;document.querySelectorAll('.bmus').forEach(b=>{b.setAttribute('aria-label',on?'Desligar a música':'Ligar a música');b.classList.toggle('off',!on);b.innerHTML=`<svg viewBox="0 0 24 24" fill="currentColor">${TEMAS[4].i}${on?'':'<path d="M3 3L21 21" stroke="#fff" stroke-width="6"/><path d="M3 3L21 21" stroke="#E0344B" stroke-width="3" stroke-linecap="round"/>'}</svg>Música ${on?'ligada':'desligada'}`})}
document.querySelectorAll('.bmus').forEach(b=>b.onclick=()=>{Som.alternar('m');Som.init();Som.toque();botoesMusica()});
$('#mesa').onchange=e=>{Som.toque();mudarMesa(e.target.checked)};
function mostrar(t){tela=t;document.body.classList.remove('tab');tirarGanho();orientar(0);Mapa.mudo(null);toque=null;const dv=$('#dica');if(dv)dv.remove();for(const s of ['inicio','cadastro','jogo'])$('#'+s).hidden=s!==t;if(t==='jogo')Mapa.medir();if(t==='inicio')fundoInicio()}
function aviso(t){const a=$('#aviso');a.textContent=t;a.classList.add('on');clearTimeout(aviso.t);aviso.t=setTimeout(()=>a.classList.remove('on'),2200)}
function modal(h){const m=$('#modal');m.classList.toggle('divide',/class="dupla[ "]/.test(h));m.classList.toggle('claro',h.includes('vidro'));m.classList.toggle('cheia',/class="(dupla|perg gradeb|cx camp)/.test(h));m.innerHTML=h;m.hidden=!h;aoVirarMesa=null;Hino.parar()}
let aoVirarMesa=null; // redesenha a pergunta se o modo mesa mudar no meio dela

/* ---------- início ---------- */
const CT=['#FFD23F','#FF5D73','#C3DD32','#FF9F45','#5CE1C6','#FFD23F','#FF8FC0','#C3DD32','#FF9F45'];
$('#titulo').innerHTML=[...'Giramundo'].map((l,i)=>`<span style="color:${CT[i]};animation-delay:${i*.07}s">${l}</span>`).join('');
function fundoInicio(){const c=$('#fundo'),g=c.getContext('2d');let t0=0;$('#bContinuar').hidden=!guarda.ler('gm_partida3');
 const f=t=>{if(tela!=='inicio')return;requestAnimationFrame(f);if(t-t0<33)return;t0=t;const w=document.body.offsetWidth,h=document.body.offsetHeight;if(c.width!==w||c.height!==h){c.width=w;c.height=h}
  const b=Mapa.base(),H2=h*1.450,W2=H2*b.width/b.height,d=(Math.sin(t/14000)+1)/2*(W2-w);g.fillStyle='#1799BD';g.fillRect(0,0,w,h);g.drawImage(b,-d,-h*.2,W2,H2)};
 cancelAnimationFrame(fundoInicio.q);fundoInicio.q=requestAnimationFrame(f)}

/* ---------- cadastro ---------- */
let meta=guarda.ler('gm_meta')||50;
function mudarMeta(d){meta=Math.max(METAS[0],Math.min(METAS[1],meta+d*METAS[2]));guarda.por('gm_meta',meta);$('#meta').textContent=meta;$('#metaMenos').disabled=meta<=METAS[0];$('#metaMais').disabled=meta>=METAS[1]}
$('#metaMenos').onclick=()=>{Som.toque();mudarMeta(-1)};$('#metaMais').onclick=()=>{Som.toque();mudarMeta(1)};mudarMeta(0);
let cad=null;
function abrirCadastro(){const u=guarda.ler('gm_jogadores');cad=[0,1].map(i=>({nome:u&&u[i]?u[i].nome:'',av:u&&u[i]?u[i].av:avatarAleatorio(),aba:'cabelo'}));
 $('#fichas').innerHTML=[0,1].map(i=>`<div class="ficha" style="--c:${CORES[i]}"><div class="topo"><div class="grd"></div><div style="flex:1"><label for="nome${i}">${i?'Segundo':'Primeiro'} jogador ou equipe</label><input id="nome${i}" maxlength="16" autocomplete="off" enterkeyhint="done" placeholder="Digite o nome" value="${esq(cad[i].nome)}"><button class="bt branco" data-sorte="${i}">Sortear avatar</button></div></div><div class="abas"></div><div class="grade"></div></div>`).join('');
 [0,1].forEach(ficha);mostrar('cadastro')}
function ficha(i){const f=$('#fichas').children[i],c=cad[i],p=PARTES.find(p=>p.k===c.aba),bg='rgba(255,255,255,.35)';
 f.querySelector('.grd').innerHTML=avatarSvg(c.av,bg);
 f.querySelector('.abas').innerHTML=PARTES.map(q=>`<button data-aba="${q.k}" data-i="${i}" class="${q.k===c.aba?'on':''}">${q.t}</button>`).join('');
 f.querySelector('.grade').innerHTML=Array.from({length:p.n},(_,n)=>`<button data-op="${n}" data-i="${i}" aria-label="${p.t} ${n+1}" class="${c.av[p.k]===n?'on':''}">${avatarSvg(Object.assign({},c.av,{[p.k]:n}),bg)}</button>`).join('')}
$('#fichas').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;Som.toque();const d=b.dataset;if(d.sorte){cad[d.sorte].av=avatarAleatorio();ficha(+d.sorte);return}const i=+d.i;if(d.aba)cad[i].aba=d.aba;else cad[i].av[cad[i].aba]=+d.op;ficha(i)});
$('#fichas').addEventListener('input',e=>{cad[+e.target.id.slice(4)].nome=e.target.value});
$('#fichas').addEventListener('keydown',e=>{if(e.key==='Enter')e.target.blur()});
$('#bComecar').onclick=()=>{Som.toque();const n=cad.map(c=>c.nome.trim());const f=n.findIndex(x=>!x);
 if(f>=0){aviso(`Falta o nome do ${f?'segundo':'primeiro'} jogador ou equipe`);$('#nome'+f).focus();return}
 if(n[0].toLowerCase()===n[1].toLowerCase()){aviso('Os dois nomes precisam ser diferentes');$('#nome1').focus();return}
 if(document.activeElement)document.activeElement.blur();
 const js=cad.map((c,i)=>({nome:n[i],av:c.av}));guarda.por('gm_jogadores',js);iniciar(js,$('#repetir').checked)};

/* ---------- partida ---------- */
function iniciar(js,repetir){S={p:js.map(j=>({nome:j.nome,av:j.av,pts:0,selos:[],st:Array.from({length:9},()=>[0,0])})),vez:sorteia(2),jogados:{},marcados:[],bandeiras:[],capitais:[],hinos:[],viagens:[[],[]],meta,rodada:1,repetir:!!repetir};if(estr)prepararEstrategia();abrirJogo()}
function abrirJogo(){Som.init();Mapa.mudo(null);festa.parar();Mapa.definirEstado(k=>{const j=S.jogados[k];return j?{cor:j.ok?CORES[j.i]:'#8A9AA6',ok:j.ok}:0});Mapa.destacar(null);modal('');mostrar('jogo');Mapa.atualizar();Mapa.todo();paineis();vis=null;paineis();Tab.arrumar();fundo(false);if(S.estr&&!S.apres)apresentar();else rodada()}
function paineis(novo){[0,1].forEach(i=>{const p=S.p[i],e=$('#painel'+i);e.classList.toggle('vez',S.vez===i);const ns=S.estr?9:15,u=p.selos.slice(-ns),pp=vis?vis[i]:p.pts;
 e.innerHTML=`${av(i)}<div class="nome lil">${nm(i)}</div><div class="etq">Vez de jogar</div><div class="pontos ${novo===i?'bum':''}">${pp}<small>de ${S.meta}</small></div><div class="prog"><i style="width:${Math.min(100,pp/S.meta*100)}%"></i></div>${painelEstr(i)}<div class="passaporte ${S.estr?'curto':''}" aria-label="Países conquistados">${Array.from({length:ns},(_,n)=>u[n]?`<div class="selo ok ${novo===i&&n===u.length-1?'novo':''}" style="--r:${(n*37)%31-15}deg;background-image:url(${urlB(u[n][0])})"><b>${u[n][1]}</b></div>`:'<div class="selo"></div>').join('')}</div>`})}
const salvar=()=>guarda.por('gm_partida3',S);
const livres=()=>Object.keys(PAISES).filter(k=>S.repetir||!S.jogados[k]);
/* repete: o mesmo jogador gira de novo, sem o cartão de troca de vez */
async function rodada(repete,evita){const minha=++sessao;bagagem=false;fecharConf();if(!livres().length){S.jogados={};aviso('Todos os países foram visitados. O mapa foi reaberto!')}
 salvar();paineis();Mapa.destacar(null);Mapa.atualizar();Mapa.ativar(false);
 const v=S.vez;orientar(v);fundo(false);$('#faixa').innerHTML=`Rodada ${S.rodada}: vez de ${nm(v)}`;modal('');if(!repete){mostrarVez(v,`Rodada ${S.rodada}`);await espera(TEMPO_VEZ)}if(minha!==sessao)return; /* a bússola só entra depois do cartão */
 const arco=(g,c,h)=>{const p=a=>`${(100+96*Math.sin(a*Math.PI/180)).toFixed(2)} ${(100-96*Math.cos(a*Math.PI/180)).toFixed(2)}`,x=(100+67*Math.sin(g*Math.PI/180)).toFixed(1),y=(100-67*Math.cos(g*Math.PI/180)).toFixed(1);return `<path d="M100 100L${p(g-22.5)}A96 96 0 0 1 ${p(g+22.5)}Z" fill="${c}" stroke="#FFF9E8" stroke-width="2.500"/>${h?`<g transform="translate(${x} ${y})">${h}</g>`:''}`};
 const uni=mesa?'casas':'pontos',seta='<path d="M-13-15H-1V-21L14-10L-1 1V-5H-13Z" stroke="#fff" stroke-width="1" stroke-linejoin="round"/>';
 modal(`<div class="cx vidro"><h2>${repete?`${nm(v)} gira de novo: o que a bússola decide?`:`Rodada de ${nm(v)}: o que a bússola decide?`}</h2><div class="bus"><svg viewBox="0 0 200 200"><circle cx="100" cy="100" r="99" fill="#17324D"/><g font-family="Lilita" font-size="10.500" text-anchor="middle" fill="#fff">${arco(0,'#12966B','<g transform="translate(-13 -25) scale(1.080)" fill="none" stroke="#fff" stroke-width="2"><circle cx="12" cy="12" r="10"/><path d="M2 12h20M12 2c-7 6-7 14 0 20M12 2c7 6 7 14 0 20"/></g><text y="12">Mapa</text>')}${arco(45,'#1F8A3B',seta+`<text y="12">${mesa?'Avance':'Ganhe'}</text><text y="22">1 a 3</text>`)}${arco(90,CORES[1])}${arco(135,'#6A3FC0','<path transform="translate(-139 -155)" d="M139 134l14 8v3h-28v-3zM128 147h4v9h-4zM137 147h4v9h-4zM146 147h4v9h-4zM125 157h28v4h-28z"/><text y="18">Capital</text>')}${arco(180,'#0B7C93','<g transform="translate(-14 -17) scale(1.150)"><path d="M9 18V5l12-2v13" fill="none" stroke="#fff" stroke-width="2.500" stroke-linejoin="round"/><circle cx="6" cy="18" r="3.200"/><circle cx="18" cy="16" r="3.200"/></g><text y="21">Hino</text>')}${arco(225,'#C22F55','<path transform="translate(-61 -156)" d="M49 134v28M50 135c8-6 14 5 24 0v15c-10 5-16-6-24 0z" stroke="#fff" stroke-width="2.500" stroke-linejoin="round" stroke-linecap="round"/><text x="1" y="17" font-size="9.500">Bandeira</text>')}${arco(270,CORES[0])}${arco(315,'#8A2F1B','<g transform="translate(0 -12)" fill="none" stroke="#fff" stroke-width="3.200"><circle r="10"/><path d="M-7-7L7 7"/></g><text y="12">Perca</text><text y="22">a vez</text>')}</g></svg>${av(0)}${av(1)}<div class="gira" style="transform:rotate(112.5deg)"><svg viewBox="0 0 200 200" width="100%" height="100%"><path d="M100 22L111 100H89Z" fill="#FFD23F" stroke="#17324D" stroke-width="4" stroke-linejoin="round"/><path d="M100 150L111 100H89Z" fill="#fff" stroke="#17324D" stroke-width="4" stroke-linejoin="round"/><circle cx="100" cy="100" r="9" fill="#17324D"/></svg></div></div><div class="res lil"><button class="bt grande sol" id="bGirar">${nm(v)}, gire a bússola</button></div></div>`);
 oferecerVisto(v);await clique('#bGirar');if(minha!==sessao)return;const us=$('.usa');if(us)us.remove();
 const saidas=[0,1,2,3,4,5,6,7].filter(n=>n!==evita),quem=saidas[sorteia(saidas.length)],passos=1+sorteia(3),alvo=360*5+[270,90,360,225,135,180,45,315][quem]+(Math.random()*34-17);$('.res').textContent='';
 await girar($('.gira'),alvo,3200,15,112.5);if(minha!==sessao)return;Som.tema();
 $('.res').innerHTML=quem>1?['Desafio do mapa!','Desafio da bandeira!','Desafio da capital!','Desafio do hino!',`${mesa?'Avance':'Ganhe'} ${passos} ${passos>1?uni:uni.slice(0,-1)}!`,'Perca a vez!'][quem-2]:quem===v?`${nm(v)} escolhe o próprio país!`:`${nm(quem)} escolhe o país!`;
 const uso=await decidir(v,quem<2?['rota']:quem<6?['rota','bag']:quem===7?['seguro','rota']:[],1700);if(minha!==sessao)return;
 if(uso)usar(v,uso);if(uso==='bag')bagagem=true;else if(uso){modal('');rodada(true,quem);return}modal('');
 if(quem>5){viagem(v,quem===6,passos,minha);return}if(quem===2){desafio(v,minha);return}if(quem===5){desafioHino(v,minha);return}if(quem>2){desafioGrade(quem===3,v,minha);return}
 const k=await escolher(quem,v,minha);if(minha!==sessao)return;
 const t=await sortearTema(k,v,minha);if(minha!==sessao)return;
 perguntar(k,t,v,minha)}
const clique=s=>new Promise(r=>{$(s).addEventListener('click',()=>{Som.toque();r()},{once:true})});
function girar(el,alvo,ms,passo,ini){ini=ini||0;return new Promise(ok=>{const t0=performance.now();let u=0;const f=t=>{const p=Math.max(0,Math.min(1,(t-t0)/ms)),a=ini+(alvo-ini)*(1-Math.pow(1-p,3.200));el.style.transform=`rotate(${a}deg)`;const q=Math.floor(a/passo);if(q!==u){u=q;Som.giro()}if(p<1)requestAnimationFrame(f);else ok()};requestAnimationFrame(f)})}

/* imprevistos de viagem: o bom anda de 1 a 3 casas e gira a bússola de novo; o ruim só faz perder a vez */
function viagem(v,bom,passos,minha){const l=IMPREVISTOS[bom?0:1];S.viagens=S.viagens||[[],[]];const u=S.viagens[bom?0:1];let livre=l.map((_,i)=>i).filter(i=>!u.includes(i));if(!livre.length){u.length=0;livre=l.map((_,i)=>i)}const n=livre[sorteia(livre.length)];u.push(n);
 const p=S.p[v],antes=p.pts;if(bom)p.pts=Math.min(S.meta,antes+passos);const d=p.pts-antes,venceu=p.pts>=S.meta;if(!bom){S.rodada++;S.vez=1-v}guarda.por('gm_partida3',venceu?null:S);
 const oque=!bom?'Perca a vez!':mesa?`Avance ${d} casa${d>1?'s':''}!`:`Ganhe ${pontos(d)}!`,fim=venceu?'Você chegou ao fim da viagem!':bom?'e gire a bússola de novo':`Agora joga ${nm(1-v)}`;
 orientar(v);bom?Som.certo():Som.errado();modal(`<div class="cx via ${bom?'boa':'ma'}"><div class="vtop"><svg viewBox="0 0 64 40"><path d="M4 22l10-2 12 1L16 4h7l16 17 16 1c6 .5 6 6 0 6.500l-16 .5L30 38h-6l4-9-14-.500L4 30z" fill="#fff" stroke="#17324D" stroke-width="2.500" stroke-linejoin="round"/></svg><span>${bom?'Boa notícia, viajante!':'Imprevisto na viagem!'}</span></div><div class="vcor">${av(v,bom?1:5)}<p>${l[n]}</p></div><div class="voq">${oque}<small>${fim}</small></div><div class="botoes"><button class="bt grande sol" id="bVia">Continuar</button></div></div>`);
 clique('#bVia').then(async()=>{if(minha!==sessao)return;modal('');fundo(false);paineis(v);if(bom){if(mesa)await Tab.andar(v,p.pts,minha);else await espera(900)}if(minha!==sessao)return;venceu?final(v):rodada(bom)})}

/* escolha do país */
let resolvePais=null,conf=null;
function fecharConf(){const c=$('#confirma');if(c)c.remove();conf=null}
function escolher(quem,v,minha){orientar(quem);fundo(true);$('#faixa').innerHTML=quem===v?`${nm(v)}, escolha um país no mapa ou na lista`:`${nm(quem)}, escolha um país para ${nm(v)}`;
 Mapa.ativar(true);return new Promise(r=>{resolvePais=k=>{resolvePais=null;Mapa.ativar(false);fecharConf();r(k)}})}
function candidato(k){if(!resolvePais)return;if(!S.repetir&&S.jogados[k]){Som.errado();aviso(PAISES[k].n+' já foi jogado');return}
 Som.toque();fecharConf();conf=k;Mapa.destacar(k);const d=document.createElement('div');d.id='confirma';
 d.innerHTML=`<div class="band" ${bandeira(k)}></div><div><h3>${PAISES[k].n}</h3>${CONT[PAISES[k].o].n}${S.estr?S.p.map((p,i)=>p.cont===PAISES[k].o&&!p.conq?`<em>Missão de ${nm(i)}</em>`:'').join(''):''}</div><button class="bt branco" id="cNao">Trocar</button><button class="bt sol" id="cSim">Escolher este</button>`;
 $('#mapaBox').appendChild(d);$('#cNao').onclick=()=>{Som.toque();fecharConf();Mapa.destacar(null)};$('#cSim').onclick=()=>{Som.tema();if(resolvePais)resolvePais(k)}}
let toque=null; // recebe o toque no mapa durante o desafio
Mapa.tocar(k=>toque?toque(k):candidato(k));
let abaLista='AM';
function listaPaises(){const ks=Object.keys(PAISES).filter(k=>PAISES[k].o===abaLista).sort((a,b)=>PAISES[a].n.localeCompare(PAISES[b].n,'pt'));
 modal(`<div class="cx lista"><div class="cabl"><h2>Lista de países</h2><button class="bt branco" id="fLista">Voltar ao mapa</button></div><div class="abal">${Object.keys(CONT).map(c=>`<button data-aba="${c}" class="${c===abaLista?'on':''}" style="--k:${CONT[c].c}">${CONT[c].n}</button>`).join('')}</div><div class="cont" style="grid-template-rows:repeat(${Math.max(6,Math.ceil(ks.length/5))},auto)">${ks.map(k=>`<button data-k="${k}" ${!S.repetir&&S.jogados[k]?'disabled':''}><span class="band" ${bandeira(k)}></span>${PAISES[k].n}</button>`).join('')}</div></div>`);
 $('#fLista').onclick=()=>{Som.toque();modal('')};$('.abal').onclick=e=>{const b=e.target.closest('button');if(b){Som.toque();abaLista=b.dataset.aba;listaPaises()}};
 $('.cont').onclick=e=>{const b=e.target.closest('button');if(!b)return;modal('');candidato(b.dataset.k);Mapa.irPais(b.dataset.k,700)}}
$('#bLista').onclick=()=>{if(!resolvePais){aviso('Espere a hora de escolher o país');return}Som.toque();listaPaises()};

/* roleta de temas */
async function sortearTema(k,v,minha){orientar(v);$('#faixa').innerHTML=`Destino: ${PAISES[k].n}!`;Mapa.destacar(k);Som.voo();await Mapa.irPais(k,1100);if(minha!==sessao)return;await espera(250);if(minha!==sessao)return;
 const R=94,pt=a=>[100+R*Math.sin(a*Math.PI/180),100-R*Math.cos(a*Math.PI/180)].map(n=>n.toFixed(2)).join(' ');
 const fat=TEMAS.map((t,i)=>`<path d="M100 100L${pt(i*72)}A${R} ${R} 0 0 1 ${pt(i*72+72)}Z" fill="${S.estr&&S.p[v].bloq===i?'#5B6872':t.c}" stroke="#FFF9E8" stroke-width="2.500"/><g transform="rotate(${i*72+36} 100 100)"><g transform="translate(86 16) scale(1.170)" fill="#fff">${t.i}</g>${t.n.split(' ').map((w,j,a)=>`<text x="100" y="${a.length>1?57+j*10:58}" text-anchor="middle" font-family="Lilita" font-size="${i===2?9.5:10}" fill="#fff">${w}</text>`).join('')}</g>`).join('');
 modal(`<div class="cx vidro"><div class="lado"><div class="roda"><div class="gira"><svg viewBox="0 0 200 200" width="100%" height="100%"><circle cx="100" cy="100" r="99" fill="#17324D"/>${fat}<circle cx="100" cy="100" r="13" fill="#FFD23F" stroke="#17324D" stroke-width="4"/></svg></div><svg viewBox="0 0 200 200" style="position:absolute;top:-.9rem;left:0"><path d="M88 0H112L100 25Z" fill="#fff" stroke="#17324D" stroke-width="4" stroke-linejoin="round"/></svg></div><div class="txt"><div class="band g" style="margin:0 0 1rem;background-image:url(${urlB(k)})"></div><h2>${PAISES[k].n}</h2><div class="res lil" style="justify-content:flex-start;min-height:6rem"><button class="bt grande sol" id="bGirar">Girar a roleta</button></div></div></div></div>`);
 const bl=S.p[v].bloq;if(S.estr&&bl!=null)$('.txt h2').insertAdjacentHTML('afterend',`<p class="negado">Visto negado: ${TEMAS[bl].n}</p>`);
 await clique('#bGirar');if(minha!==sessao)return;let t=-1,ang=0;for(;;){const l=[0,1,2,3,4].filter(n=>n!==bl&&n!==t);t=l[sorteia(l.length)];$('.res').textContent='';
 const para=360*6-(t*72+36)+(Math.random()*54-27);await girar($('.gira'),para,4200,24,ang);if(minha!==sessao)return;ang=para%360;Som.tema();
 $('.res').innerHTML=`<span style="background:${TEMAS[t].c};color:#fff;border-radius:1rem;padding:.7rem 1.200rem;display:flex;gap:.7rem;align-items:center">${icone(t,'width="2rem" height="2rem" style="width:2rem;height:2rem"')}${TEMAS[t].n}</span>`;
 const uso=await decidir(v,['rota','bag'],1500);if(minha!==sessao)return;if(uso)usar(v,uso);if(uso==='rota')continue;if(uso==='bag')bagagem=true;S.p[v].bloq=null;return t}}

/* cronômetro por tentativa; pausa com o menu aberto */
function relogio(minha,aoMudar,aoFim,total,mudo){total=total||TEMPO;const c={pausado:!$('#menu').hidden,ativo:true,parar(){c.ativo=false;if(cron===c)cron=null}};cron=c;let resta=total,seg=total,ult=performance.now();aoMudar(total,1);
 const f=t=>{if(!c.ativo||minha!==sessao)return;const d=Math.max(0,t-ult);ult=t;if(!c.pausado){resta-=Math.min(d,1000)/1000;const s=Math.max(0,Math.ceil(resta));if(s!==seg){seg=s;if(s>0&&!mudo)Som.segundo(s<=5)}aoMudar(s,Math.max(0,resta)/total);if(resta<=0){c.parar();aoFim();return}}requestAnimationFrame(f)};requestAnimationFrame(f);return c}
const corTempo=s=>s<=4?'#E0344B':s<=8?'#F08A00':'#1FA65A';

/* pontos ganhos em destaque no centro da tela */
function mostrarGanho(g,pts){tirarGanho();const d=document.createElement('div');d.id='ganho';d.setAttribute('role','status');d.innerHTML=g<0?`<div class="gcx zero"><div class="gav">${av(0,5)}${av(1,5)}</div><div class="gz">Ninguém pontuou!</div></div>`:`<div class="gcx" style="--c:${CORES[g]}">${av(g,1)}<div class="gn">+${pts}</div><div class="gt">${pts===1?'ponto':'pontos'} para ${nm(g)}</div></div>`;document.body.appendChild(d);tirarGanho.t=setTimeout(tirarGanho,2300)}
/* cartão de troca de vez; já aparece virado para quem vai jogar, e o relógio só começa depois dele */
const TEMPO_VEZ=1500;
function mostrarVez(i,sub,minha,depois){tirarGanho();const d=document.createElement('div'),n=S.p[i].nome.length;d.id='ganho';d.className=$('#modal').classList.contains('divide')?'troca meia':'troca';d.setAttribute('role','status');d.innerHTML=`<div class="gcx vez" style="--c:${CORES[i]}">${av(i)}<div><div class="gt">Agora é a vez de</div><div class="vn" style="font-size:${n>12?4.2:n>8?5.4:7}rem">${nm(i)}</div><div class="vs">${sub}</div></div></div>`;document.body.appendChild(d);tirarGanho.t=setTimeout(tirarGanho,TEMPO_VEZ);
 if(depois)setTimeout(()=>{if(minha===sessao)depois()},TEMPO_VEZ-100)}
const emPausa=()=>!$('#menu').hidden;
function tirarGanho(){clearTimeout(tirarGanho.t);const d=$('#ganho');if(d)d.remove()}

/* fecha a rodada: soma os pontos, salva e devolve a função do botão Continuar */
function fechar(g,pts,k,v,minha){const a=S.p.map(p=>p.pts),ev=[],deu=bagagem&&g===v&&pts===vale(0),anda=(i,d,e)=>{const q=Math.max(0,S.p[i].pts+d);d=q-S.p[i].pts;S.p[i].pts=q;if(d||!e)ev.push({i,d:Math.abs(d),ate:q,tipo:e})};
 if(g>=0){S.p[g].selos.push([k,pts]);anda(g,pts);mostrarGanho(g,pts);Som.certo();festa.soltar(70)}else{mostrarGanho(-1,0);Som.errado()}
 if(S.estr){const p=S.p[v];if(bagagem&&!deu)anda(v,-PERDA_BAG,'perde');
  if(g>=0&&!S.p[g].conq&&noCont(g)>=ALVO_CONT){S.p[g].conq=true;anda(g,BONUS_CONT,'conq')}
  p.seq=g===v&&pts===vale(0)?p.seq+1:0;if(p.seq>=2){p.seq=0;if(p.cartas.length<MAO){const c=novaCarta(p.cartas);p.cartas.push(c);ev.push({i:v,tipo:'carta',c})}}}
 const venceu=g>=0&&S.p[g].pts>=S.meta;bagagem=false;S.rodada++;S.vez=1-v;guarda.por('gm_partida3',venceu?null:S);
 return{venceu,async seguir(){tirarGanho();Som.toque();Som.baixar(false);modal('');fecharConf();toque=null;Mapa.mudo(null);Mapa.ativar(false);Mapa.destacar(null);$('#faixa').textContent='';vis=a;paineis();Mapa.todo();fundo(false);
  /* cada ganho, perda ou bônus tem seu cartão e depois o peão anda */
  for(const e of ev){if(e.tipo){orientar(e.i);if(e.tipo==='conq'){Som.tema();festa.soltar(120)}else e.tipo==='perde'?Som.errado():Som.carimbo();await mostrarEvento(e.i,...EVENTOS[e.tipo](e));if(minha!==sessao)return}
   if(e.ate!=null){vis[e.i]=e.ate;paineis(e.i);if(!e.tipo)Som.carimbo();if(mesa)await Tab.andar(e.i,e.ate,minha);else await espera(e.tipo?700:1300)}if(minha!==sessao)return}
  if(!ev.length)await espera(700);if(minha!==sessao)return;vis=null;venceu?final(g):rodada()}}}

/* toca o trecho do hino com um som de metais sintetizado; contexto próprio para poder pausar junto com o jogo */
const Hino=(()=>{let A=null,saida,vivo=null;const avisar=()=>document.querySelectorAll('.ouvir').forEach(b=>{b.classList.toggle('tocando',!!vivo);b.lastChild.textContent=vivo?'Parar':'Ouvir'});
 function init(){const C=window.AudioContext||window.webkitAudioContext;if(!C)return false;A=new C();const c=A.createDynamicsCompressor(),v=A.createConvolver(),w=A.createGain(),n=A.sampleRate*1.6|0,b=A.createBuffer(2,n,A.sampleRate);saida=A.createGain();saida.gain.value=.6;
  for(let h=0;h<2;h++){const d=b.getChannelData(h);for(let i=0;i<n;i++)d[i]=(Math.random()*2-1)*Math.pow(1-i/n,3)}v.buffer=b;w.gain.value=.2;saida.connect(c);saida.connect(v);v.connect(w);w.connect(c);c.connect(A.destination);return true}
 function nota(g,t,n,q,f){const h=440*Math.pow(2,(n-69)/12),e=A.createGain(),p=A.createBiquadFilter(),k=.13*Math.pow(f/7.800,1.400),z=t+Math.max(.06,q);p.type='lowpass';p.Q.value=.6;p.frequency.setValueAtTime(h*1.500,t);p.frequency.linearRampToValueAtTime(Math.min(h*5,7000),t+.06);p.frequency.linearRampToValueAtTime(h*3,z+.02);
  e.gain.setValueAtTime(0,t);e.gain.linearRampToValueAtTime(k,t+.03);e.gain.linearRampToValueAtTime(k*.7,z);e.gain.linearRampToValueAtTime(0,z+.14);[['sawtooth',-5],['sawtooth',6],['triangle',0]].forEach(([y,d])=>{const o=A.createOscillator();o.type=y;o.frequency.value=h;o.detune.value=d;o.connect(p);o.start(t);o.stop(z+.2)});p.connect(e);e.connect(g)}
 function parar(){if(!vivo)return;const g=vivo.g;clearInterval(vivo.t);vivo=null;avisar();try{g.gain.cancelScheduledValues(A.currentTime);g.gain.setTargetAtTime(0,A.currentTime,.05)}catch(e){}setTimeout(()=>g.disconnect(),500)}
 function tocar(h){parar();try{if(!A&&!init())return;A.resume();const g=A.createGain(),z=A.currentTime+.12,n=h.n;let i=0;g.connect(saida);
  // agenda as notas aos poucos, para não pesar em tablets simples
  const f=()=>{while(i<n.length&&z+n[i]/100<A.currentTime+.6){nota(g,Math.max(A.currentTime,z+n[i]/100),n[i+1],n[i+2]/100,n[i+3]);i+=4}if(vivo&&vivo.g===g&&A.currentTime>z+h.d)parar()};vivo={g,t:setInterval(f,120)};f();avisar()}catch(e){}}
 return{tocar,parar,pausar(p){if(A)p?A.suspend():A.resume()},ativo:()=>!!vivo}})();

/* pergunta: até 5 tentativas alternadas, valendo 5, 4, 3, 2 e 1 */
function sacar(k,t){const id=k+t,b=PERGUNTAS[k][t];let u=usadas[id]||[];if(u.length>=b.length)u=u.slice(-1);const l=b.map((_,i)=>i).filter(i=>!u.includes(i)),f=l.filter(i=>b[i][6]),m=l.filter(i=>!b[i][6]),q=f.length&&(!m.length||Math.random()<1/3)?f:m,i=q[sorteia(q.length)];u.push(i);usadas[id]=u;guarda.por('gm_usadas2',usadas);return b[i]}
/* a tela tem dois lados iguais: no modo mesa cada jogador lê o seu, e só o da vez aceita toque; fora dele, só o primeiro aparece */
function perguntar(k,t,v,minha){const q=sacar(k,t);quiz({k,v,minha,cat:t,cor:TEMAS[t].c,enun:esq(q[0]),f:q[0].length>95?2.3:q[0].length>65?2.6:3,certa:q[1],erradas:q.slice(2,6),marca:true,
 sub:()=>`${TEMAS[t].n}, ${PAISES[k].n}. Nível ${q[6]?'fácil':'médio ou difícil'}`,band:()=>true})}
/* desafio do hino: toca um trecho, mostra a letra traduzida e pede o país; o relógio só anda depois da música */
/* mesma melodia ou pista que serviria aos dois: nunca aparecem juntos */
const HINO_GEMEO=[['FI','EE'],['GB','LI'],['GR','CY'],['ZA','TZ','ZM'],['TZ','KE'],['MY','BN','SG','ID'],['ES','SM','BA']];
function desafioHino(v,minha){let l=Object.keys(HINOS).filter(k=>!S.hinos.includes(k));if(!l.length){S.hinos=[];l=Object.keys(HINOS)}const k=l[sorteia(l.length)],h=HINOS[k];S.hinos.push(k);
 const fora=HINO_GEMEO.filter(g=>g.includes(k)).flat(),perto=Object.keys(PAISES).filter(o=>o!==k&&!fora.includes(o)).sort((a,b)=>Math.hypot(PAISES[a].x-PAISES[k].x,PAISES[a].y-PAISES[k].y)-Math.hypot(PAISES[b].x-PAISES[k].x,PAISES[b].y-PAISES[k].y));
 const e=embaralha(perto.slice(0,10)).slice(0,2);for(const o of embaralha(Object.keys(HINOS)))if(e.length<4&&o!==k&&!e.includes(o)&&!fora.includes(o))e.push(o);
 orientar(v);quiz({k,v,minha,cat:8,cor:'#0B7C93',enun:`<div class="hino"><small>${h.p?'Pista':'Trecho da letra, em português'}</small><q${h.p?' class="pista"':''}>${h.l.map(esq).join('<br>')}</q><b>De que país é este hino?</b></div>`,f:h.l.join('').length>85?1.9:2.2,certa:PAISES[k].n,erradas:e.map(o=>PAISES[o].n),hino:h,sub:fim=>fim?`Hino: ${PAISES[k].n}`:'Desafio do hino',band:fim=>fim})}
function quiz(P){const{k,v,minha}=P,ops=embaralha([P.certa,...P.erradas].map((x,i)=>({x,c:i===0})));let tent=0,quem=v,trava=true,rel=null,fim=false;Som.baixar(true);
 const lado=n=>`<div class="perg l${n}${P.hino?' comhino':''}" style="--t:${P.cor}"><div class="esq"><div class="quem"></div><div class="enun" style="--f:${P.f}">${P.enun}</div><div class="rel"><svg viewBox="0 0 100 100"><circle cx="50" cy="50" r="46" fill="#fff"/><circle cx="50" cy="50" r="38" fill="none" stroke="#DCE6EC" stroke-width="10"/><circle class="arco" cx="50" cy="50" r="38" fill="none" stroke-width="10" stroke-dasharray="238.760" transform="rotate(-90 50 50)"/><text class="seg" x="50" y="61" text-anchor="middle" font-family="Lilita" font-size="31" fill="#17324D"></text></svg><div class="msg" role="status"></div><button class="guia" hidden>${S.estr?glifo("guia"):""}<span>Guia</span></button>${P.hino?'<button class="bt branco ouvir"><svg viewBox="0 0 24 24"><g class="nota"><path d="M9 18V5l12-2v13" fill="none" stroke="currentColor" stroke-width="2.500" stroke-linejoin="round"/><circle cx="6" cy="18" r="3.200" fill="currentColor"/><circle cx="18" cy="16" r="3.200" fill="currentColor"/></g><rect class="quad" x="4" y="4" width="16" height="16" rx="3" fill="currentColor"/></svg><span>Ouvir</span></button>':''}</div></div><div class="ops">${ops.map((o,i)=>`<button class="op" data-n="${i}" style="animation-delay:${i*.06}s"><span class="l">${LETRAS[i]}</span><span>${esq(o.x)}</span></button>`).join('')}</div></div>`;
 modal(`<div class="dupla">${lado(0)}${lado(1)}</div>`);
 const L=[...document.querySelectorAll('.dupla .perg')],cada=(s,f)=>L.forEach((l,i)=>l.querySelectorAll(s).forEach(e=>f(e,i))),bts=n=>L.map(l=>l.querySelectorAll('.op')[n]);let cara0,txt=['',''];
 const daVez=i=>mesa?i===quem:i===0,restam=()=>ops.map((o,i)=>i).filter(i=>!ops[i].c&&!bts(i)[0].disabled);
 const cab=cara=>{cara0=cara;L.forEach((l,i)=>{const p=mesa?i:quem,a=daVez(i);l.classList.toggle('ativa',a);l.classList.toggle('espera',!a&&!fim);l.querySelector('.quem').innerHTML=`${av(p,a?cara:undefined)}<div><b>${nm(p)}${fim&&mesa?'':a?' responde':', aguarde'}</b>${P.sub(fim)}</div>${P.band(fim)?`<div class="band" ${bandeira(k)}></div>`:''}`;l.querySelector('.msg').innerHTML=txt[a?0:1];l.querySelector('.guia').hidden=!a||fim||restam().length<2||!podeUsar(quem,['guia']).length})};
 const dizer=(a,b)=>{txt=[a,b==null?a:b];cada('.msg',(e,i)=>e.innerHTML=txt[daVez(i)?0:1])};
 const tempo=(s,p)=>{cada('.seg',e=>e.textContent=s);cada('.arco',e=>{e.setAttribute('stroke',corTempo(s));e.setAttribute('stroke-dashoffset',238.76*(1-p))})};
 aoVirarMesa=()=>cab(cara0);
 if(P.hino)cada('.ouvir',(b,i)=>b.onclick=()=>{if(trava||!daVez(i)||!cron||cron.pausado)return;if(!Hino.ativo()){Hino.tocar(P.hino);return}Hino.parar();if(rel.ouvindo){rel.parar();comecar()}}); // parar na primeira escuta já inicia a contagem
 cada('.guia',(b,i)=>b.onclick=()=>{if(trava||!daVez(i)||!cron||cron.pausado||!podeUsar(quem,['guia']).length)return;const l=embaralha(restam());for(const n of l.slice(0,Math.min(2,l.length-1)))bts(n).forEach(x=>{x.disabled=true;x.style.animation='none';x.classList.add('apaga')});usar(quem,'guia');cab()});
 cada('.ops',(o,i)=>o.onclick=e=>{const b=e.target.closest('.op');if(b&&!b.disabled&&!trava&&daVez(i)&&cron&&!cron.pausado)responder(+b.dataset.n)});
 function tentar(){if(minha!==sessao)return;if(tent&&emPausa()){setTimeout(tentar,300);return}quem=tent%2?1-v:v;orientar(quem);cab();const val=`Valendo ${pontos(vale(tent))}`;dizer(val+(tent?'':'<br>Toque na resposta certa'),`Vez de ${nm(quem)}<br>${val}`);
  tempo(TEMPO,1);if(tent)mostrarVez(quem,val,minha,valer);else valer()}
 function valer(){trava=false;if(P.hino&&!tent){dizer('Ouça o hino!<br>Já pode responder',`${nm(quem)} está ouvindo<br>Valendo ${pontos(vale(0))}`);Hino.tocar(P.hino);cada('.seg',e=>e.textContent='♪');
   rel=relogio(minha,()=>{},comecar,P.hino.d,true);rel.ouvindo=true;return}correr()}
 function comecar(){dizer(`Valendo ${pontos(vale(0))}<br>Toque na resposta certa`,`Vez de ${nm(quem)}<br>Valendo ${pontos(vale(0))}`);correr()}
 function correr(){rel=relogio(minha,(s,p)=>{tempo(s,p);cada('.rel',e=>e.classList.toggle('fim',s<=4&&s>0))},()=>responder(-1))}
 function responder(n){if(trava)return;trava=true;rel.parar();Hino.parar();cada('.rel',e=>e.classList.remove('fim'));const ok=n>=0&&ops[n].c,st=S.p[quem].st[P.cat];st[1]++;cada('.op',b=>b.style.animation='none');
  if(ok){st[0]++;acabar(quem);return}
  if(n>=0)bts(n).forEach(b=>{b.disabled=true;b.classList.add('ma')});cab(5);tent++;
  if(tent>=VALOR.length){acabar(-1);return}
  Som.errado();dizer((n<0?'O tempo acabou!':'Não é essa!')+`<br>Agora é ${nm(tent%2?1-v:v)}, valendo ${vale(tent)}`);setTimeout(tentar,1300)}
 function acabar(g){fim=true;const pts=g<0?0:vale(tent);if(P.marca)S.jogados[k]={i:g,ok:g>=0};cada('.ouvir',b=>b.remove());ops.forEach((o,i)=>bts(i).forEach(b=>{b.disabled=true;if(o.c)b.classList.add('boa');else if(!b.classList.contains('ma'))b.classList.add('apaga')}));
  cab(g>=0?1:5);dizer(g>=0?`Acertou!<br>Mais ${pontos(pts)} para ${nm(g)}`:'Ninguém acertou.<br>A resposta está em verde',g>=0?`${nm(g)} acertou!<br>Mais ${pontos(pts)}`:null);
  const f=fechar(g,pts,k,v,minha);setTimeout(()=>{if(minha!==sessao||!L[0].isConnected)return;cada('.rel',e=>{const b=document.createElement('button');b.className='bt grande sol seguir';b.textContent=f.venceu?'Ver o resultado':'Continuar';b.style.marginLeft='auto';e.classList.add('feito');e.appendChild(b);b.onclick=()=>{cada('.seguir',x=>x.disabled=true);f.seguir()}})},700)}
 tentar()}

/* dica após um erro no mapa: continente errado ou direção a partir do país marcado */
const CONT_TERRITORIO={GL:'AM',BM:'AM',FK:'AM',GS:'AM',PM:'AM',SH:'AF',IO:'AS',TF:'AF',EH:'AF',HM:'OC',NF:'OC'};
function continenteDe(k){if(PAISES[k])return PAISES[k].o;if(CONT_TERRITORIO[k])return CONT_TERRITORIO[k];let m=1e9,c='';for(const o in PAISES){const d=Math.hypot(PAISES[o].x-MUNDO[k][1],PAISES[o].y-MUNDO[k][2]);if(d<m){m=d;c=PAISES[o].o}}return c}
function dicaMapa(k,alvo){if(continenteDe(k)!==continenteDe(alvo))return{t:'Você errou o continente!',curta:`não fica na ${CONT[continenteDe(k)].n}`};
 const p=a=>[MUNDO[a][1],MUNDO[a][2]],a=p(k),b=p(alvo),g=(Math.round(Math.atan2(b[0]-a[0],a[1]-b[1])/(Math.PI/4))+8)%8,d=['norte','nordeste','leste','sudeste','sul','sudoeste','oeste','noroeste'][g];
 return{t:`Mais para o ${d}!`,curta:`mais para o ${d}`,g:g*45}}

/* desafio do mapa: achar um país sorteado no mapa sem nomes, 5 chances alternadas */
async function desafio(v,minha){let l=Object.keys(MUNDO).filter(k=>MUNDO[k][4]&&!S.marcados.includes(k));if(!l.length){S.marcados=[];l=Object.keys(MUNDO).filter(k=>MUNDO[k][4])}
 const alvo=l[sorteia(l.length)],nome=MUNDO[alvo][0],marcas={},rotulos=[];S.marcados.push(alvo);orientar(v);fundo(true);let dica=null;Mapa.mudo(marcas,rotulos);Mapa.todo();$('#faixa').textContent='';
 modal(`<div class="cx"><h2>Desafio do mapa</h2><p>Encontre e marque este país:</p><div class="alvo lil">${nome}</div><p>São 5 chances alternadas, valendo ${vale(0)}, 4, 3, 2 e 1 ponto.<br>Cada tentativa dura ${TEMPO_MAPA} segundos, e cada erro rende uma dica.<br>Arraste o mapa e use dois dedos para aproximar.</p><div class="botoes"><button class="bt grande sol" id="bVai">${nm(v)} começa</button></div></div>`);
 await clique('#bVai');if(minha!==sessao)return;modal('');Som.baixar(true);let tent=0,quem=v,trava=true,rel=null;
 /* a dica fica na tela até o próximo erro ou o fim do desafio; menor durante a vez seguinte */
 function mostrarDica(fixa){const x=$('#dica');if(x)x.remove();if(!dica)return;const d=document.createElement('div');d.id='dica';d.className=fixa?'fixa':'';d.innerHTML=(dica.g==null?'':`<svg viewBox="0 0 24 24" style="transform:rotate(${dica.g}deg)"><path d="M12 2l8 9h-5v11H9V11H4z" fill="currentColor"/></svg>`)+`<span>${fixa?'Dica: '+dica.curta:dica.t}</span>`;$('#mapaBox').appendChild(d)}
 function tentar(){if(minha!==sessao)return;if(tent&&emPausa()){setTimeout(tentar,300);return}quem=tent%2?1-v:v;rotulos.forEach((o,i)=>o.g=i===rotulos.length-1?1:0);Mapa.pedir();mostrarDica(true);S.vez=quem;paineis();S.vez=v;orientar(quem);
  $('#faixa').innerHTML=`<span class="cr" id="cr"></span><span>${nm(quem)}, marque no mapa: <u>${nome}</u><small>Valendo ${pontos(vale(tent))}</small></span>`;const cr=$('#cr');cr.textContent=TEMPO_MAPA;cr.style.background=corTempo(TEMPO_MAPA);
  if(tent)mostrarVez(quem,`Valendo ${pontos(vale(tent))}`,minha,valer);else valer()}
 function valer(){const cr=$('#cr');trava=false;Mapa.ativar(true);rel=relogio(minha,s=>{cr.textContent=s;cr.style.background=corTempo(s)},()=>marcar(null),TEMPO_MAPA)}
 toque=k=>{if(trava||marcas[k])return;Som.toque();fecharConf();Mapa.destacar(k);const d=document.createElement('div');d.id='confirma';d.innerHTML='<h3>É este?</h3><button class="bt branco" id="cNao">Não</button><button class="bt sol" id="cSim">Marcar</button>';$('#mapaBox').appendChild(d);
  $('#cNao').onclick=()=>{Som.toque();fecharConf();Mapa.destacar(null)};$('#cSim').onclick=()=>marcar(k)};
 function marcar(k){if(trava)return;trava=true;rel.parar();fecharConf();Mapa.destacar(null);Mapa.ativar(false);const st=S.p[quem].st[5];st[1]++;
  if(k===alvo){st[0]++;acabar(quem);return}
  if(k){marcas[k]='#E0344B';rotulos.push({k,t:MUNDO[k][0],c:'#C3203A',g:2});Mapa.atualizar()}tent++;const err=k?`Você marcou: ${MUNDO[k][0]}`:'O tempo acabou!';if(k)dica=dicaMapa(k,alvo);
  if(tent>=VALOR.length){acabar(-1,err);return}
  Som.errado();$('#faixa').innerHTML=`<span>${err}<small>Agora é ${nm(tent%2?1-v:v)}, valendo ${vale(tent)}</small></span>`;
  if(k)mostrarDica(false);
  setTimeout(tentar,k?2700:1500)}
 async function acabar(g,err){toque=null;dica=null;mostrarDica();const pts=g<0?0:vale(tent);marcas[alvo]='#1FA65A';rotulos.forEach(o=>o.g=0);rotulos.push({k:alvo,t:nome,c:'#14804A',g:2});Mapa.atualizar();const f=fechar(g,pts,alvo,v,minha);
  $('#faixa').innerHTML=g>=0?`Acertou! Mais ${pontos(pts)} para ${nm(g)}`:`<span>${err}<small>Ninguém achou. O país está em verde</small></span>`;
  await Mapa.irPais(alvo,1100);if(minha!==sessao)return;const d=document.createElement('div');d.id='confirma';d.innerHTML=`<div class="band" ${bandeira(alvo)}></div><h3>${nome}</h3><button class="bt sol" id="cSegue">${f.venceu?'Ver o resultado':'Continuar'}</button>`;$('#mapaBox').appendChild(d);$('#cSegue').onclick=()=>f.seguir()}
 tentar()}

/* desafios da bandeira e da capital: 10 opções, 5 chances alternadas */
const nomePais=k=>PAISES[k]?PAISES[k].n:MUNDO[k][0],lugar=k=>MUNDO[k]?[MUNDO[k][1],MUNDO[k][2]]:[PAISES[k].x,PAISES[k].y];
function opcoesGrade(alvo,flag){const [x,y]=lugar(alvo),g=[alvo],cabe=k=>!g.includes(k)&&(flag||CAPITAIS[k])&&!(flag&&BANDEIRAS_GEMEAS.some(p=>p.includes(k)&&p.some(o=>o!==k&&g.includes(o))));
 const perto=Object.keys(CAPITAIS).filter(k=>k!==alvo).map(k=>{const l=lugar(k);return[Math.hypot(l[0]-x,l[1]-y),k]}).sort((a,b)=>a[0]-b[0]).map(l=>l[1]);
 for(const k of embaralha(perto.slice(0,22)))if(g.length<6&&cabe(k))g.push(k);for(const k of embaralha(perto.slice(22)))if(g.length<10&&cabe(k))g.push(k);return embaralha(g)}
function desafioGrade(flag,v,minha){const usados=flag?S.bandeiras:S.capitais,todosK=Object.keys(CAPITAIS).filter(k=>flag||CAPITAIS[k]&&!CAPITAL_OBVIA.includes(k));let l=todosK.filter(k=>!usados.includes(k));if(!l.length){usados.length=0;l=todosK}
 const alvo=l[sorteia(l.length)],ops=opcoesGrade(alvo,flag),nome=nomePais(alvo),cat=flag?6:7;usados.push(alvo);let tent=0,quem=v,trava=true,rel=null;orientar(v);Som.baixar(true);
 modal(`<div class="perg gradeb" style="--t:${flag?'#C22F55':'#6A3FC0'}"><div class="cabg"><div class="quem"></div><div class="titg"><span>${flag?'Qual é a bandeira deste país?':'Qual é a capital deste país?'}</span><b class="lil" ${nome.length>18?'style="font-size:2.100rem"':''}>${nome}</b></div><div class="rel"><div class="msg" role="status"></div><button class="guia" hidden>${S.estr?glifo("guia"):""}<span>Guia</span></button><span class="cr" id="cr"></span></div></div><div class="opg">${ops.map((k,i)=>flag?`<button class="bnd" data-n="${i}" aria-label="Bandeira ${i+1}"><span ${bandeira(k)}></span></button>`:`<button class="cap" data-n="${i}" ${CAPITAIS[k].split(' ').some(w=>w.length>10)?'style="font-size:1.550rem"':''}>${esq(CAPITAIS[k])}</button>`).join('')}</div></div>`);
 const cr=$('#cr'),bts=[...document.querySelectorAll('.opg button')],restam=()=>ops.map((o,i)=>i).filter(i=>ops[i]!==alvo&&!bts[i].disabled),cab=c=>{$('.quem').innerHTML=`${av(quem,c)}<div><b>${nm(quem)}</b>${flag?'Desafio da bandeira':'Desafio da capital'}</div>`;$('.guia').hidden=c!=null||restam().length<2||!podeUsar(quem,['guia']).length};
 $('.guia').onclick=()=>{if(trava||!cron||cron.pausado||!podeUsar(quem,['guia']).length)return;const l=embaralha(restam());for(const n of l.slice(0,Math.min(4,l.length-1))){bts[n].disabled=true;bts[n].classList.add('apaga')}usar(quem,'guia');cab()};
 $('.opg').onclick=e=>{const b=e.target.closest('button');if(b&&!b.disabled&&!trava&&cron&&!cron.pausado)marcar(+b.dataset.n)};
 function tentar(){if(minha!==sessao)return;if(tent&&emPausa()){setTimeout(tentar,300);return}quem=tent%2?1-v:v;orientar(quem);cab();$('.msg').textContent=`Valendo ${pontos(vale(tent))}`;cr.textContent=TEMPO;cr.style.background=corTempo(TEMPO);if(tent)mostrarVez(quem,`Valendo ${pontos(vale(tent))}`,minha,valer);else valer()}
 function valer(){trava=false;rel=relogio(minha,s=>{cr.textContent=s;cr.style.background=corTempo(s)},()=>marcar(-1))}
 function marcar(n){if(trava)return;trava=true;rel.parar();const k=n<0?null:ops[n],st=S.p[quem].st[cat];st[1]++;if(k===alvo){st[0]++;acabar(quem,'');return}
  if(k){bts[n].disabled=true;bts[n].classList.add('ma');if(flag)bts[n].insertAdjacentHTML('beforeend',`<i>${nomePais(k)}</i>`);else bts[n].insertAdjacentHTML('beforeend',`<i>${nomePais(k)}</i>`)}cab(5);tent++;
  if(tent>=VALOR.length){acabar(-1);return}Som.errado();$('.msg').innerHTML=`${k?'Essa é: '+nomePais(k):'O tempo acabou!'}<br>Agora é ${nm(tent%2?1-v:v)}, valendo ${vale(tent)}`;setTimeout(tentar,1700)}
 function acabar(g){const pts=g<0?0:vale(tent);bts.forEach((b,i)=>{b.disabled=true;if(ops[i]===alvo)b.classList.add('boa');else if(!b.classList.contains('ma'))b.classList.add('apaga')});if(g>=0)cab(1);
  $('.msg').innerHTML=g>=0?`Acertou!<br>Mais ${pontos(pts)}`:'Ninguém acertou.<br>A resposta está em verde';const f=fechar(g,pts,alvo,v,minha);
  setTimeout(()=>{if(minha!==sessao||!cr.isConnected)return;const b=document.createElement('button');b.className='bt grande sol seguir';b.textContent=f.venceu?'Ver o resultado':'Continuar';cr.replaceWith(b);b.onclick=()=>{b.disabled=true;f.seguir()}},700)}
 tentar()}

/* placar e final */
function tabela(){const o=[0,1].sort((a,b)=>S.p[b].pts-S.p[a].pts);return `<table><thead><tr><th>Posição</th><th></th><th>Pontos</th>${TEMAS.map((t,i)=>`<th>${i?t.n:'Turismo'}</th>`).join('')}<th>Mapa</th><th>Bandeiras</th><th>Capitais</th><th>Hinos</th><th>Acertos</th></tr></thead><tbody>${o.map((i,n)=>{const p=S.p[i],a=p.st.reduce((s,x)=>s+x[0],0),q=p.st.reduce((s,x)=>s+x[1],0);return `<tr><td>${n&&S.p[o[0]].pts===p.pts?1:n+1}º</td><td class="nm">${avatarSvg(p.av,CORES[i])}${nm(i)}</td><td class="pt">${p.pts}</td>${p.st.map(x=>`<td>${x[1]?x[0]+' de '+x[1]:'–'}</td>`).join('')}<td>${q?Math.round(a/q*100)+'%':'–'}</td></tr>`}).join('')}</tbody></table>`}
function final(v){sessao++;orientar(v);Som.vitoria();festa.soltar(160);let n=0;clearInterval(final.t);final.t=setInterval(()=>{if(++n>6||tela!=='jogo')clearInterval(final.t);else festa.soltar(70)},900);
 $('#faixa').innerHTML=`${nm(v)} venceu!`;
 modal(`<div class="cx camp">${avatarSvg(Object.assign({},S.p[v].av,{chapeu:3}),CORES[v],1)}<h2 style="font-size:3.200rem">${nm(v)} deu a volta ao mundo!</h2>${tabela()}<div class="botoes"><button class="bt grande sol" id="fRev">Revanche</button><button class="bt grande branco" id="fNova">Trocar jogadores</button><button class="bt grande branco" id="fIni">Início</button></div></div>`);
 const sai=f=>()=>{Som.toque();clearInterval(final.t);festa.parar();modal('');f()};
 $('#fRev').onclick=sai(()=>(meta=S.meta,iniciar(S.p,S.repetir)));$('#fNova').onclick=sai(abrirCadastro);$('#fIni').onclick=sai(()=>mostrar('inicio'))}

/* menu (pausa o cronômetro e cobre a pergunta) */
function fecharMenu(){$('#menu').hidden=true;Hino.pausar(false);if(cron)cron.pausado=false}
function abrirMenu(){if(tela!=='jogo'||!$('#menu').hidden)return;if(cron)cron.pausado=true;Hino.pausar(true);const e=Som.estado();
 $('#menu').innerHTML=`<div class="cx" style="min-width:52rem"><h2>Partida pausada</h2>${tabela()}<div class="botoes"><button class="bt branco" id="mSom">Sons: ${e.ligado?'ligados':'desligados'}</button><button class="bt branco" id="mMus">Música: ${e.musica?'ligada':'desligada'}</button><button class="bt branco" id="mMesa">Modo mesa: ${mesa?'ligado':'desligado'}</button><button class="bt branco" id="mReg">Como jogar</button>${S.estr?'<button class="bt branco" id="mCar">Cartas e missões</button>':''}</div><div class="botoes"><button class="bt grande sol" id="mVolta">Voltar ao jogo</button><button class="bt grande verm" id="mSair">Sair da partida</button></div></div>`;$('#menu').hidden=false;
 $('#mSom').onclick=()=>{Som.alternar('s');Som.toque();$('#menu').hidden=true;abrirMenu()};$('#mMus').onclick=()=>{Som.alternar('m');Som.toque();botoesMusica();$('#menu').hidden=true;abrirMenu()};
 $('#mMesa').onclick=()=>{Som.toque();mudarMesa(!mesa);$('#menu').hidden=true;abrirMenu()};
 if(S.estr)$('#mCar').onclick=()=>{Som.toque();regrasCartas(()=>{$('#menu').hidden=true;abrirMenu()})};$('#mReg').onclick=()=>{Som.toque();regras(()=>{$('#menu').hidden=true;abrirMenu()})};$('#mVolta').onclick=()=>{Som.toque();fecharMenu()};
 $('#mSair').onclick=()=>{Som.toque();sessao++;cron=null;resolvePais=null;Som.baixar(false);fecharConf();modal('');$('#menu').hidden=true;mostrar('inicio')}}
function regras(ao){$('#menu').innerHTML=`<div class="cx"><h2>Como jogar</h2><ol class="regras"><li>Na sua vez, gire a bússola. Ela decide quem escolhe o país da pergunta, você ou o adversário, sorteia um desafio (mapa, bandeira, capital ou hino) ou traz um imprevisto de viagem: avance de 1 a 3 e gire de novo, ou perca a vez.</li><li>Escolhido o país, gire a roleta para descobrir o tema. A pergunta tem 5 alternativas e ${TEMPO} segundos por tentativa.</li><li>Quem erra ou deixa o tempo acabar passa a vez ao outro. O acerto vale 5 pontos na primeira tentativa, depois 4, 3, 2 e 1.</li><li>Nos desafios, o jogo sorteia um país. Os dois alternam 5 chances, com os mesmos pontos, para marcá-lo no mapa (com dicas a cada erro e ${TEMPO_MAPA} segundos por tentativa) ou achar sua bandeira ou capital entre 10 opções. No hino, ouçam a música e descubram o país entre 5.</li><li>Vence quem atingir primeiro a meta escolhida no início, entre 30 e 100 pontos.</li><li>No modo mesa, o tablet fica deitado entre os dois e vira um tabuleiro, com uma casa para cada ponto da meta. Os peões andam conforme os pontos, e a tela se volta para quem deve jogar.</li></ol><p class="cred">Hinos: arranjos MIDI de Maicarons, “National Anthems of the World”, adaptados (CC BY 4.0). Suíça e Croácia: Rabanus Flavus, Wikimedia Commons.</p><div class="botoes"><button class="bt grande sol" id="rOk">Entendi</button><button class="bt grande branco" id="rCar">Modo estratégia</button></div></div>`;$('#menu').hidden=false;$('#rCar').onclick=()=>{Som.toque();regrasCartas(()=>regras(ao))};$('#rOk').onclick=()=>{Som.toque();ao()}}

$('#bJogar').onclick=()=>{Som.toque();abrirCadastro()};$('#bVoltarIni').onclick=()=>{Som.toque();mostrar('inicio')};
$('#bContinuar').onclick=()=>{Som.toque();S=guarda.ler('gm_partida3');if(S){S.bandeiras=S.bandeiras||[];S.capitais=S.capitais||[];S.hinos=S.hinos||[];S.p.forEach(p=>{while(p.st.length<9)p.st.push([0,0])});abrirJogo()}};
$('#bRegras').onclick=()=>{Som.toque();regras(()=>{$('#menu').hidden=true})};$('#bMenu').onclick=$('#bMenuT').onclick=()=>{Som.toque();abrirMenu()};
$('#chips').innerHTML=`<button data-c="">Mundo</button>`+Object.keys(CONT).map(c=>`<button data-c="${c}" style="--k:${CONT[c].c}"><i></i>${CONT[c].n}</button>`).join('');
$('#chips').onclick=e=>{const b=e.target.closest('button');if(!b)return;Som.voo();b.dataset.c?Mapa.irCont(b.dataset.c):Mapa.todo()};
$('#zoom').onclick=e=>{const b=e.target.closest('button');if(b){Som.toque();Mapa.zoom(+b.dataset.z)}};

/* confete */
const festa=(()=>{const c=$('#festa'),g=c.getContext('2d');let ps=[],r=0,u=0;const cs=['#FFD23F','#FF5D73','#C3DD32','#5CE1C6','#fff','#FF8FC0','#9B5DE5'];
 function f(t){const d=Math.min(.05,(t-u)/1000);u=t;g.clearRect(0,0,c.width,c.height);ps=ps.filter(p=>p.y<c.height+30);for(const p of ps){p.vy+=c.height*1.100*d;p.vx*=.985;p.x+=p.vx*d;p.y+=p.vy*d;p.a+=p.w*d;g.save();g.translate(p.x,p.y);g.rotate(p.a);g.scale(1,Math.cos(p.a*2));g.fillStyle=p.c;p.q?g.fillRect(-p.s/2,-p.s/3,p.s,p.s*.66):(g.beginPath(),g.arc(0,0,p.s/2,0,7),g.fill());g.restore()}if(ps.length)r=requestAnimationFrame(f);else{r=0;g.clearRect(0,0,c.width,c.height)}}
 return{soltar(n){const w=document.body.offsetWidth,a0=document.body.offsetHeight;if(c.width!==w||c.height!==a0){c.width=w;c.height=a0}const h=c.height;for(let i=0;i<n;i++){const e=i%2,a=(e?-1:1)*(.15+Math.random()*.55),v=h*(1+Math.random()*.7);ps.push({x:e?c.width*.95:c.width*.05,y:h,vx:Math.sin(a)*v,vy:-Math.cos(a)*v,a:Math.random()*6,w:Math.random()*10-5,s:h*(.012+Math.random()*.014),c:cs[sorteia(7)],q:Math.random()<.7})}if(!r){u=performance.now();r=requestAnimationFrame(f)}},parar(){ps=[]}}})();

/* sistema: botão voltar do Android, segundo plano, tamanho */
window.voltar=function(){if(!$('#menu').hidden){const b=$('#rOk')||$('#mVolta');if(b)b.click();return 1}if(tela==='jogo'){if($('#fLista'))$('#fLista').click();else if($('#cNao'))$('#cNao').click();else if($('#fIni'))$('#fIni').click();else abrirMenu();return 1}if(tela==='cadastro'){mostrar('inicio');return 1}return 0};
document.addEventListener('visibilitychange',()=>{Som.pausa(document.hidden);if(document.hidden){Hino.pausar(true);if(cron)abrirMenu()}});
/* sempre em paisagem. Tela de toque em pé: a página inteira é girada 90°.
   Janela alta em computador: o jogo fica em uma faixa horizontal, sem girar. */
const toqueTela=matchMedia('(pointer:coarse)');
const giravel=()=>toqueTela.matches||/Android|iPhone|iPad|iPod|Mobile|Silk/i.test(navigator.userAgent)||(navigator.maxTouchPoints>0&&screen.height>screen.width);
function ajustarTela(){const f=document.activeElement;if(f&&f.tagName==='INPUT'&&f.type!=='checkbox')return; // teclado aberto muda a altura
 const w=innerWidth,h=innerHeight,pe=h>w,d=pe&&giravel(),c=pe&&!d,b=document.body,r=document.documentElement;b.classList.toggle('deitado',d);b.classList.toggle('faixa',c);r.classList.toggle('empe',d);
 b.style.width=d?h+'px':c?w+'px':'';b.style.height=d?w+'px':c?w*.625+'px':'';if(tela==='jogo'){Mapa.medir();if(b.classList.contains('tab'))Tab.desenhar()}}
addEventListener('resize',ajustarTela);addEventListener('orientationchange',()=>{ajustarTela();setTimeout(ajustarTela,250);setTimeout(ajustarTela,800)});document.addEventListener('focusout',()=>setTimeout(ajustarTela,300));
document.addEventListener('fullscreenchange',()=>setTimeout(ajustarTela,300));if(toqueTela.addEventListener)toqueTela.addEventListener('change',ajustarTela);
/* tela cheia permite travar o giro de verdade; tenta no primeiro toque e sempre que o aparelho estiver em pé */
let tentouTrava=false;
function travarPaisagem(){const e=document.documentElement,trava=()=>screen.orientation&&screen.orientation.lock?screen.orientation.lock('landscape'):0,fim=()=>setTimeout(ajustarTela,300);
 if(!giravel())return;if(tentouTrava&&innerWidth>innerHeight)return;tentouTrava=true;
 if(document.fullscreenElement){Promise.resolve().then(trava).catch(()=>{}).then(fim);return}
 if(!e.requestFullscreen||!document.fullscreenEnabled)return;Promise.resolve(e.requestFullscreen({navigationUI:'hide'})).then(trava).catch(()=>{}).then(fim)}
document.addEventListener('click',e=>{if(!e.target.closest('input,label'))travarPaisagem()},true);
addEventListener('contextmenu',e=>e.preventDefault());
$('#mesa').checked=mesa;botoesMusica();
Mapa.prontas.then(()=>Mapa.pedir());if(document.fonts)document.fonts.load('20px Lilita').catch(()=>{});
ajustarTela();mostrar('inicio');
