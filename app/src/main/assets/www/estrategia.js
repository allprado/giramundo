/* Modo estratégia: cartas de viagem e um continente sorteado para cada jogador conquistar */
const MAO=4,ALVO_CONT=3,BONUS_CONT=5,PERDA_BAG=2;
const CARTAS={
 bag:{n:'Bagagem extra',c:'#B34A12',curto:()=>`Dobra ou perde ${PERDA_BAG}`,t:()=>`Use antes de ver a pergunta. Acertando de primeira, os pontos dobram. Se não, você perde ${PERDA_BAG} ${mesa?'casas':'pontos'}.`,i:'<path fill-rule="evenodd" d="M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2h4a1 1 0 0 1 1 1v13a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1zM10 6h4V4h-4zM6.500 9v9h1.800V9zM15.700 9v9h1.800V9z"/>'},
 guia:{n:'Guia local',c:'#1F7A3B',curto:()=>'Tira opções erradas',t:()=>'Use na sua vez de responder. Tira 2 opções erradas, ou 4 nos desafios de bandeira e capital.',i:'<path d="M11 1h2v2h6l3 3-3 3h-6v2h6v6h-6v6h-2v-6H5l-3-3 3-3h6V9H5V3h6z"/>'},
 rota:{n:'Mudança de rota',c:'#0B7089',curto:()=>'Gira de novo',t:()=>'Não gostou do que saiu? Gire de novo a bússola ou a roleta do tema.',i:'<path d="M12 4a8 8 0 0 1 7.400 5H22l-4 5-4-5h2.300A5 5 0 0 0 7.700 9.500L5.300 7.700A8 8 0 0 1 12 4zM12 20a8 8 0 0 1-7.400-5H2l4-5 4 5H7.700a5 5 0 0 0 8.600-.5l2.400 1.800A8 8 0 0 1 12 20z"/>'},
 visto:{n:'Visto negado',c:'#B52A4E',curto:()=>'Bloqueia um tema do adversário',t:()=>'Use antes de girar a bússola. Bloqueia um tema na próxima roleta do adversário.',i:'<path fill-rule="evenodd" d="M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20zm0 3a7 7 0 0 1 4 1.300L6.300 16A7 7 0 0 1 12 5zm0 14a7 7 0 0 1-4-1.300L17.700 8A7 7 0 0 1 12 19z"/>'},
 seguro:{n:'Seguro-viagem',c:'#6237B5',curto:()=>'Anula e gira de novo',t:()=>'Caiu em “Perca a vez”? O seguro anula, e você gira a bússola de novo.',i:'<path fill-rule="evenodd" d="M12 1l9 3v7c0 6-4 10-9 12-5-2-9-6-9-12V4zM10.800 16.500l6.500-7.500-2-1.700-4.600 5.300-2.200-2.200L6.700 12z"/>'}};
let estr=guarda.ler('gm_estr')!==0,bagagem=false,vis=null; // bagagem: a carta vale nesta rodada; vis: placar mostrado enquanto os peões andam
function mudarEstr(v){estr=v;guarda.por('gm_estr',v?1:0);$('#estr').checked=v}
const vale=t=>VALOR[t]*(bagagem&&!t?2:1);
const glifo=c=>`<svg viewBox="0 0 24 24" fill="#fff">${CARTAS[c].i}</svg>`;
function novaCarta(mao){const l=Object.keys(CARTAS),f=l.filter(c=>!mao.includes(c)),u=f.length?f:l;return u[sorteia(u.length)]}
function prepararEstrategia(){S.estr=true;const c=embaralha(Object.keys(CONT));S.p.forEach((p,i)=>{p.cont=c[i];p.conq=false;p.seq=0;p.uso=0;p.bloq=null;p.cartas=[];for(let n=0;n<3;n++)p.cartas.push(novaCarta(p.cartas))})}
/* cartas da lista que o jogador ainda pode usar nesta rodada: só uma por rodada */
const podeUsar=(i,l)=>S.estr&&S.p[i].uso!==S.rodada?l.filter(c=>S.p[i].cartas.includes(c)):[];
function usar(i,c){const p=S.p[i];p.cartas.splice(p.cartas.indexOf(c),1);p.uso=S.rodada;Som.carimbo();paineis()}
const noCont=i=>new Set(S.p[i].selos.filter(s=>PAISES[s[0]]&&PAISES[s[0]].o===S.p[i].cont).map(s=>s[0])).size;
function painelEstr(i){if(!S.estr)return'';const p=S.p[i],n=Math.min(ALVO_CONT,noCont(i)),k=CONT[p.cont];
 return`<div class="mis ${p.conq?'conq':''}" style="--k:${k.c}" aria-label="Missão: ${n} de ${ALVO_CONT} países da ${k.n}"><b>${k.n}</b><span>${Array.from({length:ALVO_CONT},(_,j)=>`<i class="${j<n?'on':''}"></i>`).join('')}</span></div><div class="mao ${p.uso===S.rodada?'usou':''}">${Array.from({length:MAO},(_,j)=>p.cartas[j]?`<i style="--k:${CARTAS[p.cartas[j]].c}" aria-label="${CARTAS[p.cartas[j]].n}">${glifo(p.cartas[j])}</i>`:'<i class="vz"></i>').join('')}</div>`}
const botaoCarta=c=>`<button class="uc" data-c="${c}" style="--k:${CARTAS[c].c}">${glifo(c)}<span><b>${CARTAS[c].n}</b>${CARTAS[c].curto()}</span></button>`;
/* depois de uma roleta: oferece as cartas que servem agora; sem nenhuma, só espera um pouco */
async function decidir(v,l,ms){const u=podeUsar(v,l);if(!u.length){await espera(ms);return null}
 const d=document.createElement('div');d.className='usa';d.innerHTML=u.map(botaoCarta).join('')+'<button class="bt sol" data-c="">Seguir</button>';$('.res').after(d);
 return new Promise(r=>d.onclick=e=>{const b=e.target.closest('button');if(!b)return;Som.toque();d.remove();r(b.dataset.c||null)})}
/* visto negado: escolhido antes de girar a bússola */
function oferecerVisto(v){if(!podeUsar(v,['visto']).length||S.p[1-v].bloq!=null)return;const d=document.createElement('div');d.className='usa';$('.res').after(d);
 const ini=()=>{$('.res').hidden=false;d.innerHTML=botaoCarta('visto');d.firstChild.onclick=()=>{Som.toque();$('.res').hidden=true;d.innerHTML=`<p>Que tema bloquear para ${nm(1-v)}?</p>`+TEMAS.map((t,i)=>`<button class="ut" data-t="${i}" style="--k:${t.c}">${icone(i)}${i?t.n:'Turismo'}</button>`).join('')+'<button class="bt branco" data-t="">Voltar</button>';
   d.querySelectorAll('button').forEach(b=>b.onclick=()=>{if(b.dataset.t===''){Som.toque();ini();return}const t=+b.dataset.t;S.p[1-v].bloq=t;usar(v,'visto');$('.res').hidden=false;d.innerHTML=`<p>${TEMAS[t].n}: visto negado para ${nm(1-v)}!</p>`})}};ini()}
/* cartão rápido no centro da tela para bônus, perdas e cartas novas */
function mostrarEvento(i,h,ms,cor){tirarGanho();const d=document.createElement('div');d.id='ganho';d.setAttribute('role','status');d.innerHTML=`<div class="gcx evt" style="--c:${cor||CORES[i]};animation-duration:${ms}ms">${h}</div>`;document.body.appendChild(d);tirarGanho.t=setTimeout(tirarGanho,ms);return espera(ms)}
const EVENTOS={
 conq:e=>[`${av(e.i,1)}<div class="gz">${CONT[S.p[e.i].cont].n} conquistada!</div><div class="gt">Mais ${pontos(BONUS_CONT)} para ${nm(e.i)}</div>`,2900,CONT[S.p[e.i].cont].c],
 perde:e=>[`${av(e.i,5)}<div class="gz">A bagagem pesou!</div><div class="gt">${nm(e.i)} perde ${pontos(e.d)}</div>`,2300,'#4A5B6C'],
 carta:e=>[`<div class="gcarta">${glifo(e.c)}</div><div class="gz">Carta nova!</div><div class="gt">${nm(e.i)} ganhou ${CARTAS[e.c].n}</div>`,2300,CARTAS[e.c].c]};
/* apresentação: sorteia os continentes à vista dos dois e explica as cartas; no modo mesa cada um lê o seu lado */
function apresentar(){const minha=++sessao;orientar(0);fundo(false);$('#faixa').textContent='';const ks=Object.keys(CONT);
 modal(`<div class="dupla missao">${[0,1].map(i=>`<div class="perg l${i}"><div class="quem">${av(i)}<div><b>${nm(i)}</b>Sua missão é conquistar</div></div><div class="sorte lil">?</div><p class="mexp"></p><div class="mcartas">${S.p[i].cartas.map(c=>`<div class="mc" style="--k:${CARTAS[c].c}"><i>${glifo(c)}</i><span><b>${CARTAS[c].n}</b>${CARTAS[c].t()}</span></div>`).join('')}</div><button class="bt grande sol comeca" disabled>Começar a viagem</button></div>`).join('')}</div>`);
 const L=[...document.querySelectorAll('.missao .perg')],por=(i,c)=>{const e=L[i].querySelector('.sorte');e.textContent=CONT[c].n;e.style.background=CONT[c].c};let n=0;
 const gira=()=>{if(minha!==sessao)return;if(n++<16){const a=sorteia(ks.length);por(0,ks[a]);por(1,ks[(a+1+sorteia(ks.length-1))%ks.length]);Som.giro();setTimeout(gira,60+n*9);return}
  Som.tema();[0,1].forEach(i=>{por(i,S.p[i].cont);const e=L[i];e.querySelector('.sorte').classList.add('pronto');e.querySelector('.mexp').textContent=`Acerte perguntas de ${ALVO_CONT} países da ${CONT[S.p[i].cont].n} e ganhe ${BONUS_CONT} ${mesa?'casas':'pontos'} extras.`;const b=e.querySelector('.comeca');b.disabled=false;b.onclick=()=>{if(minha!==sessao)return;Som.toque();S.apres=true;modal('');rodada()}})};gira()}
/* explicação, aberta por “Como jogar” */
function regrasCartas(ao){$('#menu').innerHTML=`<div class="cx rcartas"><h2>Modo estratégia</h2><p>No início, o jogo sorteia um continente diferente para cada um. Quem carimbar ${ALVO_CONT} países do seu ganha ${BONUS_CONT} pontos extras.</p><p>Cada um começa com 3 cartas, pode usar uma por rodada e guardar até ${MAO}. Acertar de primeira em duas rodadas suas seguidas rende uma carta nova.</p><div class="mcartas">${Object.keys(CARTAS).map(c=>`<div class="mc" style="--k:${CARTAS[c].c}"><i>${glifo(c)}</i><span><b>${CARTAS[c].n}</b>${CARTAS[c].t()}</span></div>`).join('')}</div><div class="botoes"><button class="bt grande sol" id="rcOk">Entendi</button></div></div>`;$('#menu').hidden=false;$('#rcOk').onclick=()=>{Som.toque();ao()}}
$('#estr').checked=estr;$('#estr').onchange=e=>{Som.toque();mudarEstr(e.target.checked)};
