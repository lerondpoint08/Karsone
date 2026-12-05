import re, urllib.request, os, sys
BASE="http://localhost:3000"; OUT="/home/user/karsone-static"
pages={"/":"index.html","/cagnottes":"cagnottes.html","/frais":"frais.html","/securite":"securite.html","/partenaires":"partenaires.html","/contact":"contact.html",
"/mentions-legales":"mentions-legales.html","/cgu":"cgu.html","/confidentialite":"confidentialite.html","/cookies":"cookies.html","/conditions-de-collecte":"conditions-de-collecte.html",
"/connexion":"connexion.html","/inscription":"inscription.html"}
for slug in ["jean-martin","famille-benali","helene-rousseau"]:
    pages[f"/cagnotte/{slug}"]=f"cagnotte-{slug}.html"; pages[f"/cagnotte/{slug}/participer"]=f"participer-{slug}.html"
alias={"/creer":"connexion.html","/espace":"connexion.html","/admin":"connexion.html"}
assets=set()
def mapurl(u):
    path,_,frag=u.partition("#")
    if path=="" : return u
    if path in pages: return pages[path]+("#"+frag if frag else "")
    if path in alias: return alias[path]
    if path.startswith("/#") : return "index.html"+path[1:]
    return None
def fix(html):
    html=re.sub(r'<script\b[^>]*>.*?</script>','',html,flags=re.S)
    html=re.sub(r'<link[^>]+rel="(preload|modulepreload)"[^>]*>','',html)
    def href(m):
        attr,u=m.group(1),m.group(2)
        if u.startswith("/_next/") or u.startswith("/images/") or u=="/icon.svg":
            p=u.split("?")[0]; assets.add(p); return f'{attr}="{p.lstrip("/")}"'
        if u.startswith("/"):
            if u.startswith("/#"): return f'{attr}="index.html{u[1:]}"'
            r=mapurl(u.split("?")[0]); return f'{attr}="{r or "index.html"}"'
        return m.group(0)
    html=re.sub(r'(href|src)="([^"]*)"',href,html)
    html=html.replace('<form','<form novalidate')
    inject='''<style>#km{display:none}#km.o{display:flex}</style><script>
document.addEventListener('submit',e=>{e.preventDefault();alert_demo()});
function alert_demo(){let d=document.getElementById('demo-note');if(!d){d=document.createElement('div');d.id='demo-note';d.style.cssText='position:fixed;left:12px;right:12px;bottom:12px;z-index:99;background:#2e2c29;color:#fff;padding:14px 18px;border-radius:14px;font:15px Inter,sans-serif;text-align:center';d.textContent='Version de démonstration : cette action est désactivée.';document.body.appendChild(d)}d.style.display='block';setTimeout(()=>d.style.display='none',3000)}
document.addEventListener('DOMContentLoaded',()=>{const b=document.querySelector('button[aria-label="Ouvrir le menu"]');if(!b)return;const n=document.createElement('nav');n.id='km';n.style.cssText='position:absolute;left:0;right:0;top:72px;flex-direction:column;background:#fbf8f3;padding:8px 20px 20px;border-bottom:1px solid #e8dccb;z-index:50';
[['cagnottes.html','Les cagnottes'],['index.html#fonctionnement','Comment ça marche'],['frais.html','Frais'],['securite.html','Sécurité'],['connexion.html','Se connecter']].forEach(([h,l])=>{const a=document.createElement('a');a.href=h;a.textContent=l;a.style.cssText='padding:14px 0;border-bottom:1px solid #f3ece1;font-size:18px';n.appendChild(a)});
b.closest('header').appendChild(n);b.addEventListener('click',()=>n.classList.toggle('o'))});
</script>'''
    # SHARE_FIX : liens de partage vers les pages statiques
    html=re.sub(r'[^"\s>]*opengraph-image[^"\s<]*', 'https://lerondpoint08.github.io/karsone/images/hero-portrait.jpg', html)
    html=re.sub(r'(lerondpoint08\.github\.io/karsone)/cagnotte/([a-z0-9-]+)', lambda m: f'{m.group(1)}/cagnotte-{m.group(2)}.html', html)
    html=re.sub(r'(https%3A%2F%2Flerondpoint08\.github\.io%2Fkarsone)%2Fcagnotte%2F([a-z0-9-]+)', lambda m: f'{m.group(1)}%2Fcagnotte-{m.group(2)}.html', html)
    html=html.replace('</body>',inject+'</body>')
    return html
for path,name in pages.items():
    html=urllib.request.urlopen(BASE+path).read().decode()
    open(os.path.join(OUT,name),"w").write(fix(html))
for a in sorted(assets):
    dest=os.path.join(OUT,a.lstrip("/")); os.makedirs(os.path.dirname(dest),exist_ok=True)
    data=urllib.request.urlopen(BASE+a).read()
    if a.endswith(".css"):
        css=data.decode()
        for m in set(re.findall(r'url\((/_next/static/media/[^)]+)\)',css)):
            md=os.path.join(OUT,m.lstrip("/")); os.makedirs(os.path.dirname(md),exist_ok=True)
            open(md,"wb").write(urllib.request.urlopen(BASE+m).read())
        # chemins relatifs depuis _next/static/css/
        css=re.sub(r'url\(/_next/static/media/','url(../media/',css)
        data=css.encode()
    open(dest,"wb").write(data)
print(len(pages),"pages",len(assets),"assets")
