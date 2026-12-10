# -*- coding: utf-8 -*-
import json
P=json.load(open("data/persons.json",encoding="utf-8"))
have={p["zh"] for p in P}; N=[]
SITE={"婆蹉衍那":"华氏城","乌达亚纳":"弥萨罗","鸠摩罗立陀":"曲女城","波罗跋迦罗":"曲女城","迦旃延那":"华氏城","婆什迦罗二世":"邬阇衍那","桑伽马格拉马的摩陀婆":"奎隆","尼拉坎塔":"奎隆","萨瓦伊·贾伊·辛格二世":"斋浦尔","齐亚丁·巴兰尼":"德里","谢赫·艾哈迈德·西尔欣迪":"德里","沙·瓦利乌拉":"德里","米尔扎·拉菲·萨乌达":"德里","因沙·阿拉·汗":"勒克瑙","纳兹尔·阿克巴拉巴迪":"阿格拉","米尔·哈桑":"海得拉巴","阿卜杜勒·拉希姆·汗·伊·哈纳":"阿格拉","穆罕默德·侯赛因·阿扎德":"拉合尔","阿尔塔夫·侯赛因·哈利":"德里","哈里什钱德拉":"波罗奈","马哈维尔·普拉萨德·德维维迪":"波罗奈","杰尚卡尔·普拉萨德":"波罗奈","苏米特拉南丹·潘特":"波罗奈","苏布拉马尼亚·巴拉蒂":"马杜赖","瓦拉托尔·纳拉扬·梅农":"特里凡得琅","卡齐·纳兹鲁尔·伊斯兰":"加尔各答","巴萨瓦纳":"巴达米","阿卡·马哈德维":"巴达米","卡纳卡达萨":"毗奢耶那伽罗","库特布沙希·穆罕默德·库里":"戈尔孔达","马利克·安巴尔":"艾哈迈德讷格尔","钱德拉·比比":"艾哈迈德讷格尔","米尔·朱姆拉":"戈尔孔达","沙伊斯塔·汗":"达卡","拉贾·托达·马尔":"阿格拉","贾斯万特·辛格":"焦特布尔","杜尔加达斯·拉托尔":"焦特布尔","巴吉·拉奥二世":"浦那","亚什万特·拉奥·霍尔卡":"浦那","米尔·贾法尔":"加尔各答","西拉杰·道拉":"加尔各答","达达拜·瑙罗吉":"孟买","费罗兹沙·梅塔":"孟买","巴德鲁丁·提亚布吉":"孟买","阿迦汗一世":"孟买","萨亚吉拉奥·盖克瓦德三世":"巴罗达","拉贾·拉维·瓦尔马":"特里凡得琅","阿巴宁德拉纳特·泰戈尔":"加尔各答","南达尔尔·玻色":"加尔各答"}
def a(s,zh,en,y,role,note,note_en,site=None,alias=None):
    if zh in have: return
    N.append({"s":s,"zh":zh,"en":en,"y":y,"role":role,"note":note,"note_en":note_en,"alias":alias or [],"site":site or SITE.get(zh,"")})

a("gupta","婆蹉衍那","Vatsyayana",[250,320],"论师","《欲经》以七篇论男女之欢、婚配与技艺，末篇言「法、利、欲」三者相济，非房中术之独论。","The Kamasutra treats pleasure as one of three aims, with chapters on courtship, marriage and the arts."),
a("tripartite","乌达亚纳","Udayana",[975,1025],"正理师","以「新正理」重建论证，破佛教「无我」之说，著《正理花鬘》；其后学立「正理-胜论」合流。","Rebuilt Nyaya argument in the New Nyaya, attacked the Buddhist no-self doctrine, and joined Nyaya to Vaisheshika."),
a("harsha","鸠摩罗立陀","Kumarila Bhatta",[660,720],"弥曼差师","为弥曼差祭仪辩护，立「声常」之说，遍游诸寺与佛徒论辩；传说自焚以谢背师之罪。","Defended Vedic ritual and the eternity of sound in debates across India; legend has him burn himself in penance."),
a("harsha","波罗跋迦罗","Prabhakara",[680,740],"弥曼差师","鸠摩罗立陀弟子，别立一派，主「知即自明」，与师说分途，后世称「波罗跋迦罗派」。","Kumarila's pupil founded a rival Mimamsa school holding that knowledge is self-luminous."),
a("maurya","迦旃延那","Katyayana",[-250,-200],"语法家","为巴尼尼《八章书》作《释补》，补其遗漏、纠其例证，梵语语法自此有「经—释」两层。","His Varttika glossed Panini's sutras, adding rules and correcting examples, so grammar grew a second layer."),
a("chola","婆什迦罗二世","Bhaskara II",[1114,1185],"数学家","著《 Siddhanta Shiromani》与《Lilavati》，论零、负数、微分之雏形与行星运动，为印度数学之集大成。","His Siddhanta Shiromani and Lilavati treat zero, negatives, early calculus and planetary motion."),
a("sultanate","桑伽马格拉马的摩陀婆","Madhava of Sangamagrama",[1340,1425],"数学家","喀拉拉派之首，以无穷级数求圆周率与正弦，早于欧洲二百年；其派延续至 16 世纪。","Head of the Kerala school, he summed infinite series for pi and sine two centuries before Europe."),
a("sultanate","尼拉坎塔","Nilakantha Somayaji",[1444,1545],"天文学家","喀拉拉派代表，著《Tantrasangraha》，立行星「准日心」模型，为哥白尼前之异例。","His Tantrasangraha proposed a quasi-heliocentric planetary model, a rare case before Copernicus."),
a("maratha","萨瓦伊·贾伊·辛格二世","Sawai Jai Singh II",[1688,1743],"天文学家王","于斋浦尔、德里、乌贾因、瓦拉纳西、马图拉建五座石制天文台，制巨型日晷与浑仪。","He built five masonry observatories and cast giant sundials and instruments, correcting tables from his own sightings."),
a("sultanate","齐亚丁·巴兰尼","Ziauddin Barani",[1285,1357],"史家","著《菲鲁兹沙史》与《治国之方》，以「历史为鉴」立论，为德里苏丹国最重要史家。","His Tarikh-i Firuz Shahi and Fatawa-i Jahandari make history a mirror for kings."),
a("mughal","谢赫·艾哈迈德·西尔欣迪","Shaikh Ahmad Sirhindi",[1564,1624],"苏菲","纳格什班迪派长老，反阿克巴的「信仰之殿」，主张严格守法，被称「第二千年之更新者」。","A Naqshbandi master who opposed Akbar's latitudinarianism and was called the renewer of the second millennium."),
a("maratha","沙·瓦利乌拉","Shah Waliullah",[1703,1762],"学者","德里圣训学者，译《古兰经》为波斯文，主张以圣训统合诸派，其学影响后世改革运动。","A Delhi hadith scholar who translated the Quran into Persian and sought to unite the schools on tradition."),
a("mughal","米尔扎·拉菲·萨乌达","Mirza Rafi Sauda",[1713,1781],"乌尔都诗人","以讽刺诗与长篇悼诗名，写德里兵燹与官场之弊，为乌尔都语讽刺体之祖。","Master of satire and elegy, he wrote of Delhi's ruin and the corruption of officials."),
a("mughal","因沙·阿拉·汗","Insha Allah Khan",[1756,1817],"乌尔都作家","著《雷克塔的语言》，为乌尔都语第一部语法；诗以口语与戏谑见长。","His grammar of Rekhta was the first of Urdu, and his verse made a style of the spoken tongue."),
a("mughal","纳兹尔·阿克巴拉巴迪","Nazir Akbarabadi",[1735,1830],"乌尔都诗人","写市井、节令、饥荒与匠作，用词杂糅印地语，为乌尔都诗中最接地气者。","He wrote of bazaars, festivals, famine and crafts in a mixed tongue, the earthiest of Urdu poets."),
a("sultanate","米尔·哈桑","Mir Hasan",[1727,1786],"乌尔都诗人","著《爱的魔力》，以马斯纳维体写传说之恋，为德干与北印之间承先启后者。","His mathnawi of legendary love bridges the Deccani and northern traditions."),
a("mughal","阿卜杜勒·拉希姆·汗·伊·哈纳","Abdul Rahim Khan-i-Khanan",[1556,1627],"诗人与将领","阿克巴之「九宝」之一，以印地语双行诗写黑天与罗摩，兼擅波斯文与军事。","One of Akbar's nine jewels, he wrote Hindi couplets on Krishna and Rama and commanded armies."),
a("raj","穆罕默德·侯赛因·阿扎德","Muhammad Husain Azad",[1830,1910],"散文家","以《阿扎德的奇迹》开乌尔都散文新体，主「自然诗」，为近代乌尔都文学之父。","His prose water of life opened modern Urdu prose and argued for a poetry of nature."),
a("raj","阿尔塔夫·侯赛因·哈利","Altaf Husain Hali",[1837,1914],"诗人","著《 flow of Islam 》长诗与《萨迪的生平》，以诗论社会改革，为赛义德·艾哈迈德汗之友。","His long poems on the rise of Islam and his life of Saadi argue reform in verse."),
a("raj","哈里什钱德拉","Bharatendu Harishchandra",[1850,1885],"剧作家","以印地语写剧与诗，倡「印度之自尊」，办杂志，被称「印地语之父」。","He wrote Hindi plays and verse, founded journals and is called the father of Hindi literature."),
a("raj","马哈维尔·普拉萨德·德维维迪","Mahavir Prasad Dwivedi",[1868,1938],"编辑","主《 Saraswati 》杂志二十年，定印地语标准散文，提携一代作家。","For twenty years he edited Saraswati and fixed the standard of Hindi prose."),
a("raj","杰尚卡尔·普拉萨德","Jaishankar Prasad",[1889,1937],"作家","以《 Kamayani 》长诗写人类之初与欲望之试，为印地语「阴影主义」之冠。","His epic Kamayani, on the first man and the trial of desire, crowns Hindi romanticism."),
a("raj","苏米特拉南丹·潘特","Sumitranandan Pant",[1900,1977],"诗人","以《 Chidambara 》与自然诗名，写喜马拉雅山村之美，为阴影主义四大家之一。","His nature poems and Chidambara made him one of the four pillars of the Chhayavad school."),
a("raj","苏布拉马尼亚·巴拉蒂","Subramania Bharati",[1882,1921],"泰米尔诗人","以泰米尔语写爱国诗与儿童诗，改诗律为自由体，被称「泰米尔之火」。","He freed Tamil verse from its metres and wrote patriotic and children's poems."),
a("raj","瓦拉托尔·纳拉扬·梅农","Vallathol Narayana Menon",[1878,1958],"马拉雅拉姆诗人","以《 Chitrayogam 》等长诗重写史诗，参予「喀拉拉文艺复兴」，与泰戈尔并称。","His epic poems rewrote the classics and led the Malayalam renaissance beside Tagore."),
a("raj","卡齐·纳兹鲁尔·伊斯兰","Kazi Nazrul Islam",[1899,1976],"孟加拉诗人","以《叛逆者》一诗成名，写反抗与平等，兼作曲千余首，为孟加拉「民族诗人」。","His poem The Rebel made his name; he wrote of revolt and equality and composed over a thousand songs."),
a("chola","巴萨瓦纳","Basavanna",[1134,1196],"社会改革者","卡纳达语「瓦查纳」诗之祖，主「林伽派」，反种姓与偶像，倡「工作即礼拜」。","His Kannada vachanas founded the Lingayat movement against caste and idols, teaching work as worship."),
a("chola","阿卡·马哈德维","Akka Mahadevi",[1130,1160],"女诗人","以卡纳达语写对「陈纳马卢」的渴爱，弃宫室而行，为林伽派最著名的女圣者。","She left the palace for the god Chennamallu, and her vachanas are the most famous by a woman saint."),
a("sultanate","卡纳卡达萨","Kanakadasa",[1509,1609],"诗人","以卡纳达语写「基尔塔纳」歌，主角为牧民与贱民，反庙堂之高，其歌至今传唱。","His Kannada kirtanas give herdsmen and outcastes the leading voice, and are still sung.")
a("sultanate","库特布沙希·穆罕默德·库里","Sultan Quli Qutb Shah",[1512,1543],"戈尔孔达苏丹","自巴赫曼尼出走，建戈尔孔达城与堡，为五苏丹国中之最富者。","He left the Bahmani service and founded Golconda, the richest of the five Deccan sultanates."),
a("sultanate","马利克·安巴尔","Malik Ambar",[1548,1626],"宰相","非洲裔奴隶出身，为艾哈迈德讷格尔宰相，练「达卡尼」新军，以游击困莫卧儿二十年。","An Abyssinian slave who became minister of Ahmadnagar, drilled a Deccani army and wore the Mughals down for twenty years."),
a("sultanate","钱德拉·比比","Chand Bibi",[1550,1599],"女摄政","比贾普尔与艾哈迈德讷格尔两度摄政，亲登城头指挥守城，击退莫卧儿围城。","Twice regent, she stood on the breach in armour and held Ahmadnagar against the Mughal siege."),
a("mughal","米尔·朱姆拉","Mir Jumla",[1591,1663],"宰相","戈尔孔达钻石商出身，后为莫卧儿宰相，取阿萨姆、通海贸，为帝国理财第一手。","A Golconda diamond merchant who became Mughal wazir, took Assam and managed the empire's trade."),
a("mughal","沙伊斯塔·汗","Shaista Khan",[1600,1694],"总督","阿克巴之外孙，任孟加拉总督三十年，筑达卡城、开河道，与希瓦吉反复交兵。","Akbar's grandson governed Bengal for thirty years, built Dacca and fought Shivaji repeatedly."),
a("mughal","拉贾·托达·马尔","Raja Todar Mal",[1500,1589],"财政家","定「扎布提」田赋制，丈量土地、分等定税，为莫卧儿财政之基，行于北印二百年。","His zabti settlement measured land and graded the tax, the basis of Mughal revenue for two centuries."),
a("mughal","贾斯万特·辛格","Jaswant Singh",[1629,1678],"拉杰普特王","马尔瓦尔之王，为莫卧儿征德干与西北，战死后其子争位，引发拉杰普特与莫卧儿之战。","The ruler of Marwar campaigned for the Mughals in the Deccan and the north-west; his death set off the Rajput war."),
a("mughal","杜尔加达斯·拉托尔","Durga Das Rathore",[1635,1718],"拉杰普特领袖","马尔瓦尔大将，护王子出逃、抗奥朗则布，后为焦特布尔之实权者。","He carried the prince out of Marwar, fought Aurangzeb, and became the power behind Jodhpur."),
a("maratha","巴吉·拉奥二世","Balaji Baji Rao",[1720,1761],"帕什瓦","继父为帕什瓦，北进至阿托克，帕尼帕特一败，马拉塔之势由盛转衰。","He took the Marathas to Attock; Panipat broke the confederacy's ascent."),
a("maratha","亚什万特·拉奥·霍尔卡","Yashwant Rao Holkar",[1771,1811],"马拉塔领主","印多尔之主，以骑兵横扫中印，败辛迪亚与帕什瓦联军，后与英人议和。","The ruler of Indore rode across central India, beat Scindia and the Peshwa, and later treated with the British."),
a("raj","米尔·贾法尔","Mir Jafar",[1691,1765],"孟加拉纳瓦布","普拉西之战按兵不动，使克莱武得胜，被立为纳瓦布，以国库偿英。","He held back at Plassey, was made Nawab by Clive, and paid for it from the treasury."),
a("raj","西拉杰·道拉","Siraj-ud-Daula",[1733,1757],"孟加拉纳瓦布","阿里瓦迪汗之孙，即位后攻英商馆，普拉西战败被杀，孟加拉归英。","Alivardi's grandson attacked the English factory, lost at Plassey and was killed."),
a("raj","达达拜·瑙罗吉","Dadabhai Naoroji",[1825,1917],"政治家","首倡「财富外流」说，算出英国每年自印度抽走之额，三任国大党主席，首位英议员。","His drain theory counted what Britain took each year; he led the Congress three times and sat in Parliament."),
a("raj","费罗兹沙·梅塔","Pherozeshah Mehta",[1845,1915],"律师","孟买「城市之父」，国大党温和派领袖，主宪政与市政自治。","Called the father of Bombay municipality, he led the Congress moderates and argued for civic self-rule."),
a("raj","巴德鲁丁·提亚布吉","Badruddin Tyabji",[1844,1906],"律师","首位穆斯林出身的国大党主席，主印度教徒与穆斯林共同参政。","The first Muslim president of the Congress, he argued for joint political action."),
a("raj","阿迦汗一世","Aga Khan I",[1800,1881],"伊斯玛仪派领袖","自波斯赴印，助英人于阿富汗战争，后居孟买，其派以教育与社会事业著称。","He came from Persia, aided the British in Afghanistan and settled in Bombay, where his community built schools."),
a("raj","萨亚吉拉奥·盖克瓦德三世","Sayajirao Gaekwad III",[1863,1939],"巴罗达大君","行义务教育、废「不可触」之限、立图书馆与博物馆，为改革土邦之首。","He made schooling compulsory, opened temples to all castes, and founded libraries and a museum."),
a("raj","拉贾·拉维·瓦尔马","Raja Ravi Varma",[1848,1906],"画家","以油画写印度神话，融合欧洲透视与本土题材，其印刷画遍及市井。","He painted the epics in oil, joining European technique to Indian subjects; his prints reached every bazaar."),
a("raj","阿巴宁德拉纳特·泰戈尔","Abanindranath Tagore",[1871,1951],"画家","创「孟加拉派」，以细密画与水墨写本土题材，反学院派写实，为现代印度艺术之始。","He founded the Bengal school, reviving miniature and wash painting against academic realism."),
a("raj","南达尔尔·玻色","Nandalal Bose",[1882,1966],"画家","泰戈尔之弟子，为圣地尼克坦绘壁画，以线描写乡村与神话，宪法手抄本即出其手。","Tagore's pupil painted the Santiniketan murals and illuminated the hand-written constitution."),

json.dump(P+N,open("data/persons.json","w",encoding="utf-8"),ensure_ascii=False,separators=(",",":"))
print("add",len(N),"total",len(P+N))
