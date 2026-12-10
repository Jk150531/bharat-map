# -*- coding: utf-8 -*-
import json,os
root="/home/user/Doubao/chats/38459493251114242/bharat-site/data/"
G=json.load(open(root+"gazetteer.json",encoding="utf-8"))
have={g["zh"] for g in G}
def g(zh,modern,en,lon,lat,kind,note,note_en,alias=None):
    if zh in have: return
    G.append({"zh":zh,"modern":modern,"en":en,"lon":lon,"lat":lat,"kind":kind,"note":note,"note_en":note_en,"alias":alias or []})

g("迦毗罗卫","尼泊尔蓝毗尼西·提罗拉科特","Kapilavastu",83.05,27.50,"城",
  "释迦族都城。1898 年佩佩在境内塔中掘出舍利瓶，铭文「释迦族兄弟所奉」，城址遂定。","Capital of the Shakyas. Peppe's 1898 dig found a relic casket inscribed by the Shakya brothers, fixing the site.")
g("迦湿弥罗","克什米尔·斯利那加谷地","Kashmir",74.80,34.08,"地",
  "梵语「迦湿弥罗」旧释「龟甲之土」或「干涸之地」。贵霜迦腻色伽在此结集，后为佛教北传枢纽。","Old glosses read the name as 'tortoise land' or 'desiccated land'. Kanishka's council met here; later a hub of northern Buddhism.")
g("瞻波","比哈尔·巴加尔布尔附近","Champa",87.00,25.25,"城",
  "鸯伽国都，临恒河，佛陀时代为东方大港，佛典屡称其商船通金地。","Capital of Anga on the Ganga, a great eastern port in the Buddha's day, its ships said to reach Suvarnabhumi.")
g("舍卫城","北方邦·舍拉瓦斯提","Shravasti",82.05,27.51,"城",
  "憍萨罗国都，祇园精舍所在。玄奘记城中「荒芜」，唯伽蓝尚存。","Capital of Kosala and site of Jetavana. Xuanzang found the city largely deserted, the monasteries still standing.")
g("优楼频螺","比哈尔·菩提伽耶南","Uruvela",85.00,24.60,"村",
  "佛陀苦行六年与大悟之间的村落，尼连禅河畔，今菩提伽耶以南数里。","The village on the Nairanjana where the Bodhisattva ended six years of austerity, a few miles south of Bodh Gaya.")
g("拉赫里加希","哈里亚纳·希萨尔县","Rakhigarhi",76.11,29.29,"遗址",
  "印度河文明最大遗址之一，2018 年古 DNA 取样引发「外来还是本土」之争。","Among the largest Harappan sites; ancient DNA sampled in 2018 made it a centre of the migration debate.")
g("苏特卡根多","俾路支·马克兰海岸","Sutkagen-dor",62.48,25.51,"港",
  "马克兰海岸的哈拉帕口岸，与美索不达米亚通商，1930 年代斯坦因踏查。","A Harappan outpost on the Makran coast trading with Mesopotamia, surveyed by Stein in the 1930s.")
g("巴纳瓦利","哈里亚纳·法特哈巴德","Banawali",75.39,29.60,"遗址",
  "干涸的德里沙瓦尔河畔，见早期印章与陶鬲，为印度河文明东界之一。","On the dried Sarasvati, with early seals and pottery; one of the eastern limits of the Harappan world.")
g("沙祇多","北方邦·阿约提亚东南","Saketa",82.20,26.75,"城",
  "阿逾陀的旧称，佛典与《罗摩衍那》并用此名，后与阿逾陀混称。","An older name for Ayodhya, used in Buddhist texts and the Ramayana, later merged with it.")
g("邬阇衍那","中央邦·乌贾因","Ujjain",75.79,23.18,"城",
  "阿盘提国都，印度本初子午线所经，笈多时代的天文与文学重镇，迦梨陀娑相传居此。","Capital of Avanti on the prime meridian of Indian astronomy, a Gupta centre of letters; Kalidasa is placed here.")
g("恒伽贡达朱罗普兰","泰米尔纳德·恒河汇处","Gangaikonda Cholapuram",79.45,11.20,"城",
  "罗阇因陀罗为纪念北伐恒河而建的新都，大庙承坦贾武尔之制。","The Chola capital built by Rajendra to mark his march to the Ganga; its temple follows Thanjavur's model.")
g("哈尔查","卡纳塔克·哈勒比杜","Halebidu",75.99,13.21,"城",
  "曷萨拉双都之一，12 世纪庙宇雕刻以镂空石窗著称。","One of the two Hoysala capitals; its twelfth-century temples are famed for pierced stone screens.")
g("贝卢尔","卡纳塔克·贝卢尔","Belur",75.86,13.16,"城",
  "曷萨拉另一都，钦纳凯沙瓦庙，雕刻记匠人名。","The other Hoysala capital, its Chennakeshava temple naming its sculptors in inscription.")
g("欧里萨·普里","欧里萨·普里","Puri",85.83,19.81,"寺",
  "札格纳特庙所在，每年车节；朱罗与东恒伽皆有布施记录。","Seat of the Jagannatha temple and its chariot festival; both Chola and Eastern Ganga record endowments.")
g("科钦","喀拉拉·科钦","Kochi",76.27,9.93,"港",
  "马拉巴尔胡椒港，1503 年葡人筑堡垒，郑和碑曾见于城内。","A Malabar pepper port; the Portuguese built a fort in 1503, and a Zheng He inscription once stood here.")
g("卡利卡特","喀拉拉·科泽科德","Kozhikode",75.78,11.25,"港",
  "札莫林治下，1498 年达伽马登岸处，旧称「卡利卡特」。","Under the Zamorin; Vasco da Gama landed here in 1498.")
g("苏拉特","古吉拉特·苏拉特","Surat",72.83,21.17,"港",
  "莫卧儿时代西海岸第一商港，英人 1613 年设商馆，后为孟买所代。","The Mughals' leading west-coast port, an English factory from 1613, later displaced by Bombay.")
g("木尔坦","旁遮普·木尔坦","Multan",71.47,30.20,"城",
  "旧称「太阳城」，有太阳神庙；阿拉伯人 8 世纪据之，为印度通中亚的门户。","Old 'city of the sun' with a sun temple; taken by the Arabs in the eighth century, gateway to Central Asia.")
g("塔塔","信德·塔塔","Thatta",67.92,24.75,"城",
  "信德旧都，莫卧儿陵墓群以砖砌琉璃著称，印度河改道后衰落。","The old Sindhi capital, its Mughal tombs famed for glazed brick; it declined when the Indus shifted.")
g("果阿","果阿·旧果阿","Goa",73.83,15.50,"港",
  "1510 年葡人取之，为东方殖民总部，教堂群今为世界遗产。","Taken by Portugal in 1510 and made its eastern capital; the churches are now a World Heritage site.")
g("特里凡得琅","喀拉拉·提鲁瓦南塔普兰","Thiruvananthapuram",76.95,8.52,"城",
  "特拉凡科王都，今喀拉拉邦治所，旧称「特里凡得琅」。","Capital of Travancore and now of Kerala.")
g("拉姆那德","泰米尔纳德·拉梅斯瓦拉姆","Rameswaram",79.31,9.29,"寺",
  "罗摩桥东端，庙中千柱廊为朱罗以后增建，朝圣与渡海之口。","The eastern end of Adam's Bridge; its thousand-pillared corridor was built after the Cholas.")
g("康提","斯里兰卡·康提","Kandy",80.63,7.29,"城",
  "楞伽末代王都，佛牙寺所在，1815 年英人废王。","The last Lankan capital, home of the Tooth Relic; the king was deposed by the British in 1815.")
g("塔克西拉·西尔卡普","旁遮普·塔克西拉","Sirkap",72.83,33.75,"遗址",
  "印度-希腊王城，棋盘街与希腊式神庙并见，1940 年代马歇尔发掘。","The Indo-Greek city, grid streets beside Greek temples, excavated by Marshall in the 1940s.")
g("摩苏利帕特南","安得拉·马奇利帕特南","Masulipatnam",81.14,16.17,"港",
  "戈尔孔达苏丹国的海港，波斯与英荷商人聚居，17 世纪「马苏利帕坦布」。","The sea port of Golconda, home to Persian, English and Dutch merchants in the seventeenth century.")
g("贾巴尔普尔","中央邦·贾巴尔普尔","Jabalpur",79.99,23.18,"城",
  "纳尔默达河上游，附近有阿育王小诏岩刻与「大理石岩」。","On the upper Narmada, near Ashokan minor edicts and the Marble Rocks.")
g("阿尔科特","泰米尔纳德·阿尔科特","Arcot",79.32,11.61,"城",
  "卡尔纳提克战争要地，1751 年克莱武夺城，英法争南印之转折。","A key site of the Carnatic wars; Clive took it in 1751, turning the Anglo-French contest in the south.")
g("蒂鲁帕蒂","安得拉·蒂鲁帕蒂","Tirupati",79.42,13.63,"寺",
  "毗湿奴庙，为中世纪以后南印最大朝圣中心，朱罗与维查耶纳伽尔皆有赠地。","A Vishnu temple that became the south's greatest pilgrimage centre, endowed by Cholas and Vijayanagara.")
g("甘托克","锡金·甘托克","Gangtok",88.61,27.33,"城",
  "锡金王都，旧为菩提亚与雷布查人交易点，19 世纪英人设政治官。","The Sikkimese capital, once a Bhutia-Lepcha trading point; a British political officer was posted in the nineteenth century.")

json.dump(G,open(root+"gazetteer.json","w",encoding="utf-8"),ensure_ascii=False,separators=(",",":"))
print("gaz",len(G),"bytes",os.path.getsize(root+"gazetteer.json"))
