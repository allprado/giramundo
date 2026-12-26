# gera hinos.js: trecho de cada hino (notas do MIDI) + letra traduzida
import json,glob,mido,os
W='/home/claude/giramundo/app/src/main/assets/www/';A=json.load(open('/home/claude/hinos/ana.json'));INI={'BR':30.5,'HU':0,'MY':3.05};IGUAL={'LI':('gb',-2),'ZA':('tz',2),'ZM':('tz',-1)} # mesma melodia, em outro tom
out={};info=[]
for l in open('/home/claude/hinos/letras.txt'):
    k,t=l.rstrip('\n').split('|');pista=k.endswith('*');k=k.rstrip('*')
    if os.path.exists(f'/home/claude/hinos/partituras/{k}.json'): # partitura curta: melodia, vozes internas e baixo
        a=json.load(open(f'/home/claude/hinos/partituras/{k}.json'));q=60/a['bpm'];F=[(b*q,n,d*q,8) for b,n,d in a['melody']]+[(b*q,n,d*q,5) for b,n,d in a['bass']]+[(b*q,n,d*q,4) for b,c,d in a['inner'] for n in c]
        F=sorted([round(x*100),n,round(d*96),v] for x,n,d,v in F);D=a['lengthBeats']*q
        out[k]={'l':t.split(' / '),'d':round(D+.4,1),'n':[y for x in F for y in x]};info.append((k,0,round(D,1),len(F)));continue
    arq,tom=IGUAL.get(k,(k.lower(),0));m=mido.MidiFile(glob.glob(f'/home/claude/hinos/v?/**/{arq}.mid',recursive=True)[0]);tt=0;on={};N=[]
    for e in m:
        tt+=e.time
        if e.type=='note_on' and e.velocity and e.channel!=9:on.setdefault((e.channel,e.note),[]).append((tt,e.velocity))
        elif e.type in('note_off','note_on') and on.get((e.channel,e.note)):
            a,v=on[(e.channel,e.note)].pop(0);N.append((a,e.note,max(.05,tt-a),v))
    N.sort();z=N[0][0];s=INI.get(k,A.get(k,{}).get('canto',(0,0))[1]);N=[(a-z-s,n,d,v) for a,n,d,v in N if -.06<=a-z-s<17]
    # fim: maior respiro entre notas da voz de cima, entre 11 e 15,5 s
    tp=[]
    for a,n,d,v in N:
        if tp and a-tp[-1][0]<.07:tp[-1][1]=max(tp[-1][1],n)
        elif n>=57:tp.append([a,n])
    c=[(tp[i+1][0]-tp[i][0],tp[i+1][0]) for i in range(len(tp)-1) if 11<=tp[i+1][0]<=15.5];fim=max(c)[1] if c else 14
    u={}
    for a,n,d,v in N:
        if a>=fim-.04:continue
        d=min(d,fim-a+.3,5);q=[x for x in u.get(n,[]) if abs(x[0]-a)<.05]
        if q:q[0][1]=max(q[0][1],d);q[0][2]=max(q[0][2],v)
        else:u.setdefault(n,[]).append([a,d,v])
    F=sorted([max(0,round(a*100)),n+tom,round(d*100),max(1,round(v/127*9))] for n,x in u.items() for a,d,v in x)
    out[k]={'l':t.split(' / '),'d':round(fim+.4,1),'n':[y for x in F for y in x]}
    if pista:out[k]['p']=1
    info.append((k,s,round(fim,1),len(F)))
open(W+'hinos.js','w').write('/* Trechos de hinos nacionais. Notas adaptadas dos arranjos MIDI de "National Anthems of the World" (github.com/Maicarons/openttd-national-anthem), licença CC BY 4.0; Suíça e Croácia, de arquivos livres de Rabanus Flavus no Wikimedia Commons. Letras: trechos anteriores a 1929, em tradução livre feita para o jogo; p: em vez da letra, uma pista. n: início, nota, duração (centésimos de segundo) e força */\nconst HINOS='+json.dumps(out,ensure_ascii=False,separators=(',',':'))+';\n')
import os;print(len(out),os.path.getsize(W+'hinos.js')//1024,'KB');print(info[63:])
