# -*- coding: utf-8 -*-
import json,os
out="/home/user/Doubao/chats/38459493251114242/bharat-site/data/events-extra.json"
E=json.load(open(out,encoding="utf-8"))
def e(s,y,text,site,lon,lat,ten,sen):
    E.setdefault(s,[]).append({"year":y,"text":text,"site":site,"lon":lon,"lat":lat,"text_en":ten,"site_en":sen})

# 戒日
e("harsha",606,"曷利沙即位曲女城，年十六","曲女城",79.92,27.07,"Harsha takes the throne at Kanyakubja at sixteen","Kanyakubja")
e("harsha",630,"玄奘入那烂陀，从戒贤学","那烂陀",85.44,25.14,"Xuanzang arrives at Nalanda to study under Silabhadra","Nalanda")
e("harsha",634,"补罗稽舍二世拒戒日于纳尔默达","纳尔默达",75.5,22.0,"Pulakeshin II stops Harsha at the Narmada","Narmada")
e("harsha",641,"戒日遣使唐，玄奘归国","曲女城",79.92,27.07,"Harsha sends envoys to Tang as Xuanzang returns home","Kanyakubja")
e("harsha",642,"帕拉瓦破巴达米，遮娄其暂衰","巴达米",75.68,15.92,"The Pallava sack Badami and the Chalukyas falter","Badami")
e("harsha",672,"义净自海道入印，学于那烂陀","那烂陀",85.44,25.14,"Yijing comes by sea and studies at Nalanda","Nalanda")

# 三强
e("tripartite",760,"波罗提诃罗与波罗争曲女城","曲女城",79.92,27.07,"The Pratiharas and Palas contest Kanyakubja","Kanyakubja")
e("tripartite",800,"商羯罗遍游 India，建四大僧院","迦尸",83.01,25.28,"Shankara travels India and founds four monasteries","Kashi")
e("tripartite",830,"罗湿陀罗拘陀取德干，都曼尼亚凯塔","曼尼亚凯塔",77.20,17.35,"The Rashtrakutas take the Deccan and rule from Manyakheta","Manyakheta")
e("tripartite",850,"朱罗复兴，阿迭多一世取高韦里","坦贾武尔",79.13,10.78,"The Cholas revive as Aditya I holds the Kaveri","Thanjavur")
e("tripartite",985,"罗阇罗阇即位，建坦贾武尔大庙","坦贾武尔",79.13,10.78,"Raja Raja accedes and begins the great temple","Thanjavur")
e("tripartite",1000,"朱罗取马尔代夫与锡兰北半","波隆纳鲁沃",81.00,7.94,"The Cholas take the Maldives and northern Lanka","Polonnaruwa")

# 朱罗
e("chola",1014,"罗阇因陀罗北伐至恒河","恒伽贡达",79.45,11.20,"Rajendra marches north to the Ganga","Gangaikonda")
e("chola",1025,"朱罗舰队袭室利佛逝诸港","巨港",104.76,-2.99,"The Chola fleet strikes the ports of Srivijaya","Palembang")
e("chola",1030,"伽色尼马哈茂德毁索姆纳特庙","索姆纳特",70.40,20.88,"Mahmud of Ghazni breaks the Somnath temple","Somnath")
e("chola",1050,"朱罗与遮娄其争文吉，百年拉锯","文吉",81.0,16.8,"Chola and Chalukya contest Vengi for a century","Vengi")
e("chola",1070,"俱罗通伽合流东遮娄其与朱罗","恒伽贡达",79.45,11.20,"Kulottunga joins the Eastern Chalukyas to the Cholas","Gangaikonda")
e("chola",1150,"朱罗势衰，潘地亚与曷萨拉并起","马杜赖",78.12,9.93,"Chola power wanes as Pandya and Hoysala rise","Madurai")

# 德里苏丹国
e("sultanate",1206,"艾伊拜克自立，德里苏丹国始","德里",77.21,28.61,"Aibak declares himself sultan and the Delhi Sultanate begins","Delhi")
e("sultanate",1221,"蒙古军至印度河，花剌子模王子南奔","印度河",71.5,33.0,"The Mongols reach the Indus and a Khwarezmid prince flees south","Indus")
e("sultanate",1236,"拉齐娅即位，南亚首位女苏丹","德里",77.21,28.61,"Razia accedes, South Asia's first woman ruler","Delhi")
e("sultanate",1296,"阿拉乌丁取德瓦吉里，掠德干","德瓦吉里",75.2,19.9,"Alauddin takes Devagiri and raids the Deccan","Devagiri")
e("sultanate",1336,"维查耶纳伽尔建于通加巴德拉","毗奢耶那伽罗",76.46,15.33,"Vijayanagara is founded on the Tungabhadra","Vijayanagara")
e("sultanate",1398,"帖木儿破德里，屠俘北运工匠","德里",77.21,28.61,"Timur sacks Delhi and carries its craftsmen north","Delhi")

# 莫卧儿
e("mughal",1526,"帕尼帕特之战，巴布尔建莫卧儿","帕尼帕特",76.97,29.39,"Babur wins at Panipat and founds the Mughal empire","Panipat")
e("mughal",1540,"舍尔沙破胡马雍，建苏尔王朝","乔萨",84.0,25.0,"Sher Shah defeats Humayun and founds the Sur dynasty","Chausa")
e("mughal",1565,"塔利科塔之战，维查耶纳伽尔弃城","塔利科塔",76.1,16.3,"At Talikota Vijayanagara is broken and abandoned","Talikota")
e("mughal",1571,"阿克巴建法塔赫布尔西克里","法塔赫布尔西克里",77.66,27.09,"Akbar builds Fatehpur Sikri","Fatehpur Sikri")
e("mughal",1632,"泰姬陵动工，历二十二年","阿格拉",78.02,27.18,"The Taj Mahal is begun, twenty-two years in the building","Agra")
e("mughal",1674,"希瓦吉于赖加德加冕","赖加德",73.44,18.23,"Shivaji is crowned at Raigad","Raigad")

# 马拉塔
e("maratha",1680,"奥朗则布南征，马拉塔转入游击","浦那",73.86,18.52,"Aurangzeb moves south and the Marathas turn to guerrilla war","Pune")
e("maratha",1707,"奥朗则布死，帝国开始分裂","奥兰加巴德",75.34,19.88,"Aurangzeb dies and the empire begins to break","Aurangabad")
e("maratha",1737,"巴吉·拉奥一世至德里城下","德里",77.21,28.61,"Baji Rao I rides to the gates of Delhi","Delhi")
e("maratha",1761,"帕尼帕特再战，马拉塔大败","帕尼帕特",76.97,29.39,"The Marathas are broken at Panipat","Panipat")
e("maratha",1799,"塞林伽巴丹城破，提普战死","塞林伽巴丹",76.68,12.42,"Seringapatam falls and Tipu is killed","Seringapatam")
e("maratha",1818,"第三次英马战争，马拉塔解体","浦那",73.86,18.52,"The third Anglo-Maratha war dissolves the confederacy","Pune")

# 英属印度
e("raj",1857,"起义自密拉特起，德里陷落","德里",77.21,28.61,"The rising begins at Meerut and Delhi falls","Delhi")
e("raj",1858,"公司统治终，印度归王室直辖","阿拉哈巴德",81.85,25.44,"Company rule ends and the Crown takes over","Allahabad")
e("raj",1885,"国民大会党于孟买成立","孟买",72.88,18.94,"The Indian National Congress is founded in Bombay","Bombay")
e("raj",1905,"分割孟加拉，自产运动兴起","加尔各答",88.36,22.57,"Bengal is partitioned and swadeshi begins","Calcutta")
e("raj",1919,"阿姆利则惨案，四百余人死","阿姆利则",74.87,31.62,"The Jallianwala Bagh massacre kills hundreds","Amritsar")
e("raj",1930,"食盐进军，行三百八十五公里","丹迪",72.75,20.92,"The Salt March covers three hundred and eighty-five kilometres","Dandi")
e("raj",1947,"分治独立，千万人迁徙","德里",77.21,28.61,"Partition and independence displace millions","Delhi")

json.dump(E,open(out,"w",encoding="utf-8"),ensure_ascii=False,separators=(",",":"))
n=sum(len(v) for v in E.values()); print("extra",n,"bytes",os.path.getsize(out))
