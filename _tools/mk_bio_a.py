# -*- coding: utf-8 -*-
import json,os
root="/home/user/Doubao/chats/38459493251114242/bharat-site/data/"
p=root+"person-bio.json"
B=json.load(open(p,encoding="utf-8")) if os.path.exists(p) else {}
def b(name,y,hz,tz,site,lon,lat,hze,tze):
    B.setdefault(name,[]).append({"y":y,"hz":hz,"tz":tz,"site":site,"lon":lon,"lat":lat,"hz_en":hze,"tz_en":tze})

# ---------- 印度河 ----------
b("大浴池祭司",-2600,"主持浴池的净仪","大浴池以石灰沥青砌底，两侧砖阶入水，旁有更衣小室与排水口。不出祭司之居，而全城水礼皆从此出。","摩亨佐达罗",68.14,27.33,
  "Rites at the Great Bath","The tank is brick and bitumen, stepped on two sides, with a robing room and an outlet. Every water rite in the city begins here.")
b("大浴池祭司",-2500,"封印与祠庙的管理","印章多出此地，短铭五字至七字未能读通。持印者管仓廪出入，兼主城北高台上的祭祀。","摩亨佐达罗",68.14,27.33,
  "Seals and the citadel","Most seals come from here; their short lines remain unread. The seal-bearer keeps the granary tally and the rites on the northern mound.")
b("哈拉帕城规师",-2600,"划街为格，主街南北","城作棋盘，主街宽十米，南北向，巷弄横出，砖有定尺，长宽高三比二比一，全城砖皆同制。","哈拉帕",72.86,30.63,
  "Laying the grid","Streets run on a grid, the main road ten metres wide and north-south, lanes crossing it, bricks cut to one ratio across the whole city.")
b("哈拉帕城规师",-2400,"北台筑仓与堡","城北高台筑夯土堡垒，下设仓廪、工坊与 barracks，与民居隔以空场，为治所与储粮之地。","哈拉帕",72.86,30.63,
  "The citadel and granary","The northern mound is raised and walled, holding granaries, workshops and barracks set apart from the houses by open ground.")
b("洛塔尔船匠",-2500,"筑船坞，通波斯湾","坞作东西向，砖壁厚实，设闸控水，潮涨入船，潮落修船。港外即坎贝湾，通提洛斯与马干。","洛塔尔",72.25,22.52,
  "Building the dock","An east-west basin with brick walls and a sluice, filled at flood and drained for repair; beyond lies the Gulf of Khambhat and the run to Dilmun.")
b("洛塔尔船匠",-2400,"以石琢贝，仿海贝制珠","工坊以贝壳切片磨圆，穿孔成串，与红玉髓珠同出，销至两河。","洛塔尔",72.25,22.52,
  "Shell bangles for the Gulf","Workshops slice and drill shell into bangles and beads, sold alongside carnelian as far as Mesopotamia.")
b("红玉髓珠匠",-2600,"凿井取石，长途运料","红玉髓出德干高原，经数百里陆运至哈拉帕，再入工坊；途设驿站，粮秣按日程配给。","哈拉帕",72.86,30.63,
  "Hauling carnelian north","Carnelian comes from the Deccan, carried hundreds of miles to Harappa by staged relays with rationed grain.")
b("红玉髓珠匠",-2450,"以火着色，蚀白成纹","石珠先烧后蚀，以碱液画纹，再入窑，红白相间之纹遂成，为西印度此后二千年之常法。","昌胡达罗",68.32,26.17,
  "Etching white on red","Beads are fired, painted with alkali and fired again, leaving white lines on red: a method the west of India keeps for two thousand years.")
b("铜匠与坩埚工",-2800,"冶铜于梅赫尔格尔","以陶坩埚熔铜，范铸小斧与环，铜料或自拉贾斯坦，或自阿富汗，成品散见聚落。","梅赫尔格尔",67.62,29.38,
  "Smelting at Mehrgarh","Copper is melted in clay crucibles and cast into small axes and rings, the metal coming from Rajasthan or Afghanistan.")
b("铜匠与坩埚工",-2300,"试青铜，锡自中亚","铜锡合铸，硬度倍之，锡料远自中亚，可见北路通行未断。","哈拉帕",72.86,30.63,
  "Trying bronze","Copper with tin from Central Asia makes a harder edge; the northern road evidently still runs.")
b("度量衡匠",-2500,"定砝码之制，以十六进","砝码作立方，石与赤陶皆有，自一比二比四以至少者，十六进为主，兼用十进制量尺。","哈拉帕",72.86,30.63,
  "Fixing the weights","Cubes of stone or terracotta run 1, 2, 4 and up in sixteens, while the rods measure in tenths.")
b("度量衡匠",-2200,"刻尺度于象牙，随商队行","象牙小尺刻细分，随身携带，港口与内地互校，商队凭此计货。","洛塔尔",72.25,22.52,
  "Ivory rules for the road","Small ivory rules with fine divisions travel with caravans, checking cargo between port and inland.")
b("多拉维拉水利匠",-2600,"凿十六池，蓄雨备旱","卡奇之地少雨，城分三重，池十六，壁以石砌，引季节性河道入池，可支一年。","多拉维拉",70.22,23.89,
  "Sixteen reservoirs","In dry Kachchh the city is built in three rings around sixteen stone tanks fed by seasonal streams, holding a year's water.")
b("多拉维拉水利匠",-2400,"筑堰引水，池池相通","于城外筑堰截流，以渠连池，池满则溢入下池，工程历数代而成。","多拉维拉",70.22,23.89,
  "Dams and channels","A dam outside the walls diverts the stream into channels linking the tanks, so each fills and spills into the next.")
b("棉织工",-2600,"纺棉为线，为旧大陆最早","棉籽见于梅赫尔格尔，纺轮与织坠出于摩亨佐达罗，棉布残片粘于银器之上而存。","摩亨佐达罗",68.14,27.33,
  "The first cotton","Cotton seeds come from Mehrgarh, spindles from Mohenjo-daro, and a shred of cloth survives on a silver vessel.")
b("棉织工",-2300,"染红以茜草，输往两河","棉布染红，与珠、象牙同装，经海道至乌尔，波斯湾诸港皆有中转。","洛塔尔",72.25,22.52,
  "Dyed red for Ur","Cloth dyed with madder ships with beads and ivory through Gulf ports to Ur.")

# ---------- 吠陀 ----------
b("毗湿瓦米特拉",-1400,"作《伽耶特里》颂","「愿我等得闻彼之光辉」，此颂后世日诵三遍，出自其族之口传，为婆罗门晨祷之本。","帕里普特拉",76.6,29.6,
  "The Gayatri verse","'May we hear that radiance': the verse recited three times daily by every brahmin, from his family's oral book.")
b("毗湿瓦米特拉",-1350,"与瓦西什塔争祭权","二族争主祭之位，颂中互斥，一称对方「伪婆罗门」，一称对方「破戒者」，王庭调停而分其祭。","俱卢之野",76.83,29.97,
  "Quarrel over the rite","Two families claim the chief priest's seat and abuse each other in verse until the king divides the rite between them.")
b("毗湿瓦米特拉",-1300,"自立新颂，不循旧本","其族所传颂诗自成一系，句法与用语皆异于正统，后世编《梨俱吠陀》第三卷收之。","俱卢之野",76.83,29.97,
  "A book of his own","His family's hymns differ in diction and metre; the third book of the Rigveda preserves them.")
b("瓦西什塔",-1400,"主十王之祭","十王合兵攻苏达斯，瓦西什塔为苏达斯主祭，颂中记河水暴涨没敌军，此战遂成婆罗多部立国之基。","帕里普特拉",76.6,29.6,
  "Priest of the ten kings' war","He serves Sudas against the ten kings; the hymn tells how the river rose and drowned the enemy, founding Bharata's claim.")
b("瓦西什塔",-1350,"立法祭之序","所传《家庭经》定婚、丧、祭之序，后世法论多承其目。","俱卢之野",76.83,29.97,
  "Ordering the domestic rites","His household sutras fix the sequence of marriage, funeral and offering that later law books follow.")
b("苏达斯",-1300,"十王之战获胜","十部合兵压境，苏达斯退保河曲，待水涨而击之，敌军溃于急流，婆罗多部由此据恒河上游。","帕里普特拉",76.6,29.6,
  "Victory at the river","Pressed by ten kings, Sudas falls back to a bend, waits for the flood and breaks them in the current, founding Bharata's hold on the upper Ganga.")
b("苏达斯",-1280,"筑祭坛于河曲","战后立火坛，置三火，延祭司世袭其职，王权与祭权自此相倚。","俱卢之野",76.83,29.97,
  "The fire altar","After the battle he raises an altar with three fires and makes the priesthood hereditary, binding throne to rite.")
b("帕里克希特",-1100,"承俱卢之统","苏达斯之后，部统渐移于俱卢，帕里克希特为俱卢之首，据象城，控恒河上游之渡。","象城",77.55,29.16,
  "Heir of the Kuru line","After Sudas the leadership passes to the Kurus; Parikshit holds Hastinapura and the upper fords.")
b("帕里克希特",-1050,"猎于林中，为蛇所噬","传说其猎鹿入林，遇仙人子，被诅七日而死，子环住王继之；此故事为后世蛇祭之由。","象城",77.55,29.16,
  "Death in the forest","Legend has him cursed by a sage's son and killed by a snake within seven days; his son Janamejaya avenges him.")
b("帕里克希特",-1050,"子环住王行蛇祭","环住王为父复仇，设大蛇祭，蛇族几尽，后为婆罗堕遮所止，祭仪半废。","象城",77.55,29.16,
  "The snake sacrifice","His son Janamejaya avenges him with a serpent rite that nearly wipes out the snake race before a sage stops it.")
b("环住王",-1000,"行蛇祭，编《摩诃婆罗多》","祭中婆罗堕遮诵婆罗多族之战，八万八千颂，此为史诗成书之始。","象城",77.55,29.16,
  "The epic recited","At the sacrifice Vaishampayana recites the war of the Bharatas in eighty-eight thousand verses: the epic's first book.")
b("环住王",-980,"筑象城水渠","于恒河上游开渠，灌两岸之田，稻作自此北移，人口渐聚。","象城",77.55,29.16,
  "Canals at Hastinapura","He cuts channels from the Ganga to water both banks; rice moves north and the villages gather.")
b("毗耶娑",-1200,"编集吠陀，分四部","旧颂散在诸族，毗耶娑分《梨俱》《娑摩》《夜柔》《阿闼婆》四部，授四弟子各主其一。","俱卢之野",76.83,29.97,
  "Dividing the Vedas","The old hymns lie scattered among families; Vyasa sorts them into four books and gives each to a disciple.")
b("毗耶娑",-1100,"口授婆罗多之战","以八万八千颂记俱卢族之战，师徒相承，历数代而写定，即《摩诃婆罗多》之骨。","俱卢之野",76.83,29.97,
  "Dictating the war","Eighty-eight thousand verses on the Kuru war, carried by pupils for generations before being written down.")
b("毗耶娑",-1050,"作《梵经》前身之句","「梵为实有」诸句传为其所出，后世商羯罗注之，成不二论之本。","俱卢之野",76.83,29.97,
  "Verses on brahman","The sentences on brahman as the sole real are ascribed to him and later commented by Shankara.")
b("耶若婆佉",-800,"立「梵我合一」","于王庭论辩，谓「我即梵」，以「neti neti（非此非此）」之法层层否定，为奥义书核心。","弥萨罗",86.13,26.35,
  "I am brahman","At the royal court he argues 'this self is brahman', stripping every predicate away with 'not this, not this'.")
b("耶若婆佉",-780,"与迦吉论道","女行者迦吉问「何为本」，耶若婆佉以「不可说」答之，此段为《广林奥义书》名篇。","弥萨罗",86.13,26.35,
  "Debate with Gargi","The woman philosopher Gargi asks what underlies all things; his answer that it cannot be named is a famous passage.")
b("耶若婆佉",-760,"定火祭与再生礼","所传法典定四姓之职与再生礼之序，后世《摩奴法论》多采其说。","弥萨罗",86.13,26.35,
  "Rites and the twice-born","His code fixes the duties of the four orders and the order of initiation, drawn on by the Laws of Manu.")
b("罗摩",-1000,"流放十四年","父命流放，罗摩携妻弟入林，居十三年，其间诛罗刹，结猴族之援。","阿逾陀",82.20,26.75,
  "Fourteen years of exile","Sent away by his father's word, Rama lives in the forest with his wife and brother, killing demons and making alliance with the monkeys.")
b("罗摩",-980,"渡海攻楞伽","造石桥跨海，猴军渡之，破楞伽城，诛罗波那，迎悉多归。","拉梅斯瓦拉姆",79.31,9.29,
  "The bridge to Lanka","A causeway is built across the strait, the monkey army crosses, Lanka is stormed and Sita brought home.")
b("罗摩",-960,"返国即位，行马祭","归阿逾陀即位，行马祭以正疆界，其治后世称「罗摩之治」，为印度政治理想之范式。","阿逾陀",82.20,26.75,
  "Return and the horse rite","He returns to Ayodhya, takes the throne and performs the horse sacrifice; 'Rama's rule' becomes the model of good government.")
b("悉多",-990,"随夫入林","嫁罗摩，随其流放，居林中十三年，为罗波那所劫，拒其诱，守节不改。","阿逾陀",82.20,26.75,
  "Into the forest","She follows her husband into exile, is carried off by Ravana, and refuses him through a year of captivity.")
b("悉多",-970,"火中自证","战后罗摩疑其贞，悉多入火，火神捧之而出，以证其洁，此段为后世辩诬之典。","阿逾陀",82.20,26.75,
  "The ordeal by fire","Doubted after the war, she enters the fire and is carried out by the fire god unharmed.")
b("遮那竭",-900,"犁地得女，养于宫中","毗提诃王遮那竭耕田得女，养为己女，即悉多；其国以辩论与祭仪著称。","弥萨罗",86.13,26.35,
  "The foundling queen","King Janaka finds a girl in the furrow and raises her as his own; his court is famed for debate and ritual.")
b("遮那竭",-880,"设神弓之试","以湿婆神弓为聘，无人能张，罗摩张之而断，遂以女妻之，此为史诗名场。","弥萨罗",86.13,26.35,
  "The bow of Shiva","He sets Shiva's bow as the bride's price; none can string it until Rama draws and breaks it.")

# ---------- 十六国 ----------
b("频毗娑罗",-558,"即位王舍城，结四邻之好","年十五即位，娶憍萨罗、吠舍离、旁遮普诸国之女，以外交定四境，不轻用兵。","王舍城",85.42,25.02,
  "Marriage as policy","Crowned at fifteen, he takes wives from Kosala, Vaishali and the Punjab, holding four frontiers by marriage rather than war.")
b("频毗娑罗",-545,"并鸯伽，得恒河口","鸯伽据恒河下游，为东方商道之口，频毗娑罗遣子阿阇世攻之，置总督而还。","瞻波",87.00,25.25,
  "Taking Anga","Anga holds the lower Ganga and the eastern trade; his son Ajatashatru takes it and leaves a governor.")
b("频毗娑罗",-535,"以竹园施佛","于王舍城外竹林建精舍，为僧团第一处固定居所，雨安居之制自此可行。","王舍城",85.42,25.02,
  "The bamboo grove","He gives the bamboo park outside Rajagriha, the order's first fixed dwelling, making the rains retreat possible.")
b("阿阇世",-493,"弑父即位","囚父于塔中，绝其食，频毗娑罗死，阿阇世即位，此事为佛典与耆那教典共记。","王舍城",85.42,25.02,
  "Killing his father","He imprisons Bimbisara and starves him, an act recorded alike by Buddhists and Jains.")
b("阿阇世",-490,"筑华氏城寨，控河渡","于恒河与宋河交汇处筑木寨，置仓储，为南下东进之基，后孔雀以此为都。","华氏城",85.13,25.60,
  "The fort at Pataligrama","He raises a timber fort at the Ganga-Son confluence with granaries, the seed of the later Mauryan capital.")
b("阿阇世",-486,"第一次结集","佛灭后于王舍城外七叶窟集五百比丘，诵出经与律，阿阇世为外护。","王舍城",85.42,25.02,
  "The first council","Five hundred monks recite the teaching and the discipline in a cave outside the city, with Ajatashatru as patron.")
b("佛陀·悉达多",-534,"出家","年二十九，夜出迦毗罗卫，断发易衣，先学禅定于毗舍离，再修苦行于尼连禅河畔。","迦毗罗卫",83.05,27.50,
  "Leaving the palace","At twenty-nine he slips out of Kapilavastu, cuts his hair, studies meditation, then takes up six years of austerity.")
b("佛陀·悉达多",-528,"菩提树下成道","苦行六年而形销，受牧女乳糜，坐菩提树下，夜睹明星而悟十二因缘，时年三十五。","菩提伽耶",84.99,24.70,
  "Awakening at Bodh Gaya","After six years of fasting he takes milk-rice, sits under the tree and sees the chain of causation before dawn.")
b("佛陀·悉达多",-527,"初转法轮","于鹿野苑为五比丘说四谛八正道，僧团始有，佛法僧三宝具足。","鹿野苑",83.02,25.38,
  "The first sermon","At the deer park he teaches the four truths to five ascetics: the order begins.")
b("佛陀·悉达多",-486,"般涅槃","于拘尸那揭罗双树间入灭，年八十；舍利分八国，塔婆之制自此起。","拘尸那揭罗",83.90,26.74,
  "Parinirvana","He dies between twin trees at Kusinagara at eighty; his relics are divided among eight kingdoms, beginning the stupa.")
b("佛陀·悉达多",-500,"立僧团之制","定雨安居、布萨、授戒之仪，僧众不蓄财，以乞食为生，此制行于亚洲二千五百年。","舍卫城",82.05,27.51,
  "The rule of the order","He fixes the rains retreat, the confession days and ordination; monks hold no wealth and live by alms.")
b("摩诃毗罗",-599,"生吠舍离，刹帝利家","生阿耆尼族之家，三十岁出家，裸形苦行十二年，后立白衣与裸衣二派之基。","吠舍离",85.13,25.99,
  "Born at Vaishali","Born to a Kshatriya family of the Jnatrikas, he leaves at thirty and practices naked austerity for twelve years.")
b("摩诃毗罗",-527,"立五戒与不害","定不杀、不妄语、不盗、不淫、不取之五戒，以「不害」为极则，影响及于甘地。","王舍城",85.42,25.02,
  "Five vows, and harmlessness","He sets the five vows with ahimsa at their head, an idea that reaches as far as Gandhi.")
b("摩诃毗罗",-468,"般涅槃于波婆","于波婆城入灭，年七十二，耆那教团分白衣与裸衣，经典口传至五世纪而写定。","巴特那",85.13,25.60,
  "Death at Pava","He dies at Pava at seventy-two; the order splits into white-clad and sky-clad, its canon written down only in the fifth century.")
b("波斯匿",-570,"治憍萨罗，都舍卫城","憍萨罗为十六国中之强者，波斯匿与摩揭陀频毗娑罗为姻亲，一时东西并峙。","舍卫城",82.05,27.51,
  "Kosala at its height","Kosala is among the strongest of the sixteen; Prasenajit and Bimbisara are linked by marriage.")
b("波斯匿",-530,"听法归佛，为外护","于舍卫城见佛，归依为优婆塞，以祇园施僧，佛典中与王问答甚多。","舍卫城",82.05,27.51,
  "Lay patron of the Buddha","He meets the Buddha at Shravasti, takes refuge as a lay follower and gives the Jetavana park.")
b("毗卢达巴",-485,"弑父夺位","波斯匿为其子毗卢达巴所逐，流亡而死；毗卢达巴即位，憍萨罗由盛转衰。","舍卫城",82.05,27.51,
  "Seizing Kosala","Vidudabha drives out his father, who dies in exile; Kosala declines under him.")
b("毗卢达巴",-480,"屠释迦族","以旧怨发兵，破迦毗罗卫，屠释迦族，佛典记佛三次拦军而不得止。","迦毗罗卫",83.05,27.50,
  "The Shakya massacre","He marches on Kapilavastu over an old slight and destroys the Shakya clan; the texts have the Buddha try three times to stop him.")
b("须达多",-560,"以金铺地买祇园","舍卫城富商，以金砖铺地买太子园，建精舍施僧，祇园精舍遂为佛说法之中心。","舍卫城",82.05,27.51,
  "Buying the grove in gold","The merchant Sudatta covers the prince's park with gold to buy it and builds the Jetavana monastery.")
b("须达多",-550,"施食济贫，立施舍之规","以家财周济孤贫，佛典称之为「给孤独」，其后世之名与祇园并传。","舍卫城",82.05,27.51,
  "Feeding the poor","He spends his fortune on orphans and the poor; 'Anathapindika', feeder of the destitute, is the name that survives.")
b("耆婆",-540,"为频毗娑罗之医","王舍城医者，精外科，佛典记其开颅、剖腹、治眼之术，为印度医学史之早期名手。","王舍城",85.42,25.02,
  "Physician to the king","A surgeon of Rajagriha credited with opening the skull and the abdomen and with eye operations.")
b("耆婆",-535,"施医僧团，立药园","以庵摩罗园施僧，种药草，为僧团医病，寺院医学自此有制。","王舍城",85.42,25.02,
  "A garden of medicines","He gives his mango grove to the order and plants herbs there, beginning institutional medicine in the monasteries.")
b("巴尼尼",-520,"作《八章书》，四千条","以四千条经句析梵语之音、词、句，用元音标记与省略法，为世界上最早之生成语法。","沙罗多婆罗",72.40,34.10,
  "Four thousand rules","Four thousand sutras analyse Sanskrit sound, word and sentence with meta-rules and ellipsis: the world's first generative grammar.")
b("巴尼尼",-510,"立「界」与「缘」之析","以词根加词缀之法解释一切词形，后世注家波颠阇利承之，语法学遂成独立之学。","沙罗多婆罗",72.40,34.10,
  "Roots and suffixes","Every form derives from a root plus affixes, a method Patanjali later defends in his commentary.")
b("巴尼尼",-500,"语法传至华氏城","其书随商道东传，孔雀王朝以之为官文书之准，梵语自此定为「精制语」。","华氏城",85.13,25.60,
  "Grammar goes east","The book travels the trade road east and becomes the standard for Mauryan chancery Sanskrit.")
b("苏盘度",-600,"行医于波罗奈","传说为迦尸国之医，精外科，善治眼疾与骨伤，后世《苏盘度本集》托其名。","波罗奈",83.01,25.28,
  "Surgeon of Kashi","A physician of Kashi skilled in surgery, eye disease and fractures, whose name is given to a later medical compendium.")
b("苏盘度",-580,"立医者之戒","所传医戒谓「医者当以病者如亲子」，禁泄病情、禁贪财，为印度医德之始。","波罗奈",83.01,25.28,
  "The physician's oath","His oath binds the doctor to treat the patient as a child and forbids greed and gossip.")
b("阿夷多翅舍钦婆罗",-550,"立唯物之说","谓四大和合而有身，身坏则诸元素散，无我无后世，为「顺世论」之先。","吠舍离",85.13,25.99,
  "Matter only","Body is four elements in combination; when they disperse nothing remains. The earliest seed of Indian materialism.")
b("阿夷多翅舍钦婆罗",-540,"与佛弟子辩","佛典记其与舍利弗辩「无因无缘」之说，被视为邪见之代表，然其说存于后世论书。","王舍城",85.42,25.02,
  "Debate on causation","The texts record his argument against causation and make him the type of the wrong view, yet later doxographies preserve it.")

json.dump(B,open(p,"w",encoding="utf-8"),ensure_ascii=False,separators=(",",":"))
print("names",len(B),"entries",sum(len(v) for v in B.values()),"bytes",os.path.getsize(p))
