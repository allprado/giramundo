import json,io,base64
from playwright.sync_api import sync_playwright
from PIL import Image
ks=json.load(open('extra_flags.json'));W='../giramundo/app/src/main/assets/www/flags/';t=0
with sync_playwright() as p:
    b=p.chromium.launch();g=b.new_page(viewport={'width':320,'height':240})
    for k in ks:
        d=base64.b64encode(open(f'node_modules/flag-icons/flags/4x3/{k.lower()}.svg','rb').read()).decode()
        g.set_content(f'<body style="margin:0"><img style="display:block" width=320 height=240 src="data:image/svg+xml;base64,{d}">');g.wait_for_function('document.images[0].complete')
        im=Image.open(io.BytesIO(g.screenshot())).convert('RGB');im.save(W+k+'.webp',quality=80,method=6);import os;t+=os.path.getsize(W+k+'.webp')
print(len(ks),t)
