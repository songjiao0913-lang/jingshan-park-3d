import xml.etree.ElementTree as ET, math, json,collections
from pathlib import Path
root=Path('research/raw')
ways={}
nodes={}
single_halls={}
def tags(t):return {u.get('k'):u.get('v') for u in t.findall('tag')}
for file in ['area','palace','beihai']:
    r=ET.parse(root/(file+'.osm'))
    for t in r.findall('node'):nodes[t.get('id')]=(float(t.get('lon')),float(t.get('lat')))
    for t in r.findall('way'):ways[int(t.get('id'))]=([n.get('ref') for n in t.findall('nd')],tags(t))
    # Zhonghe Hall puts its name and building tag on the parent multipolygon.
    # Inherit only complete, single-ring palace footprints, retaining the way ID.
    for rel in r.findall('relation'):
        d=tags(rel)
        rings=rel.findall('member')
        if d.get('building')=='palace' and len(rings)==1 and rings[0].get('role')=='outer' and rings[0].get('type')=='way':
            single_halls[int(rings[0].get('ref'))]=d
for ref,d in single_halls.items():
    if ref in ways and ways[ref][0][0]==ways[ref][0][-1]:
        ways[ref]=(ways[ref][0],{**d,**ways[ref][1]})
def midpoint(coords):
    if coords[0]==coords[-1]:coords=coords[:-1]
    return [sum(k)/len(k) for k in zip(*coords)]
lon0,lat0=midpoint([nodes[i] for i in ways[26390235][0]])
print('Origin',lon0,lat0)
def project(lon,lat):
    x=(lon-lon0)*85470
    z=(lat0-lat)*111034
    return [round(x*.99925-z*.0387,2),round(z*.99925+x*.0387,2)]
def shape(ids): return [project(*nodes[i]) for i in ids]
def bounds(coords):
    return [round(v,1) for a in zip(*coords) for v in (min(a),max(a))]
def objects():
    for k,(ids,d) in ways.items():
        c=shape(ids)
        x,z=midpoint(c)
        yield k,c,d,x,z
# Reproducible local survey extract. No home addresses or user metadata in the scene.
from PIL import Image
grid=Image.open(root/'terrarium.png').convert('RGB')
def height(x,z):
    lon=lon0+(x*.99925+z*.0387)/85470
    lat=lat0-(z*.99925-x*.0387)/111034
    u=round(256*((lon+180)/360*8192-6744)-.5)
    v=round(256*((1-math.asinh(math.tan(math.radians(lat)))/math.pi)*4096-3103)-.5)
    r,g,b=grid.getpixel((u,v))
    return round(r*256+g+b/256-32768,2)
dem=[[height(x,z) for x in range(-270,271,15)] for z in range(-150,151,15)]
scene=dict(origin=[lon0,lat0],bounds=shape(ways[29201967][0]),dem=dem,roads=[],buildings=[],walls=[],yards=[],outside=[],streets=[],water=[],trees=[])
scene['profiles']={}
scene['palaceWalls']=[]
scene['skyline']=[[ref,*project(lon,lat),w,d,h,f] for ref,lon,lat,w,d,h,f in json.loads((root/'guomao.json').read_text())]
def numeric(value):
    try: return float(value)
    except (ValueError,TypeError):return None
for k,c,d,x,z in objects():
    a,b,l,r=bounds(c)
    entry=dict(id=k,p=c)
    if k in [24825557,366612242,9487828,4845030]:
        scene['water'].append(entry)
    if -220<x<212 and -372<z<166.5:
        if d.get('barrier')=='wall':scene['walls'].append(entry)
        if d.get('natural')=='tree_row':scene['trees'].append(entry)
        if d.get('building'):
            scene['buildings'].append(dict(**entry,name=d.get('name',''),x=round(x,2),z=round(z,2),w=round(b-a,2),d=round(r-l,2)))
        if d.get('highway') in ['footway','pedestrian','service','path','steps']:
            if d.get('area')=='yes':scene['yards'].append(entry)
            else:
                wide=k in [59167914,59167983,654420564,59168041,131567862,59167910]
                w=5.8 if wide else 2.85 if d['highway']=='steps' else 3.1
                scene['roads'].append(dict(**entry,type=d['highway'],w=w))
    elif abs(x)<1300 and -940<z<1500:
        # Preserve turns in the palace compounds. The bounding rectangles of
        # folded walls would otherwise be mistaken for giant roofed buildings.
        if (269<z<1240 and -374<x<374 and
            (d.get('building')=='wall' or d.get('barrier')=='wall' or d.get('name','').endswith('墙'))):
            scene['palaceWalls'].append([k,numeric(d.get('height')),c])
        if d.get('highway') in ['motorway','primary','secondary','tertiary','residential','unclassified','trunk'] and not d.get('tunnel'):
            scene['streets'].append(dict(**entry,w=6 if d['highway'] in ['residential','unclassified'] else 14))
        if d.get('building') and b-a>=3 and r-l>=3 and b-a<220 and r-l<230:
            scene['outside'].append([round((a+b)/2,1),round((l+r)/2,1),round(b-a,1),round(r-l,1),d.get('name','') if d.get('name','').endswith(('殿','门','宫','楼','阁','堂')) else '',k])
            profile=[numeric(d.get('height')),numeric(d.get('roof:height')),d.get('roof:shape'),numeric(d.get('building:levels')),d.get('building')=='wall']
            if any(profile):scene['profiles'][k]=profile
print({k:len(v) for k,v in scene.items()})
Path('public/data/park.json').write_text(json.dumps(scene,ensure_ascii=False,separators=(',',':')))
