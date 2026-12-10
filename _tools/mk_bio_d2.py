# -*- coding: utf-8 -*-
import json,os
root="/home/user/Doubao/chats/38459493251114242/bharat-site/data/"
p=root+"person-bio.json"; B=json.load(open(p,encoding="utf-8"))
def b(n,y,hz,tz,site,lon,lat,hze,tze):
    B.setdefault(n,[]).append({"y":y,"hz":hz,"tz":tz,"site":site,"lon":lon,"lat":lat,"hz_en":hze,"tz_en":tze})

# ---------- 莫卧儿 ----------
b("巴布尔",1504,"取喀布尔，为复国之基","帖木儿之后，失撒马尔罕而至喀布尔，以此为基，屡窥印度平原。","喀布尔",69.18,34.53,
  "Holding Kabul","A Timurid without a throne, he takes Kabul and from there looks down on the Indian plain.")
b("巴布尔",1526,"帕尼帕特之战，建莫卧儿","以火炮与车阵破德里苏丹之象军，一万二千人对十万，胜，入德里，莫卧儿帝国始。","帕尼帕特",76.97,29.39,
  "Gunpowder at Panipat","Twelve thousand with guns and carts break the sultan's elephants, and the Mughal empire begins.")
b("巴布尔",1530,"作《回忆录》，记印度风物","以察合台突厥语写日记，记印度的雨、果、工艺与政俗，为帝王自传之极品。","阿格拉",78.02,27.18,
  "The memoir","He writes in Chagatai Turkish on Indian rain, fruit and custom: one of the great royal autobiographies.")
b("胡马雍",1530,"即位，失地复得","父死即位，失于舍尔沙之手，流亡波斯十五年，得萨法维之援，1555 年复国。","阿格拉",78.02,27.18,
  "Fifteen years of exile","Driven out by Sher Shah, he takes refuge with the Safavids and returns in 1555.")
b("胡马雍",1555,"复国，重建德里之政","自波斯归，重取德里与阿格拉，行波斯之礼与文书之制，为阿克巴之治铺路。","德里",77.21,28.61,
  "Restoring the realm","He returns from Persia and retakes Delhi, importing Persian ceremony and chancery practice.")
b("舍尔沙",1540,"破胡马雍于乔萨","以比哈尔为基，破莫卧儿之军，据德里，建苏尔王朝，行五年之治。","乔萨",84.00,25.00,
  "Breaking Humayun","From Bihar he defeats the Mughals and takes Delhi, ruling for five years.")
b("舍尔沙",1541,"修大干道，植行旅之树","自孟加拉至印度河修大道，每二里设驿站，植树立井，为南亚道路之祖。","德里",77.21,28.61,
  "The great trunk road","He builds the road from Bengal to the Indus with post stations, wells and shade trees.")
b("舍尔沙",1545,"行田赋之制，以「帕塔」核田","丈田定赋，以「帕塔」为约，赋额以产量为差，阿克巴后来承其法。","巴特那",85.13,25.60,
  "Measuring the fields","He surveys the land and fixes revenue by yield, a system Akbar later adopts.")
b("阿克巴",1556,"十三岁即位，帕尼帕特再战","父死即位，年十三，摄政巴伊拉姆汗于帕尼帕特再破苏尔之军，莫卧儿之基乃固。","帕尼帕特",76.97,29.39,
  "Crowned at thirteen","His regent destroys the Sur army at Panipat again and the Mughal hold is secured.")
b("阿克巴",1562,"娶拉杰普特之女，行联姻之策","娶安贝尔之女，纳拉杰普特为将，以婚姻与军功并用，北印诸邦渐附。","阿格拉",78.02,27.18,
  "Marriage with the Rajputs","Marriage and command bind the Rajput houses to the Mughal crown.")
b("阿克巴",1571,"建法塔赫布尔西克里","以新都纪其子之生与征服之成，红砂岩之城，兼印度与波斯之制。","法塔赫布尔西克里",77.66,27.09,
  "A new capital","The red sandstone city marks the birth of his heir and the consolidation of the empire.")
b("阿克巴",1580,"立「神圣信仰」，集诸教辩","于伊巴达特厅集伊斯兰、印度教、耆那教、祆教、基督教之学者辩论，欲合诸教为一。","法塔赫布尔西克里",77.66,27.09,
  "The hall of debate","Muslims, Hindus, Jains, Zoroastrians and Jesuits argue before him in a bid to unite them.")
b("阿克巴",1585,"立「曼萨布达尔」之制","以军功定等级，授田或赐金，文武合一，莫卧儿之官僚自此有常制。","阿格拉",78.02,27.18,
  "Ranks and revenue","Military rank fixes pay in land or cash, giving the empire a standing bureaucracy.")
b("阿布·法兹尔",1575,"入阿克巴之庭，掌文书","以博学入朝，主诏令与机要，为阿克巴「神圣信仰」之主要谋臣。","阿格拉",78.02,27.18,
  "Secretary of the empire","His learning brings him to court, where he drafts the edicts and shapes religious policy.")
b("阿布·法兹尔",1590,"作《阿克巴本纪》，三卷","以波斯文写阿克巴之治，附行政之统计、田赋、军制、物产，为莫卧儿印度之百科。","阿格拉",78.02,27.18,
  "The Akbarnama","Three volumes on Akbar's reign with administration, revenue, army and produce: an encyclopaedia of Mughal India.")
b("贾汉吉尔",1605,"即位，立「十二诏」","即位之初立十二条，禁酒、禁私刑、放囚、修路，又悬「正义之链」于堡外。","阿格拉",78.02,27.18,
  "Twelve edicts","His first acts forbid private punishment, free prisoners and hang a chain of justice outside the fort.")
b("贾汉吉尔",1613,"许英人设商馆于苏拉特","英使至其庭，得通商之许，西海岸之贸易格局自此变。","苏拉特",72.83,21.17,
  "The English factory","An English embassy wins trading rights at Surat, changing the western coast.")
b("努尔贾汉",1611,"为后，掌诏令","以才色得宠，为贾汉吉尔之后，其名与帝名并列于诏令，实掌朝政十余年。","阿格拉",78.02,27.18,
  "Name beside the emperor","Her name appears with his on the edicts; she governs in fact for more than a decade.")
b("努尔贾汉",1620,"嫁女于舍尔阿富汗，结边镇","以家族婚姻结边将，控旁遮普与坎大哈之路，权倾一时。","拉合尔",74.35,31.55,
  "Marriage and the frontier","Family marriages bind the frontier commanders and the road to Kandahar.")
b("沙贾汗",1628,"即位，行波斯之礼","即位后行「新年朝贺」之礼，以孔雀宝座示富，莫卧儿之宫廷文化至此极盛。","阿格拉",78.02,27.18,
  "The court of gold","His new-year audience and peacock throne display the wealth of the empire at its height.")
b("沙贾汗",1632,"建泰姬陵，历二十二年","为纪念亡后穆姆塔兹，以白大理石建陵，二万工匠，二十二年而成。","阿格拉",78.02,27.18,
  "The Taj Mahal","Twenty-two years and twenty thousand craftsmen raise the white marble tomb for Mumtaz.")
b("沙贾汗",1648,"迁都德里，建红堡与贾玛寺","以德里为新都，筑红堡与大会寺，旧德里之城市格局自此定。","德里",77.21,28.61,
  "The new Delhi","He builds the Red Fort and the great mosque, fixing the shape of Shahjahanabad.")
b("奥朗则布",1658,"囚父自立","以军功与权谋夺位，囚沙贾汗于阿格拉堡，兄达拉·舒科被诛。","阿格拉",78.02,27.18,
  "Imprisoning his father","He takes the throne by force, shuts Shah Jahan in the fort and executes his brother.")
b("奥朗则布",1669,"禁印度教之庙，复人頭税","行严伊斯兰之政，复「吉兹亚」税，毁庙建寺，拉杰普特与马拉塔由是离心。","德里",77.21,28.61,
  "The reimposed tax","He restores the poll tax on non-Muslims and destroys temples, driving Rajputs and Marathas to revolt.")
b("奥朗则布",1686,"南征德干，陷比贾普尔与戈尔孔达","二十余年之南征，并两苏丹国，然兵力耗于德干，帝国之财政自此不支。","戈尔孔达",78.47,17.38,
  "Twenty years in the Deccan","He annexes Bijapur and Golconda, but the southern war exhausts the treasury.")
b("达拉·舒科",1650,"译《奥义书》为波斯文","集梵学者于庭，译五十种奥义书，为印度经典西传之最早一环。","德里",77.21,28.61,
  "Translating the Upanishads","He gathers pandits to render fifty Upanishads into Persian, the first step of their way west.")
b("达拉·舒科",1658,"战败被诛","与弟奥朗则布争位，败于萨穆加尔，被擒处死，其宽容之策随之而终。","阿格拉",78.02,27.18,
  "Defeat and execution","He loses the war of succession and is killed, ending the policy of conciliation.")
b("图尔西达斯",1532,"生拉杰普特家，作《罗摩功行录》","以阿瓦迪语重写罗摩故事，七卷，为北印最流行之宗教诗，影响及于甘地之「罗摩之国」。","阿逾陀",82.20,26.75,
  "The Ramcharitmanas","He retells Rama in Awadhi for seven books; it becomes the most sung religious poem of the north.")
b("图尔西达斯",1575,"于瓦拉纳西立庙，讲道","居迦尸，讲《罗摩衍那》，其诗以「罗摩之名」为救度，北印虔信运动之主流。","波罗奈",83.01,25.28,
  "Preaching at Kashi","From Varanasi he teaches that the name of Rama saves, the mainstream of northern devotion.")

# ---------- 马拉塔 ----------
b("希瓦吉",1645,"取托尔纳堡，起兵","年十六，取比贾普尔之托尔纳堡，据山堡数十，行游击之策，马拉塔之基自此。","浦那",73.86,18.52,
  "Taking Torna","At sixteen he seizes a Bijapur fort and holds the hill country by raid and ambush.")
b("希瓦吉",1659,"破阿夫扎尔汗于帕塔","以短兵近战破比贾普尔之军，斩其将，马拉塔之声威自此大振。","帕塔",73.90,17.90,
  "The night ambush","He destroys the Bijapur army in close combat and kills its general, making the Maratha name feared.")
b("希瓦吉",1666,"赴阿格拉，抗奥朗则布","应召至阿格拉，被囚，以果篮藏身逃归，此事为其传奇之最。","阿格拉",78.02,27.18,
  "Escape from Agra","Summoned to court and imprisoned, he escapes hidden in fruit baskets.")
b("希瓦吉",1674,"于赖加德加冕","行吠陀之礼，称「王中之王」，立马拉塔之独立王国，以马拉地语代波斯语为官文。","赖加德",73.44,18.23,
  "Crowned at Raigad","He takes the title of king by Vedic rite and replaces Persian with Marathi in the chancery.")
b("希瓦吉",1676,"南征至金吉，立海军","南征取金吉与韦洛尔之地，又建海军，御葡人与英人之船，为印度本土最早之海军。","金吉",79.72,12.20,
  "A navy of his own","He campaigns south to Jinji and builds a fleet against the Portuguese and English.")
b("塔拉巴伊",1675,"生，为罗阇拉姆之妻","希瓦吉之子妇，出马拉塔贵族之家，后于国难之际摄政。","赖加德",73.44,18.23,
  "A noble marriage","She marries Shivaji's son and later governs in the worst years of the state.")
b("塔拉巴伊",1700,"摄政，御莫卧儿二十五年","夫死子幼，摄政，以游击之术与奥朗则布周旋二十五年，莫卧儿终不能灭马拉塔。","浦那",73.86,18.52,
  "Twenty-five years of war","Regent for her young son, she wears down Aurangzeb's armies for a quarter century.")
b("巴吉·拉奥一世",1720,"为帕什瓦，行北进之策","年二十为相，主张「北向」，谓「印度之根在北方」，遂弃德干之守而图中印。","浦那",73.86,18.52,
  "Northward","At twenty he becomes prime minister and argues that the future lies in the north, not the Deccan.")
b("巴吉·拉奥一世",1737,"至德里城下","以轻骑日夜兼行，至德里城下，莫卧儿皇帝闭城，马拉塔之声威至是极盛。","德里",77.21,28.61,
  "Riding to Delhi","His light horse reach the walls of Delhi; the emperor shuts the gates.")
b("巴吉·拉奥一世",1740,"卒于行军途中","以四十二岁卒于营中，其子继之，马拉塔之北进未已，而内争亦起。","浦那",73.86,18.52,
  "Death in camp","He dies in camp at forty-two; his son inherits the northern war and the quarrels at home.")
b("巴拉吉·巴吉·拉奥",1740,"为帕什瓦，扩至印度河","继父之位，北伐至印度河，东征孟加拉，马拉塔之疆自德干至于开伯尔之路。","浦那",73.86,18.52,
  "To the Indus","He carries Maratha power to the Indus and into Bengal.")
b("巴拉吉·巴吉·拉奥",1761,"帕尼帕特之败，退守德干","以大军北上，与阿富汗之杜兰尼战于帕尼帕特，大败，损兵数万，北进之势自此止。","帕尼帕特",76.97,29.39,
  "The disaster at Panipat","His great army is destroyed by Ahmad Shah Durrani; the northern advance ends.")
b("马哈吉·辛迪亚",1761,"败后重整，据瓜利尔","帕尼帕特之后，辛迪亚收残部，据瓜利尔，以欧式军训练兵，为马拉塔诸邦之最强。","瓜利尔",78.18,26.22,
  "Rebuilding at Gwalior","After Panipat he reforms his troops on the European model and makes Gwalior the strongest Maratha house.")
b("马哈吉·辛迪亚",1780,"聘法人为将，练新军","以法国军官练炮兵与步兵，为印度本土最早之近代军改之一。","瓜利尔",78.18,26.22,
  "A European-style army","French officers train his guns and infantry, one of the earliest modernisations in India.")
b("纳纳·法德纳维斯",1742,"为帕什瓦之相，理财政","以财政与外交之才，整马拉塔之赋税与同盟，为联邦之实际组织者。","浦那",73.86,18.52,
  "Finance and alliance","He manages the confederacy's revenue and its treaties, holding the loose league together.")
b("纳纳·法德纳维斯",1770,"马拉塔入德里，护莫卧儿皇帝","以「护帝」之名入德里，挟天子以令诸邦，然诸邦各怀异志。","德里",77.21,28.61,
  "Protector in Delhi","He enters Delhi as the emperor's protector, but the houses follow their own interests.")
b("海德尔·阿里",1761,"为迈索尔之将，夺权","以军功为迈索尔之实际统治者，练新军，聘法国教官，为南印抗英之强。","塞林伽巴丹",76.90,12.42,
  "Master of Mysore","A soldier who takes power in Mysore and builds an army with French help.")
b("海德尔·阿里",1780,"与英战，破阿尔科特","第一次英迈战争，其军至阿尔科特，英人求和，南印之英势一时受挫。","阿尔科特",79.32,11.61,
  "War with the English","His army reaches Arcot and the English sue for peace.")
b("提普苏丹",1782,"即位，继续抗英","父死即位，行近代之军政，改税制、兴工坊、造火器，为南印最后之强。","塞林伽巴丹",76.90,12.42,
  "Succession and reform","He inherits the war, reforms revenue and arms, and builds a modern army in the south.")
b("提普苏丹",1792,"第三次英迈战争，失半境","败于英之联军，割地赔款，送二子为质，然仍拒为附庸。","塞林伽巴丹",76.90,12.42,
  "Losing half the realm","Defeated by the English and their allies, he cedes half his lands but refuses vassalage.")
b("提普苏丹",1799,"塞林伽巴丹城破，战死","英军破城，提普执剑战死于门，迈索尔亡，南印尽入英人之手。","塞林伽巴丹",76.90,12.42,
  "Death at the breach","The English storm the city; he dies sword in hand at the gate, and Mysore falls.")

# ---------- 英属印度 ----------
b("维多利亚女王",1858,"兼印度女皇，公司统治终","印度归王室直辖，设印度事务大臣与总督，东印度公司二百五十年之治至此终。","加尔各答",88.36,22.57,
  "Crown rule begins","India passes to the Crown with a secretary of state and a viceroy; company rule ends.")
b("维多利亚女王",1877,"德里加冕，称「印度女皇」","于德里举行帝国集会，正式称印度女皇，印度之殖民体制自此有「帝国」之名。","德里",77.21,28.61,
  "Empress of India","The Delhi durbar gives the colonial order its imperial title.")
b("寇松",1899,"为总督，行分治之策","以「效率」为名，分割孟加拉，又修铁路、设考古局，然分治激起全印之怒。","加尔各答",88.36,22.57,
  "Partitioning Bengal","He divides Bengal in the name of efficiency and provokes a national outcry.")
b("寇松",1905,"分孟加拉，自产运动起","以东孟加拉为伊斯兰多数之省，印度之抵制英货与「自产」运动自此起。","加尔各答",88.36,22.57,
  "Swadeshi","The partition sparks a boycott of English goods and the swadeshi movement.")
b("提拉克",1881,"办《狮报》，倡「自产」","以马拉地语办报，倡「自产、抵制、教育」，为印度民族主义之早期理论家。","浦那",73.86,18.52,
  "The Kesari","His Marathi paper argues for swadeshi, boycott and national education.")
b("提拉克",1916,"订勒克瑙协定，结国大党与穆盟","与真纳共订协定，国大党接受分区选举，印度之教派政治自此入宪。","勒克瑙",80.95,26.85,
  "The Lucknow Pact","Congress and the Muslim League agree on separate electorates, bringing communal politics into the constitution.")
b("甘地",1893,"南非，遇种族之辱","于彼得马里茨堡车站被逐出头等车厢，遂留南非二十年，创「坚持真理」之法。","德班",31.02,-29.86,
  "The railway carriage","Thrown off a train in Natal, he stays twenty years and develops satyagraha.")
b("甘地",1917,"查姆帕兰，为靛农请命","以调查与谈判之法，迫英人废靛农之苛约，印度第一次群众运动之成功。","查姆帕兰",84.75,26.90,
  "Champaran","His inquiry and negotiation force the indigo planters' terms to be withdrawn.")
b("甘地",1930,"食盐进军，行三百八十五公里","自萨巴尔马蒂至丹迪，行二十四日，取海水煮盐，以违盐法，全国响应，六万人入狱。","丹迪",72.75,20.92,
  "The salt march","Twenty-four days and three hundred and eighty-five kilometres to make salt, and sixty thousand arrests.")
b("甘地",1942,"「退出印度」决议，入狱","国大党通过「退出印度」，甘地与诸领袖尽被捕，狱中绝食，印度之独立已成不可逆之势。","孟买",72.88,18.94,
  "Quit India","The Congress demands withdrawal, the leaders are jailed, and independence becomes irreversible.")
b("甘地",1948,"德里被刺","于晚祷途中被刺，年七十八，其「非暴力」之法后为马丁·路德·金与曼德拉所承。","德里",77.21,28.61,
  "Assassinated in Delhi","Shot on his way to prayer at seventy-eight; his method passes to King and Mandela.")
b("尼赫鲁",1929,"为国大党主席，倡「完全独立」","于拉合尔年会通过「完全独立」之决议，印度之政治目标自此明确。","拉合尔",74.35,31.55,
  "Purna Swaraj","At Lahore the Congress adopts complete independence as its goal.")
b("尼赫鲁",1942,"入狱，作《印度的发现》","于艾哈迈德讷格尔狱中写此书，述印度之历史与自我认识，为独立后之思想底本。","艾哈迈德讷格尔",74.75,19.09,
  "The Discovery of India","Written in prison, it becomes the intellectual foundation of the new republic.")
b("尼赫鲁",1947,"任首任总理，作「与命运的约会」","于独立之夜作「长久以来，我们与命运有约」之演说，主政十七年，行混合经济与不结盟。","德里",77.21,28.61,
  "A tryst with destiny","His midnight speech opens seventeen years of mixed economy and non-alignment.")
b("真纳",1906,"入国大党，为「印度教-伊斯兰团结」之使者","早年主张两派合作，被称为「团结之使」，1916 年勒克瑙协定即其力。","孟买",72.88,18.94,
  "Ambassador of unity","He begins as an advocate of Hindu-Muslim cooperation and brokers the Lucknow Pact.")
b("真纳",1940,"拉合尔决议，倡「两个民族」","穆盟于拉合尔通过决议，主张穆斯林为独立之「民族」，巴基斯坦之建国目标自此明确。","拉合尔",74.35,31.55,
  "The Lahore Resolution","The League declares Muslims a separate nation and demands a state of their own.")
b("真纳",1947,"为巴基斯坦首任总督","分治后为巴基斯坦之元首，于卡拉奇立国，一年后病逝，其「两个民族」之说成南亚之定局。","卡拉奇",67.01,24.86,
  "Governor-General of Pakistan","He heads the new state for a year; the two-nation theory becomes the map of South Asia.")
b("阿姆倍德卡",1927,"领导马哈尔之 satyagraha","为不可接触者争公共水池与 temple 之入，以「无接触者亦人也」为号。","马哈德",73.55,18.03,
  "The Mahad satyagraha","He leads the untouchables to claim a public tank, arguing that they too are human.")
b("阿姆倍德卡",1932,"与甘地订浦那协定","以绝食相抗，终订协定，保留选区改为联合选区，为「不可接触者」争得议会席位。","浦那",73.86,18.52,
  "The Poona Pact","After a fast unto death, reserved seats are agreed, winning representation for the excluded.")
b("阿姆倍德卡",1949,"主持宪法起草，任司法部长","为宪法起草委员会主席，废「不可接触」，立平等与保留之制，印度宪法自此成。","德里",77.21,28.61,
  "Drafting the constitution","He chairs the drafting committee, abolishes untouchability and writes equality into law.")
b("泰戈尔",1913,"得诺贝尔文学奖","以《吉檀迦利》之英译得奖，为亚洲第一位诺奖得主，诗名自此遍于世界。","圣地尼克坦",87.68,23.68,
  "The Nobel Prize","The English Gitanjali wins the prize, the first for Asia.")
b("泰戈尔",1919,"弃爵，抗议阿姆利则","以阿姆利则之屠杀，弃英王所授之爵士，为印度知识界之道德抗议。","加尔各答",88.36,22.57,
  "Renouncing the knighthood","He returns his title after Amritsar, the conscience of Indian letters.")
b("泰戈尔",1921,"建国际大学","于圣地尼克坦立「世界之大学」，以印度之艺与东方之学为教，蔡元培、徐志摩皆与之游。","圣地尼克坦",87.68,23.68,
  "Visva-Bharati","He founds a university of the world at Santiniketan, teaching Indian arts and Asian studies.")
b("苏巴斯·钱德拉·鲍斯",1939,"为国大党主席，倡激进之路","两度任国大党主席，主张立即行动，与甘地之 Constitutional 路线相左。","加尔各答",88.36,22.57,
  "The radical wing","Twice Congress president, he argues for immediate action against Gandhi's constitutional path.")
b("苏巴斯·钱德拉·鲍斯",1943,"组「自由印度临时政府」，行「德里之路」","于新加坡组流亡政府，率「印度国民军」向印缅边境进军，虽败，而英人之军心动摇。","新加坡",103.85,1.29,
  "The provisional government","From Singapore he raises an army and marches for Delhi; the attempt fails but shakes the Indian Army.")
b("拉克什米·拜",1857,"詹西起兵，抗英","夫死国亡，以养子继位不获承认，遂起兵，据詹西，与英军战。","詹西",78.58,25.45,
  "The Rani of Jhansi","Denied her adopted heir, she takes up arms and holds Jhansi against the English.")
b("拉克什米·拜",1858,"战死于瓜利尔","城破后骑战突围，于瓜利尔之役阵亡，年二十九，为 1857 年起义之象征。","瓜利尔",78.18,26.22,
  "Death at Gwalior","She breaks out on horseback and dies in the field at twenty-nine, a symbol of 1857.")
b("蒙巴顿",1947,"为末代总督，订分治之案","受命于危局，以六个月之期定分治之界，印度与巴基斯坦于八月十五日立国。","德里",77.21,28.61,
  "The last viceroy","Given six months to leave, he sets the partition and the two states are born in August.")
b("蒙巴顿",1947,"主持权力移交，千万人迁徙","分治之际，一千四百万人迁徙，数十万人死于教派之乱，为人类史上最大之迁徙之一。","拉合尔",74.35,31.55,
  "The great migration","Fourteen million move and hundreds of thousands die in the communal violence.")

json.dump(B,open(p,"w",encoding="utf-8"),ensure_ascii=False,separators=(",",":"))
print("names",len(B),"entries",sum(len(v) for v in B.values()),"bytes",os.path.getsize(p))
