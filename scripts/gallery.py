"""Curate an offline, reference-only contact sheet. Keep it outside public/."""
import json, html, re
from pathlib import Path
base=Path('research')
items=json.loads((base/'raw/commons-index.json').read_text())
# These three Commons pages lack the structured Artist field. Their file
# descriptions were checked separately against the original Commons records.
authors={'473937':'Leonard G. Barton', '822605':'Captain olimar (photo), Fir0002 (edit)', '360815':'Kallgan (uploader, PD-self)'}
labels={
 'Jingshan Park':'全园与山体',
 'Views of the Forbidden City from Jingshan Park':'南望故宫',
 'Views from Jingshan Park':'四向远景',
 'Buildings in Jingshan Park':'园内建筑',
 'Wanchun Pavilion (Jingshan Park)':'万春亭',
 'Guanmiao Pavilion (Jingshan Park)':'观妙亭',
 'Fulan Pavilion (Jingshan Park)':'富览亭',
 'Jifang Pavilion (Jingshan Park)':'辑芳亭',
 'Zhoushang Pavilion':'周赏亭',
 'Hall of Sovereign Longevity (Jingshan Park)':'寿皇殿片区',
 'Guilty Chinese Scholartree':'东麓古槐'
}
picks='6871122 52793400 473937 108886456 52508178 136100906 136100890 136100952 53607730 136100892 136100888 136100924 136100929 1063549 1063556 108885522 28097529 33632271 52509845 108885060 32808318 32182376 100995264 28419856 149177772 108885234 136100928 110706653 47515929 47515923 53375811 108885690 89460847'.split()
def code(k):
 v=items[k]
 tags=[labels.get(t,t) for t in v['categories']]
 if k in picks:tags.insert(0,'勘景精选')
 title=v['title']
 if re.search(r'Qiwang|绮望|倚望',title,re.I):tags.append('绮望楼')
 if re.search(r'(?:map|plan|全图)',title,re.I):tags.append('地图')
 if re.search(r'(?:old photo|^Jingshan old|1984|1978|1903|Peking the Beautiful)',title,re.I):tags.append('历史资料')
 artist=v.get('Attribution') or v['Artist'] or authors.get(k,'署名详见原页')
 if not v['LicenseUrl'].startswith(('https://','http://')): lic=v['page']
 else:lic=v['LicenseUrl']
 return dict(id=k,label=' · '.join(tags),tags=tags,file=(base/'photos'/(k+'.jpg')).is_file(),title=title,by=artist,
  license=v['LicenseShortName'],lic=lic,link=v['page'],date=v['DateTimeOriginal'][:10],size=f"{v['width']} × {v['height']}")
data=[code(k) for k in list(dict.fromkeys(picks+list(items)))]
payload=json.dumps(data,ensure_ascii=False,separators=(',',':')).replace('<',r'\u003c')
doc="""<!doctype html><html lang="zh-CN"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>景山公园 · 勘景影像档案</title>
<style>
*{box-sizing:border-box}body{margin:0;background:#eeeae2;color:#2b382f;font:15px/1.6 'PingFang SC',sans-serif}header,main{max-width:1660px;margin:auto;padding:32px 5%}
header{padding-top:54px}strong{font:14px Georgia;letter-spacing:.22em;color:#9e4b36}h1{font:600 clamp(27px,4vw,46px) 'Songti SC',serif;margin:9px 0}p{margin:8px 0 18px;color:#736d60}nav{display:flex;gap:7px;flex-wrap:wrap}button,input{color:inherit;background:transparent;border:1px solid #b1afa2;border-radius:30px;font:inherit;padding:6px 14px;cursor:pointer}
button:hover,.on{background:#283d33;color:white}input{margin-top:22px;cursor:text;max-width:100%;width:370px}output{display:inline-block;margin:12px 0 0 14px;color:#a5422c}main{padding-top:0;display:grid;grid-template-columns:repeat(auto-fill,minmax(min(100%,270px),1fr));gap:32px 20px}figure{margin:0;min-width:0}a{color:inherit;text-decoration:none}a:hover{text-decoration:underline}img,.placeholder{display:block;width:100%;aspect-ratio:4/3;object-fit:contain;background:#dedacd}h2{font-weight:500;font-size:15px;line-height:1.5;overflow-wrap:anywhere;margin:6px 0}small{display:block;overflow-wrap:anywhere;color:#66675e}figcaption{margin-top:11px;color:#9a4b36;font-size:12px}small a{text-decoration:underline;text-underline-offset:3px}#empty{margin:auto;text-align:center}
</style>
<header><strong>JINGSHAN　/　BEIJING</strong><h1>景山公园 · 勘景影像档案</h1>
<p>按地标和方向查找构图。点缩略图查看本地文件，点标题查看作者原页和高分辨率原图。<br>
来源为 Wikimedia Commons 景山公园及子分类，含历史图、近似重复和周边远景。分类沿用原站，拍摄时间和地点需逐张核实。素材按原页逐张授权。</p>
<nav></nav><input type="search" placeholder="搜索亭名、标题、作者、编号或年份" aria-label="搜索"><output></output></header>
<main></main><p id="empty" hidden>没有匹配项，试试其他关键词。</p>
<script>
const records=RECORDS
const groups=['全部','勘景精选','地图','全园与山体','绮望楼','万春亭','辑芳亭','富览亭','观妙亭','周赏亭','寿皇殿片区','东麓古槐','南望故宫','四向远景','园内建筑','历史资料']
const $=s=>document.querySelector(s)
let current='勘景精选'
function create(t,p,txt){const el=document.createElement(t);p.append(el);if(txt)el.textContent=txt;return el}
function link(p,url,text){const a=create('a',p,text);a.href=url;a.target='_blank';a.rel='noopener noreferrer';return a}
function render(){
 const q=$('input').value.trim().toLowerCase()
 const rows=records.filter(r=>(current==='全部'||r.tags.includes(current))&&[r.by,r.label,r.title,r.date,r.id].join(' ').toLowerCase().includes(q))
 $('main').replaceChildren()
 $('output').textContent=rows.length+' / '+records.length+' 条　·　本地 '+records.filter(v=>v.file).length+' 张'
 $('#empty').hidden=!!rows.length
 for(const r of rows){
  const f=create('figure',$('main'))
  if(r.file){
   const src='photos/'+r.id+'.jpg'
   const img=create('img',link(f,src));img.loading='lazy';img.alt=r.title;img.src=src
  }else create('div',f,'仅原始来源链接').className='placeholder'
  create('figcaption',f,r.label+'　#'+r.id)
  link(create('h2',f),r.link,r.title)
  create('small',f,r.by+'　'+r.date)
  const meta=create('small',f)
  link(meta,r.lic,r.license);meta.append('　'+r.size)
 }
 document.querySelectorAll('button').forEach(b=>b.classList.toggle('on',b.textContent===current))
}
for(const t of groups){create('button',$('nav'),t).onclick=()=>{current=t;render()}}
$('input').oninput=()=>{if($('input').value)current='全部';render()}
render()
</script></html>"""
(base/'gallery.html').write_text(doc.replace('RECORDS',payload))
credit=['# 景山参考照片与图件署名','',
 'Wikimedia Commons thumbnail files downloaded as provided, without further editing. Each work retains the licence linked in its row. Click the source for the full-resolution file, upload history and alternative licences. Public-domain rows without a separate licence URL link to the original declaration.','',
 '图件来自 [Wikimedia Commons 景山公园分类](https://commons.wikimedia.org/wiki/Category:Jingshan_Park)及子分类。缩略图使用原站提供的尺寸，未作其他编辑。每条作品沿用各自许可。编号为 Commons 页面 ID。原始 API 的作者、署名要求、来源与许可字段保存在 [commons-index.json](raw/commons-index.json)。','',
 '| 本地文件 | 作品与来源 | 署名 | 许可 |','|---|---|---|---|']
def md(text):
 return html.escape(text).replace('|','&#124;').replace('[','&#91;').replace(']','&#93;')
for v in data:
 if not v['file']:continue
 author=v['by']
 a=items[v['id']]['Artist']
 if a and a not in author:author+=' / '+a
 credit.append(f"| [{v['id']}](photos/{v['id']}.jpg) | [{md(v['title'])}](<{v['link']}>) | {md(author)} | [{v['license']}](<{v['lic']}>) |")
(base/'CREDITS.md').write_text('\n'.join(credit)+'\n')
print('gallery',len(data),'records',sum(v['file'] for v in data),'local',len(picks),'featured')
