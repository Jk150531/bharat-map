# -*- coding: utf-8 -*-
import json,os
root="/home/user/Doubao/chats/38459493251114242/bharat-site/data/"
p=root+"person-bio.json"; B=json.load(open(p,encoding="utf-8"))
def b(n,y,hz,tz,site,lon,lat,hze,tze):
    B.setdefault(n,[]).append({"y":y,"hz":hz,"tz":tz,"site":site,"lon":lon,"lat":lat,"hz_en":hze,"tz_en":tze})

# ---------- 笈多 ----------
b("旃陀罗笈多一世",300,"娶离车之女，结恒河下游","以婚姻结离车族，得吠舍离之地，势力自摩揭陀扩于恒河下游，此为其孙所记之「大国」。","吠舍离",85.13,25.99,
  "Marriage with the Licchavis","Marriage brings the Licchavi lands and the lower Ganga into Gupta hands.")
b("旃陀罗笈多一世",320,"立笈多纪元，铸王后金币","以即位之年为纪元，铸「王与后」型金币，钱面刻二人名，为印度钱币史之名品。","华氏城",85.13,25.60,
  "The king-and-queen coin","He starts an era and strikes a gold type showing the royal couple with both names.")
b("沙摩陀罗笈多",335,"即位，号「众王之主」","以「马祭」与「转轮王」自号，铸「持琴」「杀虎」「马祭」诸式金币，宣示其武功与文治。","华氏城",85.13,25.60,
  "King of kings","He takes the titles of universal ruler and issues coins for the horse rite, the tiger slaying and the lute.")
b("沙摩陀罗笈多",345,"南征十二王，至建志补罗","铭文列其南征所破十二王，至帕拉瓦之都建志补罗，掳而归，然未置郡县，南印诸王仍守其土。","建志补罗",79.70,12.83,
  "The southern campaign","His inscription names twelve kings defeated as far as Kanchipuram, taken and released without annexation.")
b("沙摩陀罗笈多",350,"北并诸国，边界至印度河","铭称其并 Aryavarta 之诸王，西北至印度河，东至孟加拉，笈多之疆自此与贵霜余部相接。","华氏城",85.13,25.60,
  "To the Indus","The inscription claims the annexation of the north as far as the Indus and east to Bengal.")
b("沙摩陀罗笈多",360,"复婆罗门之祭，赐田","以「马祭」复兴婆罗门正统，赐地与金于祭司，梵语文学与庙宇自此大兴。","华氏城",85.13,25.60,
  "Reviving the old rites","He restores the horse sacrifice and endows brahmins with land and gold, opening an age of Sanskrit letters.")
b("旃陀罗笈多二世",375,"以婚姻结那伽与伐迦塔卡","娶那伽之女，嫁女于伐迦塔卡之王，以婚姻连环结德干与中印，为笈多极盛之本。","邬阇衍那",75.79,23.18,
  "Alliance by marriage","He marries a Naga princess and gives his daughter to the Vakatakas, binding the Deccan to Gupta fortunes.")
b("旃陀罗笈多二世",388,"铸「杀狮」「持弓」诸钱","钱币图王猎狮、持弓、坐榻，铭「勇者之王」，为笈多钱币艺术之顶点。","邬阇衍那",75.79,23.18,
  "The lion-slayer coins","Gold types show the king hunting a lion or seated with a bow: the peak of Gupta numismatic art.")
b("旃陀罗笈多二世",400,"法显入其境，记「人民殷乐」","法显记此时中印「无户籍之税，唯耕王地者输地利」，道路安全，商旅不绝。","华氏城",85.13,25.60,
  "A Chinese pilgrim's report","Faxian records light taxation, safe roads and a prosperous countryside under Chandragupta II.")
b("旃陀罗笈多二世",410,"开乌贾因之文苑","传「九宝」之臣集于其庭，迦梨陀娑、阿摩罗辛哈等皆在其列，梵语文学之黄金时代。","邬阇衍那",75.79,23.18,
  "The nine jewels","Legend gathers nine poets and scholars, Kalidasa among them, at his court in Ujjain.")
b("鸠摩罗笈多一世",415,"即位，建那烂陀","于华氏城北建那烂陀寺，集僧千人，后为亚洲最大之学府，玄奘、义净皆至此。","那烂陀",85.44,25.14,
  "Founding Nalanda","He builds the monastery north of the capital; it grows into Asia's largest seat of learning.")
b("鸠摩罗笈多一世",430,"铸「孔雀」「马师」钱","钱面孔雀展尾、马师持鞭，工艺精细，为笈多中期之标准型。","华氏城",85.13,25.60,
  "Peacock and horseman","Gold coins with a spread peacock and a mounted king set the standard of the middle Gupta period.")
b("斯干达笈多",455,"即位，御白匈奴","白匈奴自西北入，斯干达笈多御之，铭称「王以百箭退敌」，然国力自此耗。","奢羯罗",74.53,32.50,
  "Against the Huns","He checks the Hun advance in the north-west, though the war drains the treasury.")
b("斯干达笈多",467,"筑苏达山堤，护田","铭记其修堤蓄水以护农田，笈多之水利在此时尚能维持，其后渐废。","华氏城",85.13,25.60,
  "Repairing the dam","An inscription records a dam rebuilt to protect the fields; the works fail after his reign.")
b("迦梨陀娑",350,"作《沙恭达罗》","七幕剧，写王与净修林女之爱，梵语戏剧之冠，十八世纪译入英文，歌德、席勒皆叹服。","邬阇衍那",75.79,23.18,
  "Shakuntala","A play in seven acts on a king and a forest hermit's daughter; translated in the eighteenth century and admired by Goethe.")
b("迦梨陀娑",360,"作《云使》，百颂传书","写药叉托云传书于妻，以一云之行贯全诗，为梵语「 messenger poem」之祖。","邬阇衍那",75.79,23.18,
  "The cloud messenger","An exile asks a cloud to carry word to his wife; the model of the Sanskrit messenger poem.")
b("迦梨陀娑",370,"作《鸠摩罗出世》","以湿婆与雪山女之婚、鸠摩罗之生为题材，十七章，写爱欲与苦行之争。","邬阇衍那",75.79,23.18,
  "The birth of Kumara","Seventeen cantos on Shiva's marriage and the birth of the war god, between desire and austerity.")
b("迦梨陀娑",380,"作《罗怙世系》","以罗摩之族十九王为线，写王朝之兴替，后世「大诗」体之范本。","邬阇衍那",75.79,23.18,
  "The dynasty of Raghu","Nineteen kings from Raghu's line: the model of the Sanskrit court epic.")
b("阿耶波多",476,"生华氏城，作《历数书》","年二十三作《历数书》，一百二十颂，立「零」之位值、日心说之算、正弦表，为印度数学之始。","华氏城",85.13,25.60,
  "The Aryabhatiya","At twenty-three he writes a hundred and twenty verses on place value, sines and the earth's rotation.")
b("阿耶波多",499,"定岁为三六五・二四六日","其算岁长与今测差不足十分钟，又定地球自转，谓「星之动如舟行，观者不觉」。","华氏城",85.13,25.60,
  "The length of the year","His year is within minutes of the modern value; he also argues that the earth turns.")
b("阿耶波多",510,"算日食月食之因","以影与地影之说解日月食，不用罗睺吞日之神话，为印度天文学之转折。","华氏城",85.13,25.60,
  "Eclipses explained","He explains eclipses by shadow rather than by a demon swallowing the sun.")
b("伐罗诃密希拉",505,"作《五历数集》","集五种旧历，校其异同，为印度历法之总汇，又作《广博》与《占书》。","邬阇衍那",75.79,23.18,
  "The five treatises","He collects five astronomical systems, compares them and writes the great compendium.")
b("伐罗诃密希拉",520,"为笈多王庭之天官","传其为旃陀罗笈多二世之宫臣，掌历与占，其书东传至阿拉伯，八世纪译为阿拉伯文。","邬阇衍那",75.79,23.18,
  "Astronomer to the court","His works travel to Baghdad and are translated into Arabic in the eighth century.")
b("陈那",480,"作《因明正理门论》","立「三支作法」，以宗、因、喻三段论式代五支，印度逻辑学自此一新。","那烂陀",85.44,25.14,
  "The three-part syllogism","Thesis, reason and example replace the older five parts: Indian logic is rebuilt.")
b("陈那",500,"作《集量论》，立「自相」「共相」","以现量与比量为知识之二源，谓唯有「自相」为实，「共相」为分别所造。","那烂陀",85.44,25.14,
  "Perception and inference","Only the unique particular is real; the universal is constructed by thought.")
b("法显",399,"自长安西行，经沙漠入印","年六十五，自长安出，经敦煌、鄯善、于阗，越葱岭而入天竺，历三十余国。","呾叉始罗",72.83,33.75,
  "Crossing the passes","At sixty-five he leaves Chang'an, crosses the desert and the Pamirs, and enters India.")
b("法显",405,"至华氏城，居三年","于华氏城学梵语，得《摩诃僧祇律》，记笈多之政、税、法与人情，为印度史之要证。","华氏城",85.13,25.60,
  "Three years in Pataliputra","He learns Sanskrit and copies monastic law, recording Gupta taxation, law and daily life.")
b("法显",412,"自海道归，著《佛国记》","自多摩梨帝乘商船归，遇风漂流三月，终至青州，著《佛国记》，为印度史之第一手。","加尔各答",88.36,22.57,
  "Home by sea","He sails from Tamralipti, is blown off course for three months and lands in China, writing his record of the journey.")

# ---------- 戒日 ----------
b("婆罗摩笈多",598,"生毗拉马拉，著《婆罗摩笈多历数书》","三十岁成书，立「零之运算法则」：零加数为原数，零乘数为零，正负相减之则，为世界最早之明文。","毗拉马拉",72.20,25.10,
  "Zero as a number","At thirty he sets the rules of zero and of negative quantities, the earliest explicit statement anywhere.")
b("婆罗摩笈多",628,"著《历数书》后半，解二次方程","以「不足—有余」之法解二次方程，又算日月食、行星之位，其书八世纪译入阿拉伯，称「Sindhind」。","毗拉马拉",72.20,25.10,
  "Quadratics and the Sindhind","His methods reach Baghdad and become the Sindhind of Arabic astronomy.")
b("婆罗摩笈多",640,"为戒日王之天官","传其主持王庭之历算，与玄奘同时，其书在印度西部行之数百年。","曲女城",79.92,27.07,
  "Astronomer under Harsha","He leads the royal observatory while Xuanzang is in India; his system holds in western India for centuries.")
b("曷利沙伐弹那",606,"年十六即位，都曲女城","兄为设赏迦所杀，曷利沙年十六即位，誓言复仇，先并邻邦，再图东孟加拉。","曲女城",79.92,27.07,
  "Crowned at sixteen","His brother is killed by Shashanka; at sixteen he takes the throne, swears vengeance and unites the north.")
b("曷利沙",612,"并五印度，号「戒日王」","历六年，并诸国，北至雪山，南至纳尔默达，东至孟加拉，为北印最后之大一统。","曲女城",79.92,27.07,
  "The last northern empire","In six years he unites the north from the Himalaya to the Narmada, the last great power of northern India.")
b("曷利沙",630,"于曲女城见玄奘","玄奘至其庭，王问唐之政教，玄奘记其「戒行精勤，政教宽平」，两人相见数次。","曲女城",79.92,27.07,
  "Meeting Xuanzang","The Chinese pilgrim reaches his court; the king questions him on Tang government and religion.")
b("曷利沙",643,"开曲女城大会，十八日","集十八国之王、僧俗数千，立大乘之帜，玄奘为论主，无人能难，此会为印度宗教史之盛事。","曲女城",79.92,27.07,
  "The assembly of Kanyakubja","Kings and monks gather for eighteen days; Xuanzang defends the Mahayana and none can answer him.")
b("玄奘",629,"私出玉门，西行求法","年二十六，无诏而出玉门，经高昌、龟兹、素叶，越铁门而入北印度，历一百一十国。","呾叉始罗",72.83,33.75,
  "Out of the Jade Gate","At twenty-six he leaves without imperial leave, crosses Central Asia and enters India.")
b("玄奘",630,"入那烂陀，从戒贤学《瑜伽师地论》","居那烂陀五年，从戒贤学唯识，兼学因明、声明、医方，为寺中十大德之一。","那烂陀",85.44,25.14,
  "Five years at Nalanda","He studies Yogacara under Silabhadra and becomes one of the ten great masters of the monastery.")
b("玄奘",641,"赴阿萨姆，见鸠摩罗王","应东印鸠摩罗王之请，至迦摩缕波，王与戒日王争相延请，玄奘为之调停。","迦摩缕波",91.75,26.15,
  "To Kamarupa","Invited east by Kumararaja, he mediates between him and Harsha.")
b("玄奘",643,"曲女城大会为论主","立「真唯识量」，悬于城门，十八日无人能破，戒日王以小象载之游行，尊为「大乘天」。","曲女城",79.92,27.07,
  "Defending the thesis","His argument hangs at the gate for eighteen days unanswered; he is honoured as 'god of the Mahayana'.")
b("玄奘",645,"归长安，译经七十五部","携经五百二十夹、佛像七躯归，居弘福寺、大慈恩寺译经，弟子记其行迹为《大唐西域记》。","长安",108.94,34.34,
  "Return and translation","He brings back five hundred and twenty bundles of texts and translates seventy-five works in Chang'an.")
b("戒贤",529,"生东印，出家那烂陀","三摩咀吒国之王子，出家学唯识，后主那烂陀，为众所宗。","那烂陀",85.44,25.14,
  "Master of Nalanda","A prince of Samatata who becomes the head of Nalanda and the authority on Yogacara.")
b("戒贤",630,"为玄奘讲《瑜伽师地论》","年百余岁，抱病为玄奘三讲，玄奘记其「忍死为师」，为中印学术传承之实录。","那烂陀",85.44,25.14,
  "Teaching through illness","Aged past a hundred, he lectures three times for the Chinese pilgrim despite his pain.")
b("波那",600,"作《戒日王传》","以宫廷散文写曷利沙之生平，八章，为印度现存最早之历史传记。","曲女城",79.92,27.07,
  "The life of Harsha","Eight chapters of court prose on Harsha's career, the earliest surviving Indian biography.")
b("波那",610,"作《迦丹波利》","以爱情与轮回为线，散文与诗相间，为梵语「无韵律诗」之极品，未竟而卒。","曲女城",79.92,27.07,
  "Kadambari","A romance in mixed prose and verse, unfinished at his death and completed by his son.")
b("补罗稽舍二世",610,"即位巴达米，遮娄其极盛","以巴达米为都，西征古吉拉特，东取文吉，南破帕拉瓦，为德干之霸。","巴达米",75.68,15.92,
  "The Chalukya zenith","From Badami he takes Gujarat, Vengi and the Pallava country, the strongest power in the Deccan.")
b("补罗稽舍二世",634,"拒戒日王于纳尔默达","戒日王南下，补罗稽舍二世以象军御之河上，戒日王不得渡，此为其铭文所记之大功。","纳尔默达",75.50,22.00,
  "Holding the Narmada","Harsha's southward march is stopped at the river; his inscription records it as his greatest feat.")
b("补罗稽舍二世",642,"为帕拉瓦所破，巴达米陷","那罗辛哈跋摩一世夜袭巴达米，城破，补罗稽舍二世死，遮娄其暂亡，十二年后其子复国。","巴达米",75.68,15.92,
  "The fall of Badami","The Pallava king storms the capital by night; Pulakeshin dies and the dynasty disappears for twelve years.")
b("设赏迦",590,"据高尔，为孟加拉之王","以高尔为都，东孟加拉之强，与曷利沙之兄相争，杀之，遂成曷利沙之世仇。","高尔",88.20,25.00,
  "The king of Gauda","From Gauda he rules Bengal and kills Harsha's brother, making himself the family's enemy.")
b("设赏迦",600,"毁菩提伽耶之寺","传其毁佛寺、坏菩提树，玄奘记其「不信佛法」，其死后曷利沙并其地。","菩提伽耶",84.99,24.70,
  "Against the Bodhi tree","Tradition has him destroy monasteries and cut the Bodhi tree; his lands pass to Harsha after his death.")
b("鸯输伐摩",595,"为尼泊尔王，嫁女于松赞干布","尼泊尔王，以女尺尊嫁吐蕃松赞干布，又与唐通使，喜马拉雅南麓之小国得周旋于三强之间。","加德满都",85.31,27.72,
  "A marriage to Tibet","The Nepalese king gives his daughter to Songtsen Gampo, balancing between Tang, Tibet and India.")
b("鸯输伐摩",605,"遣使唐，献方物","唐书记其遣使入贡，为尼泊尔与中国通使之始，其国以佛教与工艺著称。","加德满都",85.31,27.72,
  "Envoys to Tang","His missions open the Nepal-China route, carrying Buddhist images and crafts.")
b("义净",671,"自广州泛海，至室利佛逝","年三十七，自广州乘商船南行，至室利佛逝学声明，再西行至耽摩栗底入印。","巨港",104.76,-2.99,
  "By sea to the south","He sails from Guangzhou, studies grammar in Srivijaya, then crosses to Tamralipti.")
b("义净",673,"入那烂陀，学十年","居那烂陀十年，学律与唯识，携梵本四百部归，译《根本说一切有部毗奈耶》。","那烂陀",85.44,25.14,
  "Ten years at Nalanda","He studies discipline and Yogacara for a decade and returns with four hundred texts.")

# ---------- 三强 ----------
b("达摩波罗",770,"即位孟加拉，建波罗王朝","以高尔为基，东并孟加拉，西取摩揭陀，为波罗王朝之开创者。","高尔",88.20,25.00,
  "Founding the Palas","From Gauda he unites Bengal and takes Magadha, beginning four centuries of Pala rule.")
b("达摩波罗",780,"建毗诃罗于那烂陀，护大乘","于那烂陀建大寺，赐五村之赋以养僧，波罗诸王为那烂陀之后盾。","那烂陀",85.44,25.14,
  "Endowing Nalanda","He builds a monastery at Nalanda and grants five villages for its upkeep.")
b("提婆波罗",810,"三征曲女城，暂得其都","以象军北进，两度取曲女城，立己之宗为王，然不能久守，三强拉锯自此始。","曲女城",79.92,27.07,
  "Three marches on Kanyakubja","His elephants take the city twice and lose it again, opening a century of stalemate.")
b("提婆波罗",820,"与室利佛逝通好","以海道与南洋诸国通使，波罗之僧赴苏门答腊学律，海路佛教网络自此成形。","巨港",104.76,-2.99,
  "Across the bay","Missions reach Srivajaya; Palas monks study discipline in Sumatra, binding a maritime Buddhist network.")
b("米希拉波阇",836,"即位，立「火种」之号","名号意为「礼火者」，虽护佛而立婆罗门之礼，可见其两存之策。","蒙吉尔",86.47,25.38,
  "A name for the fire","His title means 'worshipper of fire'; he keeps both Buddhist and Brahminical patronage.")
b("米希拉波阇",850,"与罗湿陀罗拘陀争摩揭陀","与德干之罗湿陀罗拘陀交战，互有胜负，曲女城之争夺因之更乱。","蒙吉尔",86.47,25.38,
  "War with the Rashtrakutas","Campaigns in Magadha end in stalemate and add to the confusion over Kanyakubja.")
b("阿莫加瓦沙",800,"即位，罗湿陀罗拘陀极盛","为罗湿陀罗拘陀之王，都曼尼亚凯塔，北征至曲女城，南并文吉，为德干之强。","曼尼亚凯塔",77.20,17.35,
  "The Rashtrakuta height","From Manyakheta he marches north to Kanyakubja and south into Vengi.")
b("阿莫加瓦沙",815,"用兵十四年，终归失败","其铭文自记北征之败，十四年间屡战屡退，可见三强之均势难以打破。","曼尼亚凯塔",77.20,17.35,
  "Fourteen years of war","His own inscription admits the northern campaign failed; no power could break the balance.")
b("拉利塔迭多",724,"即位迦湿弥罗，建大都城","以「拉利塔迭多城」为新都，修庙、造像、通西域，迦湿弥罗一时为北印文化之枢。","斯利那加",74.80,34.08,
  "A new capital","He builds a new city, temples and roads, making Kashmir a centre of northern culture.")
b("拉利塔迭多",740,"远征孟加拉与摩腊婆","其军越雪山南下，破波罗与曲女城之师，铭文自记「至恒河而还」。","曲女城",79.92,27.07,
  "The southern expedition","His army crosses the mountains and reaches the Ganga, according to his own record.")
b("阿迪·商羯罗",788,"生迦拉迪，八岁出家","生南印迦拉迪之婆罗门家，八岁出家，从 Govinda 学，遍读经论，主张「不二论」。","迦拉迪",76.60,10.60,
  "Born in Kerala","Born in a village on the Malabar coast, he leaves home at eight and studies the Upanishads.")
b("阿迪·商羯罗",800,"作《梵经注》，立不二论","以「梵唯一实」破一切二见，注《梵经》《薄伽梵歌》《奥义书》，为不二论之根本。","迦尸",83.01,25.28,
  "Commentaries on the Brahma Sutras","He argues that brahman alone is real and comments on the three foundations of Vedanta.")
b("阿迪·商羯罗",805,"遍游辩难，立四大僧院","南北游历，与各派辩论，于东西南北立四僧院：斯林格利、普里、德瓦拉卡、巴德里。","普里",85.83,19.81,
  "Four monasteries","He founds houses in the four quarters of India to keep the teaching and its succession.")
b("阿迪·商羯罗",815,"卒于基达，年三十二","传其卒于喜马拉雅之基达，年三十二，著书三百余种，为印度哲学影响最大者之一。","巴德里",79.50,30.73,
  "Death at Kedarnath","He dies in the Himalaya at thirty-two, leaving works that shape Indian philosophy to this day.")
b("安达尔",750,"生于毗湿奴庙，作《圣言》","南印毗湿奴派女诗人，以泰米尔语作《圣言》三十颂，为「阿尔瓦尔」十二人之首。","斯里维利普图尔",77.60,9.60,
  "The Tamil songs","A woman saint of the Vaishnava Alvars, whose thirty hymns open the Tamil devotional canon.")
b("安达尔",780,"嫁于毗湿奴，行「圣婚」","传其以花环自许于神，终入庙中与神合一，南印寺庙之「圣婚」之礼由此。","斯里维利普图尔",77.60,9.60,
  "The sacred marriage","She gives herself to the god and enters the shrine, the model of the temple's marriage rite.")
b("阿毗那婆笈多",950,"作《韵光注》，立「韵」说","克什米尔之美学大师，注《韵光》，谓诗之极致在「暗示之义」，为印度诗学之顶。","斯利那加",74.80,34.08,
  "The theory of suggestion","His commentary argues that poetry's highest power lies in suggested meaning.")
b("阿毗那婆笈多",975,"作《舞论注》，总戏剧之学","以《舞论》为经，注之，兼论音乐、舞、情，为印度表演艺术之总汇。","斯利那加",74.80,34.08,
  "Commenting the Natyashastra","He sums up drama, music and dance in a single commentary.")
b("丹伽",950,"作《诗镜》，立诗之体","以「诗之躯体」为喻，分诗为「本事」「修辞」二支，为印度诗学之教科书。","斯利那加",74.80,34.08,
  "The mirror of poetry","He divides poetry into body and ornament, a handbook for later poets.")
b("丹伽",970,"为波罗王庭之诗人","传其受波罗王之召，主文事，其书行于孟加拉与克什米尔，影响至南印。","蒙吉尔",86.47,25.38,
  "Poet at the Pala court","His handbook circulates from Bengal to Kashmir and south to the Tamil country.")
b("朱罗的阿迭多一世",871,"即位，复高韦里之土","朱罗自七世纪后衰落，阿迭多一世复兴之，取坦贾武尔，为朱罗再兴之始。","坦贾武尔",79.13,10.78,
  "Reviving the Cholas","After two centuries of eclipse he takes Thanjavur and restores Chola power.")
b("朱罗的阿迭多一世",890,"建庙于坦贾武尔","以砖石建湿婆庙，承帕拉瓦之制，为其子罗阇罗阇之石庙之前身。","坦贾武尔",79.13,10.78,
  "The first temple","He builds in brick and stone on the Pallava model, the predecessor of his son's great temple.")

json.dump(B,open(p,"w",encoding="utf-8"),ensure_ascii=False,separators=(",",":"))
print("names",len(B),"entries",sum(len(v) for v in B.values()),"bytes",os.path.getsize(p))
