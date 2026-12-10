# -*- coding: utf-8 -*-
import json
P=[]
def a(zh,en,lon,lat,alt,era,note,note_en):
    P.append({"zh":zh,"en":en,"lon":lon,"lat":lat,"alt":alt,"era":era,"note":note,"note_en":note_en})

a("开伯尔山口","Khyber Pass",71.09,34.07,1070,"自吠陀至英属","兴都库什与苏莱曼山间最平之口，自白沙瓦入阿富汗，波斯、希腊、贵霜、伽色尼、帖木儿、巴布尔皆由此入，为印度西北之门。",
  "The gentlest gap between the Hindu Kush and the Sulaiman, from Peshawar into Afghanistan: Persians, Greeks, Kushans, Ghaznavids, Timur and Babur all came through it.")
a("波伦山口","Bolan Pass",66.90,29.45,1793,"自孔雀至英属","自印度河下游入俾路支之口，孔雀之世已有路，十九世纪英人筑铁路，今为奎达之通道。",
  "The route from the lower Indus into Baluchistan, known since Mauryan times and later railed by the British.")
a("霍贾克山口","Khojak Pass",69.70,31.90,2290,"十九世纪","阿富汗与俾路支之间，英阿划界之争地，一八八〇年代凿隧道以通铁路，为「大博弈」之一线。",
  "A pass between Afghanistan and Baluchistan, tunnelled in the 1880s, one line of the Great Game.")
a("古马尔山口","Gomal Pass",69.72,32.30,1140,"自伽色尼至莫卧儿","自加兹尼入印度之南路，伽色尼之军屡由此入旁遮普，商队与劫掠并行。",
  "The southern route from Ghazni into the Punjab, used by Mahmud's armies and by caravans.")
a("托奇山口","Tochi Pass",69.85,33.10,2010,"十九世纪","瓦济里斯坦之口，英人于此设哨所与驿道，为西北边省控制之要。",
  "A Waziristan pass where the British built posts and a road to hold the frontier.")
a("布尔扎尔山口","Zoji La",75.45,34.28,3528,"自古至今","斯利那加通列城之口，冬雪封半年，为克什米尔与拉达克之间唯一常行之口。",
  "The pass between Srinagar and Leh, snowbound half the year, the only regular way across.")
a("纳图拉山口","Nathu La",74.30,33.60,4310,"自七世纪至今","锡金与西藏之间，吐蕃与印度通使之道，玄奘记「大雪山中」，今为中印边贸之口。",
  "Between Sikkim and Tibet, the old route of embassies; a border trade gate today.")
a("玛纳山口","Mana Pass",79.45,30.80,5610,"自古至今","恒河源之口，去冈仁波齐之朝圣道，印度教与佛教徒越此入藏。",
  "Above the sources of the Ganges, the pilgrim route toward Mount Kailash.")
a("尼提山口","Niti Pass",79.75,30.85,5070,"自古至今","加瓦尔之口，与玛纳并称，古之「水银之路」由此通藏，今封闭。",
  "A Garhwal pass beside Mana, once the route of the mercury trade into Tibet.")
a("利普列克山口","Lipulekh",79.20,32.70,5334,"自古至今","库马盎通西藏之口，朝圣与盐贸之路，一九六二年后为边界之争点。",
  "The Kumaon route into Tibet for pilgrims and salt, contested since 1962.")
a("什普基拉山口","Shipki La",78.60,32.45,4070,"自古至今","萨特莱杰河上游之口，自西姆拉入藏，为喜马偕尔与西藏之唯一通道。",
  "Where the Sutlej cuts into Tibet, the only way from Himachal.")
a("罗唐山口","Rohtang Pass",77.20,32.40,3978,"自古至今","库鲁通拉胡尔之口，海拔虽高而近中原，商队与牧人终年往来。",
  "The pass from Kullu into Lahaul, high but busy with herds and traders.")
a("巴罗拉查山口","Baralacha La",77.63,32.75,4890,"自古至今","拉胡尔通拉达克之口，与罗唐、丹卡尔并称三道，为西北入藏之要。",
  "The Lahaul to Ladakh crossing, one of three routes toward western Tibet.")
a("坎达拉山口","Kandala Pass",83.95,28.65,3600,"自古至今","尼泊尔木斯塘之口，盐与羊毛之路，藏尼之间最平之商道。",
  "The Mustang pass between Nepal and Tibet, the easiest of the salt and wool roads.")
a("拉苏瓦加迪","Rasuwagadhi",85.30,28.10,1800,"自古至今","尼泊尔通吉隆之口，廓尔喀与西藏之商道，十八世纪战争即由此入。",
  "The Nepal gateway to Kyirong, used by traders and by the armies of the 1790s.")
a("乃堆拉山口","Nathu La (Sikkim)",88.85,27.45,4390,"自古至今","锡金与亚东之间，旧为茶马道，一八九四年通商之约，今为边贸口岸。",
  "The Sikkim to Yadong route, once the tea-horse road, a trade gate today.")
a("贾莱普拉山口","Jelep La",88.90,27.20,4267,"自古至今","乃堆拉之南的口，通往春丕谷，英人一九〇四年远征拉萨即由此入。",
  "The southern companion of Nathu La, the way Younghusband's column entered in 1904.")
a("帕特凯山口","Pangsau Pass",95.90,27.30,1200,"自十三世纪至今","阿萨姆与缅甸之间，阿豪姆人自缅入印即由此，二战之「史迪威公路」经之。",
  "Between Assam and Burma, the way the Ahoms entered and the Stilwell Road crossed.")
a("莫雷","Moreh",94.20,24.30,200,"自古至今","曼尼普尔通缅甸之口，今为印缅陆路口岸，古之南诏-阿萨姆道之一环。",
  "The Manipur gate to Burma, today the land port on the India-Myanmar road.")
a("塔拉加特","Talaghat",73.70,19.00,600,"自十三世纪至今","西高止之口，通浦那与孔坎海港，马拉塔与英人皆争之。",
  "A Western Ghats pass linking Pune with the Konkan ports.")
a("博尔加特","Bhor Ghat",73.45,18.85,530,"十九世纪","孟买通德干之口，一八六〇年代凿山通铁路，为印度最早之山道铁路。",
  "The Bombay to Deccan pass, railed in the 1860s, among India's first mountain railways.")
a("帕尔加特","Palakkad Gap",76.65,10.80,140,"自古至今","西高止唯一低口，宽三十余公里，泰米尔与喀拉拉之间自古通行，商队与军队皆由之。",
  "The one low gap in the Western Ghats, thirty kilometres wide, the road between Tamil country and Kerala.")
a("阿鲁尔","Aralvaimozhi",77.50,8.25,150,"自古至今","南端之口，通特拉凡科与蒂鲁内尔维利，为南印南北往来之隘。",
  "The southern gap between Travancore and Tinnevelly.")
json.dump(P,open("/home/user/Doubao/chats/38459493251114242/bharat-site/data/passes.json","w",encoding="utf-8"),ensure_ascii=False,separators=(",",":"))
print("passes",len(P))
