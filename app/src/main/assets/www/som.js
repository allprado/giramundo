// Sons e música sintetizados na hora (sem arquivos de áudio)
const Som=(()=>{
 let ctx,fx,mus,ligado=true,musica=true,passo=0,prox=0,timer=null,baixo=false;
 try{const c=JSON.parse(localStorage.getItem('gm_som'));if(c){ligado=c.l;musica=c.m}}catch(e){}
 const salvar=()=>{try{localStorage.setItem('gm_som',JSON.stringify({l:ligado,m:musica}))}catch(e){}};
 function init(){
  if(!ctx){const C=window.AudioContext||window.webkitAudioContext;if(!C)return false;ctx=new C();
   fx=ctx.createGain();mus=ctx.createGain();const lim=ctx.createDynamicsCompressor();fx.connect(lim);mus.connect(lim);lim.connect(ctx.destination);
   fx.gain.value=ligado?.8:0;mus.gain.value=musica?.16:0;prox=ctx.currentTime+.1;timer=setInterval(compor,60);}
  if(ctx.state==='suspended')ctx.resume();return true}
 function nota(f,t,d,tipo,v,dest,f2){const o=ctx.createOscillator(),g=ctx.createGain();o.type=tipo;o.frequency.setValueAtTime(f,t);if(f2)o.frequency.exponentialRampToValueAtTime(f2,t+d);
  g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(v,t+.008);g.gain.exponentialRampToValueAtTime(.0001,t+d);o.connect(g);g.connect(dest||fx);o.start(t);o.stop(t+d+.02)}
 function chiado(t,d,v,f1,f2,q){const n=ctx.sampleRate*d|0,b=ctx.createBuffer(1,n,ctx.sampleRate),x=b.getChannelData(0);for(let i=0;i<n;i++)x[i]=Math.random()*2-1;
  const s=ctx.createBufferSource(),fl=ctx.createBiquadFilter(),g=ctx.createGain();s.buffer=b;fl.type='bandpass';fl.Q.value=q||1;fl.frequency.setValueAtTime(f1,t);fl.frequency.exponentialRampToValueAtTime(f2,t+d);
  g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.0001,t+d);s.connect(fl);fl.connect(g);g.connect(fx);s.start(t)}
 const hz=m=>440*Math.pow(2,(m-69)/12);
 // melodia de marimba em ciclo de 4 acordes
 const AC=[[60,64,67,72],[57,60,64,69],[53,57,60,65],[55,59,62,67]],PAD=[0,2,1,3,2,1,3,2, 0,3,2,1,3,1,2,3];
 function compor(){if(!ctx||ctx.state!=='running')return;if(prox<ctx.currentTime)prox=ctx.currentTime+.05;
  while(prox<ctx.currentTime+.2){const c=AC[(passo>>4)%4],i=passo%16;
   if(musica&&!baixo){if(i%8===0)nota(hz(c[0]-24),prox,.5,'triangle',.9,mus);if((passo*7+(passo>>4))%5!==0){const n=hz(c[PAD[i]]+12);nota(n,prox,.35,'sine',.7,mus);nota(n*4,prox,.06,'sine',.15,mus)}}
   passo++;prox+=.19}}
 const S={
  toque(){nota(620,T(),.09,'triangle',.4,0,880)},
  tique(){nota(1300,T(),.03,'square',.12)},
  giro(){chiado(T(),.03,.5,2600,1500,3)},
  voo(){chiado(T(),.55,.5,300,1800,1.2)},
  segundo(f){nota(f?1050:760,T(),.07,'sine',f?.5:.22)},
  tema(){[67,72,76].forEach((m,i)=>nota(hz(m),T()+i*.09,.3,'triangle',.4))},
  certo(){[60,64,67,72,76].forEach((m,i)=>{nota(hz(m+12),T()+i*.08,.4,'triangle',.45);nota(hz(m),T()+i*.08,.3,'square',.08)});chiado(T()+.35,.6,.15,6000,9000,1)},
  errado(){nota(300,T(),.28,'sawtooth',.22,0,180);nota(200,T()+.26,.5,'sawtooth',.24,0,90)},
  casa(n){const m=[60,62,64,67,69][n%5]+12;nota(hz(m),T(),.22,'triangle',.5);chiado(T(),.03,.35,1800,700,2)},
  volta(){nota(260,T(),.2,'triangle',.5,0,170);chiado(T(),.03,.3,900,400,2)},
  carimbo(){nota(150,T(),.16,'sine',.9,0,50);chiado(T(),.08,.6,900,300,1)},
  vitoria(){const m=[60,60,60,64,67,64,67,72,76,79,84],d=[0,.12,.24,.36,.6,.75,.9,1.050,1.250,1.450,1.650];m.forEach((n,i)=>{nota(hz(n+12),T()+d[i],.45,'triangle',.4);nota(hz(n),T()+d[i],.4,'square',.1);});for(let i=0;i<6;i++)chiado(T()+.4+i*.3,.4,.22,500,5000,1)}
 };
 const T=()=>ctx.currentTime;const r={};
 for(const k in S)r[k]=a=>{if(ligado&&init())try{S[k](a)}catch(e){}};
 r.init=init;r.baixar=v=>{baixo=v};
 r.pausa=v=>{if(ctx)v?ctx.suspend():ctx.resume()};
 r.estado=()=>({ligado,musica});
 r.alternar=q=>{if(q==='s'){ligado=!ligado;if(fx)fx.gain.value=ligado?.8:0}else{musica=!musica;if(mus)mus.gain.value=musica?.16:0}salvar()};
 return r})();
