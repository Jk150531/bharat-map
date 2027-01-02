# -*- coding: utf-8 -*-
import json
G=json.load(open("data/gazetteer.json",encoding="utf-8"))
have={g["zh"] for g in G}; N=[]
def a(zh,modern,en,lon,lat,kind,note,note_en,alias=None):
    if zh in have: return
    N.append({"zh":zh,"modern":modern,"en":en,"lon":lon,"lat":lat,"kind":kind,"note":note,"note_en":note_en,"alias":alias or []})

a("帕坦","帕坦（古吉拉特）","Patan",72.13,23.85,"旧都",
  "遮娄其（索兰基）之都，原名阿纳希拉帕塔，意为「风之堡」；庙宇与阶井皆以石工密织为能。",
  "Capital of the Solanki Chalukyas, called Anahilapataka, the fortress of the wind; its temples and stepwells are dense stone lace.")
a("瓦朗加尔","瓦朗加尔（特伦甘纳）","Warangal",79.59,17.99,"旧都",
  "卡卡提亚之都，以入水石渠将穆萨河引至城下，十四世纪为德里苏丹所破，寺门石兽尝被运往德里。",
  "Capital of the Kakatiyas, watered by a stone channel from the Musi; sacked in the fourteenth century, its gate guardians carted to Delhi.")
a("德瓦吉里","德瓦吉里（道拉塔巴德）","Devagiri",75.21,19.94,"旧都",
  "亚达瓦之都，山堡三层，扼德干西北道；阿拉乌丁·卡尔吉两度破之，后为图格鲁克迁都之所。",
  "Yadava capital under a three-ringed hill fort commanding the north-west Deccan road; twice sacked by Alauddin Khalji.")
a("哈勒比德","哈勒比德（卡纳塔克）","Halebidu",75.99,13.21,"旧都",
  "曷萨拉旧都，原名多拉萨穆德拉；雕工以软石作细如缕，寺壁刻史诗与舞姿，未成而国亡。",
  "The Hoysala capital, once Dvarasamudra; its soapstone carving is lace-fine, its temple walls unfinished when the kingdom fell.")
a("坎贝","坎贝（古吉拉特）","Khambhat",72.62,22.31,"港",
  "古名坎巴亚特，坎贝湾之港，红玉髓与棉布由此出海；十六世纪后淤积，让位于苏拉特。",
  "The gulf port of Cambay, shipping carnelian and cotton abroad, silting up after the sixteenth century in Surat's favour.")
a("第乌","第乌（古吉拉特）","Diu",70.98,20.71,"港",
  "岛屿小港，一五〇九年阿尔梅达于此破马穆鲁克与古吉拉特联合舰队，葡人遂控印度洋航路。",
  "The island port where Almeida broke the Mamluk-Gujarati fleet in 1509, opening the Indian Ocean to Portuguese control.")

json.dump(G+N,open("data/gazetteer.json","w",encoding="utf-8"),ensure_ascii=False,separators=(",",":"))
print("add",len(N),"total",len(G+N))
