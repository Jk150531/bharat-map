# -*- coding: utf-8 -*-
import json
P=json.load(open("data/persons.json",encoding="utf-8"))
have={p["zh"] for p in P}; N=[]
S={"吉亚斯丁·巴尔班":"德里","阿拉乌丁·卡尔吉":"德里","马利克·卡富尔":"德里","穆罕默德·宾·图格鲁克":"德里",
"菲鲁兹沙·图格鲁克":"德里","阿米尔·胡斯劳":"德里","阿米尔·哈桑·阿拉·西吉兹":"德里","尼扎姆丁·奥利亚":"德里",
"阿布勒·法兹勒":"阿格拉","达拉·舒科":"阿格拉","泽布妮萨":"德里","杜尔西达斯":"波罗奈","拉维达斯":"波罗奈",
"纳姆德夫":"浦那","埃克纳特":"浦那","图卡拉姆":"浦那","拉姆达斯":"浦那","贾纳巴伊":"浦那",
"班基姆·钱德拉·查特吉":"加尔各答","马尼克·班纳吉":"加尔各答","普列姆昌德":"波罗奈","尼拉拉":"波罗奈",
"迈提里谢仑·古普塔":"波罗奈","巴拉蒂达桑":"马杜赖","拉玛林加·斯瓦米加尔":"马杜赖",
"萨达尔·帕特尔":"古吉拉特","拉金德拉·普拉萨德":"华氏城","毛拉纳·阿扎德":"加尔各答",
"苏巴斯·钱德拉·鲍斯":"加尔各答","比平·钱德拉·帕尔":"加尔各答"}
def a(s,zh,en,y,role,note,note_en):
    if zh in have: print("dup",zh); return
    have.add(zh)
    N.append({"s":s,"zh":zh,"en":en,"y":y,"role":role,"note":note,"note_en":note_en,"alias":[],"site":S.get(zh,"")})

a("sultanate","吉亚斯丁·巴尔班","Ghiyas ud din Balban",[1216,1287],"苏丹","以「四十人」之奴隶军立威，行波斯宫廷之礼，谓王权不容分享，为德里苏丹国专制之始。","He ruled through his corps of forty slaves and a Persian court, holding that kingship admits no sharing.")
a("sultanate","阿拉乌丁·卡尔吉","Alauddin Khalji",[1266,1316],"苏丹","定价法、统市易、设驿传与密报，屡败蒙古，南征至马杜赖，为德里苏丹国之极盛。","He fixed prices, ran the markets and post, beat back the Mongols and raided to Madurai.")
a("sultanate","马利克·卡富尔","Malik Kafur",[1280,1316],"统帅","原为奴隶，为阿拉乌丁南征主帅，取德瓦吉里、瓦朗加尔与马杜赖，掠回大量战利。","A slave turned general, he led the southern campaigns to Devagiri, Warangal and Madurai.")
a("sultanate","穆罕默德·宾·图格鲁克","Muhammad bin Tughluq",[1290,1351],"苏丹","迁都德瓦吉里、铸代用币、征「哈拉吉」于德干，诸事多败，伊本·白图泰记其廷。","He moved the capital to Daulatabad, issued token coinage and taxed the Deccan; Ibn Battuta saw his court.")
a("sultanate","菲鲁兹沙·图格鲁克","Firuz Shah Tughluq",[1309,1388],"苏丹","开运河、立医院与「就业局」，编《菲鲁兹沙法典》，然军纪与财政渐弛。","He cut canals, founded hospitals and an employment office, and compiled a code, though the army slackened.")
a("sultanate","阿米尔·胡斯劳","Amir Khusrau",[1253,1325],"诗人","以波斯文与印地语并写，创「塔拉纳」曲与「卡瓦利」词，被称「印度之鹦鹉」。","He wrote in Persian and Hindi, devised the tarana and wrote qawwali, and was called India's parrot.")
a("sultanate","阿米尔·哈桑·阿拉·西吉兹","Amir Hasan Sijzi",[1254,1337],"诗人","尼扎姆丁·奥利亚之友，以「马斯纳维」写德干风物与苏菲之爱，为德里诗坛之双璧。","Friend of Nizamuddin Auliya, his mathnawis on the Deccan and Sufi love stand beside Khusrau.")
a("sultanate","尼扎姆丁·奥利亚","Nizamuddin Auliya",[1238,1325],"苏菲","奇什蒂派长老，居德里伽里之庐，拒入宫廷，其门下有胡斯劳与基尔吉诸人。","A Chishti shaikh at Ghiyaspur who refused the court, with Khusrau and princes among his disciples.")
a("mughal","阿布勒·法兹勒","Abul Fazl",[1551,1602],"史臣","撰《阿克巴本纪》与《阿克巴则例》，立「神圣信仰」之说，为帝国制与税制之总汇。","He wrote the Akbarnama and Ain-i Akbari, the digest of the empire's rule and revenue.")
a("mughal","达拉·舒科","Dara Shikoh",[1615,1659],"王子","译《奥义书》为波斯文，著《两海之合》，主印度教与伊斯兰之同源，后为兄所杀。","He translated the Upanishads into Persian and argued the two faiths share a source; his brother had him killed.")
a("mughal","泽布妮萨","Zeb-un-Nissa",[1638,1702],"女诗人","奥朗则布之女，以「马赫菲」之号写波斯文与乌尔都文之苏菲诗，终身不嫁。","Aurangzeb's daughter wrote Sufi verse in Persian and Urdu as Makhfi and never married.")
a("sultanate","杜尔西达斯","Tulsidas",[1532,1623],"诗人","以印地语「罗摩功行录」重写罗摩故事，为北印最流行之书，庙会与家常皆诵之。","His Ramcharitmanas in Hindi retold Rama's deeds and became the most recited book of the north.")
a("sultanate","拉维达斯","Ravidas",[1450,1520],"诗人","鞋匠出身之「桑特」，以印地语诗反种姓，其「查马爾」之众至今诵其歌。","A cobbler saint whose Hindi verses attack caste; his community still sings them.")
a("sultanate","纳姆德夫","Namdev",[1270,1350],"诗人","马哈拉施特拉之「瓦卡拉里」派先驱，以马拉地语歌写对毗湿奴之爱，北至旁遮普传唱。","An early Varkari poet whose Marathi songs of love for Vishnu reached the Punjab.")
a("sultanate","埃克纳特","Eknath",[1533,1599],"诗人","以马拉地语注《薄伽梵歌》，改梵语史诗为民间歌，为瓦卡拉里派之中兴。","He glossed the Gita in Marathi and turned Sanskrit epic into popular song.")
a("sultanate","图卡拉姆","Tukaram",[1608,1649],"诗人","以「阿邦」歌写贫、病与对维托巴之信，四千余首传世，为马拉地语诗之巅。","His abhangs on poverty, sickness and faith in Vitthala, four thousand of them, crown Marathi verse.")
a("sultanate","拉姆达斯","Ramdas",[1608,1682],"导师","希瓦吉之师，著《达斯菩提》，主「以武护法」，为马拉塔立国之精神柱。","Shivaji's guide, his Dasbodh taught that the faith must be defended by arms.")
a("sultanate","贾纳巴伊","Janabai",[1270,1350],"女诗人","为纳姆德夫家之仆，以「阿邦」歌写劳作与神爱，为瓦卡拉里派最早之女声。","A servant in Namdev's house, her abhangs on work and love are the earliest woman's voice of the sect.")
a("raj","班基姆·钱德拉·查特吉","Bankim Chandra Chatterjee",[1838,1894],"小说家","以《阿难陀寺院》写「僧兵」抗英，其《母亲颂》后为国民之歌，为孟加拉小说之祖。","His novel of armed monks against the Company gave the song Bande Mataram its words.")
a("raj","马尼克·班纳吉","Manik Bandopadhyay",[1908,1956],"小说家","以《木偶戏》写渔村之贫与欲，为孟加拉「现实主义」之代表。","His Puppet's Tale of fisherfolk and hunger set Bengali realism on its course.")
a("raj","普列姆昌德","Premchand",[1880,1936],"小说家","以印地语与乌尔都语写农人、债与村政，长篇小说十余部，为现代印地语小说之父。","He wrote in Hindi and Urdu of peasants, debt and village power, and founded the modern Hindi novel.")
a("raj","尼拉拉","Nirala",[1896,1963],"诗人","阴影主义四大家之一，以自由体与「不押韵之诗」写底层与反抗，为印地语现代诗开路。","One of the four Chhayavad poets, he freed Hindi verse of rhyme and wrote of the lowly.")
a("raj","迈提里谢仑·古普塔","Maithilisharan Gupt",[1886,1964],"诗人","以《印度之唤》等长诗写民族与史诗，用「克利波利」俗语入诗，为「民族诗人」。","His long poems on the nation and the epics brought ordinary speech into Hindi verse.")
a("raj","巴拉蒂达桑","Bharathidasan",[1891,1964],"泰米尔诗人","本名苏布拉马尼亚·西瓦吉，为巴拉蒂之弟子，以自由体写社会平等与泰米尔之自尊。","A pupil of Bharati, he wrote free verse on equality and Tamil self-respect.")
a("raj","拉玛林加·斯瓦米加尔","Ramalinga Swamigal",[1823,1874],"泰米尔圣者","以「阿鲁尔帕」歌写「慈爱之法」，立「天国之宴」济贫，为泰米尔近代虔信之中心。","His songs of the law of compassion and his free kitchens made him the centre of modern Tamil devotion.")
a("raj","萨达尔·帕特尔","Sardar Patel",[1875,1950],"政治家","首任副总理兼内政部长，以「 accession 」并五百余土邦入联邦，被称「铁人」。","As deputy prime minister he brought five hundred princely states into the Union.")
a("raj","拉金德拉·普拉萨德","Rajendra Prasad",[1884,1963],"政治家","制宪会议主席，首任总统，主「宪政而非革命」之渐进。","He chaired the constituent assembly and became the first president.")
a("raj","毛拉纳·阿扎德","Maulana Azad",[1888,1958],"学者政治家","国大党主席，以阿拉伯文与乌尔都文著述，主印度教徒与穆斯林共同立国，反分治。","Congress president and scholar, he argued for a joint nation and against partition.")
a("raj","苏巴斯·钱德拉·鲍斯","Subhas Chandra Bose",[1897,1945],"政治家","组「自由印度临时政府」与「印度国民军」，走武装之路，与甘地之非暴力分途。","He formed a provisional government and an Indian National Army, taking the armed road against Gandhi's.")
a("raj","比平·钱德拉·帕尔","Bipin Chandra Pal",[1858,1932],"政治家","「拉尔-巴尔-帕尔」之一，主「自治、自产、抵制」三事，为激进派之理论家。","One of Lal-Bal-Pal, he argued self-rule, swadeshi and boycott as one programme.")
json.dump(P+N,open("data/persons.json","w",encoding="utf-8"),ensure_ascii=False,separators=(",",":"))
print("add",len(N),"total",len(P+N))
