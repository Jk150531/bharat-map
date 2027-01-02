# -*- coding: utf-8 -*-
import json,os
root="/home/user/Doubao/chats/38459493251114242/bharat-site/data/"
p=root+"person-bio.json"; B=json.load(open(p,encoding="utf-8"))
def b(n,y,hz,tz,site,lon,lat,hze,tze):
    B.setdefault(n,[]).append({"y":y,"hz":hz,"tz":tz,"site":site,"lon":lon,"lat":lat,"hz_en":hze,"tz_en":tze})

# ---------- 朱罗 ----------
b("罗阇罗阇一世",985,"即位，并坦贾武尔之地","承帕拉瓦与潘地亚之争而起，先取坦贾武尔，再并乌罗伽与室利兰伽，朱罗之再兴自此。","坦贾武尔",79.13,10.78,
  "Taking Thanjavur","Rising between Pallava and Pandya he takes the city and the Kaveri delta, beginning the Chola revival.")
b("罗阇罗阇一世",1000,"建大庙，立「王中之王」","于坦贾武尔建湿婆大庙，高十三层，塔顶以八十吨之石冠之，铭刻其征伐与赐田之事。","坦贾武尔",79.13,10.78,
  "The great temple","A thirteen-storey tower crowned with an eighty-tonne stone; its walls record his conquests and grants.")
b("罗阇罗阇一世",1005,"取楞伽北半，置「摩罗国」","遣军渡海取楞伽北部，置行省，名「摩罗国」，朱罗之海军自此为南亚之首。","波隆纳鲁沃",81.00,7.94,
  "The island province","A sea expedition takes northern Lanka and sets up a province; the Chola navy becomes the strongest in South Asia.")
b("罗阇罗阇一世",1010,"丈量田亩，立村社之制","以「库拉瓦伊」之吏丈田，村会议刻碑记赋役，南印村落自治之证据自此始。","坦贾武尔",79.13,10.78,
  "Surveying the land","Officers measure the fields and village assemblies inscribe their dues: the record of South Indian self-government begins.")
b("罗阇因陀罗一世",1014,"即位，北伐至恒河","承父之业，率军北上，渡恒河，取波罗之都，号「恒伽贡达」，为新都之名。","恒伽贡达",79.45,11.20,
  "Marching to the Ganga","He takes his army north to the Ganga and returns with the title 'conqueror of the Ganga'.")
b("罗阇因陀罗一世",1025,"遣舰队袭室利佛逝","以海船越孟加拉湾，袭苏门答腊、马来半岛诸港，掠其宝而归，为印度海军最远之远征。","巨港",104.76,-2.99,
  "The raid across the bay","A fleet crosses to Sumatra and the Malay ports, the farthest Indian naval expedition on record.")
b("罗阇因陀罗一世",1030,"建新都恒伽贡达","以新都纪其北伐之功，庙制承坦贾武尔而略小，为朱罗晚期之范本。","恒伽贡达",79.45,11.20,
  "A capital of victory","He builds a new capital to mark the northern campaign, its temple following Thanjavur at a smaller scale.")
b("罗阇因陀罗一世",1035,"并羯陵伽与孟加拉之港","东征取其港口，与南洋贸易之路相合，朱罗之商船直航中国。","蒙吉尔",86.47,25.38,
  "Ports to the east","The eastern ports come under Chola control, linking the sea trade as far as China.")
b("俱罗通伽一世",1070,"合流东遮娄其与朱罗","母系出东遮娄其，兼两国之统，朱罗自此并文吉之地，国势再振。","文吉",81.00,16.80,
  "Two houses joined","By his mother's line he unites the Eastern Chalukyas with the Cholas and adds Vengi to the realm.")
b("俱罗通伽一世",1080,"遣使宋，通海道","宋史记「注辇国」遣使入贡，献方物，为朱罗与中国通使之明文。","恒伽贡达",79.45,11.20,
  "Envoys to Song China","Chinese records note envoys from 'Chulian' bringing tribute, the written trace of Chola-Song contact.")
b("摩希波罗",1026,"即位波罗，护那烂陀","波罗王朝后期之王，护持那烂陀与超戒寺，其时尚有僧三千，学府未废。","那烂陀",85.44,25.14,
  "The last great patron","He endows Nalanda and Vikramashila; three thousand monks still study there.")
b("摩希波罗",1040,"御朱罗与迦罗朱罗之侵","朱罗与迦罗朱罗屡犯孟加拉，波罗之军疲于两面，国力自此不振。","蒙吉尔",86.47,25.38,
  "Two frontiers","Chola and Kalachuri raids exhaust the Pala army, and the state begins to contract.")
b("罗阇迪拉阇",1018,"即位，承父之海军","罗阇因陀罗之子，继其远征之业，守海道与锡兰之省，然不及父之才略。","恒伽贡达",79.45,11.20,
  "Heir of the fleet","He inherits his father's navy and the island province, though not his capacity.")
b("罗阇迪拉阇",1040,"失锡兰，波隆纳鲁沃复国","锡兰之僧俗起兵，逐朱罗之军，维阇耶巴忽一世复国于波隆纳鲁沃，朱罗之海上霸权始衰。","波隆纳鲁沃",81.00,7.94,
  "Losing the island","A Lankan rising expels the Chola garrison; Vijayabahu restores the kingdom and the naval age closes.")
b("马哈茂德·伽色尼",1000,"十七次入印，掠旁遮普","自伽色尼东进，十七年间屡入印度，掠神庙与商道，其目的在财货，不在土地。","白沙瓦",71.58,34.01,
  "Seventeen raids","His campaigns into the Punjab take temple wealth and trade without holding territory.")
b("马哈茂德·伽色尼",1025,"破索姆纳特庙","远征古吉拉特，破索姆纳特之庙，取其门与财，此役为印度史上最著之劫掠。","索姆纳特",70.40,20.88,
  "The sack of Somnath","His raid on the Gujarat coast strips the temple's gates and treasure, the most famous plunder in Indian memory.")
b("马哈茂德·伽色尼",1027,"立伽色尼为帝国之都","以掠夺之财建伽色尼城，聚学者、诗人于庭，菲尔多西之《列王纪》即献于此。","伽色尼",68.44,33.55,
  "A capital of plunder","The loot builds Ghazni into a court of poets, where Ferdowsi presents the Book of Kings.")
b("昆达维",970,"为朱罗王后，主坦贾武尔之政","罗阇罗阇之妹或后，铭文记其赐田、建庙、养兵，为南印女性参政之少见者。","坦贾武尔",79.13,10.78,
  "A queen in her own right","Inscriptions record her land grants, temples and troops: a rare woman of affairs in the south.")
b("昆达维",985,"赐村于大庙，立祭祀之资","以村赋养庙中舞者、乐人、灯油与僧食，庙宇经济之制自此详备。","坦贾武尔",79.13,10.78,
  "Endowing the temple","Village revenues pay for dancers, musicians, oil and food: the temple economy in full detail.")

# ---------- 德里苏丹国 ----------
b("库特布丁·艾伊拜克",1192,"为古尔之将，镇印度","古尔王朝之将，随穆罕默德·古尔入印，镇旁遮普与德里，为突厥政权之始。","德里",77.21,28.61,
  "A Ghurid general","He serves Muhammad of Ghor in India and holds Delhi and the Punjab for the Ghurid crown.")
b("库特布丁·艾伊拜克",1206,"自立为苏丹，德里苏丹国始","古尔遇刺，艾伊拜克于拉合尔自立，以德里为都，为「奴隶王朝」之首。","德里",77.21,28.61,
  "Declaring the sultanate","On his master's death he takes the throne at Lahore and rules from Delhi.")
b("库特布丁·艾伊拜克",1200,"筑库特布塔，取旧寺之材","于德里筑胜利塔，以拆庙之石为基，铭刻《古兰经》，为印度-伊斯兰建筑之始。","德里",77.21,28.61,
  "The tower of victory","He raises the Qutb Minar on the stones of demolished temples, the first Indo-Islamic monument.")
b("伊勒图特米什",1211,"即位，定德里为都","艾伊拜克死后，其婿伊勒图特米什即位，迁都德里，四十年之乱自此稍定。","德里",77.21,28.61,
  "Making Delhi the capital","He takes power after his father-in-law and moves the seat to Delhi, ending years of confusion.")
b("伊勒图特米什",1221,"拒蒙古于印度河","成吉思汗追花剌子模王子至印度河，伊勒图特米什拒其入印，蒙古遂北还。","印度河",71.50,33.00,
  "Refusing the Mongols","He refuses passage to the Khwarezmid prince and the Mongol pursuit turns back at the Indus.")
b("伊勒图特米什",1230,"铸银币，立「四十人」之制","以银币统一币制，置突厥贵族四十人为廷臣，此集团后世操纵王位百余年。","德里",77.21,28.61,
  "Silver and the forty","A silver coinage unifies the market; the corps of forty Turkish nobles controls the throne for a century.")
b("拉齐娅",1236,"即位为苏丹，南亚首位女主","父死，兄不才，贵族拥立拉齐娅，为南亚首位女苏丹，骑马临朝，不戴面纱。","德里",77.21,28.61,
  "A woman on the throne","The nobles choose her over her brothers; she rides out and holds court unveiled, the first woman ruler in South Asia.")
b("拉齐娅",1237,"亲政，抑突厥贵族","以非突厥之臣制衡「四十人」，又擢一阿比西尼亚人为马厩长，贵族由是怨。","德里",77.21,28.61,
  "Breaking the nobles","She balances the Turkish corps with outsiders and promotes an Abyssinian to master of the horse.")
b("拉齐娅",1240,"兵败被弑","贵族叛乱，拉齐娅出战被擒，后与其夫再起兵，败死，年仅三十五。","德里",77.21,28.61,
  "Defeat and death","The nobles rise, she is captured, escapes with her husband and dies in battle at thirty-five.")
b("巴尔班",1216,"为「四十人」之首","以突厥奴隶入仕，历三朝，为四十人集团之首，以严刑与密探治廷。","德里",77.21,28.61,
  "Head of the forty","A slave who rises through three reigns to lead the corps, ruling by severity and spies.")
b("巴尔班",1266,"即位，立「王权神授」之礼","即位后不称「苏丹之奴」而称「王之影」，行波斯宫廷之礼，臣见王须俯伏。","德里",77.21,28.61,
  "The shadow of God","He takes the style of the king's shadow and Persian court ceremony, requiring prostration before him.")
b("巴尔班",1279,"分军屯田，立军户之制","以军功授田，军户世袭，德里之军自此有常制，然亦成地方割据之基。","德里",77.21,28.61,
  "Land for service","Military fiefs become hereditary, giving the sultanate a standing army and its later warlords.")
b("阿拉乌丁·卡尔吉",1296,"弑叔即位，行物价之控","以低价与重税控市场，粮、布、奴、马皆有定价，欲以举国之力养一支四十万之军。","德里",77.21,28.61,
  "Price control for war","Fixed prices and heavy taxes aim at an army of forty thousand horse.")
b("阿拉乌丁·卡尔吉",1299,"取古吉拉特，得索姆纳特之财","以掠得之财养军，北御蒙古，南征德干，德里苏丹国至此最盛。","索姆纳特",70.40,20.88,
  "The Gujarat campaign","Loot from the west pays for the army that holds the Mongols and raids the Deccan.")
b("阿拉乌丁·卡尔吉",1303,"筑西里城，迁都","于德里北筑新城西里，墙高门厚，以御蒙古，为印度-伊斯兰城防之典型。","德里",77.21,28.61,
  "The new walled city","He builds Siri beside Delhi with high walls against the Mongols.")
b("阿拉乌丁·卡尔吉",1311,"南征至马杜赖","遣马利克·卡富尔南征，破德瓦吉里、曷萨拉、潘地亚，兵至马杜赖，南印诸国皆服。","马杜赖",78.12,9.93,
  "To the far south","His general reaches Madurai; the Deccan and the far south submit.")
b("马利克·卡富尔",1296,"为阿拉乌丁之将","原为奴隶，以战功至万夫长，为南征之主将，印度史上以奴隶而至统帅者。","德里",77.21,28.61,
  "Slave and general","A slave who rises to command ten thousand and leads the southern campaigns.")
b("马利克·卡富尔",1311,"破维查耶纳伽尔前身之曷萨拉","南征破曷萨拉之都德瓦拉萨穆德拉，掠其庙财，曷萨拉自此不振。","哈尔查",75.99,13.21,
  "Breaking the Hoysalas","He storms the Hoysala capital and its temples, ending their power in the south.")
b("穆罕默德·本·图格鲁克",1325,"即位，迁都德瓦吉里","以德干为都，号「道拉塔巴德」，强迫德里之民南迁，路死者众，数年后复迁回。","德瓦吉里",75.20,19.90,
  "Moving the capital","He forces Delhi to move south to Daulatabad; thousands die on the road and the court returns.")
b("穆罕默德·本·图格鲁克",1330,"铸铜币代银，民私铸","以铜币当银币，伪铸蜂起，国库大乱，此为中国以外最早之纸币式尝试之一。","德里",77.21,28.61,
  "Token currency","Copper coins pass for silver; forgery floods the market and the experiment collapses.")
b("菲鲁兹沙·图格鲁克",1351,"即位，宽政以安民","废苛税，免旧欠，修水利，德里苏丹国得一时之安，然军力不复。","德里",77.21,28.61,
  "Remitting and rebuilding","He cancels arrears, digs canals and repairs the state, buying peace at the cost of the army.")
b("菲鲁兹沙·图格鲁克",1360,"开渠引水至希萨尔","凿两条运河，引萨特莱杰与朱木拿之水，灌旁遮普之田，为印度 medieval 之最大水利。","希萨尔",75.72,29.15,
  "Canals to Hisar","Two canals bring water from the Sutlej and Yamuna to the Punjab fields.")
b("帖木儿",1398,"渡印度河，破德里","自撒马尔罕南下，渡印度河，破德里，屠俘十万，掠财北运，德里苏丹国自此不振。","德里",77.21,28.61,
  "The sack of Delhi","He crosses the Indus, storms Delhi, kills a hundred thousand prisoners and carries the loot to Samarkand.")
b("帖木儿",1398,"掠工匠北迁，建撒马尔罕","以印度之石匠、织工、建筑师北迁，撒马尔罕之建筑自此有印度之技。","德里",77.21,28.61,
  "Craftsmen to Samarkand","Masons, weavers and builders are deported; Indian technique enters Timurid architecture.")
b("帖木儿",1399,"以印度之象军北归","携象与财北归，其自传记此役为「圣战」，然其目的在财，非在统治。","拉合尔",74.35,31.55,
  "Home with elephants","He returns north with elephants and treasure, calling the raid a holy war while seeking only wealth.")
b("伊本·白图泰",1333,"至德里，为法官","自摩洛哥历三十年行至印度，受图格鲁克之聘为德里法官，居八年，记其政之苛与物之贱。","德里",77.21,28.61,
  "Qadi of Delhi","After thirty years of travel he serves as judge in Delhi for eight years, recording its severity and cheapness.")
b("伊本·白图泰",1341,"奉使中国，遇风漂流","奉命出使元朝，途中遇风，漂至马尔代夫，历锡兰、孟加拉，终至泉州。","卡利卡特",75.78,11.25,
  "Envoy to China","Sent to the Yuan court, he is blown to the Maldives, then travels by Lanka and Bengal to Quanzhou.")
b("伊本·白图泰",1345,"归摩洛哥，口述游记","归非斯，口述其行，由伊本·朱赞笔录，为十四世纪印度社会之最详记录。","德里",77.21,28.61,
  "Dictating the travels","He dictates his journey in Fez: the fullest foreign account of fourteenth-century India.")
b("阿米尔·胡斯劳",1273,"生帕蒂亚拉，为苏菲之弟子","生突厥移民之家，师事尼扎穆丁·奥利亚，以波斯语与印地语写诗，为「印度之鹦鹉」。","德里",77.21,28.61,
  "Disciple of a Sufi","Born to Turkish settlers, he follows the Sufi Nizamuddin and writes in Persian and Hindavi.")
b("阿米尔·胡斯劳",1310,"作《五部诗》，仿波斯之体","以波斯「五部诗」之体写印度之风物，其《印度之征服》记卡尔吉之南征。","德里",77.21,28.61,
  "The five poems","He writes a Persian quintet on Indian themes, including a history of the Khalji campaigns.")
b("阿米尔·胡斯劳",1320,"创「塔拉纳」之曲","以波斯与印度之音合为新体，为印度斯坦音乐之早期形态，至今北印古典乐犹承其绪。","德里",77.21,28.61,
  "A new melody","He blends Persian and Indian sound into the tarana, an ancestor of Hindustani music.")
b("哈里哈拉一世",1336,"建维查耶纳伽尔","与弟布卡据通加巴德拉之南岸，建新都，为南印抗德里苏丹国之始。","维查耶纳伽尔",76.46,15.33,
  "A city on the Tungabhadra","With his brother he founds the city that will hold the south against Delhi.")
b("哈里哈拉一世",1340,"并曷萨拉与潘地亚之故地","乘德里之衰，取曷萨拉与潘地亚之地，南印之权自此移于维查耶纳伽尔。","维查耶纳伽尔",76.46,15.33,
  "Gathering the south","With Delhi in retreat he absorbs the Hoysala and Pandya lands.")

json.dump(B,open(p,"w",encoding="utf-8"),ensure_ascii=False,separators=(",",":"))
print("names",len(B),"entries",sum(len(v) for v in B.values()),"bytes",os.path.getsize(p))
