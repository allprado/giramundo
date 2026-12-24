import re,base64,json,glob,os
W='/home/claude/giramundo/app/src/main/assets/www/';r=lambda f:open(W+f,encoding='utf-8').read()
b=lambda f:base64.b64encode(open(W+f,'rb').read()).decode()
css=re.sub(r'url\((fonts/[^)]+)\)',lambda m:'url(data:font/woff2;base64,'+b(m[1])+')',r('estilo.css'))
fl={os.path.basename(f)[:2]:('data:image/svg+xml;base64,' if f.endswith('svg') else 'data:image/webp;base64,')+b('flags/'+os.path.basename(f)) for f in glob.glob(W+'flags/*')}
m=r('mapa.js');j=r('jogo.js')
h=r('index.html').replace('<link rel="stylesheet" href="estilo.css">','<style>'+css+'</style>')
S={'mapa.js':m,'jogo.js':j}
h=re.sub(r'<script src="([^"]+)"></script>',lambda x:'<script>'+('window.FLAGS='+json.dumps(fl)+';\n' if x[1]=='dados.js' else '')+S.get(x[1],None or r(x[1]))+'</script>',h)
assert not re.search(r'(src|href)="(?!data)',h)
open('/home/claude/entrega/Giramundo.html','w',encoding='utf-8').write(h)
