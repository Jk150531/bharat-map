# -*- coding: utf-8 -*-
import json
P=json.load(open("data/persons.json",encoding="utf-8"))
have={p["zh"] for p in P}; N=[]
def a(s,zh,en,y,role,note,note_en,site,alias=None):
    if zh in have: return
    N.append({"s":s,"zh":zh,"en":en,"y":y,"role":role,"note":note,"note_en":note_en,"alias":alias or [],"site":site})

a("gupta","婆罗维","Bharavi",[500,550],"诗人","著《山民与阿周那》，以难句密典写大战，梵语「大诗」体之典范；后世注家不绝。","Author of the Kiratarjuniya, a dense epic of battle that became the model of the Sanskrit court poem.","建志补罗",["Bharavi"])
a("harsha","摩伽","Magha",[650,700],"诗人","著《童护伏诛记》，二十章极尽藻饰，为「大诗」中最讲修辞的一部。","His Shishupalavadha, in twenty cantos, is the most ornamented of all Sanskrit court epics.","布路沙布逻",["Magha"])
a("maurya","跋娑","Bhasa",[-300,-200],"剧作家","《惊梦记》《断股》等十三剧一九〇九年于特里凡得琅发现抄本，其简劲早于迦梨陀娑。","Thirteen plays, found in a Trivandrum manuscript in 1909, are spare and direct, earlier than Kalidasa.","优禅尼",["Bhasa"])
a("gupta","首陀罗迦","Shudraka",[300,400],"剧作家","《小泥车》写破落商人与名妓之爱，兼及市井、法庭与起义，为梵剧中最接地气的一部。","Mrichchhakatika follows a ruined merchant and a courtesan through street, court and revolt: the earthiest of Sanskrit plays.","优禅尼",["Shudraka"])
a("maurya","毗湿奴·夏尔马","Vishnu Sharma",[-300,-200],"寓言家","《五卷书》以兽喻人，教王子治术；六世纪译为巴列维文，转阿拉伯文、希腊文，遍及欧亚。","The Panchatantra teaches statecraft through beasts; translated into Pahlavi, Arabic and Greek, it travelled across Eurasia.","华氏城",["Vishnu Sharma"])
a("gupta","伐致诃利","Bhartrihari",[450,510],"诗人","《三百咏》分「正道」「艳情」「离欲」三集，警句体写人世无常，后世印度课本多选。","Three centuries of couplets on conduct, love and renunciation, still standard recitation in Indian schools.","邬阇衍那",["Bhartrihari"])
a("harsha","檀丁","Dandin",[650,720],"小说家","《十王子传》以十人分途写南印诸国，开梵语小说「结构套叠」之法。","Dashakumaracharita sends ten princes across the south and sets the pattern of nested Sanskrit fiction.","建志补罗",["Dandin"])
a("harsha","摩亨德拉瓦尔曼一世","Mahendravarman I",[600,630],"帕拉瓦王","自耆那教改宗湿婆，凿岩为庙，不施砖石，开南印岩凿建筑之先；《笑剧》一剧亦出其手。","Converted from Jainism to Shiva, cut temples straight into rock, and wrote a satirical play of his own.","建志补罗",["Mahendravarman"])
a("chola","贾塔瓦尔曼·孙达拉·潘地亚","Jatavarman Sundara Pandya",[1251,1268],"潘地亚王","两度攻入朱罗腹地，取坦贾武尔与乌罗伽，潘地亚遂代朱罗为南印之主；以金裹庙顶。","Twice broke into the Chola heartland and took Thanjavur, making Pandya the leading power of the south; he sheathed temple roofs in gold.","马杜赖",["Sundara Pandya"])
a("chola","比尔哈纳","Bilhana",[1075,1120],"诗人","克什米尔人，游历德干，著《维克拉玛迭瓦传》，以西遮娄其王之武功入诗；另有《偷情五十咏》。","A Kashmiri who wrote the life of the Western Chalukya king Vikramaditya VI, and fifty verses on stolen love.","卡利亚尼",["Bilhana"])
a("chola","苏摩提婆","Somadeva",[1060,1100],"诗人","克什米尔人，为后妃说故事，集《故事海》，二万余颂，收印度古传最全。","His Ocean of the Streams of Story, some twenty thousand verses, is the fullest surviving collection of Indian tale.","斯利那加",["Somadeva"])
a("harsha","波罗羯罗伐弹那","Prabhakara Vardhana",[580,605],"国王","曷利沙之父，据曲女城，与嚈哒余部及马尔瓦诸王争衡，先世为「毗湿奴之侍者」。","Harsha's father, holding Kanyakubja and fighting the Huna remnants and Malwa; his line called itself servants of Vishnu.","曲女城",["Prabhakara Vardhana"])
a("harsha","罗阇华弹那","Rajyavardhana",[605,606],"国王","曷利沙之兄，闻妹夫被杀而南下讨伐，反被设伏杀害，曷利沙由此即位。","Harsha's elder brother marched south to avenge their brother-in-law and was ambushed and killed, leaving Harsha the throne.","曲女城",["Rajyavardhana"])
a("tripartite","拉玛帕拉","Ramapala",[1082,1124],"波罗王","著《拉玛传》述其复国，一度重振波罗；晚年诸子争位，波罗由盛转衰。","His own Ramacharita records the recovery of his house; after him the Palas fell into civil war.","华氏城",["Ramapala"])
a("chola","库洛通加三世","Kulottunga III",[1178,1218],"朱罗王","再取潘地亚与哲罗，然诸曼达拉姆自治渐强，朱罗之权自此只在通加巴德拉以南。","He retook Pandya and Kerala, but the autonomy of the localities grew and Chola power narrowed to the Kaveri delta.","坦贾武尔",["Kulottunga III"])
a("sultanate","吉亚斯丁·图格鲁克","Ghiyath al-Din Tughluq",[1320,1325],"德里苏丹","以边将起兵代卡尔吉，筑图格拉卡巴德城；征孟加拉归途遇刺，其子穆罕默德继位。","A frontier governor who supplanted the Khaljis and built Tughlaqabad; killed on return from a Bengal campaign.","德里",["Ghiyath al-Din"])
a("sultanate","扎法尔汗·穆扎法尔沙","Zafar Khan Muzaffar Shah",[1391,1411],"古吉拉特苏丹","以古吉拉特总督自立，建古吉拉特苏丹国；其孙艾哈迈德迁都艾哈迈达巴德。","Governor of Gujarat who declared independence and founded the sultanate his grandson moved to Ahmedabad.","帕坦",["Muzaffar Shah I"])
a("sultanate","阿拉乌丁·侯赛因·沙","Alauddin Husain Shah",[1494,1519],"孟加拉苏丹","取高尔、定孟加拉，与葡萄牙人通商；其宫廷译《摩诃婆罗多》为孟加拉语。","Took Gaur, opened trade with the Portuguese, and had the Mahabharata rendered into Bengali at his court.","高尔",["Husain Shah"])
a("mughal","巴哈杜尔沙二世","Bahadur Shah Zafar",[1775,1862],"末代莫卧儿","一八三七年即位时已无实权，一八五七年被起义者奉为统帅，事败被流放仰光，诗与书法皆精。","Crowned in 1837 without power, acclaimed by the 1857 rebels, and exiled to Rangoon, a fine poet and calligrapher.","德里",["Bahadur Shah Zafar"])
a("maratha","纳纳·萨希布","Nana Saheb",[1824,1859],"马拉塔领袖","比图尔之养子，一八五七年据坎普尔起事，败后遁入尼泊尔，踪迹不明。","The adopted heir of Bithur who rose at Kanpur in 1857 and vanished into Nepal after defeat.","坎普尔",["Nana Sahib"])
a("maratha","坦蒂亚·托皮","Tantia Tope",[1814,1859],"将领","纳纳·萨希布之将，骑兵行千里转战中印，掩护拉克什米巴伊；被俘后绞于希夫普里。","Nana's general, whose cavalry rode across central India beside Lakshmibai; hanged at Shivpuri.","希夫普里",["Tantia Tope"])
a("raj","库纳瓦尔·辛格","Kunwar Singh",[1777,1858],"地主","比哈尔贾格迪什普尔之老地主，八十岁起兵，取阿尔拉，断英军交通，重伤后自断其臂。","An eighty-year-old landlord of Jagdishpur who rose in 1857, cut British communications, and is said to have amputated his own wounded arm.","贾格迪什普尔",["Kunwar Singh"])
a("raj","米尔·卡西姆","Mir Qasim",[1760,1763],"孟加拉纳瓦布","以比哈尔与孟加拉之财迁都穆尔希达巴德，抗英于巴克萨尔，败后失国。","Shifted the Bengal capital and fought the Company at Buxar; defeat cost him the throne.","穆尔希达巴德",["Mir Kasim"])
a("raj","艾哈迈德沙·杜拉尼","Ahmad Shah Durrani",[1747,1772],"阿富汗王","数入印度，一七六一年帕尼帕特大破马拉塔联军，北印自此无主。","Invaded India several times and destroyed the Maratha army at Panipat in 1761, leaving the north without a hegemon.","帕尼帕特",["Ahmad Shah Abdali"])
a("raj","阿里瓦迪汗","Alivardi Khan",[1740,1756],"孟加拉纳瓦布","自比哈尔起兵取孟加拉，击退马拉塔侵袭，晚年纳贡于莫卧儿；其孙为西拉杰·道拉。","Took Bengal from Bihar, beat off Maratha raids and paid nominal tribute to Delhi; his grandson was Siraj-ud-Daula.","穆尔西达巴德",["Alivardi Khan"])

json.dump(P+N,open("data/persons.json","w",encoding="utf-8"),ensure_ascii=False,separators=(",",":"))
print("add",len(N),"total",len(P+N))
