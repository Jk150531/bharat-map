# -*- coding: utf-8 -*-
import json
p="/home/user/Doubao/chats/38459493251114242/bharat-site/data/gazetteer.json"
G=json.load(open(p,encoding="utf-8")); have={g["zh"] for g in G}
def a(zh,modern,en,lon,lat,kind,note,note_en,alias=None):
    if zh in have: print("skip",zh); return
    G.append({"zh":zh,"modern":modern,"en":en,"lon":lon,"lat":lat,"kind":kind,"note":note,"note_en":note_en,"alias":alias or []})

a("呾叉尸罗之东门","西尔卡普（巴基斯坦）","Eastern gate of Taxila",72.85,33.74,"遗址","孔雀之世，呾叉尸罗为西北总督治所，城分三区，东门临商道，希腊使者 Megasthenes 曾记其市。","The Mauryan governor's seat in the northwest: three quarters, and a gate opening on the trade road.")
a("阿姆拉瓦蒂大塔","阿马拉瓦蒂（安得拉）","Amaravati Mahachaitya",80.37,16.51,"寺","萨塔瓦哈纳之世所建，塔身覆石雕栏，为南印佛教艺术之最，十九世纪散佚，今分藏诸馆。","The great Satavahana stupa, its carved railing the finest southern Buddhist work, dispersed in the nineteenth century.")
a("纳加尔朱纳康达","纳加尔朱纳康达（安得拉）","Nagarjunakonda",78.24,16.52,"遗址","伊克什瓦库王朝之都，佛寺与剧场并立，今没于水库，石构移于岛上重建。","An Ikshvaku capital with monasteries and an amphitheatre, drowned by a dam and rebuilt on an island.")
a("贾加亚佩塔","贾加亚佩塔（安得拉）","Jaggayyapeta",80.10,17.10,"遗址","克里希纳河畔之塔址，石刻转轮与柱，为南印早期佛塔之一例。","A stupa site on the Krishna with carved wheels and pillars.")
a("波利卢尔","波利卢尔（泰米尔纳德）","Pollilur",79.13,11.47,"战场","一七八〇年提普之军破英于此，壁画画其战；迈索尔火箭之技自此为英人所学。","Where Tipu's army broke the English in 1780; the mural records it and the rockets were studied after.")
a("帕尔凯德","帕尔凯德（马哈拉施特拉）","Palkhed",74.05,19.05,"战场","一七二八年巴吉拉奥一世破尼扎姆于此，马拉塔以轻骑胜火炮，为十八世纪战术之典型。","Where Bajirao's cavalry beat the Nizam's guns in 1728.")
a("帕尼帕特","帕尼帕特（哈里亚纳）","Panipat",76.97,29.39,"战场","三战之地：一五二六巴布尔破洛迪，一五五六阿克巴破塞纳，一七六一马拉塔败于阿卜达利。","Three battles: Babur in 1526, Akbar's regent in 1556, and the Maratha disaster of 1761.")
a("普拉西","普拉西（西孟加拉）","Plassey",88.25,23.80,"战场","一七五七年克莱武以三千破五万，孟加拉之财入英，印度近代史之转捩。","Clive's three thousand against fifty thousand in 1757, and Bengal's revenue passes to the Company.")
a("布尔汉普尔","布尔汉普尔（中央邦）","Burhanpur",76.23,21.31,"城","莫卧儿南征之基地，沙贾汗之妃穆姆塔兹死于此，城中存其浴池与陵。","The Mughal base for southern campaigns, where Mumtaz Mahal died.")
a("金吉","金吉（泰米尔纳德）","Jinji",79.72,12.20,"堡","马拉塔在南印之要塞，桑巴吉据此抗莫卧儿，后为法属印度之驻足点。","A Maratha fortress in the south, later a French foothold.")
a("阿南德普尔","阿南德普尔·萨希布（旁遮普）","Anandpur Sahib",76.50,31.24,"圣城","戈宾德·辛格于一六九九立「卡尔萨」于此，锡克之武装教团自此成。","Where the Khalsa was founded in 1699.")
a("阿姆利则金庙","阿姆利则（旁遮普）","Golden Temple",74.87,31.62,"寺","第四代祖师所立之池，第五代建庙，金顶覆铜镀金，为锡克之中心，一八〇〇年代兰吉特·辛格重修。","The pool of the fourth guru and the shrine of the fifth, gilded under Ranjit Singh.")
a("锡克之「五 K」","阿姆利则（旁遮普）","The five Ks",74.87,31.62,"事件地","长发、梳、铁镯、短刀、短裤，卡尔萨之五标识，入会者皆守之，破种姓之别。","Hair, comb, steel bracelet, dagger and shorts: the marks of the Khalsa.")
a("萨特莱杰河","萨特莱杰河（旁遮普）","Sutlej",75.0,30.8,"地","一八〇九年兰吉特与英以此为界，河东归英、河西归锡克，为印度最后一条独立之界。","The river fixed as the frontier between Sikh and Company in 1809.")
a("萨纳纳塔","萨纳纳塔（古吉拉特）","Sanjan",72.80,20.20,"港","传祆教徒自波斯渡海登陆于此，获准建火庙，帕西人之始，今存「十六颂」之记。","Where the Parsis are said to have landed, with the sixteen verses of their petition.")
a("乌代普尔","乌代普尔（拉贾斯坦）","Udaipur",73.68,24.58,"都","梅瓦尔之新都，十六世纪立，湖中建宫，为拉杰普特抗莫卧儿之象征。","The new Mewar capital of the sixteenth century, its palace in the lake.")
a("阿杰梅尔","阿杰梅尔（拉贾斯坦）","Ajmer",74.64,26.45,"圣城","苏菲「契什提」教团之中心，莫卧儿诸帝来此朝圣，阿克巴曾步行进香。","The Chishti Sufi centre, visited on foot by Akbar.")
a("法塔赫普尔","法塔赫普尔（北方邦）","Fatehpur",80.80,25.93,"城","恒河畔之旧邑，十八世纪为马拉塔与英之争地，今存堡与河阶。","An old town on the Ganges, contested in the eighteenth century.")
a("锡尔赫特","锡尔赫特（孟加拉）","Sylhet",91.87,24.90,"地","孟加拉东北之茶与香之地，十三世纪伊斯兰传入，苏菲之圣所众多。","The tea and perfume country of northeast Bengal, with many Sufi shrines.")
a("库奇·比哈尔","库奇·比哈尔（西孟加拉）","Cooch Behar",89.45,26.32,"都","伽摩缕波之后继小邦，十六世纪立，与不丹、孟加拉通，十九世纪归英保护。","A small state succeeding Kamarupa, in treaty with Bhutan and Bengal.")
a("图格拉卡巴德","图格拉卡巴德（德里）","Tughlaqabad",77.26,28.52,"堡","图格鲁克之世所筑之堡城，墙高石巨，因诅咒传说而弃，今为德里南郊之废墟。","Ghiyath al-Din's fortress city, abandoned under a curse, now ruins south of Delhi.")
print("total",len(G))
json.dump(G,open(p,"w",encoding="utf-8"),ensure_ascii=False,separators=(",",":"))
