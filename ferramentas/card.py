import subprocess
from playwright.sync_api import sync_playwright
subprocess.run(['node','/home/claude/tools/card.mjs','/tmp/card.html'],check=True)
with sync_playwright() as p:
    b=p.chromium.launch();g=b.new_page(viewport={'width':1200,'height':630});g.goto('file:///tmp/card.html');g.wait_for_timeout(600)
    g.screenshot(path='/home/claude/repo/docs/compartilhar.jpg',type='jpeg',quality=90);b.close()
