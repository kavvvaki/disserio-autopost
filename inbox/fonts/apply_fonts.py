# Запуск из корня проекта, где лежит public/font: python3 путь/apply_fonts.py   (нужны fonttools и brotli)
# Старые rg/dg/mp/mb.woff2 не удаляй: их берут r.css и p.css.
import subprocess,sys,os,re
H=os.path.dirname(os.path.abspath(__file__))
css=open('client/site.css',encoding='utf-8').read(); pg=open('src/pages.js',encoding='utf-8').read()
F=re.compile(r'@font-face\{font-family:(?:RG|DG|MP);src:url\(/font/(?:rg|dg|mp|mb)\.woff2\)[^}]*\}')
if 'rg-l.woff2' in css: sys.exit('уже стоит')
assert len(F.findall(css))==4,'site.css изменился: жду 4 блока RG, DG, MP, MP'
assert pg.count('/font/rg.woff2')==1,'pages.js изменился: жду один preload rg.woff2'
subprocess.run([sys.executable,f'{H}/split_fonts.py','public/font'],check=True)
new=open('public/font/fonts.css',encoding='utf-8').read(); os.remove('public/font/fonts.css')
css=F.sub(lambda m,n=[0]:(n.__setitem__(0,n[0]+1),new if n[0]==1 else '')[1],css)
open('client/site.css','w',encoding='utf-8').write(css); open('src/pages.js','w',encoding='utf-8').write(pg.replace('/font/rg.woff2','/font/rg-l.woff2'))
print('готово: шрифты разделены, site.css и preload обновлены')
