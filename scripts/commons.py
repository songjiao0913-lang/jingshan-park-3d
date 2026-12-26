"""Catalogue the public Commons Jingshan collection, with per-file credits. Local study only."""
from pathlib import Path
import json, time, requests, html, re, sys
root=Path('research')
catpath=root/'raw/commons-index.json'
s=requests.Session()
s.headers.update({'User-Agent':'JingshanReferenceAtlas/0.1 (local research; Beijing park architecture)'})
def fetch(url,params={}):
    for i in range(3):
        try:
            time.sleep(.45+i*2)
            r=s.get(url,params=params,timeout=24)
            if r.status_code==429: time.sleep(int(r.headers.get('retry-after',10)))
            r.raise_for_status()
            return r
        except Exception as e:print(str(e)[:96],flush=True)
    return None
def strip(v):
    return html.unescape(re.sub(r'\s+',' ',re.sub(r'<[^>]+>','',v.get('value','')))).strip()[:350]
def catalogue():
    q=['Category:Jingshan Park']
    visited=[]
    index={}
    while q:
        cat=q.pop(0)
        if cat in visited:continue
        visited.append(cat)
        print(cat,flush=True)
        params=dict(action='query',format='json',generator='categorymembers',gcmtitle=cat,gcmlimit=50,gcmtype='file|subcat',prop='imageinfo|coordinates',iiprop='url|size|extmetadata',iiextmetadatafilter='LicenseShortName|LicenseUrl|Artist|DateTimeOriginal|ImageDescription|Attribution|Credit',iiurlwidth=500)
        while True:
            res=fetch('https://commons.wikimedia.org/w/api.php',params)
            if res is None:break
            data=res.json()
            for f in data.get('query',{}).get('pages',{}).values():
                name=f['title']
                if f['ns']==14 and len(visited)<45:
                    q.append(name)
                if f['ns']!=6 or not name.lower().endswith(('.jpg','.jpeg','.png','.webp')) or not f.get('imageinfo'):continue
                info=f['imageinfo'][0]
                meta=info.get('extmetadata',{})
                key=str(f['pageid'])
                if key not in index:
                    index[key]=dict(categories=[],title=name[5:],page=info['descriptionurl'],original=info['url'],thumb=info.get('thumburl'),width=info['width'],height=info['height'],coords=f.get('coordinates'),**{k:strip(meta.get(k,{})) for k in ['Artist','LicenseShortName','LicenseUrl','DateTimeOriginal','ImageDescription','Attribution','Credit']})
                index[key]['categories'].append(cat[9:])
            catpath.write_text(json.dumps(index,ensure_ascii=False,indent=1))
            if not data.get('continue'):break
            params.update(data['continue'])
    print(len(index),'candidates')
def select(keys):
    index=json.loads(catpath.read_text())
    for key in keys:
        file=root/'photos'/f'{key}.jpg'
        item=index[key]
        if not file.exists() and item['thumb'] and item['LicenseShortName'].lower().startswith(('cc','public domain','pd')):
            res=fetch(item['thumb'])
            if res and res.headers.get('Content-Type','').startswith('image/'):
                file.write_bytes(res.content)
                print(key,item['title'],flush=True)
if __name__=='__main__':
    if len(sys.argv)==1:catalogue()
    else:select(sys.argv[1:])
