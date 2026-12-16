"""批量下载封面素材到 raw/NN.jpg（带限流重试）。素材清单见 content/封面素材来源.md。"""
import urllib.parse,urllib.request,time,os,sys
UA={'User-Agent':'kangri-cover-tool/1.1 (https://github.com/xingyubi51-bit/kangri; cover research) python-urllib'}
L=[
(125,"Indian troops defend Hong Kong 1941.jpg",None),
(126,"SC 190517 - Lt. Gen. Joseph W. Stilwell with Chinese General Sun Li-jen (left) and an unidentified Chinese general in northern Burma, discussing a tactical situation over a map. 29 March, 1944.jpg",3000),
(127,"SC 196168 - Ten mule team draws heavy Chinese howitzer over many mountains in the Burma Road on its way to the fighting at Tung Ling, Yunnan, China.jpg",3840),
(128,"B-25B taking off USS Hornet 18Apr1942.jpeg",None),
(134,"杨家岭 中央大礼堂 - panoramio.jpg",None),
(130,"冉庄地道战遗址3.jpg",None),
(106,"平顺太行山风光.jpg",None),
(107,"Former WWII Japanese Blockhouse in Xiashi Railway Station 02 2014-08.jpg",3840),
(110,"ABMAC trucks on Burma Road - DPLA - 5753369dd3963972687f72522b10540f.jpg",3840),
(111,"Советские артиллеристы изучают трофейную 70-мм батальонную гаубицу Тип 92 на Халхин-Голе.jpg",None),
(113,"Soviet Japanese Neutrality Pact 13 April 1941.jpg",None),
(114,"南兴安碉堡.jpg",3840),
(115,"G55 through the Zhongtiao Mountains 1.JPG",None),
(116,"Fenglingdu Yellow River Railway Bridge and Tongguan (20170607075307).jpg",3840),
(117,"Jingxian Yunling 2017.08.20 11-21-37.jpg",None),
(120,"东望狼牙山 - panoramio (1).jpg",3840),
(121,"冉庄地道战遗址1.jpg",None),
(122,"Attack on Pearl Harbor (40927e59-e244-62f2-fbf6-e8450867ebd2).jpg",2560),
(123,"Shashin Shuho No 189.jpg",None),
(124,"Surrender Leaflet Distributed by the Japanese Army during the Third Battle of Changsha, housed at Changsha Museum.jpg",None),
(132,"Former Site of the Eighth Route Army Headquarters(Beicun).jpg",None),
]
only=[int(x) for x in sys.argv[1:]]
for n,name,w in L:
    if only and n not in only: continue
    out=f'raw/{n:02d}.jpg'
    if os.path.exists(out) and os.path.getsize(out)>50000: continue
    u='https://commons.wikimedia.org/wiki/Special:FilePath/'+urllib.parse.quote(name.replace(' ','_'))+(f'?width={w}' if w else '')
    for i in range(6):
        try:
            d=urllib.request.urlopen(urllib.request.Request(u,headers=UA),timeout=180).read()
            open(out,'wb').write(d); print(n,len(d),flush=True); break
        except Exception as e:
            print(n,'retry',i,e,flush=True); time.sleep(20+10*i)
    time.sleep(6)
