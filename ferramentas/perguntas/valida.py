import re,json,collections,unicodedata as U

BASE='europa america africa asia oceania novos'.split();D={}
def ler(f):
    c=None;o={}
    for l in open(f+'.txt'):
        l=l.strip()
        if not l: continue
        if l[0]=='@': c=l[1:];o[c]=[];continue
        p=[x.strip() for x in l.split('|')];assert len(p)==6,l
        o[c].append(p)
    return o
B={};[B.update(ler(f)) for f in BASE]
X={};[X.update(ler(f)) for f in ('extras1','extras2')]
n=lambda s:re.sub(r'\W+',' ',U.normalize('NFD',s.lower()).encode('ascii','ignore').decode()).strip()
tot=0;big=0
for c in B:
    b=B[c];x=X[c];assert len(b)==25 and len(x)==11,(c,len(b),len(x))
    al=b+x;tot+=len(al);seen={}
    for i,p in enumerate(al):
        if len({y.lower() for y in p[1:]})!=5: print('DUP',c,p)
        if len(n(p[1]))>3 and re.search(r'\b'+re.escape(n(p[1]))+r'\b',n(p[0])): print('LEAK',c,p[0],p[1])
        if len(p[0])>105: print('LONG',len(p[0]),p[0])
        if '...' in '|'.join(p): print('DOTS',p)
        if n(p[1]) in seen: print('SAME',c,p[1],'|',seen[n(p[1])],'|',p[0])
        seen[n(p[1])]=p[0]
print(len(B),tot)
