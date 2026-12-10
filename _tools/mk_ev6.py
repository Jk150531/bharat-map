# -*- coding: utf-8 -*-
import json
E=json.load(open("data/events-extra.json",encoding="utf-8"))
NEW=[
("sindhu",-2600,"罗塔尔砖砌船坞，验潮出入","罗塔尔","Lothal's brick dock, sluiced to the tide","Lothal",72.25,22.52),
("sindhu",-2400,"燧石砝码自 1 至 16000，二进制递进","摩亨佐达罗","Chert weights from one to sixteen thousand, in binary steps","Mohenjo-daro",68.14,27.33),
("vedic",-1000,"铁斧入恒河平原，火耕开林","象城","Iron axes reach the Ganges plain, and slash-and-burn opens the forest","Hastinapura",77.60,28.03),
("vedic",-900,"苏摩祭定「十七祭官」之职","曲女城","The soma sacrifice fixes its seventeen officiants","Kanyakubja",79.92,27.05),
("mahajanapada",-600,"长条银币打戳，为印度最早之钱","邬阇衍那","Punch-marked silver bars, the earliest Indian coin","Ujjain",75.78,23.18),
("mahajanapada",-500,"铁犁深耕，恒河流域稻作二熟","华氏城","The iron plough and double-cropped rice in the Ganges valley","Pataliputra",85.14,25.60),
("maurya",-300,"阿育王石柱，柱头四狮","波罗奈","Ashoka's pillars, four lions on the capital","Varanasi",82.97,25.32),
("maurya",-260,"遣使至塞琉古、托勒密诸国","华氏城","Embassies to the Seleucid, Ptolemaic and other courts","Pataliputra",85.14,25.60),
("shunga",-150,"巴尔胡特塔栏刻本事与施主名","巴尔胡特","The Barhut railing carves jataka scenes and donors' names","Barhut",80.60,24.40),
("shunga",-100,"呾叉始罗铸希腊名与佉卢双语钱","呾叉始罗","Taxila strikes coins with Greek legends and Kharoshthi","Taxila",72.79,33.75),
("kushan",100,"布路沙布逻大塔，求法者记其高","布路沙布逻","The great stupa at Purushapura, measured by Chinese pilgrims","Purushapura",71.55,34.00),
("kushan",200,"犍陀罗与秣菟罗两体佛像并立","秣菟罗","Two Buddha images, Gandharan and Mathuran, side by side","Mathura",77.67,27.49),
("gupta",400,"那烂陀施地建寺，后为万人大寺","那烂陀","Nalanda is endowed and grows to a monastery of thousands","Nalanda",85.44,25.14),
("gupta",450,"德里铁柱，千年不锈","德里","The iron pillar at Delhi, uncorroded for a millennium","Delhi",77.21,28.61),
("harsha",640,"曲女城大会，五年一施","曲女城","The quinquennial assembly and giving at Kanyakubja","Kanyakubja",79.92,27.05),
("harsha",700,"帕拉瓦凿岩为庙，南印石构之始","建志补罗","The Pallavas cut temples in rock, beginning southern stone building","Kanchipuram",79.70,12.84),
("tripartite",800,"商羯罗立四道场，不二论有组织","斯林格里","Shankara founds four seats, and Advaita gains an order","Sringeri",75.25,13.42),
("tripartite",950,"昌德拉始建卡朱拉霍诸庙","卡朱拉霍","The Chandellas begin the temples of Khajuraho","Khajuraho",79.92,24.85),
("chola",1050,"坦贾武尔大庙成，塔高六十米","坦贾武尔","The great temple at Thanjavur is finished, its tower sixty metres","Thanjavur",79.13,10.78),
("chola",1100,"朱罗水军渡海，取室利佛逝诸港","室利佛逝","The Chola fleet crosses and takes the ports of Srivijaya","Srivijaya",104.75,-2.99),
("sultanate",1230,"库特卜塔以拆庙之石砌成","德里","The Qutb Minar is built from the stone of dismantled temples","Delhi",77.21,28.61),
("sultanate",1330,"图格鲁克迁都道拉塔巴德，德里几空","德瓦吉里","Muhammad bin Tughluq moves the capital, and Delhi empties","Daulatabad",75.21,19.94),
("sultanate",1411,"古吉拉特苏丹建艾哈迈达巴德城","艾哈迈达巴德","Ahmad Shah founds Ahmedabad on the Sabarmati","Ahmedabad",72.58,23.03),
("sultanate",1450,"马拉巴尔胡椒经海至红海与马六甲","卡利卡特","Malabar pepper ships to the Red Sea and Malacca","Calicut",75.78,11.25),
("mughal",1570,"阿克巴建法塔赫布尔西克里，后弃","法塔赫布尔西克里","Akbar builds Fatehpur Sikri in red sandstone, then abandons it","Fatehpur Sikri",77.66,27.09),
("mughal",1600,"英公司设商馆于苏拉特，以靛棉易银","苏拉特","The English set a factory at Surat, trading indigo and cotton for silver","Surat",72.83,21.17),
("mughal",1680,"奥朗则布复征非穆斯林人头税","德里","Aurangzeb restores the poll tax on non-Muslims","Delhi",77.21,28.61),
("maratha",1750,"马拉塔行「四分之一税」于北印","浦那","The Marathas levy chauth and sardeshmukhi across the north","Pune",73.86,18.52),
("maratha",1780,"贝拿勒斯之变，英人罚土邦王","波罗奈","The Benares affair, and the Company fines a princely ruler","Varanasi",82.97,25.32),
("maratha",1800,"永久居留法定孟加拉田赋","加尔各答","The Permanent Settlement fixes Bengal's land revenue","Calcutta",88.36,22.57),
("raj",1860,"孟买至塔纳铁路通车，三十四公里","孟买","The first railway, Bombay to Thana, thirty-four kilometres","Bombay",72.88,19.08),
("raj",1870,"苏伊士通航，棉与靛直抵伦敦","孟买","The Suez Canal carries cotton and indigo straight to London","Bombay",72.88,19.08),
("raj",1905,"寇松分孟加拉，抵制英货之潮起","加尔各答","Curzon partitions Bengal, and the boycott of English goods begins","Calcutta",88.36,22.57),
("raj",1910,"塔塔钢铁于贾姆谢德布尔建厂","贾姆谢德布尔","Tata builds its steel works at Jamshedpur","Jamshedpur",86.20,22.80),
("raj",1920,"甘地倡不合作，弃英货英校英职","艾哈迈达巴德","Gandhi begins non-cooperation, quitting English goods, schools and offices","Ahmedabad",72.58,23.03),
("raj",1940,"英方「八月提议」，国大党拒","浦那","The August Offer, and Congress refuses it","Pune",73.86,18.52),
]
KEY={"罗塔尔":"罗塔尔","砝码":"砝码","铁斧":"铁斧","苏摩":"苏摩","长条银币":"长条银币","铁犁":"铁犁",
"石柱":"石柱","遣使":"遣使","巴尔胡特":"巴尔胡特","双语钱":"双语钱","大塔":"大塔","佛像":"佛像",
"那烂陀":"那烂陀","铁柱":"铁柱","曲女城大会":"曲女城大会","岩凿":"凿岩","四道场":"四道场","卡朱拉霍":"卡朱拉霍",
"大庙":"大庙","室利佛逝":"室利佛逝","库特卜":"库特卜","迁都":"迁都","艾哈迈达巴德":"艾哈迈达巴德","胡椒":"胡椒",
"西克里":"西克里","商馆":"商馆","人头税":"人头税","四分之一税":"四分之一税","贝拿勒斯":"贝拿勒斯","永久居留":"永久居留",
"铁路":"铁路","苏伊士":"苏伊士","分治孟加拉":"分治孟加拉","塔塔":"塔塔","不合作":"不合作","八月提议":"八月提议"}
n=0;skip=[]
for era,y,t,site,te,se,lon,lat in NEW:
    key=KEY.get(t[:3],"") or ""
    pool=E.setdefault(era,[])
    dup=False
    for k in [key]+[t[:4]]:
        if k and any(k in (e.get("text") or "") for e in pool): dup=True;break
    if dup: skip.append(t); continue
    pool.append({"year":y,"text":t,"site":site,"lon":lon,"lat":lat,"text_en":te,"site_en":se}); n+=1
json.dump(E,open("data/events-extra.json","w",encoding="utf-8"),ensure_ascii=False,separators=(",",":"))
print("add",n,"skip",len(skip),skip)
print("total",sum(len(v) for v in E.values()))
