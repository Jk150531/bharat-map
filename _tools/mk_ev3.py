# -*- coding: utf-8 -*-
import json,os
root="/home/user/Doubao/chats/38459493251114242/bharat-site/data/"
E=json.load(open(root+"events-extra.json",encoding="utf-8"))
def e(s,y,text,site,lon,lat,ten,sen):
    E.setdefault(s,[]).append({"year":y,"text":text,"site":site,"lon":lon,"lat":lat,"text_en":ten,"site_en":sen})

# 印度河：城市水系统与手工业
e("sindhu",-2550,"摩亨佐达罗街渠铺砖，雨水有专道","摩亨佐达罗",68.14,27.33,"Mohenjo-daro's streets are brick-paved with covered drains","Mohenjo-daro")
e("sindhu",-2350,"哈拉帕红玉髓珠工坊批量出货","哈拉帕",72.86,30.63,"Harappan carnelian bead workshops ship in bulk","Harappa")
e("sindhu",-2000,"信德洪泛加剧，城区开始外迁","昌胡达罗",68.32,26.17,"Flooding in Sindh pushes settlement outward","Chanhudaro")

# 吠陀：部族与仪式
e("vedic",-1450,"因陀罗颂与苏摩祭礼在西北成形","七河地",74.5,34.0,"Indra hymns and the soma rite take shape in the north-west","Sapta Sindhu")
e("vedic",-1150,"《夜柔吠陀》祭仪次序编定","俱卢之野",76.83,29.97,"The Yajurveda fixes the order of the ritual","Kurukshetra")
e("vedic",-1000,"陶棺葬与火葬并行于恒河上游","阿喜差特拉",79.13,28.37,"Urn burial and cremation coexist on the upper Ganga","Ahichchhatra")
e("vedic",-950,"婆罗门与刹帝利之分见于《原人歌》","俱卢之野",76.83,29.97,"The Purusha hymn sets priests against warriors","Kurukshetra")

# 十六国：城市与思想
e("mahajanapada",-580,"舍卫城为憍萨罗都，商道北通","舍卫城",82.0,27.5,"Shravasti becomes the Kosala capital on the northern road","Shravasti")
e("mahajanapada",-540,"阿盘提都邬阇衍那，控西道","邬阇衍那",75.79,23.18,"Avanti rules from Ujjain on the western route","Ujjain")
e("mahajanapada",-520,"大雄立耆那教团，白衣与裸衣分","吠舍离",85.13,25.99,"Mahavira founds the Jain order; white and sky-clad divide","Vaishali")
e("mahajanapada",-450,"巴特那木城改建为石垒","华氏城",85.13,25.60,"Pataliputra's timber walls are rebuilt in stone","Pataliputra")

# 孔雀：行政与驿道
e("maurya",-310,"华氏城六部之政见于阿里安记述","华氏城",85.13,25.60,"Arrian records the six boards of Pataliputra","Pataliputra")
e("maurya",-280,"王道自呾叉始罗通华氏城，立里程碑","呾叉始罗",72.83,33.75,"The royal road from Taxila to Pataliputra is marked in stages","Taxila")
e("maurya",-265,"阿育王立医馆于道旁，植药草","华氏城",85.13,25.60,"Ashoka sets up roadside clinics and plants medicinal herbs","Pataliputra")
e("maurya",-245,"南印岩刻小诏，设山林官司","苏瓦尔纳吉里",76.9,15.9,"Minor rock edicts in the south appoint forest officers","Suvarnagiri")

# 巽伽：地方
e("shunga",-140,"毕波罗瓦塔修栏楯，刻本生","毕波罗瓦",83.9,27.4,"The Piprahwa stupa is railed and jataka scenes cut","Piprahwa")
e("shunga",-90,"印度-希腊据犍陀罗，铸双语钱","呾叉始罗",72.83,33.75,"The Indo-Greeks hold Gandhara and strike bilingual coins","Taxila")
e("shunga",-30,"阿耆尼密多罗终巽伽，华氏城易主","华氏城",85.13,25.60,"Agnimitra's line ends and Pataliputra changes hands","Pataliputra")

# 贵霜：丝路与宗教
e("kushan",90,"犍陀罗写经用佉卢文，通塔里木","布路沙布逻",71.58,34.01,"Kharosthi documents in Gandhara link to the Tarim","Purushapura")
e("kushan",140,"胡维色迦护持马图拉造像","马图拉",77.68,27.49,"Huvishka patronises the Mathura workshops","Mathura")
e("kushan",180,"罗马金币流入印度，海道贸易盛","阿里卡梅杜",79.86,11.30,"Roman gold flows into India through Arikamedu","Arikamedu")
e("kushan",230,"贵霜失犍陀罗，萨珊立印度-帕提亚","呾叉始罗",72.83,33.75,"The Kushans lose Gandhara to Indo-Parthian vassals","Taxila")
e("kushan",300,"犍陀罗佛像东传龟兹、敦煌","布路沙布逻",71.58,34.01,"Gandharan Buddha images travel east to Kucha and Dunhuang","Purushapura")

# 笈多：城市与文化
e("gupta",360,"王室铸孔雀、马、狮子诸式金币","华氏城",85.13,25.60,"The court strikes peacock, horseman and lion gold","Pataliputra")
e("gupta",430,"《毗湿奴往世书》定型，编王朝世系","华氏城",85.13,25.60,"The Vishnu Purana fixes the dynastic genealogies","Pataliputra")
e("gupta",440,"迦梨陀娑作《沙恭达罗》","邬阇衍那",75.79,23.18,"Kalidasa writes Shakuntala","Ujjain")
e("gupta",480,"室建陀笈多击白匈奴于西北","奢羯罗",74.53,32.50,"Skandagupta checks the Huns in the north-west","Sakala")

# 戒日：邦交
e("harsha",615,"玄奘自迦湿弥罗南下曲女城","曲女城",79.92,27.07,"Xuanzang travels from Kashmir south to Kanyakubja","Kanyakubja")
e("harsha",625,"那烂陀建七层经楼，僧三千","那烂陀",85.44,25.14,"Nalanda's seven-storey library houses three thousand monks","Nalanda")
e("harsha",655,"阿罗那顺篡曲女城，玄奘被掠","曲女城",79.92,27.07,"Arunasva seizes Kanyakubja and plunders Xuanzang","Kanyakubja")
e("harsha",690,"波罗王朝渐起于孟加拉","华氏城",85.13,25.60,"A Pala power begins to form in Bengal","Pataliputra")

# 三国争衡
e("tripartite",770,"波罗一世护那烂陀，建毗诃罗","那烂陀",85.44,25.14,"Gopala endows Nalanda and founds monasteries","Nalanda")
e("tripartite",790,"曲女城三强轮替，无一代能久","曲女城",79.92,27.07,"Kanyakubja changes hands; none holds it long","Kanyakubja")
e("tripartite",840,"波罗迁都蒙吉尔，控恒河下游","蒙吉尔",86.47,25.38,"The Palas move to Monghyr and hold the lower Ganga","Monghyr")
e("tripartite",880,"朱罗与波罗婆争高韦里三角洲","建志补罗",79.70,12.83,"Chola and Pallava fight over the Kaveri delta","Kanchipuram")
e("tripartite",940,"波罗与罗湿陀罗拘陀通使","蒙吉尔",86.47,25.38,"The Palas exchange missions with the Rashtrakutas","Monghyr")

# 朱罗：行政与海贸
e("chola",1020,"朱罗丈量田亩，村落自治议会刻碑","坦贾武尔",79.13,10.78,"Chola surveys land as village assemblies inscribe charters","Thanjavur")
e("chola",1040,"朱罗铸𬬻那，改钱制","恒伽贡达",79.45,11.20,"The Cholas reform the coinage","Gangaikonda")
e("chola",1090,"朱罗与锡兰议和，波隆纳鲁沃复国","波隆纳鲁沃",81.00,7.94,"Chola and Lanka make peace; Polonnaruwa is restored","Polonnaruwa")
e("chola",1135,"《舞论》注与庙舞制度成","坦贾武尔",79.13,10.78,"Temple dance is codified in the Chola country","Thanjavur")

# 德里苏丹国
e("sultanate",1240,"奴隶王朝内乱，四十年换八主","德里",77.21,28.61,"Eight sultans in forty years as the slave dynasty convulses","Delhi")
e("sultanate",1279,"巴尔班定军制，行血亲复仇","德里",77.21,28.61,"Balban reorganises the army and the court","Delhi")
e("sultanate",1325,"图格鲁克迁都德瓦吉里，旋即回迁","德瓦吉里",75.2,19.9,"Tughlaq moves the capital to Devagiri and back","Devagiri")
e("sultanate",1360,"菲鲁兹沙修渠开运河","希萨尔",75.72,29.15,"Firuz Shah digs canals in the north","Hisar")

# 莫卧儿
e("mughal",1560,"阿克巴废摄政，亲政","德里",77.21,28.61,"Akbar ends the regency and takes power","Delhi")
e("mughal",1580,"阿克巴定宗教辩论庭，译梵典","法塔赫布尔西克里",77.66,27.09,"Akbar's court debates and translates Sanskrit texts","Fatehpur Sikri")
e("mughal",1648,"沙贾汗迁都德里，建红堡","德里",77.21,28.61,"Shah Jahan moves to Delhi and builds the Red Fort","Delhi")
e("mughal",1690,"英人建加尔各答商馆","加尔各答",88.36,22.57,"The English set up a factory at Calcutta","Calcutta")

# 马拉塔
e("maratha",1720,"巴吉·拉奥一世行北进之策","浦那",73.86,18.52,"Baji Rao I adopts the northern campaign","Pune")
e("maratha",1740,"马拉塔取摩腊婆与古吉拉特","乌贾因",75.79,23.18,"The Marathas take Malwa and Gujarat","Ujjain")
e("maratha",1770,"马拉塔入德里，护莫卧儿皇帝","德里",77.21,28.61,"The Marathas enter Delhi as protectors of the emperor","Delhi")
e("maratha",1810,"马拉塔诸邦互争，英人各个击破","浦那",73.86,18.52,"The Maratha states quarrel and the British pick them off","Pune")

# 英属印度
e("raj",1870,"铁路通浦那，棉花运孟买出口","孟买",72.88,18.94,"The railway reaches Pune and cotton moves through Bombay","Bombay")
e("raj",1900,"孟加拉分治前夜，报馆与学会林立","加尔各答",88.36,22.57,"Bengal's press and societies multiply before partition","Calcutta")
e("raj",1935,"印度政府法，省自治选举","德里",77.21,28.61,"The Government of India Act grants provincial autonomy","Delhi")
e("raj",1943,"孟加拉大饥荒，三百万人死","加尔各答",88.36,22.57,"The Bengal famine kills three million","Calcutta")

json.dump(E,open(root+"events-extra.json","w",encoding="utf-8"),ensure_ascii=False,separators=(",",":"))
n=sum(len(v) for v in E.values()); print("extra",n,"bytes",os.path.getsize(root+"events-extra.json"))
