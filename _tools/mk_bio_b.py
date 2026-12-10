# -*- coding: utf-8 -*-
import json,os
root="/home/user/Doubao/chats/38459493251114242/bharat-site/data/"
p=root+"person-bio.json"
B=json.load(open(p,encoding="utf-8"))
def b(n,y,hz,tz,site,lon,lat,hze,tze):
    B.setdefault(n,[]).append({"y":y,"hz":hz,"tz":tz,"site":site,"lon":lon,"lat":lat,"hz_en":hze,"tz_en":tze})

# ---------- 孔雀 ----------
b("旃陀罗笈多·孔雀",-321,"逐希腊留守，据华氏城","摩揭陀之难陀王暴敛，旃陀罗笈多起于旁遮普，得考底利耶之谋，逐希腊留守，入华氏城，难陀亡。","华氏城",85.13,25.60,
  "Taking Pataliputra","Rising in the Punjab with Kautilya's counsel, he drives out the Greek garrisons and enters Pataliputra; the Nandas fall.")
b("旃陀罗笈多·孔雀",-305,"与塞琉古缔约","塞琉古渡印度河，战不利，缔和：割阿拉霍西亚、格德罗西亚与帕罗帕米萨代，以五百象为报。","印度河",71.50,33.00,
  "The treaty with Seleucus","Seleucus crosses the Indus, loses the field and cedes Arachosia, Gedrosia and Paropamisadae for five hundred elephants.")
b("旃陀罗笈多·孔雀",-298,"从耆那教，退位苦行","晚年皈依耆那教，传位于子宾头娑罗，随僧南行，终于迈索尔之斯拉瓦纳贝拉戈拉。","斯拉瓦纳贝拉戈拉",76.48,12.86,
  "Abdication and the Jain vow","He turns Jain in old age, gives the throne to Bindusara and dies in retreat in Mysore.")
b("考底利耶",-375,"作《政事论》，立七支之论","以「王、臣、国、堡、财、军、友」七支析国政，附密探、刑赏、外交之术，为印度政治学之祖本。","华氏城",85.13,25.60,
  "The seven limbs of the state","King, ministers, territory, fort, treasury, army and ally: a whole science of rule, with spies and sanctions.")
b("考底利耶",-330,"辅旃陀罗笈多起兵","旧传其被难陀王辱，誓覆其国，访得旃陀罗笈多，教以兵法与结盟，数年而灭难陀。","华氏城",85.13,25.60,
  "Making a king","Legend has him insulted by the Nandas and sworn to their fall; he finds Chandragupta and teaches him war and alliance.")
b("考底利耶",-300,"定田赋与市税之制","《政事论》列田赋六分之一、商税、矿课、林产、渡口之征，又定度量衡与物价之察。","华氏城",85.13,25.60,
  "Tax and price","A sixth of the grain, duties on goods, mines, forests and ferries, with inspectors for weights and prices.")
b("考底利耶",-290,"退居林中，终老","晚年退隐，传为阿育王所重，死于林中；其书至一九〇五年始由沙摩沙斯特里校刊行世。","华氏城",85.13,25.60,
  "The book rediscovered","He retires to the forest; his treatise is edited and printed only in 1905 by Shamasastry.")
b("宾头娑罗",-298,"即位，号「阿米特拉伽塔」","父退位后继统，希腊记载称其「杀敌者」，与塞琉古之使节往来不绝。","华氏城",85.13,25.60,
  "Amritraghata","He succeeds his father, called 'slayer of foes' by the Greeks, and keeps envoys with the Seleucids.")
b("宾头娑罗",-280,"并南印十六国","传其拓地至德干，与朱罗、哲罗、潘地亚通使，孔雀之南界遂定。","阿马拉瓦蒂",80.36,16.57,
  "Into the Deccan","He extends Mauryan power into the Deccan and exchanges envoys with the three Tamil kingdoms.")
b("阿育王",-268,"即位，诛兄弟","传其杀兄弟九十九人而自立，四年后方行灌顶礼，前期以刑威治。","华氏城",85.13,25.60,
  "Seizing the throne","Tradition has him kill his brothers before his consecration four years later; his early rule is by force.")
b("阿育王",-261,"伐羯陵伽，死者十万","羯陵伽之战，据其诏书自记：十五万人被掠，十万人死，倍之者伤，王心为之悔。","乌达亚吉里",85.78,20.26,
  "The Kalinga war","His own edict counts a hundred and fifty thousand deported, a hundred thousand dead; the king is said to repent.")
b("阿育王",-258,"归依正法，立「法」之政","以「法」代「胜」，定不杀、孝亲、布施、容忍诸条，设「法大臣」巡行四方。","菩提伽耶",84.99,24.70,
  "Dharma as policy","He replaces conquest with dharma: no killing, filial care, giving, tolerance, enforced by officers of dharma.")
b("阿育王",-250,"遣使九方，石柱刻诏","遣使至希腊五王与楞伽、雪山之地，以摩揭陀语与阿拉米语刻诏于岩与柱，至今可读。","鹿野苑",83.02,25.38,
  "Edicts in stone","Missions go to the five Greek kings and to Lanka; the edicts are cut in Prakrit and Aramaic on rock and pillar.")
b("阿育王",-240,"立医馆、植药草、开道井","诏令于道旁植榕、掘井、设医馆与人畜之药，又禁屠若干日，为古代社会福利之早例。","华氏城",85.13,25.60,
  "Wells, herbs, hospitals","Wells and shade trees along the roads, clinics for men and beasts, and days on which no animal may be killed.")
b("提婆",-252,"携僧团入楞伽","阿育王子，出家后率僧团至楞伽，于米欣特莱见王，王归依，大寺立，锡兰佛教自此始。","米欣特莱",80.35,8.35,
  "The mission to Lanka","The king's son brings the order to the island, converts the king at Mihintale and founds the Mahavihara.")
b("提婆",-245,"携菩提枝至阿努拉德普勒","以菩提树苗南渡，植于大寺，其树至今犹存，为有史可稽最古之植树。","阿努拉德普勒",80.40,8.35,
  "The bo tree","A cutting of the Bodhi tree is carried south and planted; it still grows, the oldest documented tree in the world.")
b("三钵罗帝",-224,"弑父即位","阿育王死后诸子争立，三钵罗帝杀父而自立，孔雀之势自此衰。","华氏城",85.13,25.60,
  "Parricide","After Ashoka's death the princes quarrel; Samprati kills his father and takes the throne as the dynasty declines.")
b("三钵罗帝",-210,"护耆那教，建寺于华氏城","传其为耆那教徒，于华氏城与邬阇衍那建寺，孔雀宫廷之宗教宽容至此犹存。","邬阇衍那",75.79,23.18,
  "Patron of the Jains","He endows Jain temples at Pataliputra and Ujjain; the court's tolerance survives into the dynasty's decline.")
b("弥伽斯提尼",-302,"出使华氏城","塞琉古遣其驻华氏城，居数年，记印度之河、雨、种姓、兵制与王廷，书佚而残句存于后世引文。","华氏城",85.13,25.60,
  "Envoy at Pataliputra","Seleucus sends him to the Mauryan court; his account of rivers, rains, castes and army survives only in quotation.")
b("弥伽斯提尼",-300,"记「七种姓」之说","分印度人为哲人、农人、牧人、工匠、兵士、监军、议政七类，实为职业之分，非后世之种姓。","华氏城",85.13,25.60,
  "The seven classes","Philosophers, farmers, herdsmen, craftsmen, soldiers, overseers and councillors: a division of labour, not caste.")
b("摩哂陀",-250,"于米欣特莱说法","阿育王子，至楞伽于米欣特莱遇天爱帝须王，说《象迹喻小经》，王与臣民归依。","米欣特莱",80.35,8.35,
  "The sermon at Mihintale","Ashoka's son meets the Lankan king on the hill and preaches the simile of the elephant's footprint; the court converts.")
b("摩哂陀",-240,"建大寺，立巴利三藏","以大寺为中心传戒，巴利三藏由口传渐集，锡兰遂为南传佛教之本法。","阿努拉德普勒",80.40,8.35,
  "The Mahavihara","The order is established with the Mahavihara at its centre; the Pali canon is gathered there.")
b("目犍连子帝须",-300,"主持第三次结集","于华氏城集千僧，历九月，重理经律，遣九使团分赴边地，佛教自此越出摩揭陀。","华氏城",85.13,25.60,
  "The third council","A thousand monks meet for nine months to settle the canon and dispatch nine missions to the frontiers.")
b("目犍连子帝须",-290,"作《论事》，破异说","以五百条破各家之说，为巴利七论之一，上座部教理之定型自此。","华氏城",85.13,25.60,
  "Points of controversy","Five hundred theses refuted one by one; the Theravada position hardens here.")
b("欧西德莫斯",-260,"据巴克特里亚，立印度-希腊","希腊-巴克特里亚总督自立，欧西德莫斯据之，南下取阿拉霍西亚，与孔雀西北接壤。","巴克特拉",66.90,36.76,
  "The Greek kingdom in Bactria","The Bactrian governor makes himself king and moves south into Arachosia, facing the Mauryan frontier.")
b("欧西德莫斯",-250,"与阿育王通使","希腊记载称孔雀王遣使至其庭，赠以香料与药草，双方以兴都库什为界。","巴克特拉",66.90,36.76,
  "Embassy and frontier","Mauryan envoys reach his court with spices and herbs; the Hindu Kush marks the line between them.")

# ---------- 巽伽 ----------
b("普士亚密多罗·巽伽",-185,"弑君自立，行马祭","孔雀末王为其将所弑，普士亚密多罗代之，行马祭两次，以婆罗门之礼正其位。","华氏城",85.13,25.60,
  "The horse sacrifice","He kills the last Mauryan and takes the throne, performing the horse rite twice to legitimise a Brahminical order.")
b("普士亚密多罗",-180,"北伐至呾叉始罗","传其军至西北，与印度-希腊相持，米南德之兵亦南下，两地互有胜负。","呾叉始罗",72.83,33.75,
  "Marching north-west","His army reaches Taxila and holds the Indo-Greeks; Menander pushes south in turn.")
b("普士亚密多罗",-170,"护婆罗门，抑佛教","传其毁伽蓝、戮僧众，然阿育王旧寺多存，学者多疑其说为后出。","阿逾陀",82.20,26.75,
  "Brahminical reaction","Later Buddhist texts accuse him of destroying monasteries, though most Ashokan foundations survive.")
b("阿耆尼密多罗",-170,"继位，守恒河上游","普士亚密多罗之子，继位后以阿逾陀为副都，守恒河中游，与巽伽之南境相接。","阿逾陀",82.20,26.75,
  "Holding the mid-Ganga","He rules from Ayodhya as second capital, keeping the middle Ganga while the south is held by others.")
b("阿耆尼密多罗",-150,"迦梨陀娑《摩罗毗迦》以其为男主","后世剧作以其与毗达婆王之女相恋为题材，虽出虚构，可见其名在文学中之流传。","毗底沙",77.80,23.53,
  "A king in drama","Kalidasa's Malavikagnimitra makes him the lover of a Vidarbha princess, a fiction that keeps his name alive.")
b("米南德",-165,"据奢羯罗，疆域最广","印度-希腊之王，据犍陀罗与旁遮普，都奢羯罗，钱币自喀布尔至恒河上游皆见，为希腊化印度之极盛。","奢羯罗",74.53,32.50,
  "The widest Greek realm","From Sagala he rules Gandhara and the Punjab; his coins run from Kabul to the upper Ganga.")
b("米南德",-160,"与那先论法","据《弥兰陀王问经》，其与那先比丘论「车」与「我」，终归依佛教，此事或为史实之影。","奢羯罗",74.53,32.50,
  "Questions of King Milinda","The dialogue with Nagasena on the chariot and the self ends in his conversion, perhaps reflecting a real encounter.")
b("米南德",-150,"铸双语钱，立「正义之王」之号","钱币一面希腊文「救主王」，一面佉卢文，像雅典娜为护法神，可见两文化之交融。","奢羯罗",74.53,32.50,
  "Coins in two scripts","Greek 'saviour king' on one face, Kharosthi on the other, with Athena as guardian: two cultures on one coin.")
b("那先",-180,"于奢羯罗见王","据经，那先为希腊化之僧，与米南德论法，以「车」喻破「我执」，为王所折服。","奢羯罗",74.53,32.50,
  "The chariot simile","The monk meets the king and dismantles the self by asking what a chariot is once its parts are named.")
b("那先",-170,"立「二谛」之说","以世俗谛与胜义谛分说，谓「车」虽无自性而可名，此说为后世中观与唯识所承。","奢羯罗",74.53,32.50,
  "Two truths","Conventional and ultimate truth are distinguished: a chariot has no own-being yet can be named.")
b("帕坦伽利",-200,"作《大疏》，注巴尼尼","以「一颂千义」之体注《八章书》，立「斥」与「例」之法，梵语语法自此定于一尊。","华氏城",85.13,25.60,
  "The Great Commentary","His commentary on Panini fixes Sanskrit grammar for all later centuries.")
b("帕坦伽利",-180,"辨「常声」与「无常声」","主「声常」之说，谓词之意义由约定而成，此论为印度语言哲学之核心争点。","华氏城",85.13,25.60,
  "Is sound eternal?","He argues that the word's meaning comes from convention, opening the central debate of Indian philosophy of language.")
b("帕坦伽利",-160,"与瑜伽之帕坦伽利辨","后世常将语法家与《瑜伽经》作者混为一人，实为同名二人，注家已辨其非。","华氏城",85.13,25.60,
  "Two Patanjalis","Later tradition merges the grammarian with the author of the Yoga Sutras; the commentators keep them apart.")
b("迦罗毗",-60,"即位羯陵伽，修旧渠","据其铭，即位元年修城渠，复前王所废之水利，蠲逋赋，减赋税。","乌达亚吉里",85.78,20.26,
  "Restoring the canals","In his first year he repairs the city's channels and the works his predecessors had let fall, and remits arrears.")
b("迦罗毗",-58,"伐王，破摩揭陀","铭称其军至恒河，败摩揭陀之师，取象马财货，为羯陵伽之极盛时刻。","乌达亚吉里",85.78,20.26,
  "Campaigning against Magadha","His inscription claims a march to the Ganga and a defeat of Magadha's army, with elephants and treasure taken.")
b("迦罗毗",-55,"南征潘地亚与哲罗","铭称其南下破潘地亚、哲罗诸国，献乐舞于王，南印诸邦一时震服。","马杜赖",78.12,9.93,
  "The southern campaign","He claims victories over Pandya and Chera and the homage of their dancers and musicians.")
b("迦罗毗",-50,"归依耆那教，禁杀","晚年奉耆那教，行布施，禁屠，铭文记其造像与开石窟，乌达亚吉里之窟即其遗。","乌达亚吉里",85.78,20.26,
  "The Jain turn","He turns Jain, forbids slaughter and endows images and caves; the Udayagiri chambers are his legacy.")
b("辛穆卡",-185,"自立于德干西道","孔雀之臣，传为百乘之祖，据般陀衍那，控德干西道，与巽伽并立于南。","般陀衍那",73.80,19.50,
  "A power in the western Deccan","A Mauryan officer, by tradition the first Satavahana, holds Pratishthana on the western Deccan route.")
b("辛穆卡",-175,"铸铅币，行于德干","其钱以铅为主，图马与象，行于戈达瓦里与克里希纳两河之间，见其地位之独立。","般陀衍那",73.80,19.50,
  "Lead coinage","Lead coins with horses and elephants circulate between the Godavari and the Krishna, marking an independent power.")

# ---------- 贵霜 ----------
b("迦腻色伽一世",78,"即位，立贵霜纪元","自迦湿弥罗与犍陀罗起兵，并印度-帕提亚之地，都布路沙布逻，以即位之年为纪元之始。","布路沙布逻",71.58,34.01,
  "A new era","He takes Gandhara and Kashmir, rules from Purushapura and starts an era with his accession.")
b("迦腻色伽一世",100,"结集于迦湿弥罗","集五百阿罗汉，编《论事》之注，立「说一切有部」之说，佛教北传之骨干自此定。","迦湿弥罗",74.80,34.08,
  "The fourth council","Five hundred arhats meet in Kashmir and settle the Sarvastivadin teaching that carries Buddhism north.")
b("迦腻色伽一世",120,"护持犍陀罗造像","以希腊之技造佛之像，深目高鼻、衣褶如罗马，佛像自此有「人形」，不再以足迹与菩提树为记。","呾叉始罗",72.83,33.75,
  "The first Buddha image","Greek hands make the Buddha in human form, with heavy drapery, ending aniconic representation.")
b("迦腻色伽一世",127,"铸双语钱，容诸神","钱币铸佛、湿婆、波斯火神、希腊日神，一王而奉诸神，见其地当四文明之交。","布路沙布逻",71.58,34.01,
  "Gods on the coinage","Buddha, Shiva, the Persian fire and the Greek sun all appear on one king's coins.")
b("胡韦色伽",150,"继位，守印度河之界","迦腻色伽之后，胡韦色伽继统，其钱币遍于犍陀罗与恒河上游，与笈多之兴相接。","布路沙布逻",71.58,34.01,
  "Holding the Indus","He succeeds Kanishka; his coins run from Gandhara to the upper Ganga as the Guptas begin to rise.")
b("胡韦色伽",160,"于马图拉建庙，护造像","马图拉之红砂岩造像在此期最盛，佛与菩萨之像自贵霜王庭而下及民间。","马图拉",77.68,27.49,
  "Mathura workshops","The red sandstone images of Mathura flourish, spreading from court patronage to private donors.")
b("韦斯色伽",190,"继位，贵霜始分","其钱币与迦腻色伽同制而工渐粗，西北诸省多自立，贵霜自此分为数支。","布路沙布逻",71.58,34.01,
  "The empire divides","His coins are cruder and the north-western provinces drift away; the Kushans split into branches.")
b("韦斯色伽",200,"萨珊取巴克特里亚","萨珊波斯东进，取巴克特里亚与喀布尔，贵霜退保犍陀罗与旁遮普，势自此衰。","巴克特拉",66.90,36.76,
  "Losing Bactria","The Sasanians take Bactria and Kabul; the Kushans fall back on Gandhara and the Punjab.")
b("马鸣",80,"作《佛所行赞》","以宫廷诗体写佛传，二十八品，梵本残缺，汉藏译本全，为梵语佛教文学之首。","布路沙布逻",71.58,34.01,
  "The Buddhacharita","A court epic in twenty-eight cantos on the Buddha's life, complete only in Chinese and Tibetan.")
b("马鸣",90,"作《美难陀传》","写佛弟难陀出家之故事，以「离欲」为题，诗法与宫廷艳情相合。","布路沙布逻",71.58,34.01,
  "Saundarananda","The conversion of the Buddha's half-brother, told in polished court verse.")
b("马鸣",100,"为迦腻色伽之诗臣","传其于王庭诵诗，王赐以金，其诗遂行于犍陀罗与中亚。","布路沙布逻",71.58,34.01,
  "Poet at the Kushan court","He recites at court and is rewarded in gold; his verse travels through Gandhara into Central Asia.")
b("龙树",150,"作《中论》，立「空」义","以「缘起即空」破有无二边，四百颂，为般若思想之体系化，后世称「八宗共祖」。","龙树山",79.31,16.53,
  "The Middle Way","Dependent arising is emptiness: four hundred verses against both being and non-being.")
b("龙树",160,"取《般若经》于龙宫","传其入龙宫取《十万颂般若》，虽为神话，可见大乘经典在此期集成之迹。","龙树山",79.31,16.53,
  "The sutras from the naga palace","Legend has him fetch the great Prajnaparamita from the nagas, a myth around the forming of the Mahayana canon.")
b("龙树",170,"立僧院于龙树山","南印之僧院以其名传，中观之学由此南传，经鸠摩罗什译入中国，成三论宗之祖。","龙树山",79.31,16.53,
  "The monastery in the south","The foundation that bears his name carries Madhyamaka south, and through Kumarajiva into China.")
b("无著",300,"上升兜率，受《瑜伽师地论》","传其入定上兜率天，从弥勒受论，归而写定，为唯识学之根本论。","布路沙布逻",71.58,34.01,
  "The treatise from Tushita","In meditation he receives the great yogic treatise from Maitreya and writes it down.")
b("无著",310,"立「阿赖耶识」","以「藏识」为万法之依，转识成智之说自此立，为大乘-two 派之一。","布路沙布逻",71.58,34.01,
  "The storehouse consciousness","All things rest on the storehouse consciousness; the Yogacara school takes shape.")
b("世亲",320,"作《俱舍论》","先学有部，作《阿毗达磨俱舍论》六百颂，括一切法之分类，为佛教思想之百科。","布路沙布逻",71.58,34.01,
  "The Abhidharma treasury","Six hundred verses classifying all dharmas: a summa of Buddhist thought.")
b("世亲",330,"从兄改宗唯识","受无著之劝，转学大乘，作《唯识三十颂》，唯识之学至是而定。","布路沙布逻",71.58,34.01,
  "Turning to Yogacara","Persuaded by his brother, he writes the Thirty Verses that fix the school's doctrine.")

json.dump(B,open(p,"w",encoding="utf-8"),ensure_ascii=False,separators=(",",":"))
print("names",len(B),"entries",sum(len(v) for v in B.values()),"bytes",os.path.getsize(p))
