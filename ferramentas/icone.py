from playwright.sync_api import sync_playwright
import re
g='''<circle cx="50" cy="50" r="30" fill="#38C1DC" stroke="#17324D" stroke-width="3"/><clipPath id="c"><circle cx="50" cy="50" r="28.500"/></clipPath><g clip-path="url(#c)"><path d="M18 30Q34 18 46 26Q50 36 40 40Q42 50 34 54Q22 48 18 30Z" fill="#FF5D73"/><path d="M36 58Q50 56 50 66Q46 76 41 84Q32 72 36 58Z" fill="#C3DD32"/><path d="M58 22Q76 24 86 42Q80 56 70 52Q64 44 58 42Q54 30 58 22Z" fill="#23B98A"/><path d="M58 56Q70 54 72 62Q68 76 62 78Q56 68 58 56Z" fill="#FFC43D"/></g><g transform="rotate(38 50 50)"><path d="M50 13L58 50H42Z" fill="#FFD23F" stroke="#17324D" stroke-width="3" stroke-linejoin="round"/><path d="M50 87L58 50H42Z" fill="#fff" stroke="#17324D" stroke-width="3" stroke-linejoin="round"/><circle cx="50" cy="50" r="4.500" fill="#17324D"/></g>'''
R='/home/claude/giramundo/app/src/main/res/'
with sync_playwright() as p:
    b=p.chromium.launch()
    def f(px,out,vb,bg):
        q=b.new_page(viewport={'width':px,'height':px});q.set_content(f'<body style="margin:0"><svg xmlns="http://www.w3.org/2000/svg" viewBox="{vb}" width="{px}" height="{px}" style="display:block">{bg}{g}</svg>');q.screenshot(path=R+out,omit_background=True);q.close()
    f(432,'mipmap-xxxhdpi/ic_frente.png','-14 -14 128 128','')
    bg='<rect x="8" y="8" width="84" height="84" rx="20" fill="#1799BD"/>'
    f(192,'mipmap-xxxhdpi/ic_launcher.png','4 4 92 92',bg);f(96,'mipmap-xhdpi/ic_launcher.png','4 4 92 92',bg)
