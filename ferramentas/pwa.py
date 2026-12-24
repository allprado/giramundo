import json,re
from playwright.sync_api import sync_playwright
D='/home/claude/repo/docs/'
src=open('/home/claude/tools/icone.py').read();g=re.search(r"g='''(.*?)'''",src,re.S)[1]
with sync_playwright() as p:
    b=p.chromium.launch()
    for px in (192,512):
        q=b.new_page(viewport={'width':px,'height':px});q.set_content(f'<body style="margin:0"><svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" width="{px}" height="{px}" style="display:block"><rect width="100" height="100" fill="#1799BD"/>{g}</svg>');q.screenshot(path=D+f'icone-{px}.png')
json.dump({"name":"Giramundo","short_name":"Giramundo","lang":"pt-BR","start_url":"./","scope":"./","display":"fullscreen","orientation":"landscape","background_color":"#1799BD","theme_color":"#1799BD","icons":[{"src":f"icone-{x}.png","sizes":f"{x}x{x}","type":"image/png","purpose":"any maskable"} for x in (192,512)]},open(D+'manifest.webmanifest','w'),ensure_ascii=False,indent=1)
h=open('/home/claude/entrega/Giramundo.html',encoding='utf-8').read()
t='<title>Giramundo</title>';assert h.count(t)==1
open(D+'index.html','w',encoding='utf-8').write(h.replace(t,t+'<link rel="manifest" href="manifest.webmanifest"><meta name="theme-color" content="#1799BD"><meta name="mobile-web-app-capable" content="yes"><meta name="apple-mobile-web-app-capable" content="yes"><link rel="apple-touch-icon" href="icone-192.png">'))
