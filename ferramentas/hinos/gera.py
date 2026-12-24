# gera hinos.js: trecho de cada hino (notas do MIDI) + letra traduzida
import json,glob,mido
W='/home/claude/giramundo/app/src/main/assets/www/';A=json.load(open('/home/claude/hinos/ana.json'));INI={'BR':30.5,'HU':0}
out={};info=[]
for l in open('/home/claude/hinos/letras.txt'):
    k,t=l.rstrip('\n').split('|');m=mido.MidiFile(glob.glob(f'/home/claude/hinos/v?/**/{k.lower()}.mid',recursive=True)[0]);tt=0;on={};N=[]
    for e in m:
        tt+=e.time
        if e.type=='note_on' and e.velocity and e.channel!=9:on.setdefault((e.channel,e.note),[]).append((tt,e.velocity))
        elif e.type in('note_off','note_on') and on.get((e.channel,e.note)):
            a,v=on[(e.channel,e.note)].pop(0);N.append((a,e.note,max(.05,tt-a),v))
    N.sort();z=N[0][0];s=INI.get(k,A[k].get('canto',(0,0))[1]);N=[(a-z-s,n,d,v) for a,n,d,v in N if -.06<=a-z-s<17]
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
    F=sorted([max(0,round(a*100)),n,round(d*100),max(1,round(v/127*9))] for n,x in u.items() for a,d,v in x)
    out[k]={'l':t.split(' / '),'d':round(fim+.4,1),'n':[y for x in F for y in x]};info.append((k,s,round(fim,1),len(F)))
open(W+'hinos.js','w').write('/* Trechos de hinos nacionais. Notas adaptadas dos arranjos MIDI de "National Anthems of the World" (github.com/Maicarons/openttd-national-anthem), licença CC BY 4.0. Letras: trechos anteriores a 1929, em tradução livre feita para o jogo. n: início, nota, duração (centésimos de segundo) e força */\nconst HINOS='+json.dumps(out,ensure_ascii=False,separators=(',',':'))+';\n')
import os;print(len(out),os.path.getsize(W+'hinos.js')//1024,'KB');print(info)
