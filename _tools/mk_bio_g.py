# -*- coding: utf-8 -*-
import json
p="/home/user/Doubao/chats/38459493251114242/bharat-site/data/person-bio.json"
B=json.load(open(p,encoding="utf-8"))
def b(n,y,hz,tz,site,lon,lat,hze,tze):
    B.setdefault(n,[]).append({"y":y,"hz":hz,"tz":tz,"site":site,"lon":lon,"lat":lat,"hz_en":hze,"tz_en":tze})

b("俾路支陶匠",-3200,"以轮制陶，绘黑红之纹","俾路支诸村之陶，轮制薄胎，黑红二色绘水鸟、山羊与几何带，为印度河彩陶之祖型。","努比亚",66.2,28.6,
  "Wheel and two colours","Thin wheel-made ware in black and red, birds and ibex, the ancestor of Indus painted pottery.")
b("俾路支陶匠",-2900,"陶纹入城","城居之后，纹样趋于规整，陶片上的交叉圆与鱼鳞成为后来印章与织物共用的母题。","梅赫尔格尔",67.62,29.38,
  "Patterns enter the city","Village motifs harden into the interlace and scale patterns later shared by seals and cloth.")
b("象牙雕刻匠",-2400,"镂象牙为饰","以铜钻镂象牙，作梳、作针、作小像，与红玉髓珠同出，为城中奢侈之物。","摩亨佐达罗",68.14,27.32,
  "Ivory and the drill","Combs, pins and figurines cut with copper drills, luxuries beside carnelian beads.")
b("象牙雕刻匠",-2300,"货至两河","印度河之象牙与珠饰经波斯湾抵乌尔，王陵中见其物，而不见其匠之名。","洛塔尔",72.25,22.52,
  "Ivory reaching Ur","Indus ivory and beads arrive in Mesopotamia while the craftsman stays anonymous.")
b("运河与堤坝工",-2500,"引水入城","筑石渠、设沉淀池、以闸分水，城中浴池与井皆赖之，水工之技为印度河城市之本。","多拉维拉",70.22,23.89,
  "Water brought to the city","Stone channels, settling tanks and sluices feed baths and wells, the engineering behind the cities.")
b("运河与堤坝工",-2400,"筑坝御洪","于河汊筑土石之坝，束水归槽，护田护城，洪水之年城得不没。","多拉维拉",70.22,23.89,
  "Dams against the flood","Earthen barriers hold the channel and save fields and walls in the flood years.")
b("无名孩童与玩具",-2600,"一只陶车","小陶车、陶哨、骰子出于街巷与垃圾坑，可见城中孩童有玩物，也有课业。","哈拉帕",72.63,30.63,
  "A clay cart","Toy carts, whistles and dice in the streets and middens: children played here.")
b("无名孩童与玩具",-2500,"骰与计数","立方骰面刻一至六，与印章符号并列，或为最早的博戏与算术之具。","摩亨佐达罗",68.14,27.32,
  "Dice and counting","Cubes marked one to six beside seal signs, gaming and arithmetic together.")
b("加亚特里·迦尔吉",-800,"于毗提诃之庭发问","吠陀后期之女哲人，于王庭与众师论「梵」，追问「何者不可说」，为奥义书时代之辩风。","毗提诃",85.9,26.1,
  "Questions at Videha","The woman philosopher presses the assembled teachers on the unspoken ground of being.")
b("加亚特里·迦尔吉",-800,"与婆罗堕遮对辩","传说与婆罗堕遮往复诘难，以「不可穷尽」止辩，后世以她为 woman 求道之典范。","毗提诃",85.9,26.1,
  "The debate with Bharadvaja","Her questioning ends in the admission that the ground cannot be exhausted.")
b("婆罗堕遮",-1000,"传《梨俱吠陀》第六卷","归于其名下的颂诗赞因陀罗、赞火神，父系传承之祭司家族自此以「婆罗堕遮」为氏。","俱卢之野",76.8,29.4,
  "The sixth book","Hymns to Indra and Agni carry his name, and a priestly line takes it for a clan.")
b("婆罗堕遮",-950,"立祭火之规","其族掌火祭与苏摩祭之仪，祭坛之制、咒语之序由家族口传，为吠陀祭祀之骨干。","俱卢之野",76.8,29.4,
  "Keepers of the fire","His house guards the order of the fire and soma rites, passed on by recitation.")
b("铁匠与冶铁者",-1000,"黑铁出于炉","铁矿与木炭并置于陶炉，鼓风以皮囊，铁器渐代铜器，斧、镞、犁皆以铁。","俱卢之野",76.8,29.4,
  "Iron from the furnace","Ore and charcoal in clay furnaces, bellows of hide, and iron replaces bronze.")
b("铁匠与冶铁者",-900,"铁入林，林成田","铁斧伐林、铁犁破土，恒河上游之丛林渐辟为稻田，村落东移。","憍萨罗",81.9,26.8,
  "Iron into the forest","Axes clear the woodland and ploughs break it, and the villages move east.")
b("战车御者",-900,"驾车于阵","双马之车，木轮辐条，御者立前，弓手在后，战车为吠陀诸部之核心武力。","俱卢之野",76.8,29.4,
  "Chariot and charioteer","Two horses, spoked wheels, a driver standing before the archer: the core of Vedic war.")
b("战车御者",-800,"御者之艺入诗","《梨俱吠陀》以御车喻调心，御者之名渐为「引导者」之义，技艺上升为譬喻。","俱卢之野",76.8,29.4,
  "Driving as metaphor","The hymns turn the charioteer into a figure of guidance, craft becoming image.")
b("恒河上游垦殖者",-800,"焚林为田","以火与斧开恒河上游之林，种稻、蓄牛、筑土屋，铁器随之东传。","憍萨罗",81.9,26.8,
  "Slash and burn","Fire and axe open the upper Ganges forest for rice, cattle and mud houses.")
b("恒河上游垦殖者",-700,"村落成邦","聚落渐大，筑垣、设市、立长老，十六国之前身已具，恒河平原自此为印度之重心。","憍萨罗",81.9,26.8,
  "Villages into states","Walls, markets and elders appear, and the Ganges plain becomes the centre of gravity.")
b("切塔克",-500,"为吠舍离之首领","栗呫婆族之长者，主持吠舍离之共和议事，为十六国中少数非王政之邦。","吠舍离",85.13,25.99,
  "Chief of Vaishali","Elder of the Licchavis, he presides over a republic among the kingdoms.")
b("切塔克",-483,"佛陀涅槃后之争","佛灭后，其族与摩揭陀争舍利，得八分之一，归国建塔，为早期佛塔之一。","吠舍离",85.13,25.99,
  "A share of the relics","After the Buddha's death his clan claims a portion of the relics and builds a stupa.")
b("富兰那迦叶",-500,"立「无因」之说","六师外道之一，主张无因无缘、无善恶报，行为不系于果，为沙门思潮之激进一支。","王舍城",85.42,25.03,
  "No cause, no fruit","One of the six teachers: action has no consequence, a radical voice among the wanderers.")
b("富兰那迦叶",-490,"与佛陀对辩","传其于王舍城与佛论道，终不相应；其说虽亡，然可见当时思想之争已极细。","王舍城",85.42,25.03,
  "Debate at Rajagriha","He argues with the Buddha and parts unreconciled; the episode records a crowded field of ideas.")
b("婆蹉衍那",300,"作《爱经》","以梵语散文总论男女、家庭与都市生活，为印度「法·利·欲」三要之一「欲」之经典。","华氏城",85.14,25.6,
  "The Kama Sutra","A Sanskrit manual of love, household and city life, the classic of desire among the three aims.")
b("婆蹉衍那",300,"写城市之日常","书中记乐师、画师、香匠、赌徒与节令游宴，为笈多城市生活之侧影，史家多引之。","华氏城",85.14,25.6,
  "A portrait of the city","Musicians, painters, perfumers and festivals fill its pages, a rare view of urban life.")
b("频头娑罗·迦尸之女",-400,"自迦尸入摩揭陀","频头娑罗之妃，出自迦尸王家，两国以婚姻结盟，迦尸之地渐并于摩揭陀。","王舍城",85.42,25.03,
  "A bride from Kashi","Marriage joins Kashi to Magadha, and the kingdom is quietly absorbed.")
b("频头娑罗·迦尸之女",-380,"为阿阇世之母","生阿阇世，子弑父自立，她居宫中历三代之变，为摩羯陀宫廷之见证者。","王舍城",85.42,25.03,
  "Mother of Ajatashatru","Her son kills his father for the throne, and she lives through three reigns.")
b("摩揭陀大臣瓦萨卡拉",-400,"为频头娑罗之相","掌摩揭陀之政，辅王并吞鸯伽，设官分职，为帝国之前身立行政之基。","王舍城",85.42,25.03,
  "Minister of Magadha","He helps annex Anga and sets up offices, the administration that empire will inherit.")
b("摩揭陀大臣瓦萨卡拉",-380,"事阿阇世","阿阇世弑父，他仍居相位，主持筑城、治河与军需，事二主而不倒。","王舍城",85.42,25.03,
  "Serving the parricide","He stays in office under Ajatashatru, building walls and provisioning armies.")
b("羯陵伽的无名王",-260,"刻诏于崖","阿育王碑称征羯陵伽「捕十五万人，戮十万」，其王名不传，国亡而民存。","羯陵伽",85.8,20.3,
  "The king without a name","Ashoka's edict counts a hundred and fifty thousand taken; the king's name is lost.")
b("羯陵伽的无名王",-250,"战后之国","战后羯陵伽并入孔雀，然其商港与工匠未衰，二百年后复立，为南印一大邦。","羯陵伽",85.8,20.3,
  "After the war","Absorbed into Mauryan rule, its ports and crafts survive to rise again two centuries later.")
b("石柱匠与磨光工",-250,"磨柱如镜","鹿野苑之石柱，单块砂岩，高十余米，柱身磨光可鉴，为孔雀石作之极。","鹿野苑",83.02,25.38,
  "Polished to a mirror","A single sandstone shaft, ground until it shines, the peak of Mauryan stonework.")
b("石柱匠与磨光工",-250,"刻诏于柱","柱头刻狮、刻轮、刻诏，诏文为俗语，令路人可读，工艺与政令合为一体。","鹿野苑",83.02,25.38,
  "Edicts on stone","Lions, wheels and orders in the common tongue, so that any passer-by may read.")
print("names",len(B),"entries",sum(len(v) for v in B.values()))
json.dump(B,open(p,"w",encoding="utf-8"),ensure_ascii=False,separators=(",",":"))
