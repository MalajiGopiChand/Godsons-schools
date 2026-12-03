"""Create an auditable, sanitized content repository from the migration snapshots."""
from pathlib import Path
from bs4 import BeautifulSoup, Comment
from urllib.parse import urljoin, urlparse, parse_qs, unquote, quote
import json, re, html

ROOT=Path(__file__).resolve().parents[1]
DATA=ROOT/'src/data'; DATA.mkdir(parents=True,exist_ok=True)
crawl=json.loads((ROOT/'docs/legacy-crawl.json').read_text(encoding='utf-8'))
assets=json.loads((ROOT/'docs/asset-inventory.json').read_text(encoding='utf-8'))
asset_map={a['url']:a for a in assets}
mapping={
 'history.php':('/about/history','Our story','A school with a purpose. A community with heart.'),
 'cor.php':('/about/correspondent','From the correspondent','A welcome from Dr. Paul Renganathan.'),
 'pri.php':('/about/principal','From the principal','Every child is unique. Every possibility matters.'),
 'comittee.php':('/about/management','Our leadership','The people guiding our school community.'),
 'schooldetail.php':('/about/school-details','School information','Official records, in one accessible place.'),
 'facility.php':('/facilities','Spaces to discover','A campus that brings learning to life.'),
 'infra.php':('/infrastructure','Our campus','Thoughtful spaces. Meaningful possibilities.'),
 'anappeal.php':('/parents/an-appeal','A partnership with parents','Growing together, at school and at home.'),
 'uniform.php':('/parents/uniform','School uniform','A shared identity. A sense of belonging.'),
 'timing.php':('/academics/school-timings','The school day','Make room for a day of discovery.'),
 'higher-sec.php':('/academics/senior-secondary','Senior secondary','Choose a pathway. Explore your potential.'),
 'rules.php':('/parents/school-rules','School rules','Respect, responsibility and a caring community.'),
 'admission1.php':('/admissions/procedure','Admission & withdrawal','Everything you need for the next step.'),
 'attendance.php':('/parents/attendance','Attendance & punctuality','Every school day makes a difference.'),
 'discipline.php':('/parents/discipline','Discipline','Building character through everyday choices.'),
 'exam.php':('/parents/examinations','Examinations & promotion','A clear guide to assessment and progress.'),
 'libraryrules.php':('/parents/library-rules','Library guidelines','A shared space for curious minds.'),
 'clubactivities.php':('/campus-life/clubs','Clubs & competitions','Find your voice. Discover your interests.'),
 'parents.php':('/parents/instructions','Parent instructions','A stronger home–school connection.'),
 'prospect.php':('/admissions/prospectus','School prospectus','Get to know Godson.'),
 'glympse-23.php':('/gallery/glimpses-2023-2024','Glimpses 2023–2024','A year of learning, growing and celebrating.'),
}
redirect_map={k:v[0] for k,v in mapping.items()}
redirect_map.update({'index.php':'/','contact.php':'/contact','video-gallery.php':'/gallery/videos','photo-gallery':'/gallery','gallery33':'/gallery','mandatory-public-disclosure/index.php':'/mandatory-public-disclosure'})

def asset_path(url):
    a=asset_map.get(unquote(url)) or asset_map.get(url)
    return (a.get('optimized') or a['local']) if a and a['status']=='downloaded' else None

def rewrite(url,base):
    full=unquote(urljoin(base,url))
    path=asset_path(full)
    if path: return path
    p=urlparse(full)
    if p.hostname in ['godsonschool.com','www.godsonschool.com']:
        return redirect_map.get(p.path.strip('/'),'/gallery' if p.path.startswith('/photo-gallery') else '/contact')
    if url.startswith('mailto:'): return 'mailto:godsonschoolcbse@gmail.com'
    return url if url.startswith(('https://','tel:')) else '/contact'

def sanitize(node,base):
    soup=BeautifulSoup(str(node),'html.parser')
    for el in soup.find_all(string=lambda v:isinstance(v,Comment)): el.extract()
    for el in soup.select('script,style,iframe,img,br,hr'): el.decompose()
    allowed={'p','h2','h3','h4','h5','h6','strong','b','em','i','a','ul','ol','li','table','thead','tbody','tr','th','td','caption','sup','sub'}
    for el in list(soup.find_all()):
        if el.name not in allowed:
            el.unwrap(); continue
        attrs={}
        if el.name=='a':
            if not el.get_text(strip=True) and '.pdf' not in el.get('href','').lower():
                el.decompose(); continue
            attrs['href']=rewrite(el.get('href',''),base)
            if not el.get_text(strip=True): el.string='Download school prospectus' if 'prospects' in el.get('href','') else 'Download school document'
        if el.name in ['th','td']:
            for attr in ['rowspan','colspan']:
                if str(el.get(attr,'')).isdigit(): attrs[attr]=el[attr]
        if el.name=='th': attrs['scope']='col'
        el.attrs=attrs
        if el.name.startswith('h') and len(el.name)==2: el.name='h2' if el.name in ['h2','h3','h4'] else 'h3'
    for p in soup.select('p'):
        if not p.get_text(strip=True): p.decompose()
    # Normalise broken source encoding without changing policy wording.
    value=str(soup).replace('\ufffd','’').replace('\uFEFF','')
    return value

pages=[]
for filename,(route,title,dek) in mapping.items():
    source=ROOT/'docs/legacy'/(filename+'.html')
    soup=BeautifulSoup(source.read_text(encoding='utf-8'),'html.parser')
    for el in soup.find_all(string=lambda v:isinstance(v,Comment)): el.extract()
    sections=soup.select('.about-page, body > .container, section.gallery33')
    if sections:
        heading=sections[0].find(['h1','h2','h3'])
        if heading: heading.decompose()
    base='https://godsonschool.com/'+filename
    imgs=[]
    for node in sections:
        for im in node.select('img[src]'):
            full=urljoin(base,im['src']); path=asset_path(full)
            if path and path not in imgs: imgs.append(path)
    content=''.join(sanitize(n,base) for n in sections)
    text=BeautifulSoup(content,'html.parser').get_text(' ',strip=True)
    pages.append({'route':route,'title':title,'dek':dek,'source':base,'html':content,'text':text,'images':imgs})

# Exact disclosure tables, with local copies of all available PDFs.
base='https://godsonschool.com/mandatory-public-disclosure/index.php'
ds=BeautifulSoup((ROOT/'docs/legacy/mandatory-public-disclosure--index.php.html').read_text(encoding='utf-8'),'html.parser')
tables=[sanitize(t,base) for t in ds.select('table')]
disclosure={'html':''.join(tables),'source':base}
documents=[]
for soup,source in [(ds,base)]+[(BeautifulSoup((ROOT/'docs/legacy'/(f+'.html')).read_text(encoding='utf-8'),'html.parser'),'https://godsonschool.com/'+f) for f in ['schooldetail.php','prospect.php']]:
    for a in soup.select('a[href]'):
        if '.pdf' not in a['href'].lower(): continue
        full=unquote(urljoin(source,a['href'])); path=asset_path(full)
        tr=a.find_parent('tr')
        label=tr.get_text(' ',strip=True) if tr and a.get_text(' ',strip=True).lower() in ['view','click here to view more'] else a.get_text(' ',strip=True)
        label=re.sub(r'^\d+\s*','',re.sub(r'\s+',' ',label))
        label=re.sub(r'\s*(View|Click here to view more)$','',label,flags=re.I)
        if 'mandatory-disclosure-details-saras' in full: label='Teaching staff and SARAS disclosure details'
        if not label: label='Godson Public School prospectus'
        documents.append({'title':label,'href':path or full,'source':full,'available':bool(path),'category':'Public disclosure' if 'mandatory' in source else 'School records'})

albums=[]
for p in crawl['pages']:
    if '/photo-gallery/' not in p['url'] or '?list=' not in p['url']: continue
    label=parse_qs(urlparse(p['url']).query).get('list',[''])[0]
    images=[]
    for url in p['images']:
        if '/photo-gallery/' not in url: continue
        path=asset_path(url)
        if path and path not in images: images.append(path)
    # Directory listings use subalbums; don't invent a photo album for a folder.
    if images:
        slug=re.sub(r'[^a-z0-9]+','-',label.lower()).strip('-')
        albums.append({'slug':slug,'title':label.replace('/',' · ').replace('-',' '),'source':p['url'],'images':images})
merged_albums={}
for album in albums:
    if album['slug'] not in merged_albums:
        merged_albums[album['slug']]=album
    else:
        merged_albums[album['slug']]['images']=list(dict.fromkeys(merged_albums[album['slug']]['images']+album['images']))
albums=list(merged_albums.values())
gallery_images=[]
for a in assets:
    if a['status']!='downloaded' or not a.get('width') or a['width']<200 or a['height']<150: continue
    if not re.search(r'\.(jpg|jpeg|png|webp)$',a['url'],re.I): continue
    path=a.get('optimized') or a['local']
    album=next((x['title'] for x in albums if path in x['images']),None)
    category=album or ('Campus & school' if '/image/' in a['url'] else 'School archive')
    if re.search(r'/images/(image/)?(bg\d|loginbg)',a['url']): category='Website archive backgrounds'
    alt=(a.get('alt') or '').strip()
    if alt.lower() in ['','img','image']: alt=category+' — Godson Public School'
    gallery_images.append({'src':path,'alt':alt,'album':category,'width':a['width'],'height':a['height']})

hero=[asset_path(s['url']) for s in crawl['hero'] if asset_path(s['url'])]
home_source=ROOT/'docs/legacy-home.html'
if not home_source.exists(): home_source=ROOT/'docs/legacy/index.php.html'
home=BeautifulSoup(home_source.read_text(encoding='utf-8-sig'),'html.parser')
for el in home.find_all(string=lambda v:isinstance(v,Comment)): el.extract()
home_images=list(dict.fromkeys(asset_path(urljoin('https://godsonschool.com/',im['src'])) for im in home.select('img[src]')))
data={'pages':pages,'disclosure':disclosure,'documents':documents,'albums':albums,'gallery':gallery_images,'hero':hero,'homeImages':[i for i in home_images if i], 'map':next((x['src'] for x in home.select('iframe[src]') if 'google.com/maps' in x['src']),'')}
(DATA/'school.json').write_text(json.dumps(data,ensure_ascii=False,indent=2),encoding='utf-8')
redirects=[{'source':'/'+f,'destination':r,'permanent':True} for f,r in redirect_map.items() if f!='photo-gallery']
for album in albums:
    value=parse_qs(urlparse(album['source']).query).get('list',[''])[0]
    for source in ['/photo-gallery','/photo-gallery/index.php']:
        redirects.append({'source':source,'has':[{'type':'query','key':'list','value':re.escape(value).replace('\\ ',' ')}],'destination':'/gallery/albums/'+album['slug'],'permanent':True})
for a in assets:
    if a['status']=='downloaded':
        source=quote(unquote(urlparse(a['url']).path),safe='/-_.')
        if not any(x['source']==source for x in redirects): redirects.append({'source':source,'destination':a['local'],'permanent':True})
redirects += [{'source':'/photo-gallery/:path*','destination':'/gallery','permanent':True}]
(DATA/'redirects.json').write_text(json.dumps(redirects,indent=2),encoding='utf-8')
print('CONTENT',len(pages),'pages',len(albums),'albums',len(gallery_images),'images',len(documents),'documents',len(hero),'hero slides')
