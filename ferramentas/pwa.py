import json,re
from playwright.sync_api import sync_playwright
D='/home/claude/repo/docs/'
src=open('/home/claude/tools/icone.py').read();g=re.search(r"g='''(.*?)'''",src,re.S)[1]
with sync_playwright() as p:
    b=p.chromium.launch()
    # favicon: mesmo desenho do ícone do aplicativo, com cantos arredondados
    svg=f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="8 8 84 84"><rect x="8" y="8" width="84" height="84" rx="20" fill="#1799BD"/>{g}</svg>';open(D+'favicon.svg','w').write(svg)
    from PIL import Image
    import io
    im=[]
    for px in (48,32,16):
        q=b.new_page(viewport={'width':px,'height':px});q.set_content('<body style="margin:0">'+svg.replace('<svg ',f'<svg width="{px}" height="{px}" style="display:block" '));im.append(Image.open(io.BytesIO(q.screenshot(omit_background=True))).convert('RGBA'))
    im[0].save(D+'favicon.ico',sizes=[(48,48),(32,32),(16,16)],append_images=im[1:])
    for px in (192,512):
        q=b.new_page(viewport={'width':px,'height':px});q.set_content(f'<body style="margin:0"><svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" width="{px}" height="{px}" style="display:block"><rect width="100" height="100" fill="#1799BD"/>{g}</svg>');q.screenshot(path=D+f'icone-{px}.png')
json.dump({"name":"Giramundo","short_name":"Giramundo","lang":"pt-BR","start_url":"./","scope":"./","display":"fullscreen","orientation":"landscape","background_color":"#1799BD","theme_color":"#1799BD","icons":[{"src":f"icone-{x}.png","sizes":f"{x}x{x}","type":"image/png","purpose":"any maskable"} for x in (192,512)]},open(D+'manifest.webmanifest','w'),ensure_ascii=False,indent=1)
h=open('/home/claude/entrega/Giramundo.html',encoding='utf-8').read()
h=re.sub(r'<link rel="icon" type="image/svg\+xml" href="data:[^>]*>','',h,count=1)
t='<title>Giramundo</title>';assert h.count(t)==1
import subprocess;subprocess.run(['python3','/home/claude/tools/card.py'],check=True)
U='https://allprado.github.io/giramundo/';DS='Jogo de perguntas para dois jogadores ou duas equipes. São 194 países e mais de 9 mil perguntas, com desafios de mapa, bandeira e capital.'
m=lambda **k:''.join(f'<meta property="og:{a.replace("_",":")}" content="{v}">' for a,v in k.items())
OG=f'<meta name="description" content="{DS}"><link rel="canonical" href="{U}">'+m(type='website',site_name='Giramundo',title='Giramundo: a volta ao mundo em 194 países',description=DS,url=U,locale='pt_BR',image=U+'compartilhar.jpg',image_type='image/jpeg',image_width='1200',image_height='630',image_alt='Giramundo: dois jogadores ligados por um avião sobre o globo')+f'<meta name="twitter:card" content="summary_large_image"><meta name="twitter:title" content="Giramundo: a volta ao mundo em 194 países"><meta name="twitter:description" content="{DS}"><meta name="twitter:image" content="{U}compartilhar.jpg">'
open(D+'index.html','w',encoding='utf-8').write(h.replace(t,t+OG+'<link rel="icon" href="favicon.ico" sizes="48x48 32x32 16x16"><link rel="icon" href="favicon.svg" type="image/svg+xml" sizes="any"><link rel="manifest" href="manifest.webmanifest"><meta name="theme-color" content="#1799BD"><meta name="mobile-web-app-capable" content="yes"><meta name="apple-mobile-web-app-capable" content="yes"><link rel="apple-touch-icon" href="icone-192.png">'))
