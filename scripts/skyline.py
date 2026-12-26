"""Reduce the Guomao OSM extract to tower silhouettes before archiving.

Input: an OpenStreetMap v0.6 XML extract. Only the public way/relation ID,
geographic centre, footprint dimensions and reported heights/levels are kept.
"""
from pathlib import Path
import xml.etree.ElementTree as ET
import sys
import json

def tags(el):
    return {t.get('k'): t.get('v') for t in el.findall('tag')}

def towers(source):
    tree=ET.parse(source)
    nodes={n.get('id'):(float(n.get('lon')),float(n.get('lat'))) for n in tree.findall('node')}
    for way in tree.findall('way'):
        d=tags(way)
        ref=int(way.get('id'))
        if ref==116944496:
            # The main outer ring belongs to relation 7820447. The upper 3D
            # parts give a common 234 m top, another tag on the relation differs.
            ref=-7820447
            d={'height':'234','building':'yes'}
        if 'building' not in d:
            continue
        try:
            h=float(d['height']) if d.get('height') else None
            levels=int(d['building:levels']) if d.get('building:levels') else None
        except ValueError:
            continue
        if (h or (levels or 0)*3.5)<62:
            continue
        coords=[nodes[n.get('ref')] for n in way.findall('nd')]
        a,b=zip(*coords)
        x,y=(max(a)+min(a))/2,(max(b)+min(b))/2
        yield [ref,round(x,7),round(y,7),round((max(a)-min(a))*85470,1),
               round((max(b)-min(b))*111034,1),h,levels]

if __name__=='__main__':
    rows=list(towers(sys.argv[1]))
    assert any(item[0]==599547918 for item in rows)
    Path('research/raw/guomao.json').write_text(json.dumps(rows,separators=(',',':'))+'\n')
    print(len(rows),'OSM skyline records')
