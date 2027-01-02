# -*- coding: utf-8 -*-
import json,os
root="/home/user/Doubao/chats/38459493251114242/bharat-site/data/"
p=root+"person-bio.json"; B=json.load(open(p,encoding="utf-8"))
def b(n,y,hz,tz,site,lon,lat,hze,tze):
    B.setdefault(n,[]).append({"y":y,"hz":hz,"tz":tz,"site":site,"lon":lon,"lat":lat,"hz_en":hze,"tz_en":tze})

# 孔雀余绪
b("僧伽蜜多",-250,"携菩提枝南渡","阿育王之女，随兄摩哂陀之后赴楞伽，携菩提树之枝，于阿努拉德普勒植之，为比丘尼僧团之始。","阿努拉德普勒",80.40,8.35,
  "The branch to Lanka","Ashoka's daughter carries a cutting of the Bodhi tree to the island and plants it, opening the order of nuns.")
b("僧伽蜜多",-245,"立比丘尼僧团","于楞伽传比丘尼戒，王后与宫人先受，锡兰之女众自此有制，南传之尼众皆承其法。","阿努拉德普勒",80.40,8.35,
  "The order of nuns","She ordains the queen and the palace women, beginning the Theravada order of nuns.")
# 戒日日诸王
b("摩哂陀跋摩一世",600,"据建志补罗，抗遮娄其","帕拉瓦之王，与西遮娄其争德干，以象军守通加巴德拉之线，南印两强之对峙自此定。","建志补罗",79.70,12.83,
  "Holding Kanchipuram","He holds the Pallava capital against the Chalukyas, fixing two centuries of southern rivalry.")
b("摩哂陀跋摩一世",610,"凿石窟，赐与僧团","于建志补罗附近凿石为窟，刻铭赐村，帕拉瓦之石造建筑自此起。","建志补罗",79.70,12.83,
  "Caves for the order","Rock-cut halls with endowment inscriptions begin the Pallava stone tradition.")
b("那罗辛哈跋摩一世",630,"破巴达米，杀补罗稽舍","以夜袭破遮娄其之都，补罗稽舍二世战死，帕拉瓦一时为德干之霸。","巴达米",75.68,15.92,
  "The night storm of Badami","He takes the Chalukya capital by night and kills its king, making the Pallava supreme in the Deccan.")
b("那罗辛哈跋摩一世",640,"建「七塔」于马哈巴利普兰","于海港凿巨石为塔、为象、为战车，为帕拉瓦石造之极，今列世界遗产。","马哈巴利普兰",80.19,12.62,
  "The seven pagodas","He cuts monolithic chariots and elephants at the port, the peak of Pallava stonework.")
b("婆薮提婆",600,"为遮娄其之将，著《胜论经》","一说为《胜论经》之作者，立「句义」六支之说，为印度自然哲学之体系。","巴达米",75.68,15.92,
  "Categories of being","The Vaisheshika sutras set out six categories, a systematic natural philosophy.")
b("婆薮提婆",620,"行医与炼丹","传其通医与炼丹，以「极微」之说解物之构成，与希腊原子论遥相对应。","巴达米",75.68,15.92,
  "Atoms and medicine","His atomism answers Greek theory across Asia, joined to medicine and alchemy.")
b("瞿波罗",750,"为波罗王朝之祖","孟加拉之乱，无主，诸族共推瞿波罗为王，波罗王朝自此始，历四百年。","高尔",88.20,25.00,
  "Elected king","In the disorder of Bengal the chiefs choose Gopala, founding four centuries of Pala rule.")
b("瞿波罗",760,"建寺于那烂陀，赐五村","护持那烂陀，赐田养僧，波罗诸王为佛教后期之主要外护。","那烂陀",85.44,25.14,
  "Patron of Nalanda","He endows the monastery with villages, beginning Pala support for late Indian Buddhism.")
b("阿帕尔",600,"为遮娄其之诗臣，作《诗庄严》","以梵语论诗之修辞，立「庄严」之说，为印度诗学之早期体系。","巴达米",75.68,15.92,
  "The ornaments of poetry","His treatise on figures of speech is an early system of Sanskrit poetics.")
b("阿帕尔",620,"与波那齐名，为南印文宗","其诗与波那并称，南印之梵语文学在遮娄其之庭达于极盛。","巴达米",75.68,15.92,
  "A southern master","He stands with Bana as the age of Chalukya Sanskrit letters opens.")
# 笈多余绪
b("九宝之一的阿摩罗·辛哈",400,"作《阿摩罗词典》，集梵语词汇","以诗体编梵语同义词，三卷，为印度最通行之词典，后世注家不绝。","邬阇衍那",75.79,23.18,
  "The immortal lexicon","A verse dictionary of Sanskrit synonyms in three books, still the standard thesaurus.")
b("九宝之一的阿摩罗·辛哈",410,"为笈多王庭之「九宝」之一","传与迦梨陀娑同列「九宝」，笈多之文苑以词典、诗、剧并盛。","邬阇衍那",75.79,23.18,
  "One of the nine jewels","Tradition seats him with Kalidasa among the nine jewels of the Gupta court.")
# 朱罗
b("坎帕尔",1100,"为朱罗之将，征楞伽","朱罗晚年之将，以海军征楞伽，铭文记其战功，为南印海权之尾声。","波隆纳鲁沃",81.00,7.94,
  "The last sea campaign","A Chola general raids Lanka in the dynasty's last naval effort.")
b("坎帕尔",1110,"守高韦里，御曷萨拉","曷萨拉与潘地亚并起，坎帕尔守高韦里之线，朱罗之地日蹙。","坦贾武尔",79.13,10.78,
  "Holding the Kaveri","As Hoysala and Pandya rise he holds the river line while the Chola realm contracts.")
b("普罗拉罗阇二世",1110,"即位，朱罗之末","朱罗最后之强王，与曷萨拉、潘地亚周旋，国势已不复罗阇罗阇之旧。","恒伽贡达",79.45,11.20,
  "The last strong Chola","He fights Hoysala and Pandya with the resources of a shrunken state.")
b("普罗拉罗阇二世",1120,"铸「虎」钱，续海贸","其钱币仍行于南洋诸港，朱罗之商船未绝，然海军已不能远征。","恒伽贡达",79.45,11.20,
  "Coins still abroad","His coinage still circulates in Southeast Asian ports though the fleet can no longer campaign.")
# 苏丹国与宗教
b("尼扎穆丁·奥利亚",1238,"生布道尔，为苏菲之师","德里苏菲「契什提」教团之长老，居德里附近，以音乐与诗歌传道，为南亚苏菲之宗。","德里",77.21,28.61,
  "The Chishti master","A Sufi of the Chishti order near Delhi, teaching through music and verse.")
b("尼扎穆丁·奥利亚",1300,"为胡斯劳之师，行「听乐」之礼","以「听乐」为修行之法，其门人胡斯劳之诗与乐自此流入印度宫廷。","德里",77.21,28.61,
  "Music as prayer","His practice of spiritual listening brings Persian verse and music into Indian courtly life.")
b("阿拉乌丁·哈桑·巴赫曼",1347,"立巴赫曼王朝于比达尔","以南印之叛乱自立，都比达尔，为德干第一个独立的伊斯兰王朝。","比达尔",77.52,17.91,
  "The Bahmani sultanate","He breaks from Delhi and rules the Deccan from Bidar, the first independent Muslim state in the south.")
b("阿拉乌丁·哈桑·巴赫曼",1350,"与维查耶纳伽尔争通加巴德拉","两国以河为界，争战百余年，德干之南北对峙自此定。","维查耶纳伽尔",76.46,15.33,
  "The river frontier","Two states face each other across the Tungabhadra for a century.")
b("德瓦·罗耶二世",1425,"为维查耶纳伽尔之王，编《乐舞之海》","以王身著乐书，论乐、舞、戏，为南印艺术之总汇，其书至今为印度音乐之典。","维查耶纳伽尔",76.46,15.33,
  "The ocean of music","A king writes the classic of southern music, dance and drama.")
b("德瓦·罗耶二世",1430,"遣使波斯，通东西之好","与波斯诸王通使，维查耶纳伽尔之市集聚阿拉伯、波斯、中国之货。","维查耶纳伽尔",76.46,15.33,
  "Embassies to Persia","Missions to Persia open the city's markets to Arab, Persian and Chinese goods.")
b("卡比尔",1440,"生贝拿勒斯，为织工之子","出低种姓之织工家，以印地语白话写诗，主张「无像、无庙、无种姓」，为「虔诚运动」之 radical。","波罗奈",83.01,25.28,
  "A weaver's son","Born to a low-caste weaving family, he writes in plain Hindi against images, temples and caste.")
b("卡比尔",1500,"其诗编为《卡比尔之语》","弟子编其诗为《Bijak》，锡克教之《阿底格兰特》亦收其颂，北印之宗教融合自此有本。","波罗奈",83.01,25.28,
  "The sayings collected","His verses enter the Sikh scripture and become a foundation of northern devotional religion.")
b("那纳克",1469,"生旁遮普，为商人之子","生塔尔万迪之商人家，少时受印度教与伊斯兰之教，三十岁后云游，立「一神、无像、无种姓」之说。","拉合尔",74.35,31.55,
  "Born in the Punjab","Born to a merchant family, he is taught both Hindu and Muslim learning before his travels.")
b("那纳克",1500,"云游四方，立「一神」之教","历印度、波斯、阿拉伯，与诸教论道，主张「神唯一，人皆兄弟」，为锡克教之始。","阿姆利则",74.87,31.62,
  "One God, all brothers","His journeys and debates found a faith of one formless God and human equality.")
b("那纳克",1520,"定居卡尔塔普尔，立教团","于拉维河畔立村，聚门徒，以「朗加尔」共食之制破种姓之界，锡克之社团自此成形。","卡尔塔普尔",75.50,31.80,
  "The community at Kartarpur","He settles by the Ravi and founds a community whose common meal crosses caste.")
# 莫卧儿
b("比尔巴尔",1528,"为阿克巴之近臣，掌机要","以诗才与机智得宠，为阿克巴「九宝」之一，掌诏令与外交，兼为帝之谈友。","阿格拉",78.02,27.18,
  "The emperor's companion","Poet and wit, he drafts edicts and negotiates for Akbar, one of the nine jewels.")
b("比尔巴尔",1580,"调和宗教之争，译《薄伽梵歌》","参与阿克巴之宗教辩论，主译印度经典为波斯文，为「神圣信仰」之推行者。","法塔赫布尔西克里",77.66,27.09,
  "Translating the Gita","He takes part in the court debates and renders Sanskrit classics into Persian.")
b("穆姆塔兹·马哈尔",1593,"生阿格拉，为波斯贵族之女","生波斯移民之家，才貌兼备，十九岁嫁沙贾汗，为帝之最爱。","阿格拉",78.02,27.18,
  "A Persian noble's daughter","Born to an immigrant family, she marries Shah Jahan at nineteen.")
b("穆姆塔兹·马哈尔",1631,"死于第十四次生产","随帝南征，于布尔汉普尔产女而卒，年三十八，帝为之建泰姬陵。","布尔汉普尔",76.23,21.31,
  "Death in childbirth","She dies in camp at thirty-eight, and the Taj Mahal is built for her.")
b("米拉巴伊",1498,"生拉杰普特王家，嫁梅瓦尔","出拉杰普特王族，嫁梅瓦尔之王子，夫死后遭迫害，遂弃宫室而行。","奇托尔",74.63,24.88,
  "A Rajput princess","Married into Mewar, widowed and persecuted, she leaves the palace for the road.")
b("米拉巴伊",1520,"为黑天之歌者，行遍北印","以拉贾斯坦语与古吉拉特语作颂，谓「我身已属黑天」，其诗为北印虔信之最。","德瓦拉卡",69.07,22.24,
  "Songs to Krishna","Her verses in Rajasthani and Gujarati give themselves to Krishna, the greatest of northern devotional poetry.")
b("曼·辛格",1550,"为阿克巴之将，征孟加拉","安贝尔之王，以婚姻与军功结莫卧儿，率军定孟加拉与比哈尔之乱。","阿格拉",78.02,27.18,
  "General of the empire","The Kachhwaha king commands Mughal armies in Bengal and Bihar.")
b("曼·辛格",1605,"为贾汉吉尔之廷臣，护拉杰普特之利","以军功至高位，其族在莫卧儿之庭保有自治，为拉杰普特-莫卧儿同盟之典型。","阿格拉",78.02,27.18,
  "Rajput autonomy","His house keeps its autonomy within the empire, the model of the Rajput-Mughal bargain.")
b("桑巴吉",1657,"为希瓦吉之子，继位","父死继位，承马拉塔之业，与莫卧儿战，为奥朗则布之劲敌。","赖加德",73.44,18.23,
  "Heir of Shivaji","He inherits the Maratha war and becomes Aurangzeb's most stubborn enemy.")
b("桑巴吉",1680,"据金吉，抗莫卧儿","以金吉为南线之基，与莫卧儿周旋，又结葡萄牙与英人，为南印之抗莫卧儿者。","金吉",79.72,12.20,
  "The southern base","From Jinji he resists the Mughals and deals with the Portuguese and English.")
b("桑巴吉",1689,"被擒处死","为奥朗则布所擒，拒降，被处死，马拉塔之众怒而更坚，战事延二十余年。","浦那",73.86,18.52,
  "Captured and executed","Taken by Aurangzeb and killed for refusing to submit, he hardens Maratha resistance for twenty years.")
# 马拉塔与英
b("巴拉吉·维什瓦纳特",1662,"为首任帕什瓦","希瓦吉之重臣，掌财政与外交，为马拉塔「帕什瓦」世袭之始。","浦那",73.86,18.52,
  "The first Peshwa","Shivaji's minister of finance becomes the founder of the hereditary Peshwa office.")
b("巴拉吉·维什瓦纳特",1680,"辅罗阇拉姆，守南印","希瓦吉死后辅其子，守金吉与德干之地，马拉塔之政未散。","金吉",79.72,12.20,
  "Holding the south","He serves Shivaji's son and keeps the southern bases alive.")
b("阿哈利巴伊·霍尔卡",1725,"为马拉塔之骑将","以轻骑袭扰之法著称，为马拉塔军制之代表，行「无辎重」之战。","印多尔",75.86,22.72,
  "The light horse","His cavalry raids without baggage, the model of Maratha war.")
b("阿哈利巴伊·霍尔卡",1760,"帕尼帕特战死","率军北上，于帕尼帕特战死，马拉塔之精锐尽失，北进之势止。","帕尼帕特",76.97,29.39,
  "Death at Panipat","He dies in the great defeat that ends the northern advance.")
b("戈宾德·辛格",1666,"生巴特那，为第十代祖师","锡克教第十代祖师，少时受教于南印，长而练军，欲以武护教。","巴特那",85.13,25.60,
  "The tenth guru","Born in Patna, he trains in arms to defend the community.")
b("戈宾德·辛格",1699,"立「卡尔萨」，行剑之洗礼","于阿南德普尔集众，立「卡尔萨」兄弟会，以剑与糖水为礼，废种姓之别，锡克自此为武装之教团。","阿南德普尔",76.50,31.24,
  "The Khalsa","He founds the brotherhood of the pure with the sword and sweet water, abolishing caste within it.")
b("兰吉特·辛格",1780,"生旁遮普，为锡克之酋","生锡克之酋长家，少时以一目失明，长而以骑兵统一旁遮普诸邦。","拉合尔",74.35,31.55,
  "A Sikh chief","Born to a misl chief, he unites the Punjab by horse and gun.")
b("兰吉特·辛格",1799,"取拉合尔，建锡克王国","取拉合尔为都，聘法国军官练新军，为印度最后一个本土强国。","拉合尔",74.35,31.55,
  "The Lahore kingdom","He takes Lahore and hires European officers to build the last independent Indian army.")
b("兰吉特·辛格",1809,"与英订萨特莱杰之约","以东之萨特莱杰河为界，与英人相安，然其死后王国即乱。","阿姆利则",74.87,31.62,
  "The treaty of the Sutlej","The river becomes the frontier with the English, a peace that ends with his death.")
b("罗伯特·克莱武",1744,"入东印度公司，为书记","以书记入公司，好斗而善谋，为英人在南印扩张之关键人物。","马德拉斯",80.27,13.08,
  "A company clerk","He joins the Company as a writer and becomes the agent of English expansion in the south.")
b("罗伯特·克莱武",1751,"取阿尔科特，破法军","以五百人取阿尔科特，牵制法军之主力，南印之英法之争自此转。","阿尔科特",79.32,11.61,
  "The taking of Arcot","Five hundred men seize Arcot and draw off the French, turning the southern war.")
b("罗伯特·克莱武",1757,"普拉西之战，取孟加拉","以三千人对五万，买通对方之将，胜于普拉西，孟加拉之财自此入英。","普拉西",88.25,23.80,
  "Plassey","Three thousand against fifty thousand, won by bribery: Bengal's revenue passes to the Company.")
b("沃伦·黑斯廷斯",1732,"入公司，为孟加拉之吏","自书记而至孟加拉总督，为英属印度行政之奠基者。","加尔各答",88.36,22.57,
  "From clerk to governor","He rises to govern Bengal and lays the foundations of British administration.")
b("沃伦·黑斯廷斯",1773,"为印度首任总督","以《 regulating act》为印度首任总督，统诸省，行英式之司法与税收。","加尔各答",88.36,22.57,
  "The first governor-general","The regulating act makes him governor-general over all the British provinces.")
b("韦尔斯利",1760,"生爱尔兰，为总督","以「辅助同盟」之策，令土邦解散军队、纳英军之费，海得拉巴、迈索尔相继受制。","加尔各答",88.36,22.57,
  "Subsidiary alliance","Native states disband their armies and pay for British troops, one after another.")
b("韦尔斯利",1799,"破塞林伽巴丹，灭迈索尔","以联军破提普苏丹之都，迈索尔分其地，南印尽入英人之手。","塞林伽巴丹",76.90,12.42,
  "The fall of Seringapatam","Tipu's capital falls and Mysore is divided; the south passes to the English.")
# 英属印度后期
b("沙拉金尼·奈都",1879,"生海得拉巴，为诗人之女","生孟加拉之婆罗门家，留学英国，以英文诗集得名，为「印度之夜莺」。","海得拉巴",78.47,17.38,
  "The nightingale of India","Born to a Bengali scholar, educated in England, she wins fame for English verse.")
b("沙拉金尼·奈都",1925,"为国大党首位女主席","与甘地同行，主非暴力之运动，为印度妇女参政之先。","加尔各答",88.36,22.57,
  "First woman president of Congress","She leads the party and marches with Gandhi, opening politics to women.")
b("萨达尔·帕特尔",1875,"生古吉拉特农家","生古吉拉特之农人家庭，留学英国习律，归而投身自治运动。","艾哈迈达巴德",72.58,23.02,
  "A farmer's son","Born to a Gujarat farming family, he studies law in England and returns to politics.")
b("萨达尔·帕特尔",1930,"为国大党之组织者，行农人之抗税","于巴多利领导农人拒税，以组织之力迫英人让步，被称为「铁人」。","巴多利",73.10,22.40,
  "The Bardoli satyagraha","He organises the peasants' refusal to pay, winning by sheer organisation.")
b("萨达尔·帕特尔",1947,"并五百余土邦入印度","以谈判与压力，令五百余土邦归入印度联邦，为独立后统一之关键。","德里",77.21,28.61,
  "Five hundred states","By negotiation and pressure he brings the princely states into the union.")
b("赛义德·艾哈迈德汗",1817,"生德里，为莫卧儿之臣","生德里贵族之家，见 1857 之乱，主张穆斯林应受英式教育以自存。","德里",77.21,28.61,
  "After 1857","A Delhi nobleman who concludes that Muslims must take to English education.")
b("赛义德·艾哈迈德汗",1875,"立阿里格尔学院","于阿里格尔立学院，为穆斯林近代教育之始，后为阿里格尔穆斯林大学。","阿里格尔",78.08,27.88,
  "The Aligarh college","He founds a college that becomes the Muslim university of Aligarh.")
b("维韦卡南达",1863,"生加尔各答，为律师之子","生加尔各答之中产家，师事罗摩克里希纳，以「人不为己之宗教」为说。","加尔各答",88.36,22.57,
  "Disciple of Ramakrishna","Born to a Calcutta family, he follows Ramakrishna and preaches a religion of service.")
b("维韦卡南达",1893,"芝加哥宗教会议，为印度发声","于世界宗教会议演说，以「兄弟之情」破西方之偏见，印度之思想自此西传。","芝加哥",-87.63,41.88,
  "Chicago, 1893","His address at the parliament of religions answers Western prejudice with a call to brotherhood.")
b("维韦卡南达",1897,"立罗摩克里希纳传道会","归国立会，行教育与救济，以「实践」代「仪式」，为印度近代之社会改革。","加尔各答",88.36,22.57,
  "The Ramakrishna Mission","He founds a body of education and relief, putting practice before ritual.")
b("伊克巴尔",1877,"生锡亚尔科特，为诗人之子","生旁遮普之穆斯林家，留学英国与德国，以乌尔都语与波斯语写诗，为「东方之诗人」。","锡亚尔科特",74.53,32.49,
  "Poet of the east","Born in the Punjab, educated in Europe, he writes in Urdu and Persian.")
b("伊克巴尔",1930,"阿拉哈巴德演说，倡穆斯林之「自治省」","于穆盟年会主张西北诸省合为一穆斯林之自治体，为巴基斯坦之思想先声。","阿拉哈巴德",81.85,25.44,
  "The Allahabad address","He proposes a Muslim north-west, the intellectual seed of Pakistan.")

json.dump(B,open(p,"w",encoding="utf-8"),ensure_ascii=False,separators=(",",":"))
print("names",len(B),"entries",sum(len(v) for v in B.values()),"bytes",os.path.getsize(p))
