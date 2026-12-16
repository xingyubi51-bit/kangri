"""Wikimedia Commons 检索（带限流退避）。用法：python3 tools/csearch.py "关键词" [最小长边]"""
import urllib.parse,urllib.request,urllib.error,json,sys,time
UA={'User-Agent':'kangri-cover-tool/1.1 (https://github.com/xingyubi51-bit/kangri; cover research) python-urllib'}
def search(q,minw=2000,lim=30):
    p={'action':'query','format':'json','generator':'search','gsrsearch':q,'gsrnamespace':'6','gsrlimit':str(lim),'prop':'imageinfo','iiprop':'size|mime|extmetadata','iiextmetadatafilter':'LicenseShortName'}
    u='https://commons.wikimedia.org/w/api.php?'+urllib.parse.urlencode(p)
    d=None
    for i in range(5):
        try:
            d=json.loads(urllib.request.urlopen(urllib.request.Request(u,headers=UA),timeout=60).read()); break
        except urllib.error.HTTPError as e:
            print('   [http',e.code,']',file=sys.stderr); time.sleep(10*(i+1))
        except Exception as e:
            print('   [err',e,']',file=sys.stderr); time.sleep(5)
    if d is None: return None
    out=[]
    for pg in (d.get('query',{}).get('pages',{}) or {}).values():
        ii=(pg.get('imageinfo') or [{}])[0]
        w,h=ii.get('width',0),ii.get('height',0)
        if max(w,h)>=minw and ii.get('mime','') in ('image/jpeg','image/png','image/tiff'):
            out.append((pg['title'],w,h,ii.get('extmetadata',{}).get('LicenseShortName',{}).get('value',''),pg.get('index',0)))
    return sorted(out,key=lambda x:x[4])
if __name__=='__main__':
    q=sys.argv[1]; mw=int(sys.argv[2]) if len(sys.argv)>2 else 2000
    for t,w,h,l,_ in (search(q,mw) or []): print(f'{t} | {w}x{h} | {l}')
