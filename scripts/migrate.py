"""Respectful, reproducible public legacy-site migration. No authentication."""
from pathlib import Path
from urllib.parse import urljoin, urlparse, urldefrag, unquote, quote
from urllib.request import Request, urlopen
from bs4 import BeautifulSoup, Comment
import json, re, time, hashlib, concurrent.futures

ROOT = Path(__file__).resolve().parents[1]
BASE = 'https://godsonschool.com/'
SNAP = ROOT / 'docs' / 'legacy'
SNAP.mkdir(parents=True, exist_ok=True)
ASSETS = ROOT / 'public' / 'images' / 'legacy'
ASSETS.mkdir(parents=True, exist_ok=True)

def fetch(url):
    req = Request(quote(url, safe=':/?&=%+#'), headers={'User-Agent': 'GodsonWebsiteMigration/1.0 (public school website redesign)'})
    with urlopen(req, timeout=40) as res:
        return res.read(), res.headers.get('Content-Type', ''), res.status, res.url

def local_asset(url):
    path = unquote(urlparse(url).path)
    name = re.sub(r'[^a-zA-Z0-9._-]', '-', path.strip('/'))
    if len(name) > 180: name = hashlib.sha256(url.encode()).hexdigest()[:16] + Path(path).suffix
    return '/'+('documents/' if re.search(r'\.(pdf|docx?|xlsx?)$', path, re.I) else 'images/legacy/')+name

pages, failures, asset_sources, css_urls = [], [], {}, set()
queue = [BASE+'index.php']
seen = set()
while queue and len(seen) < 400:
    url = queue.pop(0)
    if url in seen: continue
    seen.add(url)
    try:
        data, ct, status, final_url = fetch(url)
        if 'html' not in ct: continue
        url = unquote(final_url)
        seen.add(url)
        html = data.decode('utf-8-sig', errors='replace')
        soup = BeautifulSoup(html, 'html.parser')
        for el in soup.find_all(string=lambda v:isinstance(v, Comment)): el.extract()
        filename = urlparse(url).path.strip('/') or 'index.php'
        filename = filename.replace('/','--')
        if urlparse(url).query: filename += '--' + hashlib.sha256(urlparse(url).query.encode()).hexdigest()[:12]
        (SNAP / (filename+'.html')).write_text(html, encoding='utf-8')
        images = []
        for el in soup.select('img[src], source[src], video[src], video[poster], a[href], link[href]'):
            attr = 'href' if el.name in ['a','link'] else ('poster' if el.name=='video' and el.get('poster') else 'src')
            raw = el.get(attr,'').strip()
            if not raw or raw.startswith(('#','mailto:','tel:','javascript:','data:')): continue
            target = urldefrag(urljoin(url,raw))[0]
            parsed = urlparse(target)
            if parsed.hostname not in ['godsonschool.com','www.godsonschool.com']: continue
            target = target.replace('http://','https://').replace('www.godsonschool.com','godsonschool.com')
            if re.search(r'\.(png|jpe?g|gif|webp|svg|ico|pdf|docx?|xlsx?|mp4|webm)$',parsed.path,re.I):
                asset_sources.setdefault(target, {'url':target,'local':local_asset(target),'sources':[],'alt':el.get('alt','')})
                if url not in asset_sources[target]['sources']: asset_sources[target]['sources'].append(url)
                if el.name=='img': images.append(target)
            elif parsed.path.endswith('.css'):
                css_urls.add(target)
            elif el.name=='a' and (parsed.path.endswith(('.php','.html','.htm')) or parsed.path.endswith('/') or not Path(parsed.path).suffix) and target not in seen:
                if target not in queue: queue.append(target)
        for script in soup(['script','style','nav','header','footer']): script.decompose()
        # Keep all remaining text; use headings to split the actual content later.
        text = soup.get_text('\n', strip=True)
        links = [{'label':a.get_text(' ',strip=True),'url':urljoin(url,a.get('href',''))} for a in soup.select('a[href]')]
        pages.append({'url':url,'file':filename,'title':soup.title.get_text(' ',strip=True) if soup.title else '', 'headings':[h.get_text(' ',strip=True) for h in soup.select('h1,h2,h3,h4,h5,h6')], 'text':text,'images':list(dict.fromkeys(images)), 'links':links,'status':status})
        print('PAGE',filename,len(images),flush=True)
    except Exception as e:
        failures.append({'url':url,'error':str(e)})
        print('FAILED',url,str(e),flush=True)
    time.sleep(.15)

hero = []
for url in sorted(css_urls):
    try:
        data, _, _, _ = fetch(url)
        css = data.decode('utf-8',errors='replace')
        (SNAP / ('css-'+Path(urlparse(url).path).name)).write_text(css,encoding='utf-8')
        for raw in re.findall(r'url\([\'\"]?([^\)\'\"]+)',css):
            target = urljoin(url,raw)
            if urlparse(target).hostname=='godsonschool.com' and re.search(r'\.(png|jpe?g|gif|webp|svg)$',target,re.I):
                asset_sources.setdefault(target,{'url':target,'local':local_asset(target),'sources':[],'alt':''})
                asset_sources[target]['sources'].append(url)
        for num, body in re.findall(r'\.banner-w3ls-(\d+)\s*\{([^}]+)',css):
            found = re.search(r'url\([\'\"]?([^\)\'\"]+)',body)
            if found: hero.append({'order':int(num),'url':urljoin(url,found.group(1))})
    except Exception as e: failures.append({'url':url,'error':str(e)})

def download(item):
    target=ROOT/'public'/item['local'].lstrip('/')
    target.parent.mkdir(parents=True,exist_ok=True)
    try:
        if target.exists():
            data=target.read_bytes()
            ct='application/pdf' if target.suffix=='.pdf' else 'image/'+target.suffix.lstrip('.')
        else:
            data,ct,status,_=fetch(item['url'])
        if 'text/html' in ct: raise ValueError('Asset returned HTML')
        target.write_bytes(data)
        item.update(status='downloaded',bytes=len(data),contentType=ct)
        try:
            from PIL import Image
            with Image.open(target) as im: item.update(width=im.width,height=im.height)
        except Exception: pass
    except Exception as e: item.update(status='unavailable',error=str(e))
    return item

with concurrent.futures.ThreadPoolExecutor(max_workers=4) as pool:
    assets=list(pool.map(download, asset_sources.values()))
for a in assets:
    a['category']='Official document' if a['local'].startswith('/documents/') else 'Branding' if any(x in a['local'] for x in ['logo','favicon']) else 'Gallery photograph' if '/photo-gallery/' in a['url'] else 'Legacy interface asset' if a.get('width',0)<200 else 'Legacy school website photograph'
    a['usageApproval']='Publicly published on the original school website; school to confirm republication rights and student photography consent before public launch.'
    a['verificationStatus']='Downloaded and locally available' if a['status']=='downloaded' else 'Needs review'
    if a['status']=='downloaded': a['sha256']=hashlib.sha256((ROOT/'public'/a['local'].lstrip('/')).read_bytes()).hexdigest()
(ROOT/'docs'/'legacy-crawl.json').write_text(json.dumps({'pages':pages,'failures':failures,'hero':sorted(hero,key=lambda x:x['order'])},ensure_ascii=False,indent=2),encoding='utf-8')
(ROOT/'docs'/'asset-inventory.json').write_text(json.dumps(assets,ensure_ascii=False,indent=2),encoding='utf-8')
print('COMPLETE',len(pages),'pages',len(assets),'assets',len(failures),'failures','hero:',hero,flush=True)
