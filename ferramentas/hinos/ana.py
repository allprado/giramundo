import glob,mido,json,subprocess,os,urllib.request,numpy as np
L='BR FR US GB AR PT IT DE NL BE DK NO SE FI IS PL CZ SK HU RO BG GR SI RS AL UA LT LV LU IE MC AD ES HR MX CO VE EC PE BO CL PY UY CR SV HN GT NI PA CU DO HT CA AU NZ JP PH IN BD ID TO LR ZA AM AZ IL LB MT'.split()
ix=json.load(open('an/package/anthems/index.json'));R={}
os.makedirs('mp3',exist_ok=True)
def notas(p):
    m=mido.MidiFile(p);t=0;on={};N=[]
    for e in m:
        t+=e.time
        if e.type=='note_on' and e.velocity and e.channel!=9:on.setdefault((e.channel,e.note),[]).append((t,e.velocity))
        elif e.type in('note_off','note_on') and on.get((e.channel,e.note)):
            a,v=on[(e.channel,e.note)].pop(0);N.append((a,e.note,max(.05,t-a),v))
    return sorted(N)
def cr_midi(N,h=.2):
    T=N[-1][0]+2;C=np.zeros((int(T/h)+1,12))
    for a,n,d,v in N:C[int(a/h):int((a+d)/h)+1,n%12]+=1
    return C
def cr_mp3(p,h=.2,sr=11025):
    x=np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',p,'-ac','1','-ar',str(sr),'-f','s16le','-'],capture_output=True).stdout,np.int16)/32768.;H=int(h*sr);W=4096;w=np.hanning(W)
    f=np.fft.rfftfreq(W,1/sr);ok=(f>110)&(f<2000);pc=(np.round(69+12*np.log2(np.maximum(f,1)/440)).astype(int)%12);C=[]
    for i in range(0,len(x)-W,H):
        s=np.sqrt(np.abs(np.fft.rfft(x[i:i+W]*w)));s[~ok]=0;C.append(np.bincount(pc,s,12))
    return np.array(C)
nz=lambda C:(lambda D:D/np.maximum(np.linalg.norm(D,axis=1,keepdims=True),1e-6))(C-C.mean(axis=1,keepdims=True))
def dtw(A,B):
    # alinhamento por programação dinâmica; similaridade média no melhor caminho, melhor transposição
    A=nz(A)[::3];B=nz(B)[::3];b=-1
    for r in range(12):
        S=A@np.roll(B,r,axis=1).T;D=np.full((S.shape[0]+1,S.shape[1]+1),-1e9);D[0,:]=0;K=np.zeros_like(D)
        D[0,1:]=0
        for i in range(1,D.shape[0]):
            p=D[i-1];prev=np.maximum(p[:-1],p[1:]) # diagonal ou repete
            p2=np.concatenate([[-1e9],p[:-2]]) if len(p)>2 else prev
            D[i,1:]=S[i-1]+np.maximum(prev,p2)
        b=max(b,D[-1].max()/S.shape[0])
    return b
for k in L:
    g=glob.glob(f'v?/**/{k.lower()}.mid',recursive=True)
    if not g:print(k,'SEM MIDI');continue
    N=notas(g[0]);z=N[0][0];N=[(a-z,b,c,d) for a,b,c,d in N];r={'dur':round(N[-1][0],1),'n':len(N)}
    f=f'mp3/{k}.mp3'
    if not os.path.exists(f):
        subprocess.run(['curl','-s','-f','-m','60','-o',f,f'https://raw.githubusercontent.com/open-assets-hub/national-anthems/main/anthems/{k.lower()}/anthem.mp3'])
    if os.path.exists(f):
        B=cr_mp3(f);r['banda']=round(len(B)*.2,1);r['sim']=round(float(dtw(cr_midi(N),B)),2)
    if k in ix: # onde a melodia da partitura aparece
        a=json.load(open('an/package/anthems/'+ix[k]['file']));M=a['melody'][:14];ts=np.array([m[0] for m in M],float);ps=[m[1] for m in M];on=np.array([x[0] for x in N]);pp=np.array([x[1] for x in N])%12;best=(-1,)
        for s in sorted(set(np.round(on,1))):
            if s>N[-1][0]*.7:break
            for q in np.arange(.3,1.21,.03):
                for tr in range(12):
                    if not any((pp[(abs(on-s)<.09)]==(ps[0]+tr)%12)):continue
                    c=sum(bool(np.any(pp[abs(on-(s+t*q))<.1+.02*q*t/4]==(p+tr)%12)) for t,p in zip(ts,ps))/len(ps)
                    if c>best[0]+.001:best=(round(c,2),float(s),round(float(q),2),tr)
        r['canto']=best
    R[k]=r;print(k,r,flush=True)
json.dump(R,open('ana.json','w'))
