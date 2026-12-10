# -*- coding: utf-8 -*-
import json
P=json.load(open('data/persons.json',encoding='utf-8'))
B=json.load(open('data/person-bio.json',encoding='utf-8'))
zh={p['zh'] for p in P}; en={p['en'].lower() for p in P}
NEW=[
("harsha","罗阇室利","Rajyashri",590,650,"王女","曲女城",
 "曷利沙之妹，嫁摩腊婆王，夫死城破，被囚于毗底沙；兄破敌救之，她遂出家，为佛教施主。",
 "Sister of Harsha, married to the Maukhari king; widowed and imprisoned at Vidisha when the city fell, freed by her brother, and afterwards a Buddhist patron.",
 False,[(605,"城破","摩腊婆与设赏迦合兵杀其夫，她自焚未遂，被拘于毗底沙地牢，日给一食。",
   "毗底沙",77.80,23.52,"The city falls","The Malwa king and Shashanka join, her husband is killed, and she is held in a cell at Vidisha with one meal a day."),
  (620,"出家与施","兄救出后她削发居僧寺，以王族之资施灯油与药，铭文记其舍宅为寺。",
   "曲女城",79.92,27.05,"Going forth and giving","Once freed she shaves her head and lives in a convent, giving oil and medicine from her own estate; a grant records her house turned to a monastery.")]),
("harsha","王玄策","Wang Xuance",600,670,"使节","曲女城",
 "唐使，六四七年至天竺，遇阿罗那顺夺贡物，遂借吐蕃、泥婆罗兵破其城，俘王归长安。",
 "Tang envoy who reached India in 647, was robbed of his tribute by Arunasva, borrowed Tibetan and Nepalese troops, stormed his city and carried the king back to Chang'an.",
 False,[(646,"贡物被夺","自吐蕃入天竺，至曲女城而戒日王已死，阿罗那顺发兵劫其使团，从者多死。",
   "曲女城",79.92,27.05,"The tribute taken","He comes from Tibet to Kanyakubja and finds Harsha dead; Arunasva falls on the mission and most of the escort is killed."),
  (648,"借兵复城","走吐蕃与泥婆罗，借兵八千，围城二月而破，俘阿罗那顺与妃属，献于长安。",
   "曲女城",79.92,27.05,"Borrowing an army","He rides to Tibet and Nepal, borrows eight thousand men, besieges the city two months and takes it, sending the king and his household to Chang'an.")]),
("harsha","阿罗那顺","Arunasva",610,670,"王","曲女城",
 "曷利沙死后据曲女城，夺唐使贡物，兵败于王玄策所借吐蕃兵，被俘送长安。",
 "He holds Kanyakubja after Harsha's death, seizes the Tang tribute, is beaten by Wang Xuance's borrowed troops and sent captive to Chang'an.",
 False,[(646,"据城","曷利沙死后王位虚，他据曲女城，逐戒日旧臣，改其号令。",
   "曲女城",79.92,27.05,"Taking the city","With Harsha dead and the throne empty he holds Kanyakubja, drives out the old ministers and issues orders in his own name."),
  (648,"被俘","城破于围两月之后，他与妃属并执；唐史记其献俘于长安，此后不复见。",
   "曲女城",79.92,27.05,"Taken","The city falls after two months and he is taken with his household; the Tang record has him presented at court and nothing after.")]),
("harsha","婆什迦罗一世","Bhaskara I",600,680,"天文学家","乌贾因",
 "七世纪天文学家，注《阿耶波多历数书》，以分数表速算日行，用「」式记数，且见于其例。",
 "Seventh-century astronomer who wrote the earliest commentary on Aryabhata, gave the daily motion in fractions and used a place-value notation with a small circle for zero.",
 False,[(629,"作注","于乌贾因观星，成《阿耶波多注》，以三段法算日月食，定长短月之数。",
   "乌贾因",75.78,23.18,"Writing the commentary","He observes at Ujjain and writes the Aryabhatiya commentary, computing eclipses by the rule of three and fixing the lengths of months."),
  (650,"分数与日行","所记日行以分数相除，一步可得；后世南印历家多沿其法而少改。",
   "乌贾因",75.78,23.18,"Fractions and the sun's pace","The daily motion is put as a fraction and reached in one step; southern astronomers follow him with little change.")]),
("harsha","地婆诃罗","Divakara",610,690,"译经僧","那烂陀",
 "中天竺僧，六五九年入唐，与道成等译《华严》支分与密典，后卒于洛阳。",
 "A monk of central India who came to Tang China in 659 and translated parts of the Avatamsaka and esoteric texts, dying at Luoyang.",
 False,[(650,"那烂陀的学","在那烂陀从戒贤学，兼通经量，抄经至百卷，为入唐备。",
   "那烂陀",85.44,25.14,"Study at Nalanda","He studies under Silabhadra, learns the logic of the texts, and copies a hundred rolls in preparation for China."),
  (670,"洛阳译场","至洛阳，与道成、薄尘等同译，所出十余部；后卒于翻经院，塔在龙门之南。",
   "曲女城",79.92,27.05,"The Luoyang bureau","At Luoyang he translates with Dao-cheng and others, a dozen works; he dies at the bureau and his stupa stands south of Longmen.")]),
("harsha","摩诃菩提寺的灯户","Lamp-keepers of Bodh Gaya",600,700,"寺户","菩提伽耶",
 "守菩提树与塔院灯火的世袭寺户，日添酥油两次，雨季以油布护灯；施主名录刻于石栏。",
 "Hereditary servants who keep the lamps at the Bodhi tree and the tower, filling them twice a day and roofing them with oilcloth in the rains; donors' names are cut on the railing.",
 True,[(640,"日课","晨昏两次添油，灯芯以棉线手搓，火自长明，遇风则以瓦罩护。",
   "菩提伽耶",84.99,24.70,"The daily round","Oil twice a day, wicks twisted from cotton, the flame never out, a tile hood against the wind."),
  (690,"施主之名","石栏刻施主名二百余，来自摩揭陀、室利佛逝与长安；灯户据册领油，册由寺主掌。",
   "菩提伽耶",84.99,24.70,"Names of donors","More than two hundred names are cut on the railing, from Magadha, Srivijaya and Chang'an; oil is drawn by the register the abbot keeps.")]),
("tripartite","那罗衍那波罗","Narayanapala",850,920,"王","华氏城",
 "波罗王朝中期之主，在位时重修摩诃菩提寺，与波罗提诃罗、罗湿陀罗拘陀三方角力。",
 "A middle Pala king who restores the Mahabodhi temple and holds his own in the three-cornered contest with the Pratiharas and Rashtrakutas.",
 False,[(880,"修寺","施金重修摩诃菩提寺塔，镌铭于石，记工匠百人、历时六年。",
   "菩提伽耶",84.99,24.70,"Restoring the temple","Gold given to rebuild the tower of Mahabodhi, a stone record naming a hundred craftsmen and six years' work."),
  (900,"三方的边","与波罗提诃罗争恒河上游，与罗湿陀罗拘陀争摩揭陀，边界数徙，终以婚盟定。",
   "华氏城",85.13,25.60,"A three-sided border","He fights the Pratiharas for the upper Ganges and the Rashtrakutas for Magadha; the line shifts, then a marriage settles it.")]),
("tripartite","因陀罗三世","Indra III",880,930,"王","埃洛拉",
 "罗湿陀罗拘陀之主，九一五年南下破曲女城，取波罗提诃罗之都，德干与北印之势自此倒转。",
 "Rashtrakuta king who marched south in 915, broke Kanyakubja and took the Pratihara capital, turning the balance between the Deccan and the north.",
 False,[(915,"破曲女城","以象军渡纳尔默达河，夜袭王城，焚其宫室，掠而归，不留戍。",
   "曲女城",79.92,27.05,"Breaking Kanyakubja","Elephants cross the Narmada and the capital is stormed at night, its palaces burned; he takes the plunder and keeps no garrison."),
  (925,"埃洛拉的祠","以战利施于埃洛拉，凿新窟一层，刻其南征之图，为德干王功业之记。",
   "埃洛拉",75.18,20.03,"A gift at Ellora","Spoils go to Ellora where a new storey is cut, with his southern march carved on the wall.")]),
("tripartite","帕兰塔卡一世","Parantaka I",907,955,"王","坦贾武尔",
 "朱罗中兴之主，取马杜赖、败潘地亚，铸金币行于锡兰；晚年败于罗湿陀罗拘陀，子被俘。",
 "Chola king who revives the line, takes Madurai, defeats the Pandyas and strikes gold for Ceylon; late in life he loses to the Rashtrakutas and his son is taken.",
 False,[(920,"取马杜赖","以象军南下，破潘地亚都城，取王冠与库藏，另立降王守之。",
   "马杜赖",78.12,9.93,"Taking Madurai","Elephants go south, the Pandya capital falls, its crown and treasury are taken and a subject king set over it."),
  (949,"坦贾武尔的金","所铸金币一面为虎纹，一面为朱罗之弓，通行于锡兰与室利佛逝的港市。",
   "坦贾武尔",79.14,10.78,"Gold at Thanjavur","Coins with a tiger on one face and the Chola bow on the other pass through Ceylonese and Srivijayan ports.")]),
("tripartite","纳曼迪瓦","Nammalvar",800,870,"诗人","阿拉格",
 "泰米尔阿尔瓦一派的圣者，其颂集《圣言》一千余首，以爱的口吻对毗湿奴说话，南印寺院至今唱之。",
 "Saint of the Tamil Alvar poets; his Thousand Songs speak to Vishnu in the voice of love and are still sung in southern temples.",
 False,[(840,"树下","于阿拉格寺旁的橄榄树下静坐十六年，不语不动，后以歌代言，弟子录之。",
   "阿拉格",78.68,9.82,"Under the tree","Sixteen years of silence under a tamarind by the temple at Alagar; then he speaks in song and a pupil writes it down."),
  (860,"圣言","千余首分十组，末组以「我何所有，惟此身可献」为骨，后世注家数十。",
   "阿拉格",78.68,9.82,"The Thousand","A thousand and more songs in ten groups, the last turning on the offering of the body; dozens of commentators follow.")]),
]
add_p=0;add_b=0
for s,z,e,y0,y1,role,site,note,note_en,anon,bios in NEW:
    assert z not in zh, z; assert e.lower() not in en, e
    zh.add(z); en.add(e.lower())
    P.append(dict(s=s,zh=z,en=e,y=[y0,y1],role=role,note=note,note_en=note_en,anon=anon,site=site))
    rows=[]
    for (y,hz2,tz,st,lon,lat,hze,tze) in bios:
        assert 60<=lon<=98 and 5<=lat<=37,(z,lon,lat)
        rows.append(dict(y=y,hz=hz2,tz=tz,site=st,lon=lon,lat=lat,hz_en=hze,tz_en=tze))
    B[z]=rows; add_p+=1; add_b+=len(rows)
json.dump(P,open('data/persons.json','w',encoding='utf-8'),ensure_ascii=False,indent=1)
json.dump(B,open('data/person-bio.json','w',encoding='utf-8'),ensure_ascii=False,indent=1)
print('persons',len(P),'bios',sum(len(v) for v in B.values()),'added',add_p,add_b)
