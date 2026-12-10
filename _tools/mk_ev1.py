# -*- coding: utf-8 -*-
import json,os
E={}
def e(s,y,text,site,lon,lat,ten,sen):
    E.setdefault(s,[]).append({"year":y,"text":text,"site":site,"lon":lon,"lat":lat,"text_en":ten,"site_en":sen})

# 印度河
e("sindhu",-3000,"梅赫尔格尔植棉，为旧大陆最早","梅赫尔格尔",67.62,29.38,"Cotton cultivated at Mehrgarh, the oldest in the Old World","Mehrgarh")
e("sindhu",-2600,"摩亨佐达罗大浴池建成，砖砌沥青防水","摩亨佐达罗",68.14,27.33,"The Great Bath is built at Mohenjo-daro, brick sealed with bitumen","Mohenjo-daro")
e("sindhu",-2500,"洛塔尔船坞启用，通波斯湾","洛塔尔",72.25,22.52,"The Lothal dock opens trade with the Persian Gulf","Lothal")
e("sindhu",-2400,"多拉维拉三道城墙与十六座蓄水池成形","多拉维拉",70.22,23.89,"Dholavira's three walls and sixteen reservoirs take shape","Dholavira")
e("sindhu",-2200,"标准化砝码与量尺通行全域","哈拉帕",72.86,30.63,"Standard weights and rods circulate across the whole culture","Harappa")
e("sindhu",-1900,"加格尔河改道，东岸聚落废弃","卡利班甘",74.13,29.47,"The Ghaggar shifts and its eastern settlements are abandoned","Kalibangan")

# 吠陀
e("vedic",-1400,"《梨俱吠陀》最早诸卷编成","俱卢之野",76.83,29.97,"The earliest books of the Rigveda take shape","Kurukshetra")
e("vedic",-1300,"十王之战于帕里普特拉河畔","帕里普特拉",76.6,29.6,"The Ten Kings' Battle is fought on the Parushni","Parushni")
e("vedic",-1200,"铁器随黑红陶传入恒河上游","阿喜差特拉",79.13,28.37,"Iron arrives in the upper Ganga with Painted Grey Ware","Ahichchhatra")
e("vedic",-1100,"俱卢部以象城为中心统合恒河上游","象城",77.55,29.16,"The Kurus consolidate the upper Ganga around Hastinapura","Hastinapura")
e("vedic",-900,"《梵书》编定，祭祀体系定型","弥萨罗",86.13,26.35,"The Brahmanas are compiled and the sacrificial order fixed","Mithila")
e("vedic",-800,"《广林奥义书》论「梵我」","弥萨罗",86.13,26.35,"The Brihadaranyaka Upanishad argues brahman and self","Mithila")

# 十六国
e("mahajanapada",-560,"频毗娑罗并吞鸯伽，控恒河南道","王舍城",85.42,25.02,"Bimbisara absorbs Anga and the southern Ganga route","Rajagriha")
e("mahajanapada",-550,"巴尼尼《八章书》成于犍陀罗","沙罗多婆罗",72.4,34.1,"Panini composes the Ashtadhyayi in Gandhara","Shalatura")
e("mahajanapada",-528,"佛陀于菩提伽耶成道","菩提伽耶",84.99,24.70,"The Buddha awakens at Bodh Gaya","Bodh Gaya")
e("mahajanapada",-500,"吠舍离共和议会与摩揭陀长期对峙","吠舍离",85.13,25.99,"The Vaishali assembly holds Magadha off for decades","Vaishali")
e("mahajanapada",-480,"憍萨罗攻释迦族，迦毗罗卫被屠","迦毗罗卫",83.0,27.5,"Kosala destroys the Shakya at Kapilavastu","Kapilavastu")
e("mahajanapada",-430,"摩揭陀迁都华氏城，筑木栅城墙","华氏城",85.13,25.60,"Magadha moves its capital to Pataliputra and walls it in timber","Pataliputra")

# 孔雀
e("maurya",-300,"《政事论》成书，立官僚与密探之制","华氏城",85.13,25.60,"The Arthashastra sets out offices, spies and revenue","Pataliputra")
e("maurya",-290,"弥伽斯提尼出使华氏城，记七种姓","华氏城",85.13,25.60,"Megasthenes at Pataliputra records seven classes","Pataliputra")
e("maurya",-270,"孔雀势力南至迈索尔，刻诏埃鲁古迪","埃鲁古迪",77.90,15.68,"Mauryan power reaches Mysore; edicts cut at Erragudi","Erragudi")
e("maurya",-260,"阿育王派使团至希腊五王","华氏城",85.13,25.60,"Ashoka sends missions to the five Greek kings","Pataliputra")
e("maurya",-250,"摩哂陀携僧团抵楞伽，建大寺","米欣特莱",80.35,8.35,"Mahinda brings the order to Lanka and founds the Mahavihara","Mihintale")
e("maurya",-240,"石柱诏书立于鹿野苑、劳里亚等地","鹿野苑",83.02,25.38,"Pillar edicts are set up at Sarnath, Lauriya and elsewhere","Sarnath")

# 巽伽
e("shunga",-180,"普士亚密多罗行马祭，宣示正统","华氏城",85.13,25.60,"Pushyamitra performs the horse sacrifice to claim legitimacy","Pataliputra")
e("shunga",-170,"巴尔胡特塔栏开刻，附施主名","巴尔胡特",80.88,24.42,"The Bharhut railing is carved, donors named on the stones","Bharhut")
e("shunga",-160,"米南德据奢羯罗，印度-希腊最盛","奢羯罗",74.53,32.50,"Menander rules from Sagala at the height of the Indo-Greeks","Sakala")
e("shunga",-150,"桑奇大塔扩建石栏与四门","桑奇",77.74,23.48,"Sanchi's stupa is ringed with stone railings and gateways","Sanchi")
e("shunga",-120,"百乘据德干西道，铸铅币","般陀衍那",73.8,19.5,"The Satavahanas hold the western Deccan and strike lead coins","Pratishthana")
e("shunga",-60,"迦罗毗即位羯陵伽，修渠伐王","乌达亚吉里",85.78,20.26,"Kharavela takes Kalinga's throne, digs canals and campaigns","Udayagiri")

# 贵霜
e("kushan",78,"迦腻色伽即位，建贵霜纪元","布路沙布逻",71.58,34.01,"Kanishka accedes and begins the Kushan era","Purushapura")
e("kushan",100,"迦腻色伽结集于迦湿弥罗，编《论事》","迦湿弥罗",74.8,34.08,"The fourth council is held in Kashmir","Kashmir")
e("kushan",120,"犍陀罗佛像传统成形","呾叉始罗",72.83,33.75,"The Gandharan Buddha image takes form","Taxila")
e("kushan",150,"马鸣《佛所行赞》成书","布路沙布逻",71.58,34.01,"Ashvaghosha writes the Buddhacharita","Purushapura")
e("kushan",200,"贵霜钱币铸希腊、波斯、印度诸神","布路沙布逻",71.58,34.01,"Kushan coins carry Greek, Persian and Indian deities","Purushapura")
e("kushan",260,"萨珊取巴克特里亚，贵霜分裂","巴克特拉",66.90,36.76,"The Sasanians take Bactria and the Kushans split","Bactra")

# 笈多
e("gupta",320,"旃陀罗笈多一世建国，铸王与后金币","华氏城",85.13,25.60,"Chandragupta I founds the Guptas and strikes the king-and-queen coin","Pataliputra")
e("gupta",350,"沙摩陀罗笈多南征至帕拉瓦境","建志补罗",79.70,12.83,"Samudragupta campaigns south to the Pallava country","Kanchipuram")
e("gupta",400,"法显入印，记华氏城与鹿野苑","华氏城",85.13,25.60,"Faxian travels in India, noting Pataliputra and Sarnath","Pataliputra")
e("gupta",420,"那烂陀寺建立，藏经楼起","那烂陀",85.44,25.14,"Nalanda is founded and its libraries begun","Nalanda")
e("gupta",499,"阿耶波多完成《历数书》","华氏城",85.13,25.60,"Aryabhata completes the Aryabhatiya","Pataliputra")
e("gupta",510,"白匈奴破西北，笈多退守摩揭陀","奢羯罗",74.53,32.50,"The Huns break the north-west and the Guptas fall back on Magadha","Sakala")

out="/home/user/Doubao/chats/38459493251114242/bharat-site/data/events-extra.json"
json.dump(E,open(out,"w",encoding="utf-8"),ensure_ascii=False,separators=(",",":"))
n=sum(len(v) for v in E.values()); print("extra",n,"bytes",os.path.getsize(out))
