# -*- coding: utf-8 -*-
import json
p="/home/user/Doubao/chats/38459493251114242/bharat-site/data/person-bio.json"
B=json.load(open(p,encoding="utf-8"))
def b(n,y,hz,tz,site,lon,lat,hze,tze):
    B.setdefault(n,[]).append({"y":y,"hz":hz,"tz":tz,"site":site,"lon":lon,"lat":lat,"hz_en":hze,"tz_en":tze})

b("旃陀罗笈多·孔雀",-317,"败塞琉古，得四省与五百象","亚历山大死后，塞琉古东来，战于印度河，和议成：割阿拉霍西亚、格德罗西亚与帕罗帕米萨代，以五百象结好。","印度河",71.5,32.0,
  "Peace with Seleucus","War on the Indus ends in a treaty: four satrapies for five hundred elephants.")
b("旃陀罗笈多·孔雀",-300,"耆那教之终，卒于南印","晚年归耆那教，禅位于子，随僧南行至遮罗那，行「 sallekhana 」而终，墓在卡纳塔克之丘。","斯拉瓦纳贝拉戈拉",76.48,12.86,
  "Death as a Jain","He abdicates, goes south with the Jain teachers, and dies in the rite of fasting.")
b("沙贾汗",1638,"迁都德里，起红堡","自阿格拉迁德里，筑红堡、修大清真寺，德里复为帝国之都，今为世界遗产。","德里",77.21,28.61,
  "Delhi rebuilt","He moves the capital to Delhi and builds the Red Fort and the great mosque.")
b("沙贾汗",1658,"被囚阿格拉堡，望泰姬","子奥朗则布夺位，他被囚堡中八年，唯隔窗望泰姬陵，据传临终所求仅此一望。","阿格拉",78.02,27.18,
  "Prisoner with a view","Deposed by his son, he spends eight years in the fort, looking at the Taj.")
b("奥朗则布",1666,"囚希瓦吉于阿格拉","希瓦吉入朝而被软禁，旋以果筐逃脱，此事使马拉塔与莫卧儿成死敌。","阿格拉",78.02,27.18,
  "Shivaji in the fort","The Maratha leader is held and escapes in a fruit basket, making enemies for good.")
b("奥朗则布",1687,"灭戈尔孔达，取钻石矿","南征灭比贾普尔与戈尔孔达，得「光之山」等巨钻，然连年用兵，国库与人心俱疲。","戈尔孔达",78.40,17.38,
  "The diamond mines","He takes Golconda and its diamonds, and wears out treasury and loyalty alike.")
b("奥朗则布",1707,"死于艾哈迈德讷格尔，帝国裂","九十岁死于南印行营，其子争位，帝国自此分崩，马拉塔、锡克、英人并起。","艾哈迈德讷格尔",74.75,19.09,
  "Death in camp","He dies at ninety in the Deccan and the empire divides among his heirs.")
b("巴吉·拉奥一世",1728,"帕尔凯德破尼扎姆","以少击众，破海得拉巴之军，订约取地，马拉塔之势伸入德干腹地。","帕尔凯德",74.0,19.0,
  "Breaking the Nizam","A smaller force routs Hyderabad's army and Maratha power enters the Deccan.")
b("巴吉·拉奥一世",1731,"博帕尔破塞纳","以骑袭破莫卧儿之援军，北印诸邦震恐，其「轻骑千里」之法为马拉塔之典范。","博帕尔",77.41,23.26,
  "The ride to Bhopal","Cavalry destroys the Mughal relief force and the north takes notice.")
b("尼赫鲁",1930,"因盐税入狱","主持国大党工作委员会，随甘地之后被捕，狱中著《自传》，为印度独立运动之思想记录。","阿拉哈巴德",81.85,25.44,
  "Prison and the autobiography","Arrested after the salt march, he writes his autobiography in prison.")
b("尼赫鲁",1950,"立共和国，行宪","印度成为共和国，他任首任总理，行议会制、世俗国体与国营重工业之策。","德里",77.21,28.61,
  "The republic","India becomes a republic and he heads its first government.")
b("真纳",1916,"勒克瑙协定，印穆合作","以国大党与穆盟达成协议，两教共争自治，为他一生的转折与起点。","勒克瑙",80.95,26.85,
  "The Lucknow pact","Congress and the League agree to demand self-rule together.")
b("真纳",1930,"十四点，护穆斯林之权","提出十四点主张，要求分 electorates 与省自治，与国大党渐行渐远。","德里",77.21,28.61,
  "Fourteen points","Separate electorates and provincial autonomy, and the break with Congress begins.")
b("提普苏丹",1780,"破英军于波利卢尔","第二次英迈战争，以火箭与骑兵破英军，为南印本土军最后一次胜英。","波利卢尔",79.13,11.47,
  "Victory at Pollilur","Rockets and cavalry break the English, the last southern victory over them.")
b("提普苏丹",1790,"三征英军，割地求和","第三次战争败，割半境、赔巨款，其子为质，迈索尔自此不能独抗英。","塞林伽巴丹",76.90,12.42,
  "The third war lost","Half his lands and a huge indemnity, with his sons as hostages.")
b("兰吉特·辛格",1819,"取克什米尔，锡克至雪山","以道格拉之将取克什米尔，锡克之疆自白沙瓦至西藏之边，为印度西北之最盛。","斯利那加",74.8,34.08,
  "Kashmir taken","His generals take Kashmir and the Sikh frontier reaches the mountains.")
b("兰吉特·辛格",1839,"卒于拉合尔，国随人亡","死时王国尚强，然诸子争位、军队自专，十年后二役败于英，旁遮普并入英印。","拉合尔",74.35,31.55,
  "Death at Lahore","The kingdom dies with him: succession wars and then annexation within ten years.")
b("那纳克",1539,"卒于卡尔塔普尔","临终时弟子争葬仪，传其令两教各置花于两侧，次日花皆为所覆，两教共尊其墓。","卡尔塔普尔",75.50,31.80,
  "Death at Kartarpur","Both communities claim his burial, and the legend gives each its own flowers.")
b("卡比尔",1455,"弃家为游方","婚后弃家，以织机与歌为生，弟子称其「无师之师」，不立寺、不设像。","波罗奈",83.01,25.28,
  "The wandering weaver","He leaves household life to sing and weave, owning neither temple nor image.")
b("卡比尔",1518,"卒于马格哈尔","死于马格哈尔，印度教与穆斯林争其尸，传亦以花为验，两教各立一墓，至今并存。","马格哈尔",83.0,26.3,
  "Two tombs at Maghar","Hindu and Muslim followers each raise a tomb, and both stand today.")
print("names",len(B),"entries",sum(len(v) for v in B.values()))
json.dump(B,open(p,"w",encoding="utf-8"),ensure_ascii=False,separators=(",",":"))
