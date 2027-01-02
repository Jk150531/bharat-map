# -*- coding: utf-8 -*-
import json
p="/home/user/Doubao/chats/38459493251114242/bharat-site/data/person-bio.json"
B=json.load(open(p,encoding="utf-8"))
def b(n,y,hz,tz,site,lon,lat,hze,tze):
    B.setdefault(n,[]).append({"y":y,"hz":hz,"tz":tz,"site":site,"lon":lon,"lat":lat,"hz_en":hze,"tz_en":tze})

b("南印商队",-200,"车载胡椒与珠","牛车自阿马拉瓦蒂南行，载胡椒、棉布、红玉髓，换回象牙与金，商队之路线后世犹存。","阿马拉瓦蒂",80.37,16.51,
  "Pepper on the road","Ox carts carry pepper, cloth and carnelian south, and return with ivory and gold.")
b("南印商队",-150,"渡海至楞伽","自东南诸港渡海，与楞伽、东南亚通商，印度之布与珠入南洋，香料西出红海。","阿马拉瓦蒂",80.37,16.51,
  "Across to Lanka","Ports on the east coast trade with the island and Southeast Asia.")
b("哈提贡帕铭文匠",-200,"刻王后之诏","以羯陵伽俗语刻于象洞崖壁，记王后之施与、田界与水法，为南印早期铭文之要。","哈提贡帕",85.85,20.25,
  "The queen's edict","Inscriptions in the Kalinga tongue record her gifts, fields and water rights.")
b("哈提贡帕铭文匠",-200,"凿象为门","于崖上凿象群，为窟门之饰，象身圆浑，承孔雀柱头之艺而南传。","哈提贡帕",85.85,20.25,
  "Elephants cut in the rock","A frieze of elephants over the cave door carries Mauryan carving southward.")
b("巴尔胡特塔门匠",-150,"刻本生故事","于塔之栏楯刻佛本生与礼佛之景，以符号代人形，为印度叙事浮雕之早例。","巴尔胡特",81.28,24.99,
  "Jataka scenes in stone","Birth stories and worship carved on the railing, the Buddha shown by signs alone.")
b("巴尔胡特塔门匠",-140,"刻铭留名","栏楯上有施主与匠人之名，象牙匠、石匠并列，为印度最早一批留名的工匠。","巴尔胡特",81.28,24.99,
  "Names on the railing","Donors and craftsmen sign the stone, some of the first artisans known by name.")
b("桑奇大塔扩建者",-150,"以石易木","巽伽之世，木栏改为石栏，塔身加砖、覆石，桑奇之形自此定，历二千年不倒。","桑奇",77.74,23.48,
  "Timber into stone","Under the Shungas the wooden railing becomes stone and the great stupa takes its final form.")
b("桑奇大塔扩建者",-100,"四门立","四座塔门依次立起，刻本生、刻象、刻药叉女，为印度石雕最完整之群。","桑奇",77.74,23.48,
  "Four gateways","Four carved gateways rise in turn, the finest surviving group of early Indian sculpture.")
b("婆罗堕遮·密多罗",-150,"为巽伽之将，弑王","传其刺杀普士亚密多罗，自立为巽伽之王，或说为宫廷之乱，史家存疑。","华氏城",85.14,25.6,
  "The general who killed","He is said to have murdered Pushyamitra and taken the throne, an act the sources dispute.")
b("婆罗堕遮·密多罗",-140,"北印之乱","其世北印分裂，希腊-巴克特里亚人南下，摩揭陀之威望不复孔雀之旧。","华氏城",85.14,25.6,
  "The north divides","Indo-Greek incursions follow, and Magadha's prestige shrinks from Mauryan scale.")
b("维达尔巴的婆罗门商人",-100,"贩盐与布","维达尔巴（今贝拉尔）之婆罗门兼营商贩，以盐、布、铁易马与珠，佛典多记其富。","维达尔巴",77.0,20.5,
  "Salt and cloth","Brahmins of Vidarbha trade salt, cloth and iron for horses and beads.")
b("维达尔巴的婆罗门商人",-80,"布施僧园","以商利施僧园、凿水井，商人渐为佛教与耆那教之主要外护，寺院赖之而兴。","维达尔巴",77.0,20.5,
  "Merchants endow the monasteries","Trade profits build monasteries and wells; merchants become the chief patrons.")
b("马图拉佛像匠",150,"以红砂岩造像","马图拉之匠以当地红砂岩造佛像，肉髻、通肩之衣薄如湿，与犍陀罗之衣纹并立为两大流派。","马图拉",77.67,27.49,
  "Red sandstone Buddhas","Local mottled sandstone, a thin clinging robe: the Indian counterpart to Gandhara.")
b("马图拉佛像匠",170,"刻 Jain 与佛并坐","同一作坊造佛、造耆那、造药叉，题记留施主名，可见宗教市场之共存。","马图拉",77.67,27.49,
  "One workshop, many faiths","Buddhas, Jinas and yakshas leave the same yard, with donors' names on the bases.")
b("犍陀罗佛像匠",150,"取希腊之式","以灰片岩造像，深目高鼻、衣褶如水，受希腊罗马之影响，后世称之为「希腊式佛像」。","塔克西拉",72.83,33.75,
  "Greek manners in stone","Grey schist, deep eyes and flowing folds, the Buddha in Hellenistic dress.")
b("犍陀罗佛像匠",200,"作坊传至中亚","其式沿丝路东传，至龟兹、敦煌，佛像之衣纹与面容自此分两路入中国。","塔克西拉",72.83,33.75,
  "The style goes east","The Gandharan manner travels the Silk Road into Central Asia and China.")
b("索格底亚纳商队",200,"自粟特至塔克西拉","粟特商人携银器、玻璃、毛毯至犍陀罗，换布、香料与佛物，贵霜之市为丝路之枢。","塔克西拉",72.83,33.75,
  "Sogdians at Taxila","Silver, glass and wool arrive from Sogdiana; Kushan markets become the hinge of the Silk Road.")
b("索格底亚纳商队",230,"立货栈与祠","于塔克西拉与马图拉设货栈，建祠供火，异乡之商在印度城市中自成聚落。","马图拉",77.67,27.49,
  "Counting houses and shrines","Warehouses and fire temples give foreign merchants their own quarters.")
b("希腊-巴克特里亚钱币匠",150,"铸王像于钱","钱面刻王半身像，背面刻希腊神，铭文希腊与佉卢并书，为印度最早之「肖像钱」。","塔克西拉",72.83,33.75,
  "Portraits on coin","A royal bust, a Greek god behind, legends in two scripts: India's first portrait coinage.")
b("希腊-巴克特里亚钱币匠",160,"钱入印度之市","其钱成色高、流通广，贵霜之金币承其制，印度钱币自此重图像与铭文。","塔克西拉",72.83,33.75,
  "Coinage that travels","Good silver circulates widely, and Kushan gold inherits the habit of image and legend.")
b("迦腻色伽的御医",130,"随军至白沙瓦","贵霜之医随王帐而行，掌草药、外科与解毒，僧团之医方与之互借。","白沙瓦",71.58,34.01,
  "Physician to the king","Medicine travels with the royal camp: herbs, surgery and antidotes.")
b("迦腻色伽的御医",140,"译医方入梵","天竺医方与希腊医书在此际互译，脉、药、刀之说不分东西，为印度医学之盛。","白沙瓦",71.58,34.01,
  "Medical exchange","Indian and Greek medicine are translated into each other, pulse, drug and knife together.")
b("那烂陀的建立者",450,"立寺于王舍城北","笈多之世，于王舍城北立寺，筑僧房、经院、塔，历代增修，为印度最大之佛学中心。","那烂陀",85.44,25.14,
  "The monastery founded","Cells, halls and stupas rise north of Rajagriha; later kings keep adding to them.")
b("那烂陀的建立者",470,"设门禁与讲席","寺有门吏考问来者，能辩者乃入；讲席分科，因明、戒律、医方、天文并授。","那烂陀",85.44,25.14,
  "Gatekeepers and chairs","Porters examine arriving scholars; chairs are held in logic, discipline, medicine and astronomy.")
b("曷利沙的象军",640,"象阵为城","曷利沙之军以象为城，象背立楼，弓箭手居上，一象当十骑，为北印之主力。","曲女城",79.92,27.05,
  "Elephants as walls","Towers on elephant backs carry archers; one beast stands for ten horsemen.")
b("曷利沙的象军",643,"渡河攻摩诃剌陀","玄奘记其军象二千、骑万、步五万，渡耐秣陀河而不克，南征止于河。","纳西克",73.79,20.0,
  "Across the Narmada","Xuanzang counts two thousand elephants; the southern march stops at the river.")
b("埃罗拉石窟匠",750,"凿山为寺","于玄武岩崖凿佛窟十二、印度教窟十七、耆那窟五，历数代而成，为一山之三教。","埃罗拉",75.18,20.02,
  "A mountain cut into temples","Twelve Buddhist, seventeen Hindu and five Jain caves, several generations of work.")
b("埃罗拉石窟匠",760,"凿凯拉萨之庙","整块山岩自上而下凿出一座庙，含门、廊、塔、象、柱，为印度石造之最。","埃罗拉",75.18,20.02,
  "The Kailasa monolith","A whole temple carved downward from the living rock, court, tower, elephants and all.")
b("巴达米的遮娄其匠师",620,"凿窟于砂岩","于巴达米之崖凿三窟，柱头刻涡卷、天花刻神话，承阿旃陀之余绪而入德干。","巴达米",75.68,15.92,
  "Caves at Badami","Three sandstone caves with scroll capitals and painted ceilings, carrying Ajanta's manner south.")
b("巴达米的遮娄其匠师",640,"立结构之庙","由窟转木构石庙，设廊、塔、柱，为南印「 dravida 」式之前身，艾霍莱、帕塔达卡尔继之。","帕塔达卡尔",75.82,15.95,
  "From cave to built temple","Structural shrines with porch, tower and pillars begin the southern temple form.")
print("names",len(B),"entries",sum(len(v) for v in B.values()))
json.dump(B,open(p,"w",encoding="utf-8"),ensure_ascii=False,separators=(",",":"))
