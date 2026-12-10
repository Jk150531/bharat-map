# -*- coding: utf-8 -*-
import json
P=json.load(open("data/persons.json",encoding="utf-8"))
have={p["zh"] for p in P}; N=[]
SITE={"摩诃毗罗":"吠舍离","阿耆多·翅舍钦婆罗":"王舍城","波拘陀·迦旃延":"王舍城","散惹耶·毗罗梨子":"王舍城",
"末伽梨·拘舍罗":"王舍城","富兰那·迦叶":"王舍城","频毗娑罗":"王舍城","阿阇世":"王舍城","波斯匿王":"舍卫城",
"优陀延王":"憍赏弥","迦毗罗":"迦毗罗卫","迦那陀":"呾叉始罗","阇弥尼":"弥萨罗","跋达罗衍那":"华氏城",
"遮罗迦":"布路沙布逻","妙闻":"波罗奈","阿摩罗·辛哈":"华氏城","迦尔哈纳":"斯利那加","提婆":"建志补罗",
"陈那":"那烂陀","法称":"那烂陀","寂天":"那烂陀","月称":"那烂陀","蚁垤":"阿逾陀","毗耶娑":"象城",
"摩咥里制吒":"秣菟罗","曼达纳·米湿罗":"弥萨罗","商羯罗":"斯林格里","瓦遮斯波提·米湿罗":"弥萨罗",
"僧伽密多":"阿努拉德普勒"}
def a(s,zh,en,y,role,note,note_en):
    if zh in have: print("dup",zh); return
    N.append({"s":s,"zh":zh,"en":en,"y":y,"role":role,"note":note,"note_en":note_en,"alias":[],"site":SITE.get(zh,"")})

a("mahajanapada","摩诃毗罗","Mahavira",[-599,-527],"教主","耆那教第二十四祖，弃王族之居，苦行十二年，立「不害」与「多面观」，与佛同时而教异。","The twenty-fourth Jain tirthankara, he left princely life for twelve years of austerity and taught non-harm and many-sidedness.")
a("mahajanapada","阿耆多·翅舍钦婆罗","Ajita Kesakambala",[-550,-480],"沙门","顺世派之师，主「四大成身，死则散尽」，无他世、无业报，为佛经所记六师之一。","A materialist teacher: the body is four elements, death disperses them, and there is no other world nor fruit of action.")
a("mahajanapada","波拘陀·迦旃延","Pakudha Kaccayana",[-550,-480],"沙门","主「七要素常住」，谓地水火风苦乐命各不相犯，杀者只是刀过空隙。","He held seven elements to be permanent and untouched, so that a blade passes only through the gaps between them.")
a("mahajanapada","散惹耶·毗罗梨子","Sanjaya Belatthiputta",[-550,-480],"沙门","以「不记答」闻，遇问则以两难回避，被称为「鳗鱼之智」；舍利弗、目犍连曾从其学。","He answered by evasion, the eel-wriggle, and Sariputta and Moggallana studied under him before the Buddha.")
a("mahajanapada","末伽梨·拘舍罗","Makkhali Gosala",[-550,-480],"沙门","邪命派之祖，主「一切命定」，谓修与不修同归尽期，其派以裸形苦行为标志。","Founder of the Ajivikas, he taught that all is fixed by fate and effort changes nothing.")
a("mahajanapada","富兰那·迦叶","Purana Kassapa",[-550,-480],"沙门","主「无作无报」，谓杀与施同无果报，为六师中最否定业说者。","He denied action and its fruit alike, the most thorough of the six teachers in rejecting karma.")
a("mahajanapada","摩诃毗罗","Mahavira",[-599,-527],"教主","","")
a("mahajanapada","频毗娑罗","Bimbisara",[-558,-491],"国王","摩揭陀之王，都王舍城，拓河运与铁器，与佛交好，后为子所弑。","King of Magadha at Rajagriha, he opened river trade and iron, befriended the Buddha, and was killed by his son.")
a("mahajanapada","阿阇世","Ajatashatru",[-492,-460],"国王","弑父即位，破跋阇同盟，建华氏城，佛灭后第一结集即在其世。","He killed his father, broke the Vajjian league, built Pataliputra, and the first council met in his reign.")
a("mahajanapada","波斯匿王","Prasenajit",[-560,-480],"国王","憍萨罗之王，都舍卫城，并迦尸，为佛之大护法，祇园精舍即其所施。","King of Koshala at Shravasti, he took Kashi and gave the Jetavana to the Buddha.")
a("mahajanapada","优陀延王","Udayana",[-520,-460],"国王","跋蹉之王，都憍赏弥，与摩揭陀联姻争衡，传说为最早之「维纳」琴手。","King of Vatsa at Kaushambi, he married into Magadha and is remembered as the first vina player.")
a("mahajanapada","迦毗罗","Kapila",[-600,-520],"论师","数论之祖，立「神我」与「自性」二元，二十五谛之说后为《数论颂》所本。","Founder of Samkhya, he set purusha against prakriti in twenty-five categories.")
a("mahajanapada","迦那陀","Kanada",[-600,-520],"论师","胜论之祖，立「极微」与六句义，以原子聚合解释世界，为印度原子论之始。","Founder of Vaisheshika, he built the world from atoms and six categories.")
a("mahajanapada","阇弥尼","Jaimini",[-500,-400],"论师","弥曼差之祖，作《弥曼差经》，专论祭仪之「法」，以「声常」为立论之基。","Founder of Mimamsa, his sutras treat the law of ritual and the eternity of the Vedic word.")
a("mahajanapada","跋达罗衍那","Badarayana",[-400,-300],"论师","作《梵书经》，立「梵」为万有之因，为后世吠檀多诸派共同之典。","His Brahma Sutras make Brahman the cause of all, the common ground of the Vedanta schools.")
a("mahajanapada","妙闻","Sushruta",[-600,-500],"医家","《妙闻集》记三百余种手术与百余器械，鼻成形术与白内障摘除为其绝技。","The Sushruta Samhita lists three hundred operations and a hundred instruments, with rhinoplasty and cataract surgery.")
a("kushan","遮罗迦","Charaka",[100,200],"医家","《遮罗迦集》为印度内科之典，立「三病素」与诊法八要，后为阿拉伯医学所译。","His compendium is the classic of Indian medicine, with the three humours and eight diagnoses, later translated in Baghdad.")
a("gupta","阿摩罗·辛哈","Amarasimha",[500,550],"词典家","编《阿摩罗词典》以诗体分门释词，为梵语最通行之辞典，注家累世不绝。","His versified thesaurus, arranged by topic, became the standard Sanskrit dictionary.")
a("chola","迦尔哈纳","Kalhana",[1148,1150],"史家","著《王河》，以诗体写克什米尔诸王八千年，为印度最接近「史」之著作。","His River of Kings versifies eight thousand years of Kashmir's rulers, the closest India came to history.")
a("kushan","提婆","Aryadeva",[200,250],"论师","龙树之弟子，作《四百论》破诸外道，为中观派第二代，后于建志补罗殉法。","Nagarjuna's pupil wrote the Four Hundred to refute the schools, and died at Kanchipuram.")
a("gupta","陈那","Dignaga",[480,540],"因明师","立「三分」与「九句因」，革新因明，为佛教逻辑之祖，其《集量论》为后世所宗。","He reformed Buddhist logic with three parts of inference and the nine reasons.")
a("harsha","法称","Dharmakirti",[600,660],"因明师","作《释量论》，以「自相」与「共相」分知识之源，为印度逻辑之顶点。","His Commentary on Valid Cognition split knowledge into particular and universal, the height of Indian logic.")
a("harsha","月称","Chandrakirti",[600,650],"论师","中观应成派之祖，以「归谬」破一切立论，注龙树《中论》，为藏传中观之正源。","Founder of the Prasangika, he refuted all theses by consequence and his commentary became Tibet's standard.")
a("tripartite","寂天","Shantideva",[685,763],"论师","那烂陀僧，诵《入菩萨行论》，以「自他相换」立菩提心，为藏传必修之典。","A Nalanda monk, his Guide to the Bodhisattva's Way teaches the exchange of self and other.")
a("maurya","蚁垤","Valmiki",[-400,-200],"诗人","传为《罗摩衍那》作者，以「输洛迦」体写罗摩流放与楞伽之战，为印度史诗之首。","Tradition names him author of the Ramayana, the epic of exile and the war at Lanka.")
a("maurya","毗耶娑","Vyasa",[-400,-200],"诗人","传为《摩诃婆罗多》编者，十万颂写俱卢之野十八日之战，附《薄伽梵歌》。","Tradition makes him the compiler of the Mahabharata, a hundred thousand verses on the war at Kurukshetra.")
a("kushan","摩咥里制吒","Matrceta",[100,200],"诗人","以梵语颂佛，作《一百五十赞》，文辞为印度佛教诗之冠，玄奘称其「莫能加也」。","His hundred and fifty stanzas in praise of the Buddha are the crown of Buddhist Sanskrit verse.")
a("tripartite","曼达纳·米湿罗","Mandana Misra",[800,850],"论师","弥曼差与不二论兼通，与商羯罗辩论七日，后为其弟子，主「行为与知识并重」。","Master of both Mimamsa and Advaita, he debated Shankara for seven days and became his disciple.")
a("tripartite","商羯罗","Shankara",[788,820],"论师","游历四方，立「不二吠檀多」，注《梵书经》，建四大「摩ठ」；卒年仅三十二。","He walked India teaching non-dual Vedanta, commented on the Brahma Sutras and founded four seats.")
a("tripartite","瓦遮斯波提·米湿罗","Vachaspati Mishra",[900,980],"论师","注六派典籍，号「一切宗义之师」，其《有光》注商羯罗，为不二论之要典。","He commented on all six schools and his Light on Shankara became a key Advaita text.")
a("maurya","僧伽密多","Sanghamitta",[-280,-230],"比丘尼","阿育王之女，携菩提树苗渡海至阿努拉德普勒，立比丘尼僧团，为南传佛教之始。","Ashoka's daughter carried a Bodhi sapling to Anuradhapura and founded the order of nuns there.")
json.dump(P+N,open("data/persons.json","w",encoding="utf-8"),ensure_ascii=False,separators=(",",":"))
print("add",len(N),"total",len(P+N))
