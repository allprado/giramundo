# página para ouvir todos os trechos do Desafio do Hino
import re,json,subprocess
W='/home/claude/giramundo/app/src/main/assets/www/';t=open(W+'jogo.js').read();h=open(W+'hinos.js').read();f="ativo:()=>!!vivo}})();";i=t.index("const Hino=");p=t[i:t.index(f,i)+len(f)]
O='/home/claude/entrega/Giramundo-amostra-hinos.html';a=open(O).read()
N=json.loads(subprocess.run(['node','-e','const c=require("/home/claude/map/ld.js");const o={};for(const k in c.PAISES)o[k]=c.PAISES[k].n;console.log(JSON.stringify(o))'],capture_output=True,text=True).stdout)
ks=re.findall(r'"([A-Z]{2})":\{"l"',h);NOVO='CH HR EE LI CY ZA LS TZ ZM SM AT EG MA AM SR FJ MY KE GN'.split()
cab=a[:a.index('<script>')];cab=re.sub(r'Os \d+ hinos',f'Os {len(ks)} hinos',cab)
if '.n{' not in cab:cab=cab.replace('</style>','.n{font-size:12px;background:#1799BD;color:#fff;border-radius:6px;padding:2px 7px;margin-left:8px;vertical-align:2px}</style>').replace('como no Desafio do Hino.','como no Desafio do Hino. Os novos vêm primeiro.')
open(O,'w').write(cab+'<script>'+h+p+'const N='+json.dumps({k:N[k] for k in ks},ensure_ascii=False)+',NV='+json.dumps(NOVO)+''';let at=null,tm;const L=document.getElementById('l'),v=k=>NV.includes(k)?0:1;
L.innerHTML=Object.keys(HINOS).sort((a,b)=>v(a)-v(b)||N[a].localeCompare(N[b],'pt')).map(k=>`<div class="c"><button data-k="${k}">Ouvir</button><div><b>${N[k]}</b>${v(k)?'':'<span class="n">novo</span>'}<p>${HINOS[k].p?'Pista: ':''}${HINOS[k].l.join('<br>')}</p></div></div>`).join('');
const para=()=>{Hino.parar();clearTimeout(tm);if(at){at.textContent='Ouvir';at.classList.remove('on');at=null}};
L.onclick=e=>{const b=e.target.closest('button');if(!b)return;const m=b===at;para();if(m)return;at=b;b.textContent='Parar';b.classList.add('on');const h=HINOS[b.dataset.k];Hino.tocar(h);tm=setTimeout(para,h.d*1000+600)};</script></html>''');print(len(ks))
