# -*- coding: utf-8 -*-
import json
P=json.load(open("data/persons.json",encoding="utf-8"))
have={p["zh"] for p in P}; N=[]
S={"谢赫·萨利姆·奇什蒂":"阿格拉","努尔·贾汉":"阿格拉","罗萨娜拉·贝古姆":"德里",
"阿卜杜勒·哈米德·拉霍里":"拉合尔","尼扎姆丁·艾哈迈德":"阿格拉","穆罕默德·萨利赫·坎布":"拉合尔",
"钱达尔·巴恩":"德里","恰卡姆巴尔":"巴达米","库马拉维耶萨":"巴达米","拉克什米纳特·辛哈":"迦尔哈通",
"鲁德拉·辛哈":"迦尔哈通","班达·巴哈杜尔":"拉合尔","特格·巴哈杜尔":"拉合尔","沙胡·马哈拉吉":"浦那",
"拉古吉·邦斯拉":"浦那","卡纳吉·安格雷":"孟买","斯瓦蒂·蒂鲁纳尔":"特里凡得琅","拉尼·拉克什米拜":"勒克瑙",
"比尔萨·蒙达":"波罗奈","西杜·卡努":"加尔各答","沙·阿卜杜勒·拉蒂夫·比泰":"卡拉奇","萨查尔·萨马斯特":"卡拉奇",
"瓦里斯·沙":"拉合尔","布拉·沙":"拉合尔","米安·穆罕默德·巴克什":"拉合尔","巴巴·法里德":"拉合尔",
"费兹·艾哈迈德·费兹":"拉合尔","萨达特·哈桑·曼托":"孟买","阿姆丽塔·普里塔姆":"拉合尔","库拉特·海德尔":"德里",
"沙·贾汉":"阿格拉","维迪亚拉尼亚":"毗奢耶那伽罗","波塔纳":"海得拉巴","纳纳亚":"海得拉巴",
"图恩查图·埃朱塔昌":"科钦","拉尔·德德":"斯利那加"}
def a(s,zh,en,y,role,note,note_en):
    if zh in have: print("dup",zh); return
    have.add(zh)
    N.append({"s":s,"zh":zh,"en":en,"y":y,"role":role,"note":note,"note_en":note_en,"alias":[],"site":S.get(zh,"")})

a("sultanate","谢赫·萨利姆·奇什蒂","Shaikh Salim Chishti",[1478,1572],"苏菲","奇什蒂派长老，居法塔赫布尔之洞，预言阿克巴得子，其子即贾汉吉尔，以陵傍其庐。","A Chishti shaikh whose prophecy of an heir led Akbar to name the prince after him and build Fatehpur Sikri.")
a("mughal","努尔·贾汉","Nur Jahan",[1577,1645],"皇后","贾汉吉尔之皇后，掌印与敕令，行丝与香料之贸，善诗与园艺，为帝国实权者。","Jahangir's queen held the seal and the decrees, ran the indigo and spice trade, and wrote verse.")
a("mughal","罗萨娜拉·贝古姆","Roshanara Begum",[1617,1671],"公主","奥朗则布之妹，助其夺位，掌宫政，营花园与市集，其陵在德里。","Aurangzeb's sister helped him to the throne, ran the household, and built the garden and bazaar at Delhi.")
a("mughal","阿卜杜勒·哈米德·拉霍里","Abdul Hamid Lahori",[1600,1659],"史家","撰《帕德沙本纪》，记沙贾汗一朝，泰姬陵之建与其费皆载。","His court chronicle of Shah Jahan records the building of the Taj and its cost.")
a("mughal","尼扎姆丁·艾哈迈德","Nizamuddin Ahmad",[1550,1621],"史家","撰《阿克巴史纲》，以编年记 16 世纪印度，为莫卧儿三大史书之一。","His chronicle of Akbar's reign is one of the three great Mughal histories.")
a("mughal","穆罕默德·萨利赫·坎布","Muhammad Salih Kamboh",[1580,1650],"史家","撰《沙贾汗本纪》，以波斯文与诗体并记，为泰姬陵与德里红堡之要证。","His life of Shah Jahan, in prose and verse, is a key record of the Taj and the Red Fort.")
a("sultanate","钱达尔·巴恩","Chandar Bhan",[1600,1670],"史家","撰《沙贾汗传》与《诸王纪》，以波斯文记莫卧儿宫廷与德干之役。","His Persian histories of Shah Jahan and the kings record the court and the Deccan wars.")
a("chola","恰卡姆巴尔","Chakambyar",[1150,1200],"诗人","卡纳达语「瓦查纳」诗人，写「身即神庙」与劳作之敬，为林伽派「三圣」之一。","A Kannada vachana poet of the body as temple and work as worship, one of the three Lingayat saints.")
a("chola","库马拉维耶萨","Kumara Vyasa",[1400,1450],"诗人","以卡纳达语重写《摩诃婆罗多》，号《卡纳达婆罗多》，句法雄健，为卡纳达文学之柱。","His Kannada Mahabharata, in strong plain verse, is a pillar of Kannada letters.")
a("sultanate","拉克什米纳特·辛哈","Lakshminath Singha",[1470,1540],"阿豪姆王","阿豪姆王，行「帕伊克」役制，编《阿豪姆本纪》，以水军守布拉马普特拉。","An Ahom king who set the corvée system and kept a river fleet on the Brahmaputra.")
a("mughal","鲁德拉·辛哈","Rudra Singha",[1670,1714],"阿豪姆王","阿豪姆王，与莫卧儿战于萨拉伊加特，其水军以窄河破大舰。","His fleet beat the Mughal flotilla in the narrows at Saraighat.")
a("maratha","特格·巴哈杜尔","Tegh Bahadur",[1621,1675],"锡克古鲁","第九代锡克古鲁，因拒改宗被莫卧儿斩于德里，其子即戈宾德·辛格。","The ninth Sikh guru, beheaded at Delhi for refusing to convert; his son was Gobind Singh.")
a("maratha","班达·巴哈杜尔","Banda Bahadur",[1670,1716],"锡克统帅","锡克军之首，取锡尔欣德，立「锡克国」之号，后于德里被处死。","He led the Sikh army, took Sirhind and struck coins in the Sikh name, and was executed at Delhi.")
a("maratha","沙胡·马哈拉吉","Shahu Maharaj",[1682,1749],"马拉塔王","希瓦吉之孙，释于莫卧儿，归国为马拉塔之王，任帕什瓦主政，开「联邦」之局。","Shivaji's grandson, released by the Mughals, ruled the Marathas and let the Peshwas govern.")
a("maratha","拉古吉·邦斯拉","Raghuji Bhonsla",[1695,1755],"马拉塔领主","那格浦尔之主，东征孟加拉与奥里萨，行「 chauth 」之税，为马拉塔东翼。","The ruler of Nagpur raided Bengal and Orissa and levied chauth, the eastern wing of the Marathas.")
a("maratha","卡纳吉·安格雷","Kanhoji Angre",[1669,1729],"海军统帅","马拉塔海军之首，以「加布拉」小船抗英、葡、荷诸舰，控西海岸。","Head of the Maratha navy, his grabs fought English, Portuguese and Dutch ships off the west coast.")
a("raj","斯瓦蒂·蒂鲁纳尔","Swathi Thirunal",[1813,1846],"土邦王与作曲家","特拉凡科之王，以马拉雅拉姆与泰米尔语作「克里提」曲数百，兼通梵语与英语。","The ruler of Travancore composed hundreds of kritis in Malayalam and Tamil, and knew Sanskrit and English.")
a("raj","拉尼·拉克什米拜","Rani Lakshmibai",[1828,1858],"女王","占西女王，1857 年起义之象征，亲率骑兵战于瓜利尔，死于阵。","The queen of Jhansi, a symbol of 1857, rode with her cavalry at Gwalior and died in the field.")
a("raj","比尔萨·蒙达","Birsa Munda",[1875,1900],"部落领袖","蒙达族先知，以「乌尔吉利」之教聚众抗租，为部落土地权之首义，死于狱。","A Munda prophet who gathered his people against the land revenue and died in prison.")
a("raj","西杜·卡努","Sidhu Kanu",[1900,1936],"部落领袖","桑塔尔族首领，1936 年立「桑塔尔之邦」，抗税与劳工贩运，死于狱。","A Santal leader who claimed a separate Santal state against taxes and labour traffic.")
a("maratha","沙·阿卜杜勒·拉蒂夫·比泰","Shah Abdul Latif Bhittai",[1689,1752],"信德诗人","以信德语《沙·乔·里萨洛》集诸传说，句法简净，为信德文学之首。","His Sindhi verses gather the tales of the region and stand at the head of Sindhi letters.")
a("maratha","萨查尔·萨马斯特","Sachal Sarmast",[1739,1827],"信德诗人","以信德语写「不二」之爱与神，其诗七种语言并用，为信德苏菲之冠。","His Sindhi verse on love and union mixes seven languages and crowns Sindhi Sufi poetry.")
a("maratha","瓦里斯·沙","Waris Shah",[1707,1790],"旁遮普诗人","以旁遮普语重写《希尔与兰贾》，句法缠绵，为旁遮普文学之最。","His Punjabi retelling of Hir and Ranjha is the summit of Punjabi letters.")
a("maratha","布拉·沙","Bulleh Shah",[1680,1758],"旁遮普诗人","以旁遮普语「卡菲」写「我是谁」之问，反教条与种姓，其歌至今传唱。","His Punjabi kafis ask who I am, against dogma and caste, and are still sung.")
a("maratha","米安·穆罕默德·巴克什","Mian Muhammad Bakhsh",[1830,1907],"旁遮普诗人","以旁遮普语写《萨伊夫·乌尔·穆卢克》，为旁遮普长篇叙事诗之殿。","His long Punjabi romance is the last great narrative poem of the language.")
a("sultanate","巴巴·法里德","Baba Farid",[1173,1266],"苏菲诗人","奇什蒂派长老，以旁遮普语双行诗写苦行与神爱，为旁遮普诗之祖，其诗入锡克经典。","A Chishti shaikh whose Punjabi couplets on austerity and love began Punjabi poetry.")
a("raj","费兹·艾哈迈德·费兹","Faiz Ahmed Faiz",[1911,1984],"乌尔都诗人","以「进步作家」之列写狱与流亡，句法柔缓，为现代乌尔都诗之首。","A progressive poet of prison and exile, his soft lines lead modern Urdu verse.")
a("raj","萨达特·哈桑·曼托","Saadat Hasan Manto",[1912,1955],"小说家","以短篇写分治之暴与市井之欲，句法冷峻，为乌尔都短篇之极。","His short stories on partition violence and city desire are the height of the Urdu story.")
a("raj","阿姆丽塔·普里塔姆","Amrita Pritam",[1919,2005],"女诗人","以旁遮普语《今日致瓦里斯·沙》写分治之痛，为旁遮普最著名之女诗人。","Her Punjabi address to Waris Shah on partition made her the language's most famous woman poet.")
a("raj","库拉特·海德尔","Qurratulain Hyder",[1927,2007],"小说家","以乌尔都语《火之河》写两千年的印度，时空交错，为现代乌尔都小说之冠。","Her Urdu novel River of Fire spans two thousand years in crossing time.")
a("mughal","沙·贾汉","Shah Jahan",[1592,1666],"皇帝","建泰姬陵、德里红堡与贾玛寺，行「黄金时代」之号，后为子所囚于阿格拉堡。","He built the Taj, the Red Fort and the Jama Masjid, and was imprisoned by his son at Agra.")
a("sultanate","维迪亚拉尼亚","Vidyaranya",[1296,1386],"导师","商羯罗派之僧，为哈里哈拉与布卡之师，助立毗奢耶那伽罗，著《 Panchadashi 》。","A Shankara monk, teacher of Harihara and Bukka, who helped found Vijayanagara.")
a("sultanate","波塔纳","Pothana",[1405,1450],"泰卢固诗人","以泰卢固语译《薄伽梵往世书》，号《 Bhagavatam 》，为泰卢固文学之最。","His Telugu Bhagavata is the best-loved book of Telugu literature.")
a("chola","纳纳亚","Nannaya",[1022,1063],"泰卢固诗人","拉贾拉贾·纳伦德拉之廷臣，以泰卢固语重写《摩诃婆罗多》前二篇，为泰卢固文之始。","A court poet of Rajaraja Narendra, he began the Telugu Mahabharata and the language's literature.")
a("sultanate","图恩查图·埃朱塔昌","Thunchaththu Ezhuthachan",[1495,1575],"马拉雅拉姆诗人","以马拉雅拉姆语重写《罗摩衍那》与《摩诃婆罗多》，定「基利帕图」诗体，为马拉雅拉姆语之父。","He retold the epics in Malayalam and fixed its verse form, and is called the father of the language.")
a("sultanate","拉尔·德德","Lal Ded",[1320,1392],"女圣者","克什米尔「瓦克」诗之祖，以克什米尔语写「湿婆与我无二」，为克什米尔虔信之始。","Her Kashmiri vakhs on the self and Shiva began the devotional poetry of Kashmir.")
json.dump(P+N,open("data/persons.json","w",encoding="utf-8"),ensure_ascii=False,separators=(",",":"))
print("add",len(N),"total",len(P+N))
