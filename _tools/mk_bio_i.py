# -*- coding: utf-8 -*-
import json
p="/home/user/Doubao/chats/38459493251114242/bharat-site/data/person-bio.json"
B=json.load(open(p,encoding="utf-8"))
def b(n,y,hz,tz,site,lon,lat,hze,tze):
    B.setdefault(n,[]).append({"y":y,"hz":hz,"tz":tz,"site":site,"lon":lon,"lat":lat,"hz_en":hze,"tz_en":tze})

b("波罗的达摩波罗二世",850,"继波罗之统","波罗王朝中期之王，承父业据孟加拉与比哈尔，与罗湿陀罗拘陀、瞿波罗争北印之霸。","高尔",88.2,25.0,
  "Heir of the Palas","He holds Bengal and Bihar against Rashtrakuta and Pratihara rivals.")
b("波罗的达摩波罗二世",860,"护那烂陀与超戒寺","施田、修寺、延僧，那烂陀与超戒寺在其世为北印佛学之双极，波罗之号为「法护」。","那烂陀",85.44,25.14,
  "Patron of the two monasteries","Gifts of land and repairs keep Nalanda and Vikramashila at the centre of Buddhist learning.")
b("迦湿弥罗的史官",1148,"作《王河》","迦湿弥罗之婆罗门，阅旧史、碑铭与口传，作《王河》，为印度仅存之编年史。","斯利那加",74.8,34.08,
  "The River of Kings","He reads old chronicles and inscriptions to write India's only surviving dynastic history.")
b("迦湿弥罗的史官",1150,"记八千年之王统","书自神话之王至其同时之 Jayasimha，历八千余年，虽多传说，然体制为中国式编年之唯一。","斯利那加",74.8,34.08,
  "Eight thousand years","From mythic kings to his own patron, a continuous chronicle unmatched elsewhere in India.")
b("南印商团",1000,"立「五十一」之团","泰米尔商人结为行会，跨海至苏门答腊、马来，立货栈、建寺、雇兵自保，为南印海贸之骨干。","纳加帕蒂南",79.84,10.77,
  "The merchant guilds","Tamil guilds trade to Sumatra and Malaya, with warehouses, temples and hired guards.")
b("南印商团",1010,"助朱罗征南洋","以船、粮、向导助朱罗之海军远征室利佛逝，商与军并进，为印度洋贸易之转折。","纳加帕蒂南",79.84,10.77,
  "Ships for the Chola war","Guilds supply ships and guides for the raid on Srivijaya, trade moving with the fleet.")
b("索姆纳特的守庙人",1000,"守金门之庙","索姆纳特之庙以金、宝石饰门，香火与海贸并盛，为西印最富之祠，亦为劫掠之 target。","索姆纳特",70.44,20.88,
  "Keepers of the golden gate","A shrine plated in gold and gems, rich from pilgrimage and sea trade.")
b("索姆纳特的守庙人",1025,"庙破而祀不绝","马哈茂德破庙、运金北去，庙毁而祀不止，后世重建，至今为印度教四大朝圣地之一。","索姆纳特",70.44,20.88,
  "Sacked, not ended","Mahmud carries off the gold, the shrine is rebuilt, and pilgrimage continues.")
b("朱罗的铸钟匠",1100,"铸庙钟与灯","以失蜡法铸铜钟、铜灯、神像，钟声定朝夕之礼，南印之铜作自此精绝。","坦贾武尔",79.13,10.78,
  "Bells for the temple","Lost-wax casting gives bells, lamps and images, and the hours of ritual are rung.")
b("朱罗的铸钟匠",1150,"铸舞王像","湿婆「舞王」之铜像多出此际，四臂、环火、踏侏儒，为南印铜像之典型，今散于诸博物馆。","坦贾武尔",79.13,10.78,
  "The dancing Shiva","Four arms, a ring of fire, one foot on a dwarf: the classic Chola bronze.")
b("曷萨拉的萨拉",1200,"为曷萨拉之将","曷萨拉之世，其将「萨拉」之名数见，或为称号而非一人，镇贝鲁尔、哈勒比德之野。","贝鲁尔",75.86,13.16,
  "A Hoysala commander","The name recurs among Hoysala officers, perhaps a title, holding the Belur country.")
b("曷萨拉的萨拉",1210,"护匠造星形之庙","曷萨拉之庙以皂石为材，平面作星形，雕工细如牙刻，萨拉之世为其盛期。","贝鲁尔",75.86,13.16,
  "Star-shaped shrines","Soapstone temples on star plans, carved like ivory work, flourish in his time.")
b("室利佛逝的使臣",1005,"至朱罗之庭","室利佛逝（今苏门答腊）遣使至朱罗，献金、香、象牙，求通商与护港，南印与南洋之外交自此密。","坦贾武尔",79.13,10.78,
  "An envoy from Srivijaya","Gold, incense and ivory arrive at the Chola court with a request for trade and protection.")
b("室利佛逝的使臣",1025,"城破使绝","罗贞陀罗一世远征，破其港，使臣之路断，南洋之商改由朱罗之港转运，印度洋之权移。","纳加帕蒂南",79.84,10.77,
  "The envoys stop","Rajendra's fleet takes the ports and the embassy route ends; trade reroutes through Chola harbours.")
b("恒伽贡达的建庙者",1115,"立恒伽贡达之庙","朱罗之将建恒伽贡达以为东征之纪念，庙祀湿婆，兼为王之生祠，号「恒伽之胜」。","恒伽贡达",79.45,11.2,
  "A temple of the eastern victory","A general founds Gangaikonda as a monument to the Ganges campaign, shrine and royal chapel in one.")
b("恒伽贡达的建庙者",1130,"引高韦里之水","凿渠、筑堤，引高韦里之水入城，庙前之池与城中之渠皆通大河，为南印水利之要。","恒伽贡达",79.45,11.2,
  "Water from the Kaveri","Canals and banks bring the river into the city, to tank and street alike.")
b("泰米尔织工",1300,"织细布之纱","泰米尔之织工以手纺细纱、植物染，织出薄如蝉翼之布，罗马旧籍称之「恒河之纱」。","马杜赖",78.12,9.93,
  "Weavers of fine cloth","Hand-spun yarn and vegetable dye make muslin so fine the Romans called it woven air.")
b("泰米尔织工",1330,"布入南洋与东非","其布经海路至马六甲、亚丁、基尔瓦，织工之名不传，其布见于东非之墓与南洋之市。","马杜赖",78.12,9.93,
  "Cloth across the ocean","Their cloth reaches Malacca, Aden and Kilwa, and outlives any record of the weaver.")
b("朱罗的地方议会",1050,"村社自议","泰米尔之村设「大会」，掌水利、税收、学校与庙产，刻议于庙壁，为印度地方自治之早例。","乌塔拉梅鲁尔",79.5,11.0,
  "The village assembly","Assemblies manage water, taxes, schools and temple land, and record decisions on temple walls.")
b("朱罗的地方议会",1070,"议定水法与田界","乌塔拉梅鲁尔之铭详记水渠之分配、田界之罚则，可见南印村社之法治已具。","乌塔拉梅鲁尔",79.5,11.0,
  "Water rights in stone","The Uttaramerur inscription sets out canal shares and penalties, a village constitution.")
b("鲁德拉·辛格",1300,"守奇托尔","拉杰普特之酋，守奇托尔之堡，阿拉乌丁之军南下，堡破而族人退守山中。","奇托尔",74.63,24.88,
  "Holding Chittor","A Rajput chief holds the fort until Alauddin's army takes it and the clan withdraws to the hills.")
b("鲁德拉·辛格",1310,"以堡易存","堡虽失，族未亡，其子孙在梅瓦尔重整，二百年后复立，为拉杰普特抗德里之始。","奇托尔",74.63,24.88,
  "The clan survives","The fort is lost but the line endures, and Mewar rises again two centuries later.")
print("names",len(B),"entries",sum(len(v) for v in B.values()))
json.dump(B,open(p,"w",encoding="utf-8"),ensure_ascii=False,separators=(",",":"))
