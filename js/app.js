(function () {
"use strict";
const $ = (s, el) => (el || document).querySelector(s);
const NS = "http://www.w3.org/2000/svg";
const BBOX = [60.0, 4.6, 98.2, 38.8]; // lon0, lat0, lon1, lat1
const VIEW_W = 1400;
const BUILD = /^(localhost|127\.0\.0\.1)$/.test(location.hostname) ? String(Date.now()) : "v1";
const QL = new URLSearchParams(location.search).get("lang");
let LANG = /^(hi|en|zh)$/.test(QL || "") ? QL : (localStorage.getItem("bharat-lang") || "hi");
let DATA = null;              // stages.json
let FIGURES = {};             // figures.json
let PERSONS = [];             // 人物志
let CUR_ST = null, CUR_FRAME = null;
const PEOPLE_WANT = {};       // 已请求过的断代，避免反复触发
let GAZ = [];                 // 地名志
let POLNOTES = {};            // 政权志
let QUOTES = [];              // 文献引文
let VIA = {};                 // 行迹途经点（journey-via.json）
let ROLE_NOTES = {};
const ROLE_HI = {"学者":"विद्वान","国王":"राजा","女王":"रानी","王子":"राजकुमार","统帅":"सेनापति","首相":"मंत्री","大臣":"मंत्री","将军":"सेनानी","王后":"रानी","僧侣":"भिक्षु","女哲人":"दार्शनिक","诗人":"कवि","医师":"वैद्य","使节":"दूत","商贩":"व्यापारी","匠师":"शिल्पी","金匠":"स्वर्णकार","皮匠":"चर्मकार","染工":"रँगरेज़","渔人":"मछुआरा","铁匠":"लोहार","牧人":"चरवाहा","石匠":"संगतराश","农夫":"किसान","陶工":"कुम्हार","织工":"बुनकर","木匠":"बढ़ई","香工":"इत्रकार","盐工":"नमककार","船工":"नाविक","乐师":"गायक","画工":"चित्रकार","学者与诗人":"विद्वान-कवि","求法僧":"धर्मयात्री","政治家":"राजनीतिज्ञ","僧人":"भिक्षु","王":"राजा","将领":"सेनापति","商人":"व्यापारी","工艺":"शिल्पी","工匠":"शिल्पी","改革者":"सुधारक","民族主义者":"राष्ट्रवादी","诗人与圣人":"कवि-संत","陶匠":"कुम्हार","船夫":"नाविक","舞者":"नर्तक","鼓手":"मृदंगवादक","书手":"लेखक","厨人":"रसोइया",
"园丁":"माली","建筑师":"स्थापत्य","士兵":"सैनिक","画师":"चित्रकार","匠":"शिल्पी","吏":"कर्मचारी","商":"व्यापारी",
"苏丹":"सुल्तान","僧":"भिक्षु","工":"श्रमिक","论师":"तार्किक","驿丞":"डाकपाल","电报员":"तार-कर्मी","仓吏":"भंडारी",
"仙人":"ऋषि","小说家":"उपन्यासकार","君王":"राजा","泥陶匠":"कुम्हार","珠串匠":"मनककार","铜锤匠":"ताम्रकार",
"印石匠":"मुद्राकार","砖模匠":"ईंटकार","河渔人":"नदी-मछुआरा","大麦农":"जौ-किसान","纺线女":"कातनेवाली",
"榨苏摩人":"सोम-निष्पीडक","搓绳匠":"रस्सीकार","牧牛人":"ग्वाला","漆绘匠":"रोगन-चित्रकार","拉喜特拉库塔君主":"राष्ट्रकूट शासक","阿育王之子":"अशोक के पुत्र","象夫":"महावत","章西王后":"झाँसी की रानी","孟加拉财政官":"बंगाल का वित्त-अधिकारी","政治家与军人":"राजनीतिज्ञ व सैनिक","琉璃匠":"काँचकार","莫卧儿皇后":"मुग़ल महारानी","诗人与政治家":"कवि व राजनीतिज्ञ","莫卧儿大臣":"मुग़ल मंत्री","观星":"नक्षत्र-वेक्षक","坦贾武尔开国":"तंजावुर के संस्थापक","诗人与将领":"कवि व सेनापति","安达曼起义者":"अंडमान विद्रोही","书吏":"लेखक","祭司":"पुरोहित","法官与语文学者":"न्यायाधीश व भाषाशास्त्री","社会活动家":"सामाजिक कार्यकर्ता","林伽派创始人":"लिंगायत संप्रदाय के संस्थापक","语法":"व्याकरण","文法家与瑜伽师":"वैयाकरण व योगी","操舟":"नाविक","量具":"मापक-यंत्रकार","寺户":"मंदिर-कर्मी","部落领袖":"जनजातीय नेता","伐木匠":"लकड़हारा","园丁之首":"उद्यान-प्रमुख","比哈尔地主":"बिहार का ज़मींदार","曼尼普尔史官":"मणिपुर का इतिहास-लेखक","献蜜人":"मधु-अर्पक","乌尔都作家":"उर्दू लेखक","史官与宰相":"इतिहासकार व मंत्री","佛塔砖匠":"स्तूप-ईंटकार","土邦王与作曲家":"रियासत के राजा व संगीतकार","罗睺罗之母":"राहुल की माता","竹筐匠":"बाँस-टोकरीकार","泰米尔圣人":"तमिल संत","书信吏":"पत्र-कर्मचारी","诗人与文法家":"कवि व वैयाकरण","乌尔都诗人":"उर्दू कवि","铸匠":"ढलाईकार","泰米尔社会运动者":"तमिल सामाजिक कार्यकर्ता","立法":"विधायक","大乘论师":"महायान आचार्य","工程":"अभियंता","农师":"कृषि-विशेषज्ञ","维查耶纳伽尔王":"विजयनगर का राजा","泰卢固诗人":"तेलुगु कवि","苏菲诗人":"सूफ़ी कवि","国大党左翼":"कांग्रेस वामपंथी","摩揭陀大臣":"मगध का मंत्री","承田":"भूमि-स्वीकारक","刻印":"मुद्रा-उत्कीर्णक","阿富汗王":"अफ़ग़ान राजा","王子与学者":"राजकुमार व विद्वान","水位":"जल-स्तर-मापक","耆那教第二十三祖":"तेईसवें जैन तीर्थंकर","乳工":"दूधिया","石磨匠":"चक्कीकार","法学家":"विधिशास्त्री","蜜匠":"मधुकार","本德尔坎德匠首":"बुंदेलखंड का शिल्पी-मुखिया","苏菲长老":"सूफ़ी पीर","侍者":"परिचर","女皇":"साम्राज्ञी","竹器匠":"बाँसकार","鸽":"कबूतर-पालक","拓碑":"शिलालेख-उतारक","管匠":"नलकार","蒙鼓":"मृदंग-चर्मकार","信德诗人":"सिंधी कवि","比丘尼僧团之首":"भिक्षुणी संघ की प्रमुख","林伽派长老":"लिंगायत स्थविर","祭师":"पुरोहित","神智学者":"थियोसोफ़िस्ट","马尔瓦开国":"मालवा के संस्थापक","园监":"उद्यान-निरीक्षक","旁遮普诗人":"पंजाबी कवि","天体物理学家":"खगोल-भौतिकशास्त्री","第十代祖师":"दसवें गुरु","赌坊主":"जुआघर-स्वामी","虔信师":"भक्ति-आचार्य","水罐女":"पनिहारिन","唢呐师":"शहनाई-वादक","天文学家王":"खगोलशास्त्री राजा","泰米尔诗人":"तमिल कवि","伊斯玛仪派领袖":"इस्माइली नेता","希腊王":"यूनानी राजा","骆驼夫":"ऊँटवाला","佛教论师":"बौद्ध आचार्य","学者与改革家":"विद्वान व सुधारक","旁遮普大君":"पंजाब का महाराजा","毯织工":"कालीन-बुनकर","西塔琴师":"सितार-वादक","马拉雅拉姆诗人":"मलयालम कवि","律学长老":"विनय-स्थविर","酪农":"दही-विक्रेता","佛陀上首弟子":"बुद्ध के अग्रशिष्य","科学":"वैज्ञानिक","空间科学组织者":"अंतरिक्ष-विज्ञान संयोजक","泰米尔圣者":"तमिल संत","耆那教长老":"जैन स्थविर","摩揭陀王":"मगध का राजा","第五代祖师":"पाँचवें गुरु","国大党温和派":"कांग्रेस उदारवादी","克什米尔开国":"कश्मीर के संस्थापक","木犁匠":"हलकार","苏菲":"सूफ़ी","民":"प्रजा","钱铺主":"साहूकार","贵霜君主":"कुषाण शासक","迦摩缕波王":"कामरूप राजा","帕拉王朝开国者":"पाल संस्थापक","笈多末王":"गुप्त अंतिम शासक","碑匠":"शिलालेखकार","马拉塔领袖":"मराठा नेता","巽伽王朝开国者":"शुंग संस्थापक","孔雀王朝开国者":"मौर्य संस्थापक","西遮娄其君主":"पश्चिमी चालुक्य शासक","斋浦尔王与观象家":"जयपुर विद्वान","村社执笔":"ग्राम-लेखक","巴赫曼尼开国者":"बहमनी संस्थापक","潘地亚王":"पांड्य राजा","印度-希腊王":"इंडो-यूनानी राजा","梅瓦尔王":"मेवाड़ राजा","特拉凡科王":"त्रावणकोर राजा","遮娄其王":"चालुक्य राजा","遮娄其君主":"चालुक्य शासक","古吉拉特苏丹":"गुजरात सुल्तान","锡克第五代祖师":"सिख आचार्य","驼队头":"ऊँट-काफ़िला-नेता","调查":"सर्वेक्षक","锡克统帅":"सिख प्रमुख सेनापति","昌德拉王":"चंदेल राजा","曲女城之主":"कन्नौज शासक","匠人":"शिल्पी","使":"दूत","帕拉瓦王朝君主":"पल्लव शासक","传诵":"पाठक","阿槃提王":"अवंती राजा","贵霜帝国君主":"कुषाण शासक","商队头":"काफ़िला-नेता","马尔瓦王":"मालवा राजा","孟加拉首任省督":"बंगाल प्रांतीय गवर्नर","锡克第二代祖师":"सिख आचार्य","德里苏丹国开国者":"दिल्ली संस्थापक","笈多王朝君主":"गुप्त शासक","铸币匠":"टंककार","帕拉马拉君主":"पाल शासक","波罗王":"पाल राजा","难陀王朝末王":"नंद अंतिम शासक","西塞种总督":"पश्चिमी शक गवर्नर","锡克将领":"सिख सेनापति","赈务":"राहत-कर्मी","孔雀王朝君主":"मौर्य शासक","不丹首任国王":"भूटान राजा","祭火者":"अग्नि-पुजारी","班主":"मंडली-प्रमुख","拉什特拉库塔王":"राष्ट्रकूट राजा","帕拉王朝君主":"पाल शासक","铸币官":"टंक-अधिकारी","录音":"ध्वनि-लेखक","议会":"सभा-सदस्य","西遮娄其王":"पश्चिमी चालुक्य राजा","职役":"कर्मचारी","印多尔女王":"इंदौर रानी","朱罗王":"चोल राजा","防疫":"महामारी-रोधक","维查耶那伽尔摄政":"विजयनगर संरक्षक","莫卧儿摄政":"मुग़ल संरक्षक","波罗提哈拉王":"प्रतिहार राजा","克什米尔美学家":"कश्मीर विद्वान","戈尔孔达苏丹":"गोलकुंडा सुल्तान","拉杰普特王":"राजपूत राजा","卡卡提亚女王":"काकतीय रानी","阿豪姆王":"अहोम राजा","麦粉匠":"आटा-चक्कीकार","朱罗王朝君主":"चोल शासक","拉杰普特领袖":"राजपूत नेता","孟加拉诗人":"बंगाल कवि","驿站书手":"डाक-लेखक","果酱匠":"मुरब्बा-कार","书记":"लेखक","孟加拉纳瓦布":"बंगाल नवाब","共和首领":"गण-प्रमुख","马拉塔王":"मराठा राजा","象奴":"हस्तिपाल","巴罗达大君":"बड़ौदा महाराजा","维查耶那伽尔君主":"विजयनगर शासक","锡克第三代祖师":"सिख आचार्य","尼泊尔首相":"नेपाल प्रधानमंत्री","马拉塔领主":"मराठा सामंत","德里苏丹":"दिल्ली सुल्तान","马拉塔摄政":"मराठा संरक्षक","孟加拉苏丹":"बंगाल सुल्तान","乐正":"संगीत-अध्यक्ष","锡克第六代祖师":"सिख आचार्य","御象奴":"हस्तिपाल","冈瓦纳女王":"गोंडवाना रानी","马拉塔君主":"मराठा शासक","沙陀婆诃那王":"सातवाहन राजा","赈":"राहत-कर्मी","医家":"वैद्य","朱罗-哲罗之主":"चोल शासक","鼓蒙匠":"मृदंग-चर्मकार","铜像匠":"ताम्र-मूर्तिकार","茶摊":"चाय-विक्रेता","抄书":"प्रतिलेखक","求学者":"छात्र","引水":"पोत-मार्गदर्शक","车床":"खराद","河渡夫":"नदी-नाविक","报人":"पत्रकार","馆员":"पुस्तकालयाध्यक्ष","渔网匠":"जालकार","皮靴匠":"जूता-कार","女圣者":"संती","佛陀之子":"बुद्ध-पुत्र","茶园工头":"चाय-बाग़ान-मुख्य","刻版":"पट्टिका-उत्कीर्णक","护理":"परिचर्या","觉悟者":"बुद्ध","礼官":"अनुष्ठान-अधिकारी","金饰匠":"सुनार","吹制":"फूँक-कारीगर","女摄政":"रानी-संरक्षिका","画家":"चित्रकार","织绸工":"रेशम-बुनकर","工兵":"अभियंता-सैनिक","电报线工":"तार-श्रमिक","抄书手":"प्रतिलेखक","香匠":"इत्रकार","蒸香":"इत्र-आसवन","舞":"नृत्य","山道向导":"पर्वत-मार्गदर्शक","驿站马夫":"डाक-अश्वपाल","因明师":"न्याय-आचार्य","照相":"छायाचित्रकार","牧":"चरवाहा","晒盐人":"लवण-श्रमिक","凿石":"पाषाण-कर्ता","河船夫":"नदी-नाविक","驿骑":"डाक-अश्वारोही","宗教家":"धर्माचार्य","史诗人物":"महाकाव्य-पात्र","开国者":"संस्थापक","纺纱":"कताई","香料贩":"मसाला-विक्रेता","制汽水":"सोडा-निर्माता","接生":"दाई","石柱匠":"पाषाण-स्तंभकार","排字":"अक्षरक","总理":"प्रधानमंत्री","堤工":"तटबंध-श्रमिक","秤吏":"तुलाकर्मी","造船":"पोतकार","炼糖":"शर्करा-शोधक","寓言家":"नीतिकथाकार","石佛匠":"पाषाण-बुद्धकार","山堡哨兵":"पर्वत-दुर्ग-प्रहरी","里长":"ग्राम-प्रधान","授时":"समय-दाता","驿马夫":"डाक-अश्वपाल","纸坊主":"कागज़-निर्माता","花环匠":"मालाकार","种痘":"टीका-कर्मी","珠钻孔匠":"मोती-छेदक","末代莫卧儿":"अंतिम मुग़ल","军医":"सैन्य-चिकित्सक","女教师":"अध्यापिका","圣者":"संत","编历":"पंचांग-संपादक","渔盐匠":"मत्स्य-लवणकार","陶灯匠":"दीप-कार","金绣匠":"स्वर्ण-कढ़ाईकार","炮队统领":"तोपखाना-नेता","凿冰人":"बर्फ़-कर्ता","传法者":"धर्म-प्रचारक","水泥":"सीमेंट-श्रमिक","棋师":"शतरंज-गुरु","铜镜匠":"ताम्र-दर्पणकार","铜灯匠":"ताम्र-दीपकार","辞典家":"कोशकार","灰泥匠":"चूना-कार","地主":"ज़मींदार","球会":"क्रीड़ा-संघ","王女":"राजकुमारी","吟唱人":"गाथा-गायक","剧作家":"नाटककार","抹灰":"पलस्तरकार","外交":"विदेश-सेवा","武士":"योद्धा","史官":"इतिहास-लेखक","香水匠":"इत्रकार","棉纺挡车工":"सूती-कताई-श्रमिक","林官":"वन-अधिकारी","导师":"गुरु","教主":"धर्मगुरु","珠商":"मोती-व्यापारी","殖民者":"उपनिवेशक","官铁匠":"राजकीय लोहार","椰酒匠":"नारियल-पेयकार","算师":"गणक","向导":"मार्गदर्शक","译语":"दुभाषिया","社会改革者":"समाज-सुधारक","布商":"कपड़ा-व्यापारी","码头苦力":"बंदरगाह-मज़दूर","马鞍匠":"काठी-कार","美学家":"सौंदर्यशास्त्री","马厩吏":"अश्वशाला-कर्मचारी","火器":"बंदूक़ची","教习":"अध्यापक","油灯匠":"दीपकार","榨苏摩":"सोम-निष्पीडक","工程师":"अभियंता","冶金":"धातुकर्मी","厨":"रसोइया","采珠":"मोती-गोताखोर","橡胶园工头":"रबड़-बाग़ान-मुख्य","军队":"सेना","总督":"गवर्नर","送水":"जल-वाहक","司账":"लेखाकार","桥匠":"सेतुकार","语法家":"वैयाकरण","锌":"जस्ता-कार","茶厂揉捻工":"चाय-मर्दक","庙鼓手":"मंदिर-मृदंगवादक","骨匠":"अस्थि-कार","验石":"रत्न-परीक्षक","琉璃":"काँचकार","军绳匠":"सैन्य-रज्जुकार","煮糖":"शर्करा-पाचक","粮商":"अनाज-व्यापारी","香料医":"मसाला-वैद्य","渡口吏":"घाट-कर्मचारी","旅行者":"यात्री","哲学家":"दार्शनिक","僧厨":"भिक्षु-रसोइया","讲主":"प्रवक्ता","牧驼人":"ऊँट-चरवाहा","药草医":"जड़ी-बूटी-वैद्य","织毯":"कालीन-बुनकर","经纪":"दलाल","报馆校样工":"समाचार-प्रूफ़-पाठक","旗匠":"ध्वजाकार","裁缝":"दर्ज़ी","灯夫":"दीपक-प्रज्वलक","小学教师":"प्राथमिक-अध्यापक","革命者":"क्रांतिकारक","官陶匠":"राजकीय कुम्हार","观雨":"वृष्टि-निरीक्षक","铁路道班工":"रेल-मार्ग-श्रमिक","卫生":"स्वास्थ्य-कर्मी","猎户":"शिकारी","药商":"औषधि-व्यापारी","教育家":"शिक्षाविद","匠首":"शिल्पी-मुखिया","象牙商":"हाथीदाँत-व्यापारी","承保":"बीमाकार","绘海图":"समुद्री-नक्शाकार","藏冰":"बर्फ़-भंडारक","印坊":"मुद्रणालय","陶俑匠":"मृण्मूर्तिकार","墨锭匠":"स्याही-टिकिया-कार","茅屋匠":"झोपड़ी-कार","铜匠":"ताम्रकार","象医":"हस्ति-चिकित्सक","马掌匠":"नालबंद","陶水管匠":"मिट्टी-नलकार","颁历":"पंचांग-प्रकाशक","种咖啡":"कॉफ़ी-कृषक","校对":"प्रूफ़-पाठक","内宅":"अंतःपुर-सेवक","火枪匠":"बंदूककार","大君":"महाराज","录指纹":"अंगुली-छाप-लेखक","电力":"विद्युत-कर्मी","石灯匠":"पाषाण-दीपकार","石窗匠":"पाषाण-झरोखाकार","舟子":"नाविक","河堤吏":"तटबंध-कर्मचारी","主婚":"विवाह-अधिकारी","医":"वैद्य","天文学家":"खगोलशास्त्री","管档":"अभिलेखपाल","车工":"खरादक","染坊主":"रंगरेज़","驿馆主":"विश्रामगृह-स्वामी","硝石匠":"शोरा-कार","放苗":"मत्स्य-पालक","堤防":"तटबंध","香料商":"मसाला-व्यापारी","牧羊人":"गड़रिया","织金":"ज़री-बुनाई","管理":"प्रबंधक","社会改革家":"समाज-सुधारक","拟诏":"आदेश-लेखक","制革":"चर्म-शोधक","歌者":"गायक","辎重夫":"सामान-वाहक","采集":"संग्रहक","律师":"वकील","工程官":"निर्माण-अधिकारी","盐队头":"लवण-काफ़िला-नेता","米厂记账":"चावल-मिल-लेखाकार","制皂":"साबुनकार","垒石":"पाषाण-रचक","施主":"दानपति","使者":"दूत","财政大臣":"वित्त-मंत्री","铸钟匠":"घंटाकार","铁镫匠":"रकाब-कार","庙舞师":"मंदिर-नर्तक","泥塑师":"मृत्तिका-मूर्तिकार","棉织工":"सूती-बुनकर","作家":"लेखक","铜锅匠":"ताम्र-पात्रकार","搓绳":"रस्सीकार","腰带匠":"करधनी-कार","象牙梳匠":"हाथीदाँत-कंघीकार","织布女":"बुनकर","葡萄酒匠":"द्राक्षासव-कार","纸匠":"कागज़कार","砌阶":"सीढ़ीकार","井匠":"कूपकार","木雕师":"काष्ठ-मूर्तिकार","冰商":"बर्फ़-व्यापारी","学":"विद्वान","估价人":"मूल्यांकक","族长":"कुलपति","石幢匠":"पाषाण-ध्वजकार","厂主":"कारख़ाना-स्वामी","咖啡分级工":"कॉफ़ी-श्रेणीक","译经僧":"सूत्र-अनुवादक","凿井":"कूप-निर्माता","集头":"हाट-प्रमुख","天算家":"ज्योतिषी","制图":"नक्शाकार","堡垒石匠":"दुर्ग-पाषाणकार","定闰":"अधिमास-निर्धारक","印刷排字工":"मुद्रण-अक्षरक","女诗人":"कवयित्री","法官":"न्यायाधीश","国师":"राजगुरु","骑":"अश्वारोही","盐政":"लवण-प्रशासन","榨油":"तेल-निष्पीडक","粗糖匠":"गुड़-कार","渔":"मछुआरा","火车司炉":"रेल-भट्ठीक","车舆匠":"रथकार","登记":"पंजीयक","僧团长老":"संघ-स्थविर","染匠":"रंगरेज़","矿灯工":"खान-दीपक","井泉匠":"कूपकार","腌鱼":"मत्स्य-अचारक","油坊主":"तेल-मिल-स्वामी","长者":"वयोवृद्ध","铁锁匠":"तालाकार","堡垒弓手":"दुर्ग-धनुर्धर","编辑":"संपादक","海军统帅":"नौसेना-प्रमुख","铁砧匠":"निहाई-कार","潜水采珠人":"मोती-गोताखोर","测纬":"अक्षांश-मापक","马夫":"अश्वपाल","河渡船夫":"नदी-नाविक","商团领袖":"व्यापार-संघ-नेता","配乐":"संगीत-संयोजक","贴金匠":"स्वर्ण-लेपक","里程":"दूरी-मापक","族老":"कुल-वृद्ध","农人":"किसान","铜壶匠":"ताम्र-कलशकार","弓弦匠":"प्रत्यंचा-कार","象牙雕匠":"हाथीदाँत-उत्कीर्णक","帆匠":"पालकार","矿监":"खान-निरीक्षक","关津吏":"चुंगी-कर्मचारी","鞣革":"चर्म-शोधक","闸夫":"फाटक-रक्षक","密教师":"तांत्रिक","皇帝":"सम्राट","医院看护":"रोगी-सेवक","皮囊匠":"चर्म-थैलाकार","外科医家":"शल्य-चिकित्सक","医者":"वैद्य","验材":"सामग्री-परीक्षक","村会":"ग्राम-सभा","港秤":"बंदरगाह-तुलाकर्मी","将":"सेनापति","会长":"सभापति","公主":"राजकुमारी","市场监":"बाज़ार-निरीक्षक","弦乐师":"तार-वादक","金线织工":"स्वर्ण-सूत्र-बुनकर","火葬坛":"दाह-स्थल","石穹匠":"पाषाण-गुंबदकार","测量":"मापक","采茶":"चाय-चयन","火葬":"दाह-कर्म","舞师":"नृत्य-गुरु","弓匠":"धनुषकार","贵族":"कुलीन","波斯书手":"फ़ारसी-लेखक","制鞍":"काठी-कार","车木匠":"काष्ठ-खरादक","海船夫":"समुद्री-नाविक","棕叶书手":"ताड़पत्र-लेखक","驿":"डाक","媒":"मध्यस्थ","药铺主":"औषधि-विक्रेता","数学家":"गणितज्ञ","哲人":"दार्शनिक","市秤匠":"तराज़ूकार","匠头":"शिल्पी-मुखिया","对时":"समय-मिलान","网坠匠":"जाल-भारक","镶嵌":"जड़ाऊ","骆驼医":"ऊँट-चिकित्सक","无名者":"अनाम","护林":"वन-रक्षक","制表":"पंचांग-निर्माता","养鱼":"मत्स्य-पालक","石阶匠":"पाषाण-सीढ़ीकार","制靴":"जूता-कार","算历":"पंचांग-गणक","驿卒":"डाकिया","皮毛匠":"चर्मकार","黄麻厂工":"जूट-मिल-श्रमिक","画院画师":"चित्रशाला-चित्रकार","庙墙刻工":"मंदिर-भित्ति-उत्कीर्णक","巡道":"मार्ग-निरीक्षक","佛陀弟子":"बुद्ध-शिष्य","社书":"समाज-लेखक","矿夫":"खान-श्रमिक","金箔匠":"स्वर्ण-पत्रकार","化学家":"रसायनशास्त्री","盟使":"संधि-दूत","旅人":"यात्री","医方士":"वैद्य","皇后":"महारानी","写经":"सूत्र-लेखक","洗衣":"धोबी","水准":"तल-मापक","仪器":"यंत्रकार","盐田":"लवण-क्षेत्र","帐幕匠":"तंबूकार","染色匠":"रंगरेज़","制陶":"कुम्हारी","绘壁师":"भित्ति-चित्रकार","御苑园丁":"राज-उद्यानपाल","工匠群":"शिल्पी-समूह","吠檀多师":"वेदांताचार्य","陶罐匠":"मटका-कार","正理师":"न्याय-आचार्य","注疏家":"भाष्यकार","炼油":"तेल-शोधक","秤砣匠":"बाटकार","巡田吏":"क्षेत्र-निरीक्षक","农":"किसान","运盐":"लवण-वाहक","织毯匠":"कालीन-बुनकर","造机":"यंत्रकार","摄政":"संरक्षक","兽医":"पशु-चिकित्सक","开国之君":"संस्थापक-नरेश","马商":"घोड़ा-व्यापारी","香露匠":"इत्र-निष्कर्षक","铁柱匠":"लौह-स्तंभकार","玉杯匠":"जेड-पात्रकार","教师":"अध्यापक","颂歌者":"स्तुति-गायक","锡克古鲁":"सिख-गुरु","实业家":"उद्यमी","商贾":"व्यापारी","颜料":"रंग-निर्माता","螺钿匠":"शंख-जड़ाऊ","译语人":"दुभाषिया","头巾织工":"पगड़ी-बुनकर","石栏匠":"पाषाण-वातायनकार","长老":"स्थविर","石雕匠":"पाषाण-मूर्तिकार","石印":"पाषाण-मुद्रण","木作":"बढ़ई","港监":"बंदरगाह-निरीक्षक","造庙车":"मंदिर-रथकार","财政家":"वित्त-विद","副总理":"उप-प्रधानमंत्री","铁甲匠":"कवचकार","弥曼差师":"मीमांसक","铜钟匠":"ताम्र-घंटाकार","领袖":"नेता","疏浚":"निकर्षण-श्रमिक","坩埚":"मूसलकार","花园渠工":"उद्यान-नहर-श्रमिक","铁灯匠":"लौह-दीपकार","车轮匠":"चक्रकार","女工":"श्रमिका","珠线匠":"मोती-सूत्रकार","铸剑匠":"तलवारकार","毯商":"कालीन-व्यापारी","僧团":"संघ","掘墓":"क़ब्र-खोदक","兵":"सैनिक","御厨":"राज-रसोइया","兑钱":"साहूकार","盐吏":"लवण-कर्मचारी","建陵":"मक़बरा-निर्माता","守墓":"क़ब्र-रक्षक","织户":"बुनकर","宗教改革家":"धर्म-सुधारक","船板匠":"पोत-पट्टिका-कार","塾师":"पाठशाला-गुरु","数术师":"गणक","佩沙瓦":"पेशवा","舞伎":"नर्तकी","河渠工":"नहर-श्रमिक","场主":"मैदान-स्वामी","改革家":"सुधारक","弩匠":"क्रॉसबो-कार","佩什瓦":"पेशवा","针师":"सुईकार","砖窑主":"ईंट-भट्टी-स्वामी","箭镞匠":"बाणाग्र-कार","墨书手":"स्याही-लेखक","天算师":"ज्योतिषी","井绳匠":"कूप-रज्जुकार","物理学家":"भौतिकशास्त्री","尝食":"आस्वादक","散文家":"निबंधकार","游行者":"परिव्राजक","苦行者":"तपस्वी","工会":"श्रमिक-संघ","织纱女":"कातनेवाली","桥工":"सेतु-श्रमिक","香粉匠":"इत्र-चूर्णकार","织":"बुनाई","药丸匠":"वटीकार","征服者":"विजेता","学者政治家":"विद्वान राजनीतिज्ञ","沙门":"श्रमण","渡夫":"नाविक","军械":"शस्त्रागार","水管匠":"जल-नलकार","珠宝匠":"रत्नकार","捕鱼":"मछुआरा","配釉":"शिलारस-मिश्रक","译经":"सूत्र-अनुवादक","碑刻工":"शिलालेखकार","葡萄农":"अंगूर-किसान","水磨":"जल-चक्की","风箱":"धौंकनीकार","监酒":"मद्य-निरीक्षक","史家":"इतिहासकार","宰相":"मंत्री","贝饰匠":"शंख-आभूषणकार","记灾":"आपदा-लेखक","取珠":"मोती-संग्रह","算学家":"गणितज्ञ"};          // 工种注记（role-notes.json）
let PBIO = {};                // 人物行迹（按人名索引）
const BIO_N = 256, BIO_REQ = {}, BIO_TRIED = new Set();
const BIO_K = ["y", "hz", "tz", "site", "lon", "lat", "hz_en", "tz_en", "tz_hi"];
function bioRows(v) {
return Array.isArray(v) ? v.map(r => Array.isArray(r)
? r.reduce((a, x, i) => { if (x !== null && x !== undefined) a[BIO_K[i]] = x; return a; }, {}) : r) : v;
}
function bioIdx(zh) { let h = 0; for (let i = 0; i < zh.length; i++) h = (h * 31 + zh.codePointAt(i)) >>> 0; return h % BIO_N; }
function ensureBio(zh) {
if (PBIO[zh]) return Promise.resolve(true);
const k = bioIdx(zh);
if (!BIO_REQ[k]) BIO_REQ[k] = fetch("data/bio-" + k + ".json?b=" + BUILD).then(r => r.json()).then(o => {
if (o) for (const n in o) PBIO[n] = bioRows(o[n]);
return true;
}).catch(() => false);
return BIO_REQ[k];
}
let WORLD = {};               // 同期寰宇
let PASSES = [];              // 关隘志
let POEMS = [];               // 诗文选读
let REGTRACK = {};            // 大区归属沿革
let POLCOL = {};              // 势力 → 图上色
let SITECOORD = {};           // 城名 → 坐标（人物用名）
let POL_CTX = null;            // 最近一次政权卡：疆内城与人
let TOWN_SORT = "n";           // 境内城址排序：n=按人数，span=按延续
let POLTRACK = {};            // 政权沿革（逐帧面积与都城）
let REGPOEMS = {};            // 大区题咏
let ROUTES = [];              // 驿路志
let REVOLTS = [];             // 民变志
let PHYSGEO = [];             // 海域名与山脉名
let CHINAERA = {};            // 同期唐土
let ESSAY = {};               // 断代史论（分段长文）
let PORTS = [];               // 海港志
let BATTLES = [];             // 战役志
let TEMPLES = [];             // 寺塔志
let FORTS = [];               // 城堡志
let PALEO = null;             // paleo.json：旧岸线与没入海中的港口
let SITES = null;
const BIG_H = 21;   // 只避让这一档以上的大字国名，小国名压得住             // sites.json，历史地标
let RIVERS_GEO = null;        // rivers.json，河名每帧按避让重排
let GENE = null;              // genealogy.json（大区沿革）
let REGIONS = null;           // regions.json（含名）
let LAND = null;
let snapCache = new Map();
let curFrame = null;          // frame id
let curStage = null;
let focusYear = -2600;
let playing = false;
let playTimer = null;
let transform = { k: 1, x: 0, y: 0 };
let viewScale = 1;           // 屏幕像素 / 图面单位（供 CSS 合成位移换算）
let proj = null;
var nbox = null;   // fitView 会清空，需在初始化前已声明
let labelBoxes = [];
let activePolity = null;
let marker = null;
const T = {
zh: {
brand: "五天竺图谱",
sub: "天竺 · 前二六〇〇 — 一九四七",
search: "搜索", stage: "断代", about: "凡例", aboutBtn: "凡例", layers: "图层", seatLabel: "都", togglePane: "全图", speed: "1×", reset: "复位视图",
events: "主要事件", year: "年", bce: "前",
src: "底图：गाडम 4.1 行政边界归并为五十一历史大区；着色为势力示意，非实测疆界。",
ph: "人名 / 地名 / 政权 / 事件",
empty: "无匹配结果",
about: `<h3>这是一张什么图</h3>
<p>以五十一历史大区（摩揭陀、憍萨罗、羯陵伽、哲罗、朱罗、潘地亚等）为最小单元，把每个断代的势力归属折算为色块。同一帧内一个大区只归一个势力，因此不会出现叠色、飞地或界线穿插。</p>
<h3>断代与帧</h3>
<p>十四断代、二十八帧。拖动底部年表或点按断代可切换；播放键自前二六〇〇年连续走到一九四七年。</p>
<h3>边界性质</h3>
<p>古代王朝无现代国界，本图以大区整块着色表示「势力所及」，河间、丛林、边地往往只是羁縻或朝贡。着色深浅与面积不表示控制强度。近现代帧的土邦、英属省亦按大区归并，仅示意。</p>
<h3>数据</h3>
<p>行政底图：गाडम 4.1（印度到县，邻国到省），经 shapely 归并、简化。年代与事件据《政事论》《大唐西域记》《印度史》诸书及维基百科年表校订。</p>`
},
en: {
brand: "Five Indias Atlas",
sub: "Bhārata · 2600 BCE — 1947 CE",
search: "Search", stage: "Eras", about: "Notes", aboutBtn: "Notes", layers: "Layers", seatLabel: "Seat", togglePane: "Full", speed: "1×", reset: "Reset",
events: "Key events", year: "", bce: " BCE",
src: "Base: गाडम 4.1 boundaries merged into 51 historical regions. Colours show spheres of power, not surveyed borders.",
ph: "person / place / polity / event",
empty: "No match",
about: `<h3>What this is</h3>
<p>The subcontinent is divided into 51 historical regions (Magadha, Kosala, Kalinga, Chera, Chola, Pandya…). Each frame assigns every region to a single power, so no overlaps, enclaves or crossing borders appear.</p>
<h3>Frames</h3>
<p>Fourteen eras, twenty-eight frames. Drag the band or click an era; the play button runs from 2600 BCE to 1947 CE.</p>
<h3>On borders</h3>
<p>Premodern states had no surveyed frontiers. A coloured region means influence, often loose or tributary; depth of colour does not measure control. Princely states and British provinces are likewise generalised.</p>
<h3>Data</h3>
<p>Base boundaries: गाडम 4.1 (Indian districts, neighbouring provinces), merged and simplified with shapely. Chronology from the Arthashastra, Xuanzang, standard histories and Wikipedia timelines.</p>`
}
};
T.hi = {
brand: "भारतवर्ष",
sub: "भारत · २६०० ई.पू. — १९४७ ई.",
search: "खोज", stage: "कालखंड", about: "परिचय", aboutBtn: "परिचय", layers: "परतें",
seatLabel: "राजधानी", togglePane: "पूरा नक्शा", speed: "1×", reset: "रीसेट",
events: "मुख्य घटनाएँ", year: "वर्ष", bce: " ई.पू.",
figures: "व्यक्ति · परिचय", quotes: "ग्रंथ · उद्धरण", world: "समकालीन विश्व",
src: "आधार: गाडम 4.1 की प्रशासनिक सीमाएँ, ५१ ऐतिहासिक क्षेत्रों में समाहित; रंग शक्ति-क्षेत्र दर्शाते हैं, सर्वेक्षित सीमा नहीं।",
ph: "नाम / स्थान / राज्य / घटना",
empty: "कोई परिणाम नहीं",
about: `<h3>यह क्या है</h3>
<p>उपमहाद्वीप ५१ ऐतिहासिक क्षेत्रों (मगध, कोसल, कलिंग, चेर, चोल, पांड्य आदि) में विभाजित है। हर दृश्य में एक क्षेत्र केवल एक शक्ति को दिया जाता है, इसलिए रंगों का अतिव्यापन, बहिःक्षेत्र या कटती सीमाएँ नहीं दिखतीं।</p>
<h3>कालखंड और दृश्य</h3>
<p>चौदह कालखंड, अट्ठाईस दृश्य। नीचे की पट्टी खींचें या कालखंड पर क्लिक करें; प्ले बटन २६०० ई.पू. से १९४७ ई. तक चलता है।</p>
<h3>सीमाओं का स्वरूप</h3>
<p>प्राचीन राज्यों की सर्वेक्षित सीमाएँ नहीं थीं। रंगा हुआ क्षेत्र «प्रभाव» दर्शाता है, जो प्रायः ढीला या करद था; रंग की गहराई नियंत्रण की माप नहीं है। रियासतें और ब्रिटिश प्रांत भी सामान्यीकृत हैं।</p>
<h3>स्रोत</h3>
<p>आधार सीमाएँ: गाडम 4.1 (भारत ज़िला स्तर, पड़ोसी प्रांत), शैपली से समाहित। कालक्रम: अर्थशास्त्र, सी-यू-की, मानक इतिहास ग्रंथ।</p>`
};
const DVCONS = [["chh","छ"],["kh","ख"],["gh","घ"],["ch","च"],["jh","झ"],["sh","श"],["ṭh","ठ"],["ḍh","ढ"],["th","थ"],["dh","ध"],["ph","फ"],["bh","भ"],
["k","क"],["g","ग"],["ṅ","ङ"],["c","च"],["j","ज"],["ñ","ञ"],["ṭ","ट"],["ḍ","ड"],["ṇ","ण"],["t","त"],["d","द"],["n","न"],
["p","प"],["b","ब"],["m","म"],["y","य"],["r","र"],["l","ल"],["v","व"],["ś","श"],["ṣ","ष"],["s","स"],["h","ह"],["ḷ","ळ"],
["q","क़"],["z","ज़"],["f","फ़"],["x","क्स"],["w","व"]];
const DVMATRA = [["ai","ै"],["au","ौ"],["aa","ा"],["ee","ी"],["oo","ू"],["ā","ा"],["ī","ी"],["ū","ू"],["ṝ","ॄ"],["ṛ","ृ"],["e","े"],["o","ो"],["a",""],["i","ि"],["u","ु"]];
const DVIND = [["ai","ऐ"],["au","औ"],["aa","आ"],["ee","ई"],["oo","ऊ"],["ā","आ"],["ī","ई"],["ū","ऊ"],["ṝ","ॠ"],["ṛ","ऋ"],["e","ए"],["o","ओ"],["a","अ"],["i","इ"],["u","उ"]];
const DVO = {
"Kirti": "कीर्ति", "kirti": "कीर्ति", "Murti": "मूर्ति", "murti": "मूर्ति",
"Civilization": "सभ्यता", "Cultures": "संस्कृतियाँ", "Culture": "संस्कृति", "Kingdom": "राज्य", "Empire": "साम्राज्य", "Dynasty": "वंश", "Chiefdom": "सरदारी", "Republic": "गणराज्य", "Sultanate": "सल्तनत", "Confederacy": "संघ", "City-State": "नगर-राज्य", "Tribes": "जनजातियाँ", "Tribe": "जनजाति", "States": "रियासतें", "State": "रियासत", "Colony": "उपनिवेश", "Vassal": "आधीन", "Princely": "रजवाड़ा", "Northern": "उत्तरी", "Southern": "दक्षिणी", "Western": "पश्चिमी", "Eastern": "पूर्वी", "Central": "मध्य", "Upper": "ऊपरी", "Lower": "निचला", "Greater": "बृहत्तर", "Lesser": "लघु", "and": "और", "of": "का", "Coast": "तट", "Coastal": "तटीय", "Valley": "घाटी", "Hills": "पहाड़ियाँ", "Delta": "डेल्टा", "Plateau": "पठार", "Desert": "मरुस्थल", "Islands": "द्वीप", "Island": "द्वीप", "South": "दक्षिण", "North": "उत्तर", "East": "पूर्व", "West": "पश्चिम",
"Bactria": "बैक्ट्रिया", "Andaman": "अंडमान", "Andhra": "आंध्र", "Anga": "अंग", "Kamarupa": "कामरूप", "Kosala": "कोसल", "Baghelkhand": "बाघेलखंड", "Balochistan": "बलोचिस्तान", "Vanga (East)": "वंग (पूर्व)", "Vanga (West)": "वंग (पश्चिम)", "Bhutan": "भूटान", "Bundelkhand": "बुंदेलखंड", "Dakshina Kosala": "दक्षिण कोसल", "Desh": "देश", "Panchala": "पांचाल", "Gandhara": "गांधार", "Gurjara": "गुर्जर", "Kurukshetra": "कुरुक्षेत्र", "Himachal": "हिमाचल", "Chota Nagpur": "छोटा नागपुर", "Karnataka North": "कर्नाटक (उत्तर)", "Karnataka South": "कर्नाटक (दक्षिण)", "Kashi": "काशी", "Kashmir": "कश्मीर", "Cheramandalam": "चेरमंडलम्", "Khandesh": "खानदेश", "Konkan": "कोंकण", "Ladakh": "लद्दाख", "Magadha": "मगध", "Malwa": "मालवा", "Marathwada": "मराठवाड़ा", "Matsya": "मत्स्य", "Nepala": "नेपाल", "Kalinga": "कलिंग", "Panjab (East)": "पंजाब (पूर्व)", "Panjab (West)": "पंजाब (पश्चिम)", "Sapadalaksha": "सपादलक्ष", "Maru": "मरु", "Sikkim": "सिक्किम", "Sindh": "सिंध", "Sinhala": "सिंहल", "Surasena": "शूरसेन", "Cholamandalam": "चोलमंडलम्", "Tondaimandalam": "तोंडैमंडलम्", "Pandimandalam": "पांड्यमंडलम्", "Telangana": "तेलंगाना", "Kuru": "कुरु", "Uttarakhand": "उत्तराखंड", "Videha": "विदेह", "Vatsa": "वत्स", "Vidarbha": "विदर्भ", "Arabian Sea": "अरब सागर", "Bay of Bengal": "बंगाल की खाड़ी", "Indian Ocean": "हिंद महासागर", "Laccadive Sea": "लक्षद्वीप सागर", "Andaman Sea": "अंडमान सागर", "Persian Gulf": "फारस की खाड़ी", "Himalaya": "हिमालय", "Karakoram": "काराकोरम", "Hindu Kush": "हिंदूकुश", "Sulaiman Range": "सुलेमान श्रेणी", "Salt Range": "लवण श्रेणी", "Aravalli": "अरावली", "Vindhya": "विंध्य", "Satpura": "सतपुड़ा", "Western Ghats": "पश्चिमी घाट", "Eastern Ghats": "पूर्वी घाट", "Nilgiri": "नीलगिरि", "Arakan Yoma": "अराकान योमा", "Deccan Plateau": "दक्खन का पठार", "Thar Desert": "थार मरुस्थल", "Tibetan Plateau": "तिब्बत का पठार", "Ganga": "गंगा", "Ganges": "गंगा", "Yamuna": "यमुना", "Brahmaputra": "ब्रह्मपुत्र", "Indus": "सिंधु", "Narmada": "नर्मदा", "Godavari": "गोदावरी", "Krishna": "कृष्णा", "Kaveri": "कावेरी", "Sutlej": "सतलुज", "Chenab": "चिनाब", "Ravi": "रावी", "Beas": "ब्यास", "Jhelum": "झेलम", "Ghaggar": "घग्गर", "Chambal": "चंबल", "Son": "सोन", "Mahanadi": "महानदी", "Tungabhadra": "तुंगभद्रा", "Sabarmati": "साबरमती", "Tapti": "ताप्ती", "Damodar": "दामोदर", "Betwa": "बेतवा", "Gomti": "गोमती", "Helmand": "हेलमंद", "Luni": "लूनी", "Bias": "ब्यास",
"Indus Civilization": "सिंधु सभ्यता", "Vedic Age": "वैदिक काल", "Mahajanapadas": "महाजनपद",
"Maurya Empire": "मौर्य साम्राज्य", "Shunga & Satavahana": "शुंग व सातवाहन", "Kushan Empire": "कुषाण साम्राज्य",
"Gupta Empire": "गुप्त साम्राज्य", "Harsha & Chalukya": "हर्ष व चालुक्य", "Tripartite Struggle": "त्रिपक्षीय संघर्ष",
"Chola": "चोल", "Chola Empire": "चोल साम्राज्य", "Delhi Sultanate": "दिल्ली सल्तनत", "Mughal Empire": "मुग़ल साम्राज्य",
"Maratha & Company": "मराठा व कंपनी", "British Raj": "ब्रिटिश राज",
"Harappa": "हड़प्पा", "Mohenjo-daro": "मोहनजोदड़ो", "Lothal": "लोथल", "Dholavira": "धोलावीरा",
"Pataliputra": "पाटलिपुत्र", "Rajagriha": "राजगृह", "Kurukshetra": "कुरुक्षेत्र", "Kannauj": "कन्नौज",
"Thanjavur": "तंजावुर", "Agra": "आगरा", "Delhi": "दिल्ली", "Pune": "पुणे", "Calcutta": "कलकत्ता",
"Magadha": "मगध", "Kosala": "कोसल", "Kalinga": "कलिंग", "Chera": "चेर", "Pandya": "पांड्य",
"Puruṣapura": "पुरुषपुर", "Vakataka": "वाकाटक", "Vakatakas": "वाकाटक", "Pallava": "पल्लव", "Pallavas": "पल्लव", "Kadamba": "कदंब", "Ganga": "गंग", "Rashtrakuta": "राष्ट्रकूट", "Pratihara": "प्रतिहार", "Yadava": "यादव", "Hoysala": "होयसल", "Kakatiya": "काकतीय", "Vijayanagara": "विजयनगर", "Bahmani": "बहमनी", "Sikh": "सिख", "Nanda": "नंद", "Satavahana": "सातवाहन", "Shunga": "शुंग", "Indo-Greek": "इंडो-यूनानी", "Kushan": "कुषाण", "Shahi": "शाही", "Chalukya": "चालुक्य", "Chahamana": "चाहमान", "Paramara": "परमार", "Chandella": "चंदेल", "Kalachuri": "कलचुरि", "Sena": "सेन", "Kamarupa": "कामरूप", "Gahadavala": "गहड़वाल", "Ghaznavid": "ग़ज़नवी", "Ghurid": "ग़ोरी", "Khalji": "ख़िलजी", "Tughluq": "तुग़लक़", "Sayyid": "सैयद", "Lodi": "लोदी", "Sur": "सूर", "Afghan": "अफ़ग़ान", "Maratha": "मराठा", "Peshwa": "पेशवा", "Mysore": "मैसूर", "Hyderabad": "हैदराबाद", "Awadh": "अवध", "Bengal": "बंगाल", "Mewar": "मेवाड़", "Marwar": "मारवाड़", "Kashmir": "कश्मीर", "Sindh": "सिंध", "Gujarat Sultanate": "गुजरात सल्तनत"
};
const DVO_KEYS = Object.keys(DVO).sort((a, b) => b.length - a.length);
const DV_BOUND = new Set(["and", "of", "the", "in", "at", "on", "to", "by", "for", "with", "under", "over", "great", "new", "old", "a", "an"]);
function dvCore(s0) {
let out = "", i = 0;
while (i < s0.length) {
const lr = s0.slice(i).toLowerCase();
let hitC = null;
for (const c of DVCONS) { if (lr.startsWith(c[0])) { hitC = c; break; } }
if (hitC) {
out += hitC[1]; i += hitC[0].length;
const lr2 = s0.slice(i).toLowerCase();
let hitV = null;
for (const v of DVMATRA) { if (lr2.startsWith(v[0])) { hitV = v; break; } }
if (hitV) { out += hitV[1]; i += hitV[0].length; } else { out += "्"; }
continue;
}
let hitI = null;
for (const v of DVIND) { if (lr.startsWith(v[0])) { hitI = v; break; } }
if (hitI) { out += hitI[1]; i += hitI[0].length; continue; }
const ch = s0[i];
if (ch === "ṃ" || ch === "ṁ") { out += "ं"; i++; continue; }
if (ch === "ḥ") { out += "ः"; i++; continue; }
out += ch; i++;
}
return out.replace(/\u094d$/, "");
}
function dv(src) {
const s0 = String(src == null ? "" : src);
if (!s0) return "";
const hit = DVO[s0.trim()];
if (hit) return hit;
let out = "", rest = s0;
let guard = 0;
while (rest && guard++ < 40) {
let best = null, bestAt = -1;
for (const k of DVO_KEYS) {
const lowK = k.toLowerCase();
let at = rest.toLowerCase().indexOf(lowK), from = 0;
while (at >= 0 && DV_BOUND.has(lowK)) {
const before = at > 0 ? rest[at - 1] : " ";
const after = rest[at + k.length] || " ";
if (!/[A-Za-z]/.test(before) && !/[A-Za-z]/.test(after)) break;
from = at + 1;
at = rest.toLowerCase().indexOf(lowK, from);
}
if (at < 0) continue;
if (bestAt < 0 || at < bestAt || (at === bestAt && k.length > best.length)) { best = k; bestAt = at; }
}
if (bestAt < 0) { out += dvCore(rest); break; }
out += dvCore(rest.slice(0, bestAt)) + DVO[best];
rest = rest.slice(bestAt + best.length);
}
if (/ji$/i.test(s0) && /जि$/.test(out)) out = out.replace(/जि$/, "जी");
return out;
}
const UI_HI = [
["Schematic reconstruction · coloured by region, not surveyed borders", "योजनाबद्ध पुनर्निर्माण · क्षेत्रवार रंग, सर्वेक्षित सीमा नहीं"],
["Double-click a power for its lineage", "वंशावली के लिए किसी राज्य पर दो बार क्लिक करें"],
["Double-click a country to read its lineage", "वंशावली के लिए दो बार क्लिक करें"],
["Since previous", "पिछले दृश्य से"],
["Start at Harappa", "हड़प्पा से शुरू करें"],
["Find a place", "स्थान खोजें"],
["Another frame", "दूसरा दृश्य"],
["Region quiz", "क्षेत्र प्रश्नोत्तरी"],
["New here?", "नए हैं?"],
["largest", "सर्वाधिक"], ["polities", "राज्य"], ["frame", "दृश्य"],
["New", "नया"], ["Gone", "लुप्त"],
["Site", "स्थल"], ["Seat", "राजधानी"], ["Year", "वर्ष"],
["note", "टिप्पणी"], ["Reset", "रीसेट"], ["Search", "खोज"]
];
function hiPhrases(el) {
const w = document.createTreeWalker(el, NodeFilter.SHOW_TEXT, null);
let n;
while ((n = w.nextNode())) {
let t = n.nodeValue, o = t;
if (!t) continue;
UI_HI.forEach(([en, hi]) => { if (t.indexOf(en) >= 0) t = t.split(en).join(hi); });
if (t !== o) n.nodeValue = t;
}
}
const DEVA_SEL = ["#gl-labels text", "#gl-polities text", "#gl-regions text", "#gl-phys text", "#gl-sites .site-tag text",
"#lg-list b", "#lg-list em", "#p-title", "#p-seat", "#lg-title", "#pane-stages button",
"#tl-bands .tl-band span", ".figure-list .fig-name", ".world-list .wd-where", ".quote-list .q-src",
".lore-card h2", ".lore-card .lore-kicker b"];
const HI_UI_SEL = ["#p-stats", "#lg-delta", ".map-foot", "#promo-bar", "#tl-band-text", "#lg-title",
"#legend .lg-head", ".frame-delta", "#p-src", "#t-foot-left", ".tooltip"];
const HI_SENT = {
"Life": "जीवन",
"Trail": "यात्रा",
"▶ Trail": "▶ यात्रा",
"Related events": "संबंधित घटनाएँ",
"Sources": "स्रोत",
"Person": "व्यक्ति",
"Place": "स्थान",
"Contemporaries": "समकालीन",
"Others in this town": "इस नगर के अन्य लोग",
"People of this town": "इस नगर के लोग",
"Open the town record": "नगर-अभिलेख खोलें",
"Locate on map": "नक्शे पर देखें",
"Polity": "राज्य",
"Region through time": "समय में क्षेत्र",
"Locate the region": "क्षेत्र खोजिए",
"Finish the verse": "पद्य पूरा कीजिए",
"Find on the map: ": "नक्शे पर खोजिए: ",
"ANSWER": "यहाँ",
"Click the map": "नक्शे पर क्लिक कीजिए",
"Click anywhere on the map": "नक्शे पर कहीं भी क्लिक कीजिए",
"The 51 regions are the units this atlas is built from": "इक्यावन महादेश इस नक्शे की मूल इकाइयाँ हैं",
"Click a row to jump to that era": "किसी पंक्ति पर क्लिक कर उस युग में जाइए",
"Composition unchanged": "शक्ति-संयोजन अपरिवर्तित",
"Open the full notice": "पूरा परिचय खोलिए",
"not on this map": "इस नक्शे में नहीं",
"Collapse ▲": "संकुचित ▲", "Chronicle ▼": "इतिहास-पत्र ▼",
"Saved · check your downloads": "सहेजा गया · डाउनलोड देखिए",
"Link copied": "लिंक कॉपी हुआ",
"Export failed, try again": "निर्यात विफल, फिर प्रयास कीजिए",
"Finish": "परिणाम देखिए", "Next": "अगला", "Play again": "फिर खेलिए",
"Right": "सही", "Wrong": "गलत",
"FIVE INDIAS ATLAS": "भारतवर्ष",
"Schematic reconstruction, areas only": "योजनाबद्ध पुनर्निर्माण · केवल क्षेत्र",
"Schematic reconstruction · coloured by region, not surveyed borders": "योजनाबद्ध पुनर्निर्माण · क्षेत्रवार रंग, सर्वेक्षित सीमा नहीं"
};
function hiSweep(root) {
if (LANG !== "hi" || !root) return;
const w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, null);
let n;
while ((n = w.nextNode())) {
const p = n.parentNode;
if (!p || /^(SCRIPT|STYLE|CANVAS|TEXTAREA)$/.test(p.nodeName)) continue;
let t = n.nodeValue;
if (!t || !/[A-Za-z]/.test(t)) continue;
const key = t.trim();
if (HI_SENT[key]) { n.nodeValue = t.replace(key, HI_SENT[key]); continue; }
if (/[ऀ-ॿ一-鿿]/.test(t)) continue;
if (t.length > 70) continue;
n.nodeValue = dv(t);
}
}
function devaPass() {
if (LANG !== "hi") return;
HI_UI_SEL.forEach(sel => document.querySelectorAll(sel).forEach(hiPhrases));
DEVA_SEL.forEach(sel => {
document.querySelectorAll(sel).forEach(el => {
if (el.children && el.children.length) return;
const t = el.textContent;
if (!t || t.length > 64 || /[ऀ-ॿ一-鿿]/.test(t)) return;
if (!/[A-Za-z]/.test(t)) return;
el.textContent = dv(t);
});
});
hiSweep(document.body);
}
const SEAT = {
sindhu: ["哈拉帕", "Harappa"], vedic: ["俱卢之野", "Kurukshetra"],
mahajanapada: ["王舍城", "Rajagriha"], maurya: ["华氏城", "Pataliputra"],
shunga: ["华氏城", "Pataliputra"], kushan: ["布路沙布逻", "Puruṣapura"],
gupta: ["华氏城", "Pataliputra"], harsha: ["曲女城", "Kannauj"],
tripartite: ["曲女城", "Kannauj"], chola: ["坦贾武尔", "Thanjavur"],
sultanate: ["德里", "Delhi"], mughal: ["阿格拉 · 德里", "Agra · Delhi"],
maratha: ["浦那", "Pune"], raj: ["加尔各答 · 德里", "Calcutta · Delhi"]
};
function merc(lon, lat) {
return [lon * Math.PI / 180, Math.log(Math.tan(Math.PI / 4 + lat * Math.PI / 360))];
}
function initProjection() {
const [x0, y0] = merc(BBOX[0], BBOX[1]);
const [x1, y1] = merc(BBOX[2], BBOX[3]);
const pad = 0.035;
const w = (x1 - x0) * (1 + pad * 2);
const h = (y1 - y0) * (1 + pad * 2);
const s = VIEW_W / w;
proj = {
W: VIEW_W, H: h * s,
x: lon => (merc(lon, 0)[0] - x0 + (x1 - x0) * pad) * s,
y: lat => (y1 - merc(0, lat)[1] + (y1 - y0) * pad) * s,
s,
inv: (px, py) => {
const mx = px / s + x0 - (x1 - x0) * pad;
const my = y1 + (y1 - y0) * pad - py / s;
return [mx * 180 / Math.PI, (2 * Math.atan(Math.exp(my)) - Math.PI / 2) * 180 / Math.PI];
}
};
fitView();
}
const FIT_BOX = [61.6, 6.2, 97.0, 36.4];
let CONTENT_BOX = null;   // 由陆地几何实测出的投影坐标框
function computeContentBox(geom) {
let x0 = Infinity, x1 = -Infinity, y0 = Infinity, y1 = -Infinity;
const walk = c => {
if (typeof c[0] === "number") {
const px = proj.x(c[0]), py = proj.y(c[1]);
if (px < x0) x0 = px; if (px > x1) x1 = px;
if (py < y0) y0 = py; if (py > y1) y1 = py;
} else c.forEach(walk);
};
if (geom) walk(geom.coordinates || geom);
if (!isFinite(x0)) return null;
return { x0, x1, y0, y1 };
}
let fitHome = { x: 0, y: 0 };   // 取景完成后的静止位，窄屏拖动松手回弹到这里
function fitView() {
const svg = $("#atlas");
const r = ($("#svg-stage-wrap") || $("#viewport-frame")).getBoundingClientRect();
const aspect = (r.width || 1.6) / (r.height || 0.72);
let cx0, cx1, cy0, cy1;
if (CONTENT_BOX) { cx0 = CONTENT_BOX.x0; cx1 = CONTENT_BOX.x1; cy0 = CONTENT_BOX.y0; cy1 = CONTENT_BOX.y1; }
else { cx0 = proj.x(FIT_BOX[0]); cx1 = proj.x(FIT_BOX[2]); cy0 = proj.y(FIT_BOX[3]); cy1 = proj.y(FIT_BOX[1]); }
const cw = cx1 - cx0, ch = cy1 - cy0;
const ccx = (cx0 + cx1) / 2, ccy = (cy0 + cy1) / 2;
const portrait0 = r.width < 700;
const padX = 0.02, padY = portrait0 ? 0.045 : 0.03;
const P_L = 64.8, P_R = 96.4;
let H = ch * (1 + padY * 2);
let W = H * aspect;
if (portrait0) {
W = (proj.x(P_R) - proj.x(P_L)) * 1.02 / 1.06;
H = W / aspect;
} else if (W < cw * (1 + padX * 2)) { W = cw * (1 + padX * 2); H = W / aspect; }
const bias = r.width > 1100 ? -0.105 : 0;
const portrait = r.width < 700;
let x0 = ccx - W * (0.5 - bias);
if (portrait) x0 = proj.x(80.6) - W / 2;   // 取景中心 80.6°E：西到信德、俾路支海岸，东到阿萨姆与孟加拉湾，两端都不裁
let y0 = Math.max(-proj.H * .1, ccy - H / 2);
if (portrait) y0 = Math.max(-proj.H * .1, ccy - H * 0.5 - (H * 0.06));
svg.setAttribute("viewBox", `${x0.toFixed(1)} ${y0.toFixed(1)} ${W.toFixed(1)} ${H.toFixed(1)}`);
if (typeof invalidateGeom === "function") invalidateGeom();
viewScale = (r.width || W) / W;
nbox = null;
requestAnimationFrame(() => requestAnimationFrame(() => { fitHome = { x: transform.x, y: transform.y }; }));
}
let viewFromUrl = false;
function applyUrlView() {
const q = new URLSearchParams(location.search);
const raw = q.get("v");
if (!raw) return false;
const p = raw.split(",").map(Number);
if (p.length !== 3 || !(p[0] > 0) || isNaN(p[1]) || isNaN(p[2])) return false;
const g = vbBox();
if (!g || !g.r.width) return false;
const kMax = (window.innerWidth < 700 || Math.min(innerWidth, innerHeight) < 560) ? 2.2 : 6;
const k = Math.max(1, Math.min(kMax, p[0]));
const mx = proj.x(p[1]), my = proj.y(p[2]);
const cx = g.r.left + g.r.width / 2, cy = g.r.top + g.r.height / 2;
const bx = g.ox + (mx - g.vb.x) * g.sc;
const by = g.oy + (my - g.vb.y) * g.sc;
transform = { k, x: cx - g.r.left - bx * k, y: cy - g.r.top - by * k };
applyTransform();
viewFromUrl = true;
return true;
}
function viewIsMoved() {
return transform.k > 1.015;
}
let urlSyncTimer = 0;
function syncViewUrl() {
clearTimeout(urlSyncTimer);
urlSyncTimer = setTimeout(() => {
try {
const q = new URLSearchParams(location.search);
if (curFrame) q.set("f", curFrame); else q.delete("f");
if (LANG === "zh") q.delete("lang"); else q.set("lang", LANG);
const vp = viewIsMoved() ? currentViewParam() : "";
if (vp) q.set("v", vp); else q.delete("v");
if (CUR_PIN) {
q.set("p", `${CUR_PIN.lon.toFixed(2)},${CUR_PIN.lat.toFixed(2)}`);
if (CUR_PIN.name) q.set("pn", CUR_PIN.name); else q.delete("pn");
} else { q.delete("p"); q.delete("pn"); }
const qs = q.toString();
const next = qs ? "?" + qs : location.pathname;
if (next !== location.search) history.replaceState(null, "", next);
} catch (e) {}
}, 420);
}
function applyPinFromUrl() {
const q = new URLSearchParams(location.search);
const raw = q.get("p");
if (!raw) return false;
const p = raw.split(",").map(Number);
if (p.length !== 2 || isNaN(p[0]) || isNaN(p[1])) return false;
const g = vbBox();
if (!g || !g.r.width) return false;
const vr = (q.get("v") || "").split(",").map(Number);
if (vr.length === 3 && vr[0] > 1) transform.k = Math.min(vr[0], 6);
focusSite({ lon: p[0], lat: p[1], site: q.get("pn") || "" }, { instant: true });
viewFromUrl = true;
return true;
}
function currentViewParam() {
const g = vbBox();
if (!g || !g.r.width) return "";
const cx = g.r.left + g.r.width / 2, cy = g.r.top + g.r.height / 2;
const mp = screenToMap(cx, cy);
if (!isFinite(mp[0]) || !isFinite(mp[1])) return "";
const [lon, lat] = proj.inv(mp[0], mp[1]);
if (!isFinite(lon) || !isFinite(lat)) return "";
return `${transform.k.toFixed(2)},${lon.toFixed(2)},${lat.toFixed(2)}`;
}
function pathOf(geom, lineMode) {
const out = [];
const ring = r => {
let d = "";
for (let i = 0; i < r.length; i++) {
const p = r[i];
const x = proj.x(p[0]).toFixed(1), y = proj.y(p[1]).toFixed(1);
d += (i ? "L" : "M") + x + " " + y;
}
return lineMode ? d : d + "Z";
};
if (geom.type === "Polygon") geom.coordinates.forEach(r => out.push(ring(r)));
else if (geom.type === "MultiPolygon") geom.coordinates.forEach(poly => poly.forEach(r => out.push(ring(r))));
else if (geom.type === "LineString") out.push(ring(geom.coordinates));
else if (geom.type === "MultiLineString") geom.coordinates.forEach(r => out.push(ring(r)));
return out.join("");
}
function pointInGeom(lon, lat, geom) {
let inside = false;
const test = ring => {
for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
const xi = ring[i][0], yi = ring[i][1], xj = ring[j][0], yj = ring[j][1];
if (((yi > lat) !== (yj > lat)) && (lon < (xj - xi) * (lat - yi) / (yj - yi) + xi)) inside = !inside;
}
};
if (geom.type === "Polygon") test(geom.coordinates[0]);
else if (geom.type === "MultiPolygon") geom.coordinates.forEach(p => test(p[0]));
return inside;
}
const DV_DIGIT = ["०","१","२","३","४","५","६","७","८","९"];
function dvNum(n) { return String(Math.abs(Math.round(n))).replace(/\d/g, d => DV_DIGIT[+d]); }
function eraText(e) {
if (!e) return "";
const st = (DATA.stages || []).find(x => x.id === e);
if (!st) return e;
return LANG === "hi" ? (STAGE_SHORT_HI[st.id] || st.hi || st.zh) : LANG === "en" ? (st.en || st.zh) : st.zh;
}
const PASS_ERA = {
"自古至今": ["ancient to the present", "प्राचीन काल से आज तक"],
"古代": ["ancient", "प्राचीन काल"],
"近代": ["modern", "आधुनिक काल"],
"十九世纪": ["19th century", "उन्नीसवीं शताब्दी"],
"自十三世纪至今": ["13th century to the present", "तेरहवीं शताब्दी से आज तक"],
"自七世纪至今": ["7th century to the present", "सातवीं शताब्दी से आज तक"],
"英属时期": ["British period", "ब्रिटिश काल"],
"自吠陀至英属": ["Vedic to British", "वैदिक काल से ब्रिटिश काल तक"],
"自孔雀至英属": ["Mauryan to British", "मौर्य काल से ब्रिटिश काल तक"],
"自古至英属": ["ancient to British", "प्राचीन काल से ब्रिटिश काल तक"],
"自伽色尼至莫卧儿": ["Ghaznavid to Mughal", "ग़ज़नवी से मुग़ल काल तक"],
"莫卧儿时期": ["Mughal period", "मुग़ल काल"],
"贵霜时期": ["Kushan period", "कुषाण काल"],
"德里苏丹国": ["Delhi Sultanate", "दिल्ली सल्तनत"],
"马拉塔与英印": ["Maratha and British India", "मराठा और ब्रिटिश भारत"],
"自泰米尔入喀拉拉": ["Tamil country into Kerala", "तमिल से केरल"],
"德干西道": ["the Deccan west road", "दक्कन पश्चिम मार्ग"],
"克什米尔通拉达克": ["Kashmir to Ladakh", "कश्मीर से लद्दाख"],
"自喜马偕尔入藏": ["Himachal into Tibet", "हिमाचल से तिब्बत"],
"自锡金入藏": ["Sikkim into Tibet", "सिक्किम से तिब्बत"],
"自克什米尔入旁遮普": ["Kashmir into the Punjab", "कश्मीर से पंजाब"],
"自旁遮普入克什米尔": ["the Punjab into Kashmir", "पंजाब से कश्मीर"],
"自库鲁入拉达克": ["Kullu into Ladakh", "कुल्लू से लद्दाख"],
"自马拉巴尔入泰米尔": ["Malabar into Tamil country", "मालाबार से तमिल"],
"自特拉凡科入马杜赖": ["Travancore into Madurai", "त्रावणकोर से मदुरै"],
"自喀布尔入旁遮普": ["Kabul into the Punjab", "काबुल से पंजाब"]
};
const PASS_VIA = new Set(["自泰米尔入喀拉拉", "德干西道", "克什米尔通拉达克", "自喜马偕尔入藏", "自锡金入藏",
"自克什米尔入旁遮普", "自旁遮普入克什米尔", "自库鲁入拉达克", "自马拉巴尔入泰米尔", "自特拉凡科入马杜赖", "自喀布尔入旁遮普"]);
function passAlt(v) { return LANG === "hi" ? numHi(v) : v.toLocaleString(); }
const PASS_GROUPS = [
{ id: "nw", zh: "西北门户 · 兴都库什与苏莱曼", en: "Northwest gates · Hindu Kush and Sulaiman", hi: "उत्तर-पश्चिमी द्वार · हिंदुकुश और सुलेमान" },
{ id: "north", zh: "北界 · 喀喇昆仑与喜马拉雅", en: "The northern wall · Karakoram and Himalaya", hi: "उत्तरी दीवार · काराकोरम और हिमालय" },
{ id: "east", zh: "东段 · 尼泊尔、锡金与阿萨姆", en: "The eastern gates · Nepal, Sikkim, Assam", hi: "पूर्वी द्वार · नेपाल, सिक्किम, असम" },
{ id: "ghats", zh: "西高止与南端", en: "The Western Ghats and the far south", hi: "पश्चिमी घाट और सुदूर दक्षिण" }
];
const PASS_GEO = {"白沙瓦":["Peshawar","पेशावर"], "喀布尔":["Kabul","काबुल"], "奎达":["Quetta","क्वेटा"], "坎大哈":["Kandahar","कंदहार"], "查曼":["Chaman","चमन"], "德拉伊斯梅尔汗":["Dera Ismail Khan","डेरा इस्माइल ख़ान"], "加兹尼":["Ghazni","ग़ज़नी"], "本努":["Bannu","बन्नू"], "斯利那加":["Srinagar","श्रीनगर"], "列城":["Leh","लेह"], "甘托克":["Gangtok","गंगटोक"], "亚东":["Yadong","यादोंग"], "巴德里纳特":["Badrinath","बद्रीनाथ"], "西藏":["Tibet","तिब्बत"], "尼提村":["Niti","नीति"], "贡吉":["Gunji","गुंजी"], "塔克拉科特":["Taklakot","तकलाकोट"], "金瑙尔":["Kinnaur","किन्नौर"], "扎达":["Zanda","ज़ांडा"], "马纳里":["Manali","मनाली"], "凯隆":["Keylong","केलांग"], "加德满都":["Kathmandu","काठमांडू"], "吉隆":["Gyirong","ग्यिरोंग"], "利多":["Ledo","लीडो"], "密支那":["Myitkyina","म्यित्क्यिना"], "因帕尔":["Imphal","इंफाल"], "达木":["Tamu","तामू"], "孟买":["Bombay","मुंबई"], "浦那":["Pune","पुणे"], "纳西克":["Nashik","नासिक"], "科泽科德":["Kozhikode","कोष़िक्कोड"], "哥印拜陀":["Coimbatore","कोयंबटूर"], "讷格尔科尔":["Nagercoil","नागरकोइल"], "马杜赖":["Madurai","मदुरै"], "拉乔里":["Rajouri","राजौरी"], "帕拉奇纳尔":["Parachinar","पाराचिनार"], "奎隆":["Quilon","कोल्लम"], "马尔加奥":["Margao","मडगाँव"], "贝尔高姆":["Belgaum","बेलगाम"], "吉里":["Jiri","जिरी"], "西里古里":["Siliguri","सिलीगुड़ी"]};
function passEnd(name) {
if (!name) return "";
const g = (typeof GAZ !== "undefined" && GAZ) ? GAZ.find(x => x.zh === name) : null;
const gl = PASS_GEO[name];
const label = LANG === "hi" ? (siteHi(name) || (gl ? gl[1] : name)) : LANG === "en" ? (siteEn(name) || (gl ? gl[0] : name)) : name;
if (!g) return `<span class="ps-end ps-end-plain">${label}</span>`;
return `<button type="button" class="ps-end" data-lore-go="${g.lon},${g.lat}">${label} ›</button>`;
}
const PASS_VIA_SET = typeof PASS_VIA !== "undefined" && PASS_VIA instanceof Set ? PASS_VIA : null;
function passEnds(p) {
if (!p.from || !p.to) return "";
if (PASS_VIA_SET && PASS_VIA_SET.has && PASS_VIA_SET.has(p.era)) return ""; // 走向型 era 已写明两端，不重复
return `<span class="ps-ends">${passEnd(p.from)}<i>—</i>${passEnd(p.to)}</span>`;
}
function passGroups() {
return PASS_GROUPS.map(g => {
const list = PASSES.filter(p => (p.grp || "ghats") === g.id).sort((a, b) => b.alt - a.alt);
if (!list.length) return "";
const head = `<li class="ps-grp"><span>${L3(g.zh, g.en, g.hi)}</span><em>${LANG === "hi" ? numHi(list.length) : list.length}</em></li>`;
return head + list.map(p2 => `<li>
<b>${sName(p2.zh, p2.en, p2.hi)}</b><em>${passAlt(p2.alt)} ${sKind("米","m","मी")}${p2.era ? " · " + passEraText(p2.era) : ""}</em>
${passEnds(p2)}
<span class="ps-note">${(LANG === "zh" ? p2.note : LANG === "hi" ? (p2.note_hi || p2.note_en || p2.note) : (p2.note_en || p2.note))}</span>
<button type="button" class="tr-site" data-lore-go="${p2.lon},${p2.lat}">${L3("定位","Locate","यहाँ जाएँ")}</button>
</li>`).join("");
}).join("");
}
function passEraText(e) {
if (!e) return "";
if (!PASS_ERA[e]) return eraText(e);           // 若是断代 id 走原逻辑
const via = PASS_VIA.has(e);
if (LANG === "zh") return (via ? "走向 " : "年代 ") + e;
const rec = PASS_ERA[e];
return LANG === "en" ? (via ? "Route: " : "Era: ") + rec[0]
: (via ? "मार्ग: " : "काल: ") + rec[1];
}
function fmtYear(y, lang) {
lang = lang || LANG;
if (lang === "hi") return y < 0 ? `${dvNum(y)} ई.पू.` : `${dvNum(y)} ई.`;
if (y < 0) return lang === "en" ? `${-y} BCE` : `前 ${-y}`;
return lang === "en" ? `${y} CE` : `${y}`;
}
function fmtYearTick(y) {
if (LANG === "hi") return dvNum(y);
if (LANG === "zh") return String(y < 0 ? -y : y);
return String(y < 0 ? -y : y);
}
function fmtYearShort(y) {
if (LANG === "hi") return (y < 0 ? "ई.पू. " : "") + dvNum(y);
if (y < 0) return (LANG !== "zh" ? "" : "前") + (-y);
return String(y);
}
function fmtSpan(a, b) {
if (LANG === "hi") {
const g = v => v < 0 ? `${dvNum(v)} ई.पू.` : `${dvNum(v)} ई.`;
return `${g(a)} — ${g(b)}`;
}
if (LANG !== "zh") {
const f = v => v < 0 ? `${-v} BCE` : `${v} CE`;
return `${f(a)} — ${f(b)}`;
}
const f = v => v < 0 ? `前 ${-v}` : `${v}`;
return `${f(a)} — ${f(b)}`;
}
function buildCoastHatch() {
const g = $("#gl-coast-hatch");
const land = $("#land");
if (!g || !land) return;
const d = land.getAttribute("d");
if (!d) return;
const RINGS = [
[44, 0.035],
[30, 0.045],
[19, 0.058],
[10, 0.082],
[4.5, 0.12]
];
let out = "";
RINGS.forEach(([w, op]) => {
out += `<path d="${d}" fill="none" stroke="#6a6558" stroke-width="${w}" opacity="${op}" stroke-linejoin="round"/>`;
});
g.innerHTML = out;
}
function buildSeaOrnament() {
const g = $("#gl-sea-orn");
if (!g) return;
const parts = [];
const P = (lon, lat) => [proj.x(lon), proj.y(lat)];
const INK = "#7a6f5b", GOLD = "#8a6a3e";   // 纸面锡色：浅海改纸色后，纹样以淡墨压印而非白线
const [cx, cy] = P(65.0, 12.2);
const R = 104;
for (let i = 0; i < 16; i++) {
const a = (i / 16) * Math.PI * 2, L = 2600;
parts.push(`<line x1="${cx.toFixed(1)}" y1="${cy.toFixed(1)}" x2="${(cx + Math.cos(a) * L).toFixed(1)}" y2="${(cy + Math.sin(a) * L).toFixed(1)}" stroke="${INK}" stroke-width="1.05" opacity="0.10"/>`);
}
let petals = "";
for (let i = 0; i < 8; i++) {
const r = R * 0.94;
petals += `<path d="M0 0C${(r * 0.18).toFixed(1)} ${(-r * 0.30).toFixed(1)} ${(r * 0.66).toFixed(1)} ${(-r * 0.25).toFixed(1)} ${r.toFixed(1)} 0C${(r * 0.66).toFixed(1)} ${(r * 0.25).toFixed(1)} ${(r * 0.18).toFixed(1)} ${(r * 0.30).toFixed(1)} 0 0Z" transform="rotate(${(i * 45).toFixed(1)})"/>`;
}
parts.push(`<g transform="translate(${cx.toFixed(1)} ${cy.toFixed(1)})" fill="none" stroke="${INK}" stroke-width="1.4" opacity="0.50">${petals}</g>`);
parts.push(`<circle cx="${cx.toFixed(1)}" cy="${cy.toFixed(1)}" r="${R.toFixed(1)}" fill="none" stroke="${INK}" stroke-width="1.5" opacity="0.52"/>`);
parts.push(`<circle cx="${cx.toFixed(1)}" cy="${cy.toFixed(1)}" r="${(R * 1.08).toFixed(1)}" fill="none" stroke="${INK}" stroke-width="1" opacity="0.28"/>`);
parts.push(`<circle cx="${cx.toFixed(1)}" cy="${cy.toFixed(1)}" r="${(R * 0.17).toFixed(1)}" fill="${INK}" opacity="0.34"/>`);
for (let i = 0; i < 24; i++) {
const a = (i / 24) * Math.PI * 2, rr = R * 1.045;
parts.push(`<circle cx="${(cx + Math.cos(a) * rr).toFixed(1)}" cy="${(cy + Math.sin(a) * rr).toFixed(1)}" r="1.6" fill="${INK}" opacity="0.40"/>`);
}
const curlD = (x0, y0, r, len, amp, rot, flip) => {
const turns = 2.05, N = 30, r0 = r * 0.10;
const ca = Math.cos(rot), sa = Math.sin(rot);
const T = (px, py) => {
const sx = flip * px;
return [(x0 + sx * ca - py * sa).toFixed(1), (y0 + sx * sa + py * ca).toFixed(1)];
};
let d = "";
for (let i = 0; i <= N; i++) {
const t = i / N;
const th = (1 - t) * turns * Math.PI * 2;
const rr = r0 + (r - r0) * t;
const pt = T(Math.cos(th) * rr, Math.sin(th) * rr);
d += `${i === 0 ? "M" : "L"}${pt[0]} ${pt[1]}`;
}
const c1 = T(r + len * 0.33, -amp * 1.18), c2 = T(r + len * 0.72, -amp * 1.02), c3 = T(r + len, -amp * 0.04);
d += `C${c1[0]} ${c1[1]} ${c2[0]} ${c2[1]} ${c3[0]} ${c3[1]}`;
return d;
};
const seaBands = ["", "", ""];
const emit = (d, op) => { seaBands[op < 0.86 ? 0 : op < 0.98 ? 1 : 2] += d; };
const seaBand = (lonA, lonB, stepX, stepY, r, len, amp, op) => {
const [xa] = P(lonA, 0), [xb] = P(lonB, 0);
const yTop = proj.y(27), yBot = proj.y(-8);
let ri = 0;
for (let y = yTop; y < yBot; y += stepY, ri++) {
const flip = ri % 2 ? -1 : 1;
for (let x = xa, ci = 0; x < xb; x += stepX, ci++) {
if (((ci * 7 + ri * 13) % 9) < 2) continue;
const jx = Math.sin(ci * 2.7 + ri * 1.9) * stepX * 0.14;
const jy = Math.sin(ci * 1.3 + ri * 2.6) * stepY * 0.18;
const k = 1 + Math.sin(ci * 1.9 + ri * 0.7) * 0.14;
emit(curlD(x + jx, y + jy, r * k, len * k, amp * k, 0, flip), op * (0.86 + Math.sin(ci + ri) * 0.14));
}
}
};
const wOp = window.innerWidth < 900 ? 0.76 : 1;
seaBand(56, 101, 92, 46, 20, 104, 15, 0.30 * wOp);
const lw = window.innerWidth < 900 ? 1.1 : 1.25;
[0.20, 0.27, 0.34].forEach((o, i) => {
if (!seaBands[i]) return;
parts.push(`<path d="${seaBands[i]}" fill="none" stroke="${INK}" stroke-width="${lw}" opacity="${(o * wOp).toFixed(3)}" stroke-linecap="round" vector-effect="non-scaling-stroke"/>`);
});
const fish = (lon, lat, s, rot, op) => {
const [x, y] = P(lon, lat);
const body = `M${(-0.30 * s).toFixed(1)} 0C${(-0.20 * s).toFixed(1)} ${(-0.20 * s).toFixed(1)} ${(0.16 * s).toFixed(1)} ${(-0.20 * s).toFixed(1)} ${(0.34 * s).toFixed(1)} 0C${(0.16 * s).toFixed(1)} ${(0.20 * s).toFixed(1)} ${(-0.20 * s).toFixed(1)} ${(0.20 * s).toFixed(1)} ${(-0.30 * s).toFixed(1)} 0Z`;
const tail = `M${(-0.28 * s).toFixed(1)} 0L${(-0.54 * s).toFixed(1)} ${(-0.17 * s).toFixed(1)}L${(-0.46 * s).toFixed(1)} 0L${(-0.54 * s).toFixed(1)} ${(0.17 * s).toFixed(1)}Z`;
return `<g transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${rot})" fill="none" stroke="${INK}" stroke-width="1.1" opacity="${op}">`
+ `<path d="${body}"/><path d="${tail}"/><circle cx="${(0.20 * s).toFixed(1)}" cy="${(-0.03 * s).toFixed(1)}" r="1.5" fill="${INK}" stroke="none"/></g>`;
};
const lotus = (lon, lat, s, rot, op) => {
const [x, y] = P(lon, lat);
let pl = "";
for (let i = 0; i < 7; i++) {
const a = -90 + (i - 3) * 25;
pl += `<path d="M0 0C${(-s * 0.15).toFixed(1)} ${(-s * 0.40).toFixed(1)} ${(-s * 0.09).toFixed(1)} ${(-s * 0.84).toFixed(1)} 0 ${(-s).toFixed(1)}C${(s * 0.09).toFixed(1)} ${(-s * 0.84).toFixed(1)} ${(s * 0.15).toFixed(1)} ${(-s * 0.40).toFixed(1)} 0 0Z" transform="rotate(${a})"/>`;
}
return `<g transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${rot})" fill="none" stroke="${GOLD}" stroke-width="1.05" opacity="${op}">${pl}<path d="M${(-s * 0.5).toFixed(1)} 0A${(s * 0.5).toFixed(1)} ${(s * 0.5).toFixed(1)} 0 0 0 ${(s * 0.5).toFixed(1)} 0" /></g>`;
};
const smallOp = window.innerWidth < 900 ? 0.17 : 0.26;
parts.push(fish(64.6, 11.4, 62, -9, 0.34));
parts.push(fish(92.6, 8.4, 54, 170, 0.30));
parts.push(fish(70.6, 2.2, 46, 4, 0.26));
parts.push(lotus(60.0, 4.2, 34, -6, 0.30));
parts.push(lotus(94.2, 12.8, 30, 9, 0.26));
g.innerHTML = parts.join("");
g.setAttribute("opacity", "0.30");
g.style.display = "";
}
function applyEvExtra(evExtra) {
if (!evExtra) return;
Object.keys(evExtra).forEach(sid => {
const st = ((DATA.stages) || []).find(x => x.id === sid);
if (!st) return;
st.events = st.events || [];
const seen = new Set(st.events.map(e => e.year + "|" + (e.site || "")));
evExtra[sid].forEach(e => {
const k = e.year + "|" + (e.site || "");
if (seen.has(k)) return;
seen.add(k); st.events.push(e);
});
st.events.sort((a, b) => a.year - b.year);
});
}
async function hydrateExtras() {
const g = (n, d) => fetch("data/" + n + ".json?b=" + BUILD).then(r => r.json()).catch(() => d);
const [rg, fig, gen, gaz, pn, ev, ps, pm, rt, ch, po, bp, tm, ft, rp, rs, rv, pt, es, rn, jv, pc, sc] = await Promise.all([
g("regions", null), g("figures", null), g("genealogy", null), g("gazetteer", []), g("polity-notes", {}),
g("events-extra", {}), g("passes", []), g("poems", []), g("region-tracks", {}), g("china-era", {}),
g("ports", []), g("battles", []), g("temples", []), g("forts", []), g("region-poems", {}), g("routes", []),
g("revolts", []), g("polity-track", {}), g("stage-essay", {}), g("role-notes", {}), g("journey-via", {}),
g("polity-colors", {}), g("site-coords", {})
]);
if (rg) { REGIONS = rg; try { buildRegions(rg); } catch (e) {} }
FIGURES = fig || {}; GENE = gen || null; GAZ = gaz || []; POLNOTES = pn || {};
WORLD = {}; PASSES = ps || []; POEMS = pm || []; REGTRACK = rt || {}; CHINAERA = ch || {};
PORTS = po || []; BATTLES = bp || []; TEMPLES = tm || []; FORTS = ft || []; REGPOEMS = rp || {};
ROUTES = rs || []; REVOLTS = rv || []; if (REVOLTS.forEach) REVOLTS.forEach((v, i) => { const h = REVOLT_HI[i]; if (h) { v.hi = h[0]; v.out_hi = h[1]; } }); POLTRACK = pt || {}; ESSAY = es || {}; ROLE_NOTES = rn || {}; VIA = jv || {}; POLCOL = pc || {}; SITECOORD = sc || {};
applyEvExtra(ev);
try { gotoFrame(curFrame, { silent: true }); } catch (e) {}
panelExtras(g);
}
let panelExtrasIn = false;
function panelExtras(g) {
if (panelExtrasIn) return;
panelExtrasIn = true;
const run = () => {
g("quotations", []).then(v => { QUOTES = v || []; }).catch(() => {});
g("world", {}).then(v => { WORLD = v || {}; }).catch(() => {});
};
const go = () => { if (window.requestIdleCallback) requestIdleCallback(run, { timeout: 5000 }); else setTimeout(run, 900); };
setTimeout(go, window.innerWidth < 900 ? 1800 : 700);
}
const PERF = n => { try { performance.mark("b:" + n); } catch (e) {} };
async function boot() {
PERF("start");
initProjection();
buildTimelineStatic();
applyLang();
(function initDeva(){
let timer = null;
const tick = () => { if (LANG !== "hi") return; clearTimeout(timer); timer = setTimeout(devaPass, 70); };
["#chronicle-pane", "#legend", "#gl-polities", "#gl-sites", "#gl-regions", "#gl-phys", "#gl-labels", "#tl-bands",
"#gl-quiz", "#quiz-result", "#lore-sheet", "#doc-sheet", "#src-sheet", "#about-sheet", "#gene-card", "#search-drop", "#tags", "#map-foot"]
.forEach(sel => { const el = document.querySelector(sel); if (el) new MutationObserver(tick).observe(el, { childList: true, subtree: true, characterData: true }); });
devaPass();
})();
const [stages, land, regions, rivers, figures, gene, paleo, sites, landFar,
persons, gaz, polnotes, quotes, evExtra, pBio, world, passes, poems, rtrack, chin, ports, btl, tmpl, frts, rpoem, rts, rvt, pTrack, essay, phys, rnotes, jvia] = await Promise.all([
fetch("data/stages.json?b=" + BUILD).then(r => r.json()),
fetch("data/land.json?b=" + BUILD).then(r => r.json()),
Promise.resolve(null),
Promise.resolve(null),   // rivers：只给首帧后的装饰层，移出关键路径
Promise.resolve(null),
Promise.resolve(null),
Promise.resolve(null),   // paleo：同上
fetch("data/sites.json?b=" + BUILD).then(r => r.json()).catch(() => null),
Promise.resolve(null),   // land-far：周边陆地遮罩，首帧后再补
(typeof window.__peopleStage === "function")
? Promise.resolve(null)
: fetch("data/persons.json?b=" + BUILD).then(r => r.json()).catch(() => []),
Promise.resolve(null),
Promise.resolve(null),
Promise.resolve(null),
Promise.resolve(null),
(typeof window.__peopleStage === "function")
? Promise.resolve(null)
: fetch("data/person-bio.json?b=" + BUILD).then(r => r.json()).catch(() => ({})),
Promise.resolve(null),
Promise.resolve(null),
Promise.resolve(null),
Promise.resolve(null),
Promise.resolve(null),
Promise.resolve(null),
Promise.resolve(null),
Promise.resolve(null),
Promise.resolve(null),
Promise.resolve(null),
Promise.resolve(null),
Promise.resolve(null),
Promise.resolve(null),
Promise.resolve(null),
Promise.resolve(null),
Promise.resolve(null),
Promise.resolve(null)
]);
PERF("data");
DATA = stages;
LAND = land;
FIGURES = figures || {};
PERSONS = (persons && persons.length) ? persons : (window.__D_PERSONS || []);
GAZ = gaz || [];
POLNOTES = polnotes || {};
QUOTES = quotes || [];
ROLE_NOTES = rnotes || {};
VIA = jvia || {};
PBIO = (() => {
const o = {};
if (!pBio || typeof pBio !== "object") return o;
for (const k in pBio) o[k] = bioRows(pBio[k]);
return o;
})();
WORLD = world || {};
PASSES = passes || [];
POEMS = poems || [];
REGTRACK = rtrack || {};
REGPOEMS = rpoem || {};
ROUTES = rts || [];
REVOLTS = rvt || [];
REVOLTS.forEach((v, i) => { const h = REVOLT_HI[i]; if (h) { v.hi = h[0]; v.out_hi = h[1]; } });
CHINAERA = chin || {};
POLTRACK = pTrack || {};
ESSAY = essay || {};
PHYSGEO = phys || [];
PORTS = ports || [];
BATTLES = btl || [];
TEMPLES = tmpl || [];
FORTS = frts || [];
applyEvExtra(evExtra);
GENE = gene || null;
PALEO = paleo || null;
SITES = (sites && sites.sites) || [];
REGIONS = regions;
CONTENT_BOX = { x0: proj.x(60.5052), x1: proj.x(97.4152), y0: proj.y(38.4904), y1: proj.y(5.9185) };
fitView();
if (!applyPinFromUrl()) applyUrlView();
const cfd = pathOf(land.geometry);          // 2870 点，只算一次，四处复用
$("#land").setAttribute("d", cfd);
const sh = $("#land-shadow"); if (sh) sh.setAttribute("d", cfd);
$("#coast").setAttribute("d", cfd);
["coast-foam-a", "coast-foam-b", "coast-foam"].forEach(id => { const n = $("#" + id); if (n) n.setAttribute("d", cfd); });
$("#land-clip").setAttribute("d", cfd);
PERF("paths");
const ri = $("#relief-img");
ri.setAttribute("clip-path", "url(#landClip)");
const narrowImg = window.innerWidth < 760;
if (narrowImg) document.body.classList.add("rid-flat");
ri.setAttribute("href", (narrowImg ? "assets/relief-m.jpg" : "assets/relief.jpg") + "?b=" + BUILD); // 立刻开下，别等渐显
setTimeout(() => ri.setAttribute("opacity", "1"), 260);
const rx1 = proj.x(45.0), rx2 = proj.x(112.5);
const ry1 = proj.y(45.06), ry2 = proj.y(-5.57);
ri.setAttribute("x", rx1.toFixed(1)); ri.setAttribute("y", ry1.toFixed(1));
ri.setAttribute("width", (rx2 - rx1).toFixed(1)); ri.setAttribute("height", (ry2 - ry1).toFixed(1));
const idle = fn => { const r = window.requestIdleCallback || (f => setTimeout(f, 120)); r(fn, { timeout: 2500 }); };
idle(() => { buildSeaOrnament(); buildCoastHatch(); });
if (regions) idle(() => buildRegions(regions));
buildTimeline();
PERF("layers");
const lazyGeo = () => {
fetch("data/rivers.json?b=" + BUILD).then(r => r.json()).then(v => { if (v && v.features) { buildRivers(v); } }).catch(() => {});
fetch("data/paleo.json?b=" + BUILD).then(r => r.json()).then(v => { PALEO = v; buildPaleo(); }).catch(() => {});
fetch("data/land-far.json?b=" + BUILD).then(r => r.json()).then(v => {
const lv = $("#land-veil"); if (lv && v && v.geometry) lv.setAttribute("d", pathOf(v.geometry));
}).catch(() => {});
fetch("data/physgeo.json?b=" + BUILD).then(r => r.json()).then(v => { if (v) { PHYSGEO = v; buildPhysLabels(); } }).catch(() => {});
};
requestAnimationFrame(() => setTimeout(lazyGeo, window.innerWidth < 900 ? 320 : 140));
bindUI();
bindSrcSheet();
bindLoreSheet();
bindQuiz();
bindGenealogy();
bindPromo();
if (window.innerWidth < 900) { const lgEl = $("#legend"); if (lgEl) lgEl.classList.add("is-collapsed"); }
const params = new URLSearchParams(location.search);
let f = params.get("f");
if (!f || !stageOfFrame(f)) f = DATA.stages[0].frames[0].id;
gotoFrame(f, { silent: true });
PERF("frame");
if (params.get("year")) setYear(parseInt(params.get("year"), 10), true);
try { if (window.__peoplePrefetch) window.__peoplePrefetch((stageOfFrame(f) || {}).id || ""); } catch (e) {}
setTimeout(hydrateExtras, 500);
requestAnimationFrame(() => {
PERF("ready");
const bs = $("#boot-screen");
if (bs) { bs.classList.add("is-done"); setTimeout(() => bs.remove(), 700); }
});
}
function buildPaleo() {
const g = $("#gl-paleo");
if (!g) return;
if (!PALEO) { g.innerHTML = ""; return; }
const on = $("#chk-paleo");
g.style.display = (on && on.checked) ? "" : "none";
const parts = [];
(PALEO.shores || []).forEach(sh => {
const d = sh.coords.map((c, i) => `${i ? "L" : "M"}${proj.x(c[0]).toFixed(1)} ${proj.y(c[1]).toFixed(1)}`).join("");
parts.push(`<path class="paleo-shore" d="${d}" fill="none" stroke="rgba(120,138,132,.85)" stroke-width="1.4" stroke-dasharray="5 4" stroke-linecap="round" vector-effect="non-scaling-stroke"/>`);
});
(PALEO.sites || []).forEach(s => {
const x = proj.x(s.lon), y = proj.y(s.lat);
const name = LANG !== "zh" ? s.en : s.zh;
parts.push(`<g class="paleo-site" data-id="${s.en}" data-era="${s.year}">
<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="3.2" fill="none" stroke="rgba(120,138,132,.9)" stroke-width="1.2"/>
<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="1" fill="rgba(120,138,132,.9)"/>
<text x="${(x + 6).toFixed(1)}" y="${(y + 3.4).toFixed(1)}" font-size="9.5" font-style="italic" fill="rgba(74,92,86,.92)" stroke="rgba(248,243,232,.85)" stroke-width="2.4" paint-order="stroke">${name}</text>
</g>`);
});
g.innerHTML = parts.join("");
g.querySelectorAll(".paleo-site").forEach(el => {
el.style.cursor = "help";
el.addEventListener("click", () => {
const s = (PALEO.sites || []).find(x => x.en === el.dataset.id);
if (!s) return;
const note = LANG !== "zh" ? s.en_note : s.zh_note;
toast(`${LANG !== "zh" ? s.en : s.zh} · ${fmtYear(s.year)} — ${note}`);
});
});
}
function fadePaleo(year) {
const g = $("#gl-paleo");
if (!g || !g.childNodes.length) return;
g.querySelectorAll(".paleo-site").forEach(el => {
const y0 = parseFloat(el.dataset.era) || -2000;
const k = Math.max(0, Math.min(1, 1 - (year - (y0 + 200)) / 2400));
el.style.opacity = (0.42 + k * 0.58).toFixed(3);
});
const shoreK = Math.max(0, Math.min(1, 1 - (year + 1400) / 3000));
g.querySelectorAll(".paleo-shore").forEach(el => el.style.opacity = (0.34 + shoreK * 0.66).toFixed(3));
}
function buildRegions(geo) {
const g = $("#gl-regions");
if (!g) return;
let d = "";
geo.features.forEach(f => { d += pathOf(f.geometry, 2); });
g.innerHTML = `<path d="${d}" fill="none" stroke="#5f4c31" stroke-width="0.45" stroke-opacity="0.3" stroke-linejoin="round" vector-effect="non-scaling-stroke"/>`;
}
const RIVER_ZH = {
"Ganges": "恒河", "Indus": "印度河", "Brahmaputra": "布拉马普特拉河", "Yamuna": "亚穆纳河",
"Jhelum": "杰赫勒姆河", "Chenab": "奇纳布河", "Sutlej": "萨特莱杰河", "Narmada": "纳尔默达河",
"Tapi": "塔普蒂河", "Godävari": "哥达瓦里河", "Krishna": "克里希纳河", "Cauvery": "高韦里河",
"Mahäna Nadï": "默哈讷迪河", "Chambal": "昌巴尔河", "Amu  Darya": "阿姆河", "Helmand": "赫尔曼德河",
"Tarim": "塔里木河", "Yarlung": "雅鲁藏布江", "Salween": "萨尔温江", "Ayeyarwady": "伊洛瓦底江"
};
let lastRegionWide = null;
let siteBoxes = [];
function renderRegionNames() {
const g = $("#gl-region-labels");
if (!g || !REGIONS || !REGIONS.features) return;
g.innerHTML = "";
const wide = transform.k >= 1.8;
lastRegionWide = wide;
const pick = REGIONS.features.map(f => {
const polys = f.geometry.type === "Polygon" ? [f.geometry.coordinates] : f.geometry.coordinates;
let x0 = 999, x1 = -999, y0 = 999, y1 = -999;
polys.forEach(poly => poly[0].forEach(pt => {
if (pt[0] < x0) x0 = pt[0];
if (pt[0] > x1) x1 = pt[0];
if (pt[1] < y0) y0 = pt[1];
if (pt[1] > y1) y1 = pt[1];
}));
return { f, a: (x1 - x0) * (y1 - y0) };
}).sort((p, q) => q.a - p.a);
const list = wide ? pick : pick.slice(0, 6);
const boxes = [];
list.forEach(({ f }) => {
const nm = LANG !== "zh" ? (f.properties.en || f.properties.zh) : f.properties.zh;
if (!nm) return;
const c = regionCentroid(f);
const x = proj.x(c[0]), y = proj.y(c[1]);
const fs = (window.innerWidth < 900 ? 13.6 : 10.0);
const lw = nm.length * fs * (LANG !== "zh" ? 0.56 : 1.02);
const box = { x: x - lw / 2, y: y - fs * 0.6, w: lw, h: fs * 1.1 };
const pad = 3;
const hitBig = (labelBoxes || []).some(b => b.h > BIG_H && !(box.x - pad > b.x + b.w || box.x + box.w + pad < b.x || box.y - pad > b.y + b.h || box.y + box.h + pad < b.y));
if (hitBig) return;
const hitSite = (siteBoxes || []).some(b => !(box.x - 3 > b.x + b.w || box.x + box.w + 3 < b.x || box.y - 2 > b.y + b.h || box.y + box.h + 2 < b.y));
if (hitSite) return;
const hitSelf = boxes.some(b => !(box.x - 4 > b.x + b.w || box.x + box.w + 4 < b.x || box.y - 3 > b.y + b.h || box.y + box.h + 3 < b.y));
if (hitSelf) return;
boxes.push(box);
const t = document.createElementNS(NS, "text");
t.setAttribute("class", "region-lbl");
t.dataset.lx = x.toFixed(1); t.dataset.ly = y.toFixed(1);
t.setAttribute("transform", `translate(${x.toFixed(1)} ${y.toFixed(1)})`);
t.setAttribute("font-size", fs.toFixed(1));
t.setAttribute("text-anchor", "middle");
t.textContent = nm;
t.style.cursor = "pointer";
t.addEventListener("click", ev => {
ev.stopPropagation();
openLore("regionx", f.properties.key);
});
g.appendChild(t);
});
}
function dedupeSiteLabels() {
const sites = [...document.querySelectorAll("#gl-sites .site-tag")].map(g => {
const t = g.querySelector("text");
return { s: t ? t.textContent.trim() : "", x: parseFloat(g.dataset.lx || "0"), y: parseFloat(g.dataset.ly || "0") };
}).filter(o => o.s);
if (!sites.length) return;
document.querySelectorAll("#gl-markers text").forEach(t => {
const s = t.textContent.trim();
const x = parseFloat(t.dataset.lx || "0"), y = parseFloat(t.dataset.ly || "0");
if (sites.some(o => o.s === s && Math.hypot(o.x - x, o.y - y) < 52)) t.remove();
});
}
function renderSites(frame) {
const g = $("#gl-sites");
if (!g) return;
g.innerHTML = "";
const on = $("#chk-sites") && $("#chk-sites").checked;
if (!on || !SITES || !SITES.length || !frame) return;
const y = frame.year;
const maxR = transform.k >= 2.6 ? 3 : transform.k >= 1.6 ? 2 : 2;
const used = [];
siteBoxes = used;
let shown = 0;
const seenLbl = new Set();
const MAXS = window.innerWidth < 900
? (transform.k >= 2.6 ? 26 : transform.k >= 2 ? 20 : 12)
: (transform.k >= 2.6 ? 40 : transform.k >= 2 ? 32 : transform.k >= 1.4 ? 22 : 16);
const KIND_COLOR = { temple: "#7d3a22", city: "#3f3428", port: "#265a70" };
SITES.slice().sort((a, b) => a.r - b.r).forEach(s => {
if (shown >= MAXS) return;
if (y < s.from || y > s.to) return;
if (s.r > maxR) return;
if (s.lon < BBOX[0] || s.lon > BBOX[2] || s.lat < BBOX[1] || s.lat > BBOX[3]) return;
const x = proj.x(s.lon), yy = proj.y(s.lat);
const label = LANG === "hi" ? (siteHi(s.zh) || siteHiLoose("", s.en) || s.en) : LANG === "en" ? s.en : s.zh;
const key = label + "|" + Math.round(x / 9) + "|" + Math.round(yy / 9);
if (seenLbl.has(key)) return;
seenLbl.add(key);
const fs = 9.7 / Math.max(viewScale || 1, .18) * (window.innerWidth < 900 ? 1.36 : 1.0);
const lw = label.length * fs * (LANG !== "zh" ? 0.34 : 0.97);
const box = { x: x + 5, y: yy - fs * 0.62, w: lw, h: fs * 1.1 };
const pad = 2.4;
const hitLbl = (labelBoxes || []).some(b => b.h > BIG_H && !(box.x - pad > b.x + b.w || box.x + box.w + pad < b.x || box.y - pad > b.y + b.h || box.y + box.h + pad < b.y));
if (hitLbl) return;
const hitSite = used.some(b => !(box.x - 3 > b.x + b.w || box.x + box.w + 3 < b.x || box.y - 2 > b.y + b.h || box.y + box.h + 2 < b.y));
if (hitSite) return;
used.push(box);
shown++;
const col = KIND_COLOR[s.kind] || "#3f3428";
const node = document.createElementNS(NS, "g");
node.setAttribute("class", "site " + s.kind);
node.innerHTML = `<circle cx="${x.toFixed(1)}" cy="${yy.toFixed(1)}" r="${s.kind === "temple" ? 2.4 : 2.1}" fill="${col}" fill-opacity=".8" stroke="#f7f0e0" stroke-width=".9" style="pointer-events:auto;cursor:pointer"/>`
+ `<g class="site-tag" data-lx="${(x + 5).toFixed(1)}" data-ly="${(yy + 3.1).toFixed(1)}" transform="translate(${(x + 5).toFixed(1)} ${(yy + 3.1).toFixed(1)})">`
+ `<text style="pointer-events:none;paint-order:stroke;stroke:#f8f2e4;stroke-width:${(fs * .09).toFixed(2)}px;stroke-linejoin:round" font-size="${fs}" fill="${col}" fill-opacity=".92">${label}</text></g>`;
node.querySelector(".site-tag").dataset.base = box.x.toFixed(1);
const KIND_ZH = { temple: "圣迹", city: "名城", port: "海港" };
const KIND_EN = { temple: "Shrine", city: "City", port: "Port" };
const kin = LANG === "hi" ? (L(KIND_ZH[s.kind], KIND_EN[s.kind])) : LANG === "en" ? KIND_EN[s.kind] : KIND_ZH[s.kind];
const span = LANG === "hi"
? `${spanHi((s.from < 0 ? -s.from + " BCE" : s.from + " CE"))} — ${spanHi(s.to + " CE")}`
: LANG === "en"
? `${s.from < 0 ? -s.from + " BCE" : s.from + " CE"} — ${s.to} CE`
: `${s.from < 0 ? "前" + (-s.from) : s.from} — ${s.to}`;
node.addEventListener("mouseenter", ev => {
const tip = $("#tooltip");
if (!tip) return;
tip.innerHTML = `${LANG === "hi" ? label : LANG === "en" ? s.en : s.zh}<small>${kin} · ${span}</small>`;
tip.classList.add("on");
moveTip(ev);
});
node.addEventListener("mousemove", moveTip);
node.addEventListener("mouseleave", hideTip);
node.style.cursor = "pointer";
node.addEventListener("pointerdown", ev => { ev.stopPropagation(); });
node.addEventListener("click", ev => {
ev.stopPropagation();
hideTip();
focusSite({ lon: s.lon, lat: s.lat, site: LANG === "hi" ? (siteHi(s.zh) || s.zh) : LANG === "en" ? s.en : s.zh });
});
g.appendChild(node);
});
const sn = snapCache.get(curFrame);
if (sn && sn.polities) {
const have = new Set([...g.querySelectorAll(".site-tag text")].map(t => t.textContent.trim()));
sn.polities.slice().sort((a, b) => (b.area || 0) - (a.area || 0)).forEach(p => {
const nm = LANG === "hi" ? (polHi(p.cap, p.capEn) || p.capEn || "") : LANG === "en" ? (p.capEn || "") : (p.cap || "");
if (!nm || have.has(nm)) return;
const x = proj.x(p.lon), yy = proj.y(p.lat);
const fsz = 9.7 / Math.max(viewScale || 1, .18);
const lw = nm.length * fsz * (LANG !== "zh" ? 0.34 : 0.97);
const box = { x: x + 5, y: yy - fsz * 0.62, w: lw, h: fsz * 1.1 };
if (used.some(b => !(box.x - 3 > b.x + b.w || box.x + box.w + 3 < b.x || box.y - 2 > b.y + b.h || box.y + box.h + 2 < b.y))) return;
used.push(box); have.add(nm);
const node = document.createElementNS(NS, "g");
node.setAttribute("class", "site city");
node.innerHTML = `<circle cx="${x.toFixed(1)}" cy="${yy.toFixed(1)}" r="2.1" fill="#3f3428" fill-opacity=".72" stroke="#f7f0e0" stroke-width=".9" style="pointer-events:auto;cursor:pointer"/>`
+ `<g class="site-tag" data-lx="${(x + 5).toFixed(1)}" data-ly="${(yy + 3.1).toFixed(1)}" transform="translate(${(x + 5).toFixed(1)} ${(yy + 3.1).toFixed(1)})">`
+ `<text style="pointer-events:none;paint-order:stroke;stroke:#f8f2e4;stroke-width:${(fsz * .09).toFixed(2)}px;stroke-linejoin:round" font-size="${fsz}" fill="#3f3428" fill-opacity=".92">${nm}</text></g>`;
node.addEventListener("pointerdown", ev => { ev.stopPropagation(); });
node.addEventListener("click", ev => { ev.stopPropagation(); focusSite({ lon: p.lon, lat: p.lat, site: nm }); });
g.appendChild(node);
});
}
dedupeSiteLabels();
}
const RIVER_HI = {
"Ganges":"गंगा","Indus":"सिंधु","Brahmaputra":"ब्रह्मपुत्र","Yamuna":"यमुना","Jhelum":"झेलम",
"Chenab":"चिनाब","Sutlej":"सतलज","Narmada":"नर्मदा","Tapi":"ताप्ती","Godävari":"गोदावरी",
"Krishna":"कृष्णा","Cauvery":"कावेरी","Mahäna Nadï":"महानदी","Chambal":"चंबल",
"Amu  Darya":"अमू दर्या","Helmand":"हेलमंद","Tarim":"तारिम","Yarlung":"यरलुंग",
"Salween":"सल्वीन","Ayeyarwady":"इरावदी",
};
function renderRiverLabels() {
const g = $("#gl-rivers");
const geo = RIVERS_GEO;
if (!g || !geo) return;
g.querySelectorAll(".river-lbl").forEach(n => n.remove());
const taken = (labelBoxes || []).slice();
const parts = [];
const MAJOR = ["Ganges", "Indus", "Brahmaputra", "Yamuna", "Narmada", "Godävari", "Krishna", "Cauvery"];
const feats = (geo.features || []).slice().sort((a, b) => {
const ia = MAJOR.indexOf(a.properties.name), ib = MAJOR.indexOf(b.properties.name);
return (ia < 0 ? 99 : ia) - (ib < 0 ? 99 : ib);
});
feats.forEach(f => {
const nm = f.properties.name;
if (!nm || !RIVER_ZH[nm]) return;
const isMajor = MAJOR.indexOf(nm) >= 0;
if (!isMajor && window.innerWidth < 760) return;
const polys = f.geometry.type === "LineString" ? [f.geometry.coordinates] : f.geometry.coordinates;
let pts = null, total = 0;
polys.forEach(line => {
if (!Array.isArray(line) || !Array.isArray(line[0]) || typeof line[0][0] !== "number") return;
let L = 0;
for (let i = 1; i < line.length; i++) L += Math.hypot(line[i][0] - line[i - 1][0], line[i][1] - line[i - 1][1]);
if (L > total) { total = L; pts = line; }
});
if (!pts || total < 2.5) return;
const fracs = isMajor ? [0.5, 0.4, 0.6] : [0.5, 0.35, 0.65, 0.24, 0.76];
const cands = [];
fracs.forEach(fr => {
let acc = 0, pt = pts[0];
const goal = total * fr;
for (let i = 1; i < pts.length; i++) {
const d = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]);
if (acc + d >= goal) { pt = pts[i]; break; }
acc += d;
}
if (pt[0] >= BBOX[0] && pt[0] <= BBOX[2] && pt[1] >= BBOX[1] && pt[1] <= BBOX[3]) cands.push(pt);
});
if (!cands.length) return;
let label = LANG === "hi" ? (RIVER_HI[nm] || nm.replace(/\s+/g, " ").trim()) : LANG === "en" ? nm.replace(/\s+/g, " ").trim() : RIVER_ZH[nm];
if (LANG !== "zh" && label.length > 16) label = label.split(" ")[0];
const fs = isMajor ? 9.2 : 8.8;
const lw = label.length * fs * (LANG === "en" ? 0.56 : LANG === "hi" ? 0.64 : 1.0);
const pad = isMajor ? 0 : 2;
let box = null, x = 0, y = 0;
for (const strict of [true, false]) {
for (const pt of cands) {
const cx = proj.x(pt[0]), cy = proj.y(pt[1]) - (isMajor ? 5 : 0);
const bx = { x: cx - lw / 2, y: cy - 5.5, w: lw, h: 11 };
if (strict) {
const hit = (labelBoxes || []).some(b => !(bx.x - pad > b.x + b.w || bx.x + bx.w + pad < b.x || bx.y - pad > b.y + b.h || bx.y + bx.h + pad < b.y));
if (hit) continue;
}
if (!isMajor) {
const near = taken.some(b => Math.abs((b.x + b.w / 2) - (bx.x + bx.w / 2)) < 18 && Math.abs((b.y + b.h / 2) - (bx.y + bx.h / 2)) < 10);
if (near) continue;
}
box = bx; x = cx; y = cy; break;
}
if (box) break;
}
if (!box) return;
taken.push(box);
parts.push(`<text class="river-lbl" data-lx="${x.toFixed(1)}" data-ly="${y.toFixed(1)}" transform="translate(${x.toFixed(1)} ${y.toFixed(1)})" font-size="${fs}" font-style="italic" fill="#3d6274" fill-opacity=".95" stroke="rgba(250,246,236,.95)" stroke-width="2.8" paint-order="stroke" stroke-linejoin="round" text-anchor="middle">${label}</text>`);
});
g.insertAdjacentHTML("beforeend", parts.join(""));
}
function buildRivers(geo) {
const g = $("#gl-rivers");
if (!g) return;
const tiers = [[3, 1.25], [5, 0.9], [9, 0.66]];
let out = "";
tiers.forEach(([max, w]) => {
let d = "";
geo.features.forEach(f => { if (f.properties.sr <= max) d += pathOf(f.geometry, 1); });
if (!d) return;
out += `<path d="${d}" fill="none" stroke="#6e93a4" stroke-width="${w}" stroke-opacity="0.7" stroke-linecap="round" stroke-linejoin="round" vector-effect="non-scaling-stroke"/>`;
});
g.innerHTML = out;
RIVERS_GEO = geo;
renderRiverLabels();
}
function stageOfFrame(fid) {
return DATA.stages.find(s => s.frames.some(f => f.id === fid));
}
let prefetchTimer = 0;
function prefetchAround(fid, n) {
if (!DATA) return;
const ids = flatFrames();
const i = ids.indexOf(fid);
if (i < 0) return;
clearTimeout(prefetchTimer);
prefetchTimer = setTimeout(() => {
const want = [];
for (let d = 1; d <= (n || 3); d++) {
if (ids[i + d]) want.push(ids[i + d]);
if (ids[i - d]) want.push(ids[i - d]);
}
want.forEach(id => { if (!snapCache.has(id)) getSnap(id).catch(() => {}); });
}, 320);
}
async function getSnap(fid) {
if (snapCache.has(fid)) return snapCache.get(fid);
const s = await fetch(`data/snap/${fid}.json?b=${BUILD}`).then(r => r.json());
snapCache.set(fid, s);
return s;
}
let SNAP_PF = 0;
function prefetchSnap() {
clearTimeout(SNAP_PF);
SNAP_PF = setTimeout(() => {
const ids = flatFrames();
const i = ids.indexOf(curFrame);
const want = [ids[i + 1], ids[i + 2], ids[i - 1]].filter(Boolean).filter(x => !snapCache.has(x));
const run = () => { const f = want.shift(); if (!f) return; getSnap(f).then(run).catch(run); };
if (window.requestIdleCallback) requestIdleCallback(run, { timeout: 4000 }); else run();
}, 700);
}
async function gotoFrame(fid, opt) {
opt = opt || {};
const st = stageOfFrame(fid);
if (!st) return;
const frame = st.frames.find(f => f.id === fid);
if (!frame) return;
curStage = st; curFrame = fid;
focusYear = frame.year;
syncGeneCurrent();
prefetchSnap();
$("#tl-range").value = Math.round(posOfYear(frame.year) * 1000);
if ($("#tl-year")) $("#tl-year").textContent = fmtYearShort(frame.year);
if ($("#inp-year")) $("#inp-year").value = fmtYear(frame.year);
setBubble(frame.year, st);
positionPlayhead(frame.year);
document.querySelectorAll(".tl-band").forEach(b => {
b.classList.toggle("is-cur", b.dataset.stage === st.id);
b.classList.toggle("is-off", b.dataset.stage !== st.id);
});
const li = st.frames.findIndex(f => f.id === fid);
$("#lg-stage").textContent = LANG === "zh" ? st.zh : LANG === "hi" ? (st.hi || st.en) : st.en;
const gi = (DATA.stages || []).findIndex(x => x.id === st.id);
$("#lg-idx").textContent = LANG !== "zh"
? `${li + 1}/${st.frames.length} · ${gi + 1}/${DATA.stages.length}`
: `${li + 1}/${st.frames.length} · 第${gi + 1}期`;
const tlc = $("#tl-cur");
if (tlc) tlc.textContent = (frame && typeof frame.year === "number")
? fmtYear(frame.year)
: `${fmtSpan(st.from, st.to)} · ${LANG === "zh" ? st.zh : LANG === "hi" ? (st.hi || st.en) : st.en}`;
const dots = $("#lg-dots");
if (dots) {
dots.innerHTML = st.frames.map((f, i) => `<i class="${i === li ? "on" : ""}"></i>`).join("");
}
const capTxt = LANG === "zh" ? frame.caption : LANG === "hi" ? (frame.caption_hi || frame.caption_en || frame.caption) : (frame.caption_en || frame.caption);
const stageTxt = LANG === "zh" ? st.zh : LANG === "hi" ? (st.hi || st.en) : st.en;
$("#lg-caption").textContent = (capTxt && capTxt !== stageTxt) ? capTxt : "";
$("#lg-years").textContent = fmtSpan(st.from, st.to);
const msSt = $("#ms-stage"), msYr = $("#ms-years"), msN = $("#ms-evt-n");
if (msSt) msSt.textContent = stageTxt;
if (msYr) msYr.textContent = fmtSpan(st.from, st.to);
if (msN) msN.textContent = "(" + ((st.events || []).length) + ")";
const paneEl = $("#chronicle-pane");
if (paneEl && !opt.silent) {
paneEl.classList.remove("pane-fade");
void paneEl.offsetWidth;
paneEl.classList.add("pane-fade");
}
renderPanel(st, frame);
localizeSections();
const snap = await getSnap(fid);
if (curFrame !== fid) return;
renderPolities(snap, frame);
flashChanges(st.id, fid, snap, !!opt.silent);
fadePaleo(frame.year || 0);
prefetchAround(fid, window.innerWidth < 900 ? 1 : 2);
renderMilestones(st, frame);
renderLegendDots(st, frame);
updateSeat(snap, st);
renderStats(st, snap);
if (!opt.silent) {
const i = st.frames.findIndex(f => f.id === fid);
if (i > 0) {
const prev = await getSnap(st.frames[i - 1].id);
if (prev && curFrame === fid) {
const byId = new Map((snap.polities || []).map(p => [p.id, p]));
const prevById = new Map((prev.polities || []).map(p => [p.id, p]));
const added = [...byId.keys()].filter(k => !prevById.has(k)).map(k => byId.get(k));
const gone = [...prevById.keys()].filter(k => !byId.has(k)).map(k => prevById.get(k));
renderDelta(added, gone);
}
} else renderDelta([], []);
}
if (!opt.silent) {
["#gl-polities", "#gl-labels", "#gl-region-labels", "#gl-sites"].forEach(sel => {
const el = $(sel);
if (!el) return;
el.classList.remove("frame-in");
void el.getBoundingClientRect();
el.classList.add("frame-in");
});
const q = new URLSearchParams(location.search);
q.set("f", fid); q.delete("year");
const qs = q.toString();
history.replaceState(null, "", qs ? "?" + qs : location.pathname);
}
}
function totalFrames() { return DATA.stages.reduce((n, s) => n + s.frames.length, 0); }
let frameOrder = [];
function computeFrameOrder() {
frameOrder = [];
DATA.stages.forEach(s => s.frames.forEach(f => frameOrder.push({ frame: f, stage: s })));
}
function frameForYear(y) {
if (!frameOrder.length) computeFrameOrder();
let pick = frameOrder[0];
for (const it of frameOrder) {
if (it.frame.year <= y) pick = it; else break;
}
return pick;
}
function setYear(y, silent) {
if (!DATA) return;
y = Math.max(-3300, Math.min(1947, y));
focusYear = y;
$("#tl-range").value = Math.round(posOfYear(y) * 1000);
if ($("#tl-year")) $("#tl-year").textContent = fmtYearShort(y);
if ($("#inp-year")) $("#inp-year").value = fmtYear(y);
const stForBubble = stageOfFrame(curFrame);
setBubble(y, stForBubble);
positionPlayhead(y);
const pick = frameForYear(y);
if (pick.frame.id !== curFrame) gotoFrame(pick.frame.id, { silent });
if (typeof TRAIL !== "undefined" && TRAIL) paintTrail();
}
function posOfYear(y) {
const sts = (DATA && DATA.stages) || [], n = sts.length;
if (!n) return 0;
if (y <= sts[0].from) return 0;
if (y >= sts[n - 1].to) return 1;
for (let i = 0; i < n; i++) {
const s = sts[i];
if (y <= s.to) {
const r = Math.max(0, Math.min(1, (y - s.from) / Math.max(1, s.to - s.from)));
return (i + r) / n;
}
}
return 1;
}
function yearOfPos(p) {
const sts = (DATA && DATA.stages) || [], n = sts.length;
if (!n) return 0;
p = Math.max(0, Math.min(0.99999, p));
const i = Math.min(n - 1, Math.floor(p * n));
const s = sts[i], r = p * n - i;
return Math.round(s.from + r * (s.to - s.from));
}
function positionPlayhead(y) {
const p = posOfYear(y);
const pct = Math.max(0, Math.min(100, tlPct(p) * 100));
$("#tl-playhead").style.left = `${pct.toFixed(3)}%`;
const inView = !(p < tlView.a - 1e-4 || p > tlView.b + 1e-4);
const ph = $("#tl-playhead");
if (ph) ph.style.opacity = inView ? "1" : "0";
const b = $("#scrubber-Bubble");
if (b) {
const fr = frameForYear(y);
setBubble(y, (fr && fr.stage) || curStage);
b.classList.toggle("is-on", inView);
if (inView) {
const tr = $("#tl-track"), rw = $("#scrubber-rail-wrap");
if (tr && rw) {
const a = tr.getBoundingClientRect(), c = rw.getBoundingClientRect();
const x = a.left - c.left + a.width * pct / 100;
b.style.left = x + "px";
const bw = b.offsetWidth;
if (bw) b.style.left = Math.min(c.width - 8 - bw / 2, Math.max(8 + bw / 2, x)) + "px";
}
}
}
}
function flatFrames() {
const out = [];
(DATA ? DATA.stages : []).forEach(st => st.frames.forEach(f => out.push(f.id)));
return out;
}
let passHits = [];
function buildPassMarks() {
const g = $("#gl-passes");
if (!g || g.childElementCount || !PASSES.length) return;
passHits = [];
const frag = document.createDocumentFragment();
PASSES.forEach(p => {
const x = proj.x(p.lon), y = proj.y(p.lat);
const grp = document.createElementNS(NS, "g");
grp.setAttribute("class", "pass-mark");
grp.dataset.i = String(PASSES.indexOf(p));
grp.innerHTML = `<path d="M${x} ${y - 4.6}L${x + 4.2} ${y + 3.2}L${x - 4.2} ${y + 3.2}Z"
fill="#fdf6e6" fill-opacity=".92" stroke="#a63f2e" stroke-width=".9" stroke-linejoin="round"
style="pointer-events:none"/>
<circle class="pass-hit" cx="${x}" cy="${y}" r="7.5" fill="transparent"/>
<text x="${x + 6}" y="${y + 3}" font-size="7.6" fill="#7a2e20" fill-opacity=".9"
style="pointer-events:none;display:none">${sName(p.zh, p.en, p.hi)}</text>`;
grp.querySelector(".pass-hit").addEventListener("pointerdown", ev => ev.stopPropagation());
frag.appendChild(grp);
});
g.appendChild(frag);
g.addEventListener("click", ev => {
const mk = ev.target.closest && ev.target.closest(".pass-mark");
if (!mk) return;
const p = PASSES[+mk.dataset.i];
if (p) { ev.stopPropagation(); openLore("passx", p); }
});
}
function syncPassMarks(k) {
const g = $("#gl-passes");
if (!g) return;
const show = k >= 2.0;
if (!show) { if (g.dataset.on !== "0") { g.dataset.on = "0"; g.style.display = "none"; } return; }
buildPassMarks();
const showName = k >= (window.innerWidth < 760 ? 3.4 : 3.0);
if (g.dataset.on !== String(show)) {
g.dataset.on = String(show);
g.style.display = show ? "" : "none";
g.querySelectorAll(".pass-hit").forEach(c => { c.style.pointerEvents = show ? "auto" : "none"; });
}
if (g.dataset.nm !== String(showName)) {
g.dataset.nm = String(showName);
g.querySelectorAll("text").forEach(t => { t.style.display = showName ? "" : "none"; });
}
}
let labelDensity = 0;
function renderLabels(snap, totalArea) {
const lg = $("#gl-labels"), gm = $("#gl-markers");
lg.innerHTML = ""; gm.innerHTML = "";
labelBoxes = [];
const dens = transform.k >= 2.6 ? 3 : transform.k >= 1.6 ? 2 : 1;
labelDensity = dens;
const minShare = dens === 3 ? 0.0022 : dens === 2 ? 0.0035 : 0.006;
if (!totalArea) totalArea = snap.polities.reduce((n, p) => n + p.area, 0) || 1;
const boxes = [];
const ordered = snap.polities.slice().sort((a, b) => b.area - a.area);
ordered.forEach(p => {
const share = p.area / totalArea;
if (share < minShare) return;
const name = LANG === "hi" ? (polHi(p.zh, p.en) || "") : LANG === "en" ? p.en : p.zh;
if (!name) return;
const anchor = labelAnchor(p);
const fsBase = share > 0.16 ? 21.5 : share > 0.09 ? 18.2 : share > 0.04 ? 15.6 : 13;
const vs = Math.max(viewScale || 1, .18);
const fs = (LANG === "hi" ? fsBase * 1.02 : LANG === "en" ? fsBase * 1.16 : fsBase) / vs * 0.68 * (window.innerWidth < 900 ? 1.14 : 1);
const w = name.length * fs * (LANG === "hi" ? 0.60 : LANG === "en" ? 0.56 : 1.02);
const h = fs * 1.2;
const box = { x: anchor[0] - w / 2, y: anchor[1] - h / 2, w, h };
const pad = 4;
const hit = boxes.some(b => !(box.x - pad > b.x + b.w || box.x + box.w + pad < b.x || box.y - pad > b.y + b.h || box.y + box.h + pad < b.y));
if (hit) return;
const vb = ($("#atlas") && $("#atlas").viewBox && $("#atlas").viewBox.baseVal) || null;
if (vb && vb.width) {
const minX = vb.x + w / 2 + 2, maxX = vb.x + vb.width - w / 2 - 2;
if (anchor[0] < minX) anchor[0] = minX;
else if (anchor[0] > maxX) anchor[0] = maxX;
const minY = vb.y + h / 2 + 2, maxY = vb.y + vb.height - h / 2 - 2;
if (anchor[1] < minY) anchor[1] = minY;
else if (anchor[1] > maxY) anchor[1] = maxY;
}
boxes.push(box);
const t = document.createElementNS(NS, "text");
t.textContent = name;
t.dataset.lx = anchor[0].toFixed(1);
t.dataset.ly = anchor[1].toFixed(1);
t.setAttribute("x", "0");
t.setAttribute("y", "0");
t.setAttribute("font-size", fs);
t.setAttribute("text-anchor", "middle");
t.setAttribute("dominant-baseline", "middle");
t.setAttribute("letter-spacing", LANG !== "zh" ? "0.02em" : "0.07em");
t.style.strokeWidth = (fs * 0.12).toFixed(2) + "px";
lg.appendChild(t);
});
ordered.slice(0, dens >= 2 ? 8 : 6).forEach(p => {
const cx = proj.x(p.lon), cy = proj.y(p.lat);
const dot = document.createElementNS(NS, "circle");
dot.setAttribute("cx", cx.toFixed(1)); dot.setAttribute("cy", cy.toFixed(1));
dot.setAttribute("r", 2.6);
dot.dataset.br = "2.6";
dot.setAttribute("fill", "#fdf5e2");
dot.setAttribute("stroke", "#3a2f22");
dot.setAttribute("stroke-width", 1);
dot.setAttribute("opacity", "0.9");
gm.appendChild(dot);
});
labelBoxes = boxes;
applyLabelScale(true);
dedupeSiteLabels();
}
let prevStageId = null;
let prevFrameId = null;
let prevPolities = null;   // Map(id -> {area, geom})，用于同断代两帧之间比对
let changeTimer = 0;
function polityIndex(snap) {
const m = new Map();
if (!snap || !snap.polities) return m;
snap.polities.forEach(p => m.set(p.id, { area: p.area || 0, geom: p.geom }));
return m;
}
function ownerSet(gene, stageId) {
if (!gene || !gene.eras) return null;
const era = gene.eras.find(e => e.id === stageId);
if (!era) return null;
return (era.p || []).map(x => x.zh || x.en || "").sort().join("|");
}
function flashChanges(nextStageId, frameId, snap, quiet) {
const g = $("#gl-changes");
if (!g) return;
if (quiet) {
prevStageId = nextStageId; prevFrameId = frameId;
prevPolities = snap ? polityIndex(snap) : null;
g.innerHTML = ""; return;
}
clearTimeout(changeTimer);
g.innerHTML = "";
const from = prevStageId, fromFrame = prevFrameId, fromPol = prevPolities;
prevStageId = nextStageId;
prevFrameId = frameId;
prevPolities = polityIndex(snap);
if (!from) return;
let d = "", dSoft = "";
let sameStage = false;
if (from === nextStageId) {
sameStage = true;
if (!fromPol || fromFrame === frameId) return;
const cur = prevPolities;
const total = Array.from(cur.values()).reduce((n, v) => n + v.area, 0) || 1;
cur.forEach((v, id) => {
const o = fromPol.get(id);
const share = v.area / total;
const big = share > 0.008;
if (!o) { if (big) d += pathOf(v.geom) || ""; return; }
const change = Math.abs(v.area - o.area) / Math.max(o.area, 1e-6);
if (!big || change < 0.08) return;
if (change >= 0.3) d += pathOf(v.geom) || "";
else dSoft += pathOf(v.geom) || "";
});
} else {
if (!GENE || !REGIONS) return;
const changed = [];
const feats = (REGIONS.features || []);
feats.forEach(f => {
const key = f.properties && f.properties.key;
const gene = GENE[key];
if (!gene) return;
const a = ownerSet(gene, from), b = ownerSet(gene, nextStageId);
if (a === null || b === null) return;
if (a !== b) changed.push(f);
});
changed.forEach(f => { const p = pathOf(f.geometry); if (p) d += p; });
}
if (!d && !dSoft) return;
const mk = (dd, cls) => {
if (!dd) return;
const path = document.createElementNS(NS, "path");
path.setAttribute("d", dd);
path.setAttribute("class", cls);
g.appendChild(path);
};
mk(d, "change-pulse" + (sameStage ? " stroke-only" : ""));
mk(dSoft, "change-pulse stroke-only is-soft");
changeTimer = setTimeout(() => { g.innerHTML = ""; }, 1900);
}
const TINT_CACHE = new Map();
function softenTint(hex) {
if (!hex || hex[0] !== "#") return hex;
if (TINT_CACHE.has(hex)) return TINT_CACHE.get(hex);
const n = parseInt(hex.slice(1), 16);
let r = (n >> 16) & 255, g = (n >> 8) & 255, b = n & 255;
r /= 255; g /= 255; b /= 255;
const mx = Math.max(r, g, b), mn = Math.min(r, g, b);
let h = 0, sat = 0; const l = (mx + mn) / 2;
if (mx !== mn) {
const d = mx - mn;
sat = l > 0.5 ? d / (2 - mx - mn) : d / (mx + mn);
if (mx === r) h = ((g - b) / d + (g < b ? 6 : 0));
else if (mx === g) h = (b - r) / d + 2;
else h = (r - g) / d + 4;
h /= 6;
}
sat *= 0.64;
const L2 = Math.min(0.86, l * 0.84 + 0.11);
const hue2 = (p2, q2, t) => {
if (t < 0) t += 1; if (t > 1) t -= 1;
if (t < 1 / 6) return p2 + (q2 - p2) * 6 * t;
if (t < 1 / 2) return q2;
if (t < 2 / 3) return p2 + (q2 - p2) * (2 / 3 - t) * 6;
return p2;
};
const q = L2 < 0.5 ? L2 * (1 + sat) : L2 + sat - L2 * sat;
const p1 = 2 * L2 - q;
const rr = Math.round(hue2(p1, q, h + 1 / 3) * 255);
const gg = Math.round(hue2(p1, q, h) * 255);
const bb = Math.round(hue2(p1, q, h - 1 / 3) * 255);
const out = "#" + ((1 << 24) + (rr << 16) + (gg << 8) + bb).toString(16).slice(1);
TINT_CACHE.set(hex, out);
return out;
}
const POL_NODES = new Map();
const POL_D = new Map();      // "帧|id" → path d，回到看过的帧直接复用
function renderPolities(snap, frame) {
const g = $("#gl-polities"), lg = $("#gl-labels"), gm = $("#gl-markers");
lg.innerHTML = ""; gm.innerHTML = "";
const fid = curFrame || "x";
const keepIds = new Set((snap.polities || []).map(p => p.id));
POL_NODES.forEach((node, id) => { if (!keepIds.has(id)) { node.remove(); POL_NODES.delete(id); } });
labelBoxes = [];
if (snap.void && location.search.includes("dbg")) {
const v = document.createElementNS(NS, "path");
v.setAttribute("d", pathOf(snap.void));
v.setAttribute("fill", location.search.includes("dbg") ? "#ff2ea6" : "#ded0b0");
v.setAttribute("fill-opacity", location.search.includes("dbg") ? "0.8" : "0.62");
v.setAttribute("pointer-events", "none");
g.appendChild(v);
}
const totalArea = snap.polities.reduce((n, p) => n + p.area, 0) || 1;
snap.polities.forEach((p, i) => {
const ck = fid + "|" + p.id;
let d = POL_D.get(ck);
if (d == null) {
d = pathOf(p.geom) || "";
if (POL_D.size > 400) POL_D.clear();
POL_D.set(ck, d);
}
if (!d) return;
let grp = POL_NODES.get(p.id);
if (grp) {
const path = grp.firstChild;
if (path) { path.setAttribute("d", d); path.setAttribute("fill", softenTint(p.tint)); }
g.appendChild(grp);
return;
}
grp = document.createElementNS(NS, "g");
grp.setAttribute("class", "polity fade-in");
grp.dataset.id = p.id;
grp.style.animationDelay = Math.min(i * 35, 420) + "ms";
const path = document.createElementNS(NS, "path");
path.setAttribute("d", d);
path.setAttribute("fill", softenTint(p.tint));
path.setAttribute("fill-opacity", "0.80");
grp.appendChild(path);
grp.addEventListener("mouseenter", e => showTip(e, p));
grp.addEventListener("mousemove", moveTip);
grp.addEventListener("mouseleave", hideTip);
grp.addEventListener("click", () => { highlightPolity(p.id); openPanel(); });
grp.addEventListener("dblclick", ev => { ev.preventDefault(); openLore("polity", p); });
POL_NODES.set(p.id, grp);
g.appendChild(grp);
});
renderLabels(snap, totalArea);
renderSites(curFrameObj());
dedupeSiteLabels();
renderRegionNames();
renderRiverLabels();
applyLabelScale(true);
updateScaleBar(true);
renderLegend(snap);
$("#lg-note").textContent = LANG === "zh" ? (snap.note || "") : LANG === "hi" ? (snap.note_hi || snap.note_en || snap.note || "") : (snap.note_en || snap.note || "");
renderLegendDelta(curFrame);
}
let lastLabelK = -1;
function applyLabelScale(force) {
const k = transform.k;
const ts = trailScale();
document.querySelectorAll("#gl-trail .jnode").forEach(n => {
if (n.dataset.x == null) return;
n.setAttribute("transform", `translate(${n.dataset.x} ${n.dataset.y}) scale(${ts})`);
});
syncPassMarks(k);
if (!force && Math.abs(k - lastLabelK) / Math.max(0.001, lastLabelK) < 0.02) return;
lastLabelK = k;
const s = Math.pow(k, -0.58);
document.querySelectorAll("#gl-labels text").forEach(t => {
const lx = t.dataset.lx, ly = t.dataset.ly;
if (lx == null) return;
t.setAttribute("transform", `translate(${lx} ${ly}) scale(${s.toFixed(4)})`);
});
document.querySelectorAll("#gl-phys text").forEach(t => {
const lx = t.dataset.lx, ly = t.dataset.ly;
if (lx == null) return;
t.setAttribute("transform", `translate(${lx} ${ly}) scale(${s.toFixed(4)})`);
});
document.querySelectorAll("#gl-rivers .river-lbl").forEach(t => {
const lx = t.dataset.lx, ly = t.dataset.ly;
if (lx == null) return;
t.setAttribute("transform", `translate(${lx} ${ly}) scale(${s.toFixed(4)})`);
});
document.querySelectorAll("#gl-sites g.site-tag").forEach(t => {
const lx = t.dataset.lx, ly = t.dataset.ly;
if (lx == null) return;
t.setAttribute("transform", `translate(${lx} ${ly}) scale(${s.toFixed(4)})`);
});
document.querySelectorAll("#gl-markers text").forEach(t => {
const lx = t.dataset.lx, ly = t.dataset.ly;
if (lx == null) return;
t.setAttribute("transform", `translate(${lx} ${ly}) scale(${s.toFixed(4)})`);
});
if (lastRegionWide !== null && (k >= 1.8) !== lastRegionWide) {
clearTimeout(renderRegionNames._t);
renderRegionNames._t = setTimeout(() => renderRegionNames(), 170);
}
const sd = Math.pow(k, -0.8);
document.querySelectorAll("#gl-markers circle").forEach(c => {
if (c.dataset.br) c.setAttribute("r", (parseFloat(c.dataset.br) * sd).toFixed(2));
});
}
function buildPhysLabels() {
const g = $("#gl-phys");
if (!g) return;
g.innerHTML = "";
if (!transform || !proj) return;
const en = LANG !== "zh";
const narrow = window.innerWidth < 760;
const list = narrow ? PHYSGEO.filter(it => (it.size || 0) >= 14.5) : PHYSGEO;
list.forEach(it => {
const x = proj.x(it.lon), y = proj.y(it.lat);
if (!isFinite(x) || !isFinite(y)) return;
const t = document.createElementNS(NS, "text");
t.textContent = en ? it.en : it.zh;
t.setAttribute("class", "phys-lbl phys-" + (it.kind || "range"));
t.setAttribute("font-size", (en ? it.size * 0.92 : it.size).toFixed(1));
t.setAttribute("x", "0"); t.setAttribute("y", "0");
t.setAttribute("text-anchor", "middle");
t.setAttribute("dominant-baseline", "middle");
t.dataset.lx = x.toFixed(1); t.dataset.ly = y.toFixed(1);
t.setAttribute("transform", `translate(${x.toFixed(1)} ${y.toFixed(1)})`);
g.appendChild(t);
});
}
function labelAnchor(p) {
if (p.lp) return [proj.x(p.lp[0]), proj.y(p.lp[1]) + 4];
if (pointInGeom(p.lon, p.lat, p.geom)) return [proj.x(p.lon), proj.y(p.lat) + 12];
let best = null, bestN = -1;
const polys = p.geom.type === "Polygon" ? [p.geom.coordinates] : p.geom.coordinates;
polys.forEach(poly => {
const ring = poly[0];
if (ring.length > bestN) { bestN = ring.length; best = ring; }
});
if (!best) return [proj.x(p.lon), proj.y(p.lat)];
let sx = 0, sy = 0;
const step = Math.max(1, Math.floor(best.length / 8));
let n = 0;
for (let i = 0; i < best.length; i += step) { sx += best[i][0]; sy += best[i][1]; n++; }
return [proj.x(sx / n), proj.y(sy / n)];
}
function renderLegend(snap) {
const ul = $("#lg-list");
ul.innerHTML = "";
snap.polities.forEach(p => {
const li = document.createElement("li");
li.dataset.id = p.id;
const name = LANG === "zh" ? p.zh : LANG === "hi" ? (polHi(p.zh, p.en) || "") : p.en;
const cap = LANG === "zh" ? p.cap : LANG === "hi" ? (polHi(p.cap, p.capEn) || "") : p.capEn;
const hasLore = !!POLNOTES[p.id];
li.innerHTML = `<i style="background:${softenTint(p.tint)}"></i><b>${name}</b><em>${cap}</em>`
+ (hasLore ? `<u class="lg-lore" role="button" tabindex="0">${LANG !== "zh" ? "note" : "志"}</u>` : "");
li.addEventListener("mouseenter", () => dimExcept(p.id));
li.addEventListener("mouseleave", () => dimExcept(null));
li.addEventListener("click", ev => {
const t = ev.target.closest(".lg-lore");
if (t) { ev.stopPropagation(); openLore("polity", p); return; }
highlightPolity(p.id);
});
li.addEventListener("dblclick", ev => { if (!ev.target.closest(".lg-lore")) openLore("polity", p); });
ul.appendChild(li);
});
}
function renderMilestones(st, frame) {
const g = $("#gl-events");
if (!g) return;
const on = $("#chk-events") && $("#chk-events").checked;
g.innerHTML = "";
if (!on || !st) return;
const ordered = (st.events || []).slice().sort((a, b) => a.year - b.year);
const list = (st.events || []).filter(e => e.year <= frame.year + 30
&& e.lon > BBOX[0] - 1 && e.lon < BBOX[2] + 1 && e.lat > BBOX[1] - 1 && e.lat < BBOX[3] + 1);
const narrow = window.innerWidth < 760;
const k = narrow ? 1.22 : 1;
list.forEach(e => {
const gap = Math.abs(e.year - frame.year);
const now = gap <= 2, recent = gap <= 30;
const nm = siteLabel(e.site, e.site_en);
const node = document.createElementNS(NS, "g");
node.setAttribute("class", "ms-dot" + (now ? " is-now is-recent" : recent ? " is-recent" : ""));
node.setAttribute("transform", `translate(${proj.x(e.lon).toFixed(1)} ${proj.y(e.lat).toFixed(1)})`);
const no = LANG === "hi" ? dvNum(ordered.indexOf(e) + 1) : String(ordered.indexOf(e) + 1);
const rr = (now ? 7.6 : recent ? 5.4 : 4.0) * k;
node.innerHTML = `<circle class="ms-hit" r="${(now ? 13 : recent ? 11 : 10) * k}"></circle>`
+ `<circle class="ms-ring" r="${rr.toFixed(2)}"></circle>`
+ (now ? `<circle class="ms-pulse" r="9"></circle><circle class="ms-core" r="${(3.2 * k).toFixed(2)}"></circle>` : "")
+ (now ? `<text class="ms-no" x="${(9.5 * k).toFixed(1)}" y="${(-6.5 * k).toFixed(1)}" font-size="${(7.6 * k).toFixed(1)}" text-anchor="start" fill="#8d3524" stroke="#faf3e2" stroke-width="2.6" paint-order="stroke" style="pointer-events:none">${no}</text>` : "");
node.__ev = e;
node.addEventListener("mouseenter", ev => showEventTip(ev, e));
node.addEventListener("mousemove", moveTip);
node.addEventListener("mouseleave", hideTip);
node.addEventListener("click", () => focusSite(e));
g.appendChild(node);
});
}
function showEventTip(ev, e) {
const tip = $("#tooltip");
const nm = siteLabel(e.site, e.site_en);
const txt = LANG === "zh" ? e.text : LANG === "hi" ? (e.text_hi || e.text_en || e.text) : (e.text_en || e.text);
tip.innerHTML = `${fmtYear(e.year)} · ${nm}<small>${txt}</small>`;
tip.classList.add("on");
moveTip(ev);
}
function renderLegendDots(st, frame) {
const box = $("#lg-dots");
if (!box || !st) return;
box.innerHTML = "";
st.frames.forEach(f => {
const i = document.createElement("i");
if (f.id === frame.id) i.classList.add("is-cur");
i.title = `${fmtYear(f.year)} · ${LANG === "zh" ? f.caption : LANG === "hi" ? (f.caption_hi || f.caption_en || f.caption) : (f.caption_en || f.caption)}`;
i.addEventListener("click", () => gotoFrame(f.id));
box.appendChild(i);
});
}
let deltaSeq = 0;
async function renderLegendDelta(fid) {
const box = $("#lg-delta");
if (!box) return;
const seq = ++deltaSeq;
const ids = flatFrames();
const i = ids.indexOf(fid);
const pd0 = document.getElementById("pane-delta");
if (i <= 0) { box.hidden = true; box.innerHTML = ""; if (pd0) { pd0.hidden = true; pd0.innerHTML = ""; } return; }
const cur = snapCache.get(fid);
if (!cur) { box.hidden = true; return; }
let prev = null;
try { prev = await getSnap(ids[i - 1]); } catch (err) { box.hidden = true; return; }
if (seq !== deltaSeq || curFrame !== fid || !prev) return;
const prevIds = new Set((prev.polities || []).map(p => p.id));
const curIds = new Set((cur.polities || []).map(p => p.id));
const nameOf = p => LANG === "hi" ? (polHi(p.zh, p.en) || "") : LANG === "en" ? (p.en || p.zh) : (p.zh || p.en);
const added = (cur.polities || []).filter(p => !prevIds.has(p.id));
const gone = (prev.polities || []).filter(p => !curIds.has(p.id));
const SEP = LANG === "zh" ? "、" : ", ";
const DT = LANG === "zh" ? { head: "较上一帧", add: "新增", del: "退出", same: "势力构成未变" }
: LANG === "en" ? { head: "Since previous", add: "New", del: "Gone", same: "Composition unchanged" }
: { head: "पिछली झलक से", add: "नए", del: "हटे", same: "शक्ति-संरचना अपरिवर्तित" };
const head = `<span class="ld-head"><b>${DT.head}</b>${fmtYear(prev.year)} → ${fmtYear(cur.year)}</span>`;
let rows = "";
if (added.length) rows += `<span class="ld-row ld-add">${DT.add} ${added.length} · ${added.map(nameOf).join(SEP)}</span>`;
if (gone.length) rows += `<span class="ld-row ld-del">${DT.del} ${gone.length} · ${gone.map(nameOf).join(SEP)}</span>`;
if (!rows) rows = `<span class="ld-row"><em>${DT.same}</em></span>`;
box.innerHTML = head + rows;
box.hidden = false;
const pd = document.getElementById("pane-delta");
if (pd) { pd.innerHTML = head + rows; pd.hidden = false; }
}
let balloonEvt = null;
function viewboxToScreen(x, y) {
const svg = $("#atlas"), wrap = $("#svg-stage-wrap");
if (!svg || !wrap) return null;
if (!_geoCache || _geoDirty) {
const g = viewGeom();
_geoCache = { left: g.r.left, top: g.r.top, vb: { x: g.vb.x, y: g.vb.y, w: g.vb.width, h: g.vb.height }, sc: g.s, ox: g.ox, oy: g.oy };
_geoDirty = false;
}
const c = _geoCache;
const px = c.left + (c.ox + (x - c.vb.x) * c.sc) * transform.k + transform.x;
const py = c.top + (c.oy + (y - c.vb.y) * c.sc) * transform.k + transform.y;
return { x: px - c.left, y: py - c.top };
}
let balloonBox = null, stageWH = null, navH = null;
function resetBalloonBox() { balloonBox = null; }
function invalidateStageWH() { stageWH = null; navH = null; }
function positionEventBalloon() {
const el = $("#milestone-balloon");
if (!el || !balloonEvt || el.classList.contains("is-hidden")) return;
const wrap = $("#svg-stage-wrap");
if (!wrap) return;
const p = viewboxToScreen(proj.x(balloonEvt.lon), proj.y(balloonEvt.lat));
if (!p) return;
if (!balloonBox) balloonBox = { w: el.offsetWidth, h: el.offsetHeight };
if (!stageWH) { stageWH = { W: wrap.clientWidth, H: wrap.clientHeight }; }
const bw = balloonBox.w, bh = balloonBox.h;
const W = stageWH.W, H = stageWH.H;
if (window.innerWidth < 700) {
const bx = Math.max(8, Math.round((W - bw) / 2));
if (navH == null) { const navEl = document.getElementById("nav-bar"); navH = navEl ? navEl.offsetHeight : 50; }
el.style.left = bx + "px";
el.style.top = (navH + 8) + "px";
el.classList.remove("is-below", "is-flip");
const l0 = document.getElementById("mb-leader"); if (l0) l0.style.display = "none";
return;
}
const l2 = document.getElementById("mb-leader"); if (l2) l2.style.display = "none";
const flip = p.x > W * 0.64;
const anchorX = flip ? (p.x - bw + 21) : (p.x - 21);
let left = Math.max(10, Math.min(W - bw - 10, anchorX));
let top = p.y - bh - 34;
const below = top < 8;
if (below) top = p.y + 30;
if (top + bh > H - 8) top = Math.max(8, H - bh - 8);
el.style.left = left + "px";
el.style.top = top + "px";
el.classList.toggle("is-below", below);
el.classList.toggle("is-flip", flip);
}
function balloonSeq() {
const st = CUR_ST;
if (!st || !st.events) return [];
const fy = CUR_FRAME ? CUR_FRAME.year : 1e9;
return st.events.filter(e => e.year <= fy + 30
&& e.lon > BBOX[0] - 1 && e.lon < BBOX[2] + 1 && e.lat > BBOX[1] - 1 && e.lat < BBOX[3] + 1)
.slice().sort((a, b) => a.year - b.year);
}
function balloonStep(dir) {
const seq = balloonSeq();
if (seq.length < 2 || !balloonEvt) return;
const i = seq.indexOf(balloonEvt);
if (i < 0) return;
const nx = seq[(i + dir + seq.length) % seq.length];
focusSite(nx);
showEventBalloon(nx);
const li = document.querySelector(`#p-events li[data-i="${CUR_ST.events.indexOf(nx)}"]`);
if (li) { document.querySelectorAll("#p-events li").forEach(x => x.classList.remove("is-now")); li.classList.add("is-now"); }
}
function showEventBalloon(e) {
const el = $("#milestone-balloon");
if (!el || !e) return;
balloonEvt = e;
resetBalloonBox();          // 内容换了，尺寸要重新量一次
const seq = balloonSeq();
const si = seq.indexOf(e);
const bq = eventQuote(e);
const srcBtn = bq ? `<button type="button" class="mb-src" title="${L3("同代文献","Contemporary record","समकालीन अभिलेख")}">${L3("原文","Source","स्रोत")}</button>` : "";
const mbNav = (seq.length > 1 || bq) ? `<div class="mb-nav${seq.length > 1 ? "" : " is-solo"}">${srcBtn}${seq.length > 1 ? `
<button type="button" class="mb-prev" aria-label="${L3("上一条","Previous event","पिछली घटना")}">‹</button>
<span class="mb-idx">${LANG === "hi" ? dvNum(si + 1) + " / " + dvNum(seq.length) : (si + 1) + " / " + seq.length}</span>
<button type="button" class="mb-next" aria-label="${L3("下一条","Next event","अगली घटना")}">›</button>` : ""}</div>` : "";
const text = LANG === "zh" ? e.text : LANG === "hi" ? (e.text_hi || e.text_en || e.text) : (e.text_en || e.text);
const site = siteLabel(e.site, e.site_en);
const region = LANG === "zh" ? e.region : LANG === "hi" ? dv(e.region_en || e.region) : (e.region_en || e.region);
const regTag = (region && region !== site) ? `<em class="mb-region">${region}</em>` : "";
el.innerHTML = `<button class="mb-close" type="button" aria-label="${LANG === "zh" ? "关闭" : LANG === "hi" ? "बंद करें" : "Close"}">✕</button>
<div class="mb-head"><b>${fmtYear(e.year)}</b>${site ? `<button type="button" class="mb-site" title="${L3("定位到此地","Locate this place","इस स्थल पर जाएँ")}">${site}${LANG === "zh" ? " ›" : " ›"}</button>` : ""}${regTag}</div>
<p class="mb-text">${text}</p>${mbNav}`;
el.classList.remove("is-hidden");
positionEventBalloon();
}
function hideEventBalloon() {
balloonEvt = null;
const el = $("#milestone-balloon");
if (el) { el.classList.add("is-hidden"); el.innerHTML = ""; }
}
function renderLegendNote(snap) {
const el = $("#lg-note");
el.textContent = snap.note || "";
}
function dimExcept(id) {
document.querySelectorAll(".polity").forEach(g => {
g.classList.toggle("is-dim", !!id && g.dataset.id !== id);
});
document.querySelectorAll("#lg-list li").forEach(li => {
li.classList.toggle("is-dim", !!id && li.dataset.id !== id);
});
}
function highlightPolity(id) {
activePolity = activePolity === id ? null : id;
document.querySelectorAll(".polity").forEach(g => {
g.classList.toggle("is-hi", g.dataset.id === activePolity);
g.classList.toggle("is-dim", !!activePolity && g.dataset.id !== activePolity);
});
document.querySelectorAll("#lg-list li").forEach(li => {
li.classList.toggle("is-dim", !!activePolity && li.dataset.id !== activePolity);
});
}
function updateSeat(snap, st) {
const el = $("#p-seat");
if (!el) return;
const ps = (snap && snap.polities ? snap.polities : []).filter(p => (LANG !== "zh" ? p.capEn : p.cap));
if (ps.length) {
const tot = ps.reduce((n, p) => n + (p.area || 0), 0) || 1;
const cap = 3;   // 三枚：参考站是「多都城」而非单城，再多会把标题压成三行
const rows = ps.slice().sort((a, b) => (b.area || 0) - (a.area || 0))
.filter((p, i) => i === 0 || (p.area || 0) / tot >= 0.05)
.slice(0, cap);
const capOf = p => LANG === "hi" ? (siteHi(p.cap) || polHi(p.cap, p.capEn) || p.capEn || "") : LANG === "en" ? p.capEn : p.cap;
const nameOf = p => LANG === "hi" ? (polHi(p.zh, p.en) || "") : LANG === "en" ? (p.en || p.zh) : p.zh;
const seen = new Set();
const picks = rows.filter(p => { const k = capOf(p); if (seen.has(k)) return false; seen.add(k); return true; });
el.innerHTML = picks.map(p => `<b class="seat-chip" role="button" tabindex="0" data-id="${p.id}" data-lon="${p.lon}" data-lat="${p.lat}">${capOf(p)}<i>${nameOf(p)}</i></b>`).join("");
el.onclick = ev => {
const chip = ev.target.closest(".seat-chip");
if (!chip) return;
ev.preventDefault();
const p = picks.find(x => x.id === chip.dataset.id);
focusSite({ lon: parseFloat(chip.dataset.lon), lat: parseFloat(chip.dataset.lat), site: p ? capOf(p) : chip.textContent });
if (p) highlightPolity(p.id);
};
return;
}
const stage = st || curStage;
const rec = stage && SEAT[stage.id];
el.onclick = null;
el.textContent = rec ? (LANG !== "zh" ? rec[1] : rec[0]) : "—";
}
function setBubble(y, st) {
const b = $("#scrubber-Bubble");
if (!b) return;
const t = $("#bubble-text");
const stageName = st ? (LANG === "zh" ? st.zh : LANG === "hi" ? (st.hi || st.en) : st.en) : "";
const ys = LANG === "zh" ? fmtYear(y) : LANG === "hi" ? fmtYear(y) : (y < 0 ? `${-y} BCE` : `${y} CE`);
const sh = v => (LANG === "zh" ? (v < 0 ? `前${-v}` : `${v}`) : LANG === "hi" ? fmtYear(v) : (v < 0 ? `${-v} BCE` : `${v} CE`));
const span = st ? `${sh(st.from)}—${sh(st.to)}` : "";
const ce = (typeof CHINAERA !== "undefined" && CHINAERA && st) ? CHINAERA[st.id] : null;
const cn = (ce && window.innerWidth > 900) ? (LANG === "zh" ? (ce.dyn || "") : LANG === "hi" ? (ce.dyn_hi || ce.dyn_en || "") : (ce.dyn_en || "")) : "";
if (t) t.textContent = stageName ? `${ys} · ${stageName}${cn ? ` · ${LANG === "zh" ? "同期 " : LANG === "hi" ? "चीन " : "China "}${cn}` : ""}` : ys;
}
function curFrameObj() {
if (!DATA || !curFrame) return null;
for (const st of DATA.stages) { const f = st.frames.find(x => x.id === curFrame); if (f) return f; }
return null;
}
function renderStats(st, snapOrFrame) {
const el = $("#p-stats");
if (!el) return;
const frame = (snapOrFrame && snapOrFrame.year !== undefined) ? snapOrFrame : curFrameObj();
const pol = (snapOrFrame && snapOrFrame.polities) || [];
if (!frame) { el.innerHTML = ""; return; }
if (!pol.length) { el.innerHTML = ""; return; }
const tot = pol.reduce((a, p) => a + (p.area || 0), 0) || 1;
const top = pol.slice().sort((a, b) => (b.area || 0) - (a.area || 0))[0];
const nm = LANG === "zh" ? top.zh : LANG === "hi" ? (polHi(top.zh, top.en) || "") : (top.en || top.zh);
const pc = Math.round((top.area || 0) / tot * 100);
const chips = LANG === "zh"
? [`政权 ${pol.length} 区`, `最广 · ${nm} ${pc}%`, `此帧 · ${frame.year < 0 ? "前" + (-frame.year) : frame.year} 年`]
: LANG === "hi"
? [`${dvNum(pol.length)} राज्य`, `सर्वाधिक · ${nm} ${dvNum(pc)}%`, `दृश्य · ${fmtYear(frame.year)}`]
: [`${pol.length} polities`, `largest · ${nm} ${pc}%`, `frame · ${frame.year < 0 ? -frame.year + " BCE" : frame.year + " CE"}`];
el.innerHTML = chips.map(c => `<span>${c}</span>`).join("");
}
function renderDelta(added, gone) {
const el = $("#p-delta");
if (!el) return;
if ((!added || !added.length) && (!gone || !gone.length)) { el.innerHTML = ""; return; }
const nm = p => (LANG === "zh" ? p.zh : LANG === "hi" ? (polHi(p.zh, p.en) || "") : (p.en || p.zh));
const SEP = LANG === "zh" ? "、" : ", ";
const bits = [];
if (added && added.length) bits.push(`<span class="dl-add">+ ${added.map(nm).join(SEP)}</span>`);
if (gone && gone.length) bits.push(`<span class="dl-gone">− ${gone.map(nm).join(SEP)}</span>`);
el.innerHTML = `<em>${LANG === "zh" ? "较前帧" : LANG === "hi" ? "पिछले दृश्य से" : "vs. previous frame"}</em>${bits.join("")}`;
}
function renderPaneStages(curId) {
const box = $("#pane-stages");
if (!box || !DATA) return;
if (box.dataset.lang !== LANG) {
box.dataset.lang = LANG;
box.innerHTML = DATA.stages.map(s => {
const nm = LANG === "zh" ? s.zh : LANG === "hi" ? (STAGE_SHORT_HI[s.id] || s.hi || "") : (STAGE_SHORT[s.id] || s.en);
return `<button type="button" data-stage="${s.id}">${nm}</button>`;
}).join("");
box.querySelectorAll("button").forEach(b => {
b.addEventListener("click", () => {
const st = DATA.stages.find(x => x.id === b.dataset.stage);
if (!st) return;
gotoFrame(st.frames[0].id);
const body = $("#workspace-body");
if (body && window.innerWidth <= 900) body.classList.remove("pane-open");
});
});
}
box.querySelectorAll("button").forEach(b => b.classList.toggle("is-now", b.dataset.stage === curId));
const now = box.querySelector("button.is-now");
if (now && box.scrollWidth > box.clientWidth) {
const off = now.offsetLeft - box.clientWidth / 2 + now.offsetWidth / 2;
box.scrollTo({ left: Math.max(0, off), behavior: "smooth" });
}
}
function renderMajor(st, frame, nowEvt) {
const ul = $("#p-major");
if (!ul) return;
const all = (st.events || []).slice().sort((a, b) => parseFloat(a.year) - parseFloat(b.year));
if (!all.length) { ul.innerHTML = ""; $("#p-major-wrap")?.setAttribute("hidden", ""); return; }
$("#p-major-wrap")?.removeAttribute("hidden");
const fy = parseFloat(frame.year);
let pick;
if (nowEvt) {
const k = all.indexOf(nowEvt);
if (k >= 0) pick = all.slice(Math.max(0, k - 2), k + 3);
}
if (!pick) {
const before = all.filter(e => parseFloat(e.year) <= fy).slice(-3);
const after = all.filter(e => parseFloat(e.year) > fy).slice(0, 2);
pick = before.concat(after);
}
const nowKey = nowEvt || pick[0];
ul.innerHTML = "";
pick.forEach(e => {
const li = document.createElement("li");
const etext = LANG === "zh" ? e.text : LANG === "hi" ? (e.text_hi || e.text_en || e.text) : (e.text_en || e.text);
const esite = siteLabel(e.site, e.site_en);
if (e === nowKey) li.classList.add("is-now");
li.innerHTML = `<b>${fmtYear(e.year)}</b><span>${etext}<em>${esite}</em></span>`;
li.addEventListener("click", () => {
focusSite(e);
showEventBalloon(e);
const target = frameForYear(e.year);
if (target && target.stage.id === st.id && target.frame.id !== curFrame) gotoFrame(target.frame.id);
});
ul.appendChild(li);
});
}
function renderPanel(st, frame) {
CUR_ST = st; CUR_FRAME = frame || null;
renderPaneStages(st.id);
$("#p-title").textContent = LANG === "zh" ? st.zh : LANG === "hi" ? (st.hi || dv(st.en)) : st.en;
$("#p-years").textContent = fmtSpan(st.from, st.to);
const desc = LANG === "zh" ? st.desc_zh : LANG === "hi" ? (st.desc_hi || st.desc_en) : st.desc_en;
const fnote = frame && (LANG === "zh" ? frame.note : LANG === "hi" ? (frame.note_hi || frame.note_en || frame.note) : (frame.note_en || frame.note));
if (st.events) {
const mc = $("#act-mobile-chronicle"), wb = $("#workspace-body");
if (mc && wb && !wb.classList.contains("pane-open")) {
const n = st.events.length;
mc.textContent = LANG === "zh" ? `史志 · 事件 (${n}) ▼` : LANG === "hi" ? `इतिहास · घटनाएँ (${n}) ▼` : `Chronicle · Events (${n}) ▼`;
}
}
const es = ESSAY[st.id];
let body;
if (es && es.secs && es.secs.length) {
body = es.secs.map(sc => { const hh = LANG === "zh" ? sc.h : LANG === "hi" ? (sc.h_hi || sc.h_en) : sc.h_en; const pp = LANG === "zh" ? sc.zh : LANG === "hi" ? (sc.hi || sc.en) : sc.en; return `<section class="essay-sec"><h4>${hh}</h4><p>${pp}</p></section>`; }).join("");
const tail = LANG === "zh" ? es.tail_zh : LANG === "hi" ? (es.tail_hi || es.tail_en) : es.tail_en;
if (tail) body += `<p class="essay-tail">${tail}</p>`;
} else {
body = `<p>${desc}</p>`;
}
$("#p-desc").innerHTML = (fnote ? `<p class="frame-note">${fnote}</p>` : "") + body;
const ul = $("#p-events");
ul.innerHTML = "";
const evOrdered = st.events.slice().sort((a, b) => a.year - b.year);
evOrdered.forEach((e, eidx) => {
const li = document.createElement("li");
const etext = LANG === "zh" ? e.text : LANG === "hi" ? (e.text_hi || e.text_en || e.text) : (e.text_en || e.text);
const esite = siteLabel(e.site, e.site_en);
li.dataset.y = e.year;
li.dataset.i = String(st.events.indexOf(e));
li.innerHTML = `<b><i class="ev-no">${LANG === "hi" ? dvNum(eidx + 1) : eidx + 1}</i>${fmtYear(e.year)}</b><span class="ev-txt">${etext}<em>${esite}</em></span>`;
if (e.year === frame.year) li.classList.add("is-now");
li.addEventListener("click", () => {
document.querySelectorAll("#p-events li").forEach(x => x.classList.remove("is-now"));
li.classList.add("is-now");
focusSite(e);
showEventBalloon(e);
const target = frameForYear(e.year);
if (target.stage.id === st.id && target.frame.id !== curFrame) gotoFrame(target.frame.id);
});
ul.appendChild(li);
});
if (!ul.querySelector("li.is-now")) {
let pick = null;
ul.querySelectorAll("li").forEach(li => {
const y = parseFloat(li.dataset.y);
if (!isNaN(y) && y <= frame.year) pick = li;
});
(pick || ul.querySelector("li"))?.classList.add("is-now");
}
const nowLi = ul.querySelector("li.is-now");
const nowEvt = nowLi ? st.events[Number(nowLi.dataset.i)] : null;
if (nowEvt) showEventBalloon(nowEvt); else hideEventBalloon();
renderMajor(st, frame, nowEvt);
renderFigures(st);
renderQuotes(st);
renderWorld(st);
$("#p-src").textContent = T[LANG].src;
}
const mbEl = $("#milestone-balloon");
if (mbEl) {
mbEl.addEventListener("pointerdown", ev => ev.stopPropagation());
mbEl.addEventListener("wheel", ev => ev.stopPropagation(), { passive: true });
mbEl.addEventListener("click", ev => {
if (ev.target.closest(".mb-close")) { hideEventBalloon(); return; }
if (ev.target.closest(".mb-site")) { if (balloonEvt) focusSite(balloonEvt); return; }
if (ev.target.closest(".mb-src")) { const bq2 = balloonEvt ? eventQuote(balloonEvt) : null; if (bq2) { bq2._near = balloonEvt.year; openLore("quote", bq2); } return; }
if (ev.target.closest(".mb-prev")) { balloonStep(-1); return; }
if (ev.target.closest(".mb-next")) { balloonStep(1); return; }
const e = balloonEvt;
if (!e || !CUR_ST || !CUR_ST.events) return;
const idx = CUR_ST.events.indexOf(e);
const li = idx >= 0 ? document.querySelector(`#p-events li[data-i="${idx}"]`) : null;
openPanel();
if (!li) return;
setTimeout(() => {
document.querySelectorAll("#p-events li").forEach(x => x.classList.remove("is-now"));
li.classList.add("is-now", "flash");
if (li.scrollIntoView) li.scrollIntoView({ block: "center", behavior: "smooth" });
setTimeout(() => li.classList.remove("flash"), 1700);
}, 260);
});
}
window.addEventListener("resize", () => { if (typeof invalidateGeom === "function") invalidateGeom(); if (typeof invalidateStageWH === "function") invalidateStageWH(); if (typeof resetBalloonBox === "function") resetBalloonBox(); positionEventBalloon(); });
const QUIZ_N = 8;
const quiz = { on: false, mode: "find", order: [], i: 0, score: 0, target: null, answered: false, picks: [], ranks: [], poem: null, poemOpts: [] };
function regionName(f) {
return LANG !== "zh" ? (f.properties.en || f.properties.zh) : f.properties.zh;
}
function regionCentroid(f) {
const g = f.geometry;
let ring = g.type === "Polygon" ? g.coordinates[0] : g.coordinates[0][0];
let sx = 0, sy = 0;
ring.forEach(p => { sx += p[0]; sy += p[1]; });
return [sx / ring.length, sy / ring.length];
}
function quizBuild() {
const g = $("#gl-quiz");
if (!g || !REGIONS) return;
g.style.pointerEvents = "auto";
g.innerHTML = "";
REGIONS.features.forEach(f => {
const d = pathOf(f.geometry);
if (!d) return;
const p = document.createElementNS(NS, "path");
p.setAttribute("d", d);
p.setAttribute("fill", "#a8402c");
p.setAttribute("fill-opacity", "0");
p.setAttribute("stroke", "none");
p.setAttribute("data-key", f.properties.key);
p.style.cursor = "crosshair";
p.addEventListener("mouseenter", () => { if (!quiz.answered) p.setAttribute("fill-opacity", "0.1"); });
p.addEventListener("mouseleave", () => { if (!quiz.answered) p.setAttribute("fill-opacity", "0"); });
g.appendChild(p);
});
}
function quizStart() {
if (quiz.mode === "order") { quizStartOrder(); return; }
if (quiz.mode === "poem") { quizStartPoem(); return; }
if (!REGIONS) return;
$("#quiz-order")?.classList.add("is-hidden");
const mp = document.querySelector("#challenge-card .mode-pill");
if (mp) mp.textContent = L3("舆图寻址", "Locate the region", "स्थान खोजिए");
$("#legend")?.classList.add("is-collapsed");
quiz.on = true; quiz.i = 0; quiz.score = 0; quiz.answered = false;
const pool = REGIONS.features.filter(f => (f.properties.zh || f.properties.en));
quiz.order = pool.sort(() => Math.random() - 0.5).slice(0, QUIZ_N);
$("#challenge-card").classList.remove("is-hidden");
const lg = $("#legend"); if (lg) { lg.classList.add("is-collapsed"); lg.style.display = "none"; }
quizBuild();
quizRound();
}
function quizStartOrder() {
{ const mp = document.querySelector("#challenge-card .mode-pill");
if (mp) mp.textContent = L3("排年代", "Order by birth", "काल-क्रम"); }
$("#challenge-card").classList.remove("is-hidden");
const lg = $("#legend"); if (lg) { lg.classList.add("is-collapsed"); lg.style.display = "none"; }
const g = $("#gl-quiz"); if (g) { g.innerHTML = ""; g.style.pointerEvents = "none"; }
$("#legend")?.classList.add("is-collapsed");
quiz.on = true; quiz.i = 0; quiz.score = 0;
quizOrderRound();
}
function quizOrderPool() {
const pool = PERSONS.filter(p => p && p.y && p.y[0] != null && p.y[1] != null && p.zh && (p.note || p.note_en));
const picked = [];
let guard = 0;
while (picked.length < 4 && guard < 900) {
guard += 1;
const cand = pool[Math.floor(Math.random() * pool.length)];
if (!cand || picked.some(x => x.zh === cand.zh)) continue;
if (picked.some(x => Math.abs(x.y[0] - cand.y[0]) < 60)) continue;
picked.push(cand);
}
return picked;
}
function quizOrderRound() {
quiz.answered = false;
const picks = quizOrderPool();
quiz.picks = picks;
quiz.ranks = picks.map(() => 0);
$("#quiz-step").textContent = L3(`第 ${quiz.i + 1} / ${QUIZ_N} 题`, `Q ${quiz.i + 1} / ${QUIZ_N}`, `प्रश्न ${dvNum(quiz.i + 1)} / ${dvNum(QUIZ_N)}`);
$("#quiz-score").textContent = L3(`得分 ${quiz.score}`, `Score ${quiz.score}`, `अंक ${dvNum(quiz.score)}`);
$("#quiz-prompt").innerHTML = L3("把这四人按生年<em>由早到晚</em>依次点选。",
"Click these four in order, <em>earliest first</em>.",
"इन चारों को जन्म-क्रम में, <em>पहले सबसे पुराना</em>, क्लिक कीजिए।");
const ol = $("#quiz-order");
if (ol) {
ol.innerHTML = "";
ol.classList.remove("is-hidden");
const view = picks.map((p, idx) => ({ p, idx })).sort(() => Math.random() - 0.5);
view.forEach(({ p, idx }) => {
const li = document.createElement("li");
const b = document.createElement("button");
b.type = "button"; b.className = "qo-btn"; b.dataset.qo = String(idx);
const nm = LANG === "hi" ? personHi(p.zh, p.en) : LANG === "en" ? (p.en || p.zh) : p.zh;
const rl = LANG === "hi" ? (ROLE_HI[p.role] || "") : LANG === "en" ? (p.role_en || p.role || "") : (p.role || "");
b.innerHTML = `<span class="qo-rank"></span><span class="qo-name">${nm}</span><span class="qo-role">${rl}</span>`;
b.addEventListener("click", () => quizOrderPick(idx, b));
li.appendChild(b); ol.appendChild(li);
});
}
const res = $("#quiz-result"); if (res) res.classList.add("is-hidden");
}
function quizOrderPick(idx, btn) {
if (!quiz.on || quiz.answered || quiz.ranks.some(r => r > 0) && quiz.ranks[idx] > 0) return;
if (quiz.ranks[idx] > 0) return;
const next = quiz.ranks.filter(r => r > 0).length + 1;
quiz.ranks[idx] = next;
if (btn) { btn.classList.add("is-picked"); btn.querySelector(".qo-rank").textContent = String(next); }
if (next === 4) quizOrderEval();
}
function quizOrderEval() {
quiz.answered = true;
const right = quiz.picks.map((p, i) => i).sort((a, b) => (quiz.picks[a].y[0] - quiz.picks[b].y[0]) || (quiz.picks[a].y[1] - quiz.picks[b].y[1]));
let hit = 0;
right.forEach((idx, pos) => { if (quiz.ranks[idx] === pos + 1) hit += 1; });
quiz.score += hit;
const ol = $("#quiz-order");
if (ol) {
ol.querySelectorAll(".qo-btn").forEach(b => {
const i = +b.dataset.qo;
b.classList.remove("is-picked");
b.classList.add(quiz.ranks[i] === right.indexOf(i) + 1 ? "is-right" : "is-wrong");
b.disabled = true;
b.querySelector(".qo-rank").textContent = String(right.indexOf(i) + 1);
});
}
const yr = y => y < 0 ? (LANG !== "zh" ? `${-y} BCE` : `前 ${-y}`) : (LANG !== "zh" ? `${y}` : `${y}`);
const seq = right.map((idx, pos) => `${pos + 1}. ${quiz.picks[idx].zh}（${yr(quiz.picks[idx].y[0])}）`).join(LANG !== "zh" ? " · " : "、");
$("#quiz-verdict").innerHTML = L3(`正确次序：${seq}。对 ${hit} 位。`,
`Right order: ${seq}. ${hit} of 4 in place.`,
`सही क्रम: ${seq}। चार में ${hit} सही।`);
$("#quiz-result").classList.remove("is-hidden");
$("#quiz-score").textContent = L3(`得分 ${quiz.score}`, `Score ${quiz.score}`, `अंक ${dvNum(quiz.score)}`);
const btn = $("#quiz-next");
btn.textContent = quiz.i + 1 >= QUIZ_N ? L3("看结果", "Finish", "परिणाम") : L3("下一题", "Next", "अगला");
}
function poemPairs() {
const lang = LANG === "hi" ? "hi" : LANG === "en" ? "en" : "zh";
const long = lang !== "zh";
const out = [];
(POEMS || []).forEach(p => {
const raw = String(lang === "hi" ? (p.text_hi || "") : lang === "en" ? (p.text_en || "") : (p.text || ""));
if (!raw) return;
const parts = raw.split(lang === "hi" ? /[।॥!?\n]+|\.\s+/ : /[。；！？\n]+|\.\s+|\?\s+|!\s+/)
.map(x => x.trim()).filter(x => x.length >= (long ? 6 : 4));
if (parts.length < 2) return;
const ans = parts[parts.length - 1];
let head = parts.slice(0, -1).join(lang === "hi" ? "। " : lang === "en" ? ". " : "，");
head = head.replace(/[，,、；;：:\s।]+$/, "");
if (head.length < (long ? 10 : 6) || ans.length > (long ? 80 : 46)) return;
out.push({ head, ans, title: lang === "hi" ? (p.title_hi || p.zh) : lang === "en" ? (p.en || p.zh) : p.zh, by: p.by, lang: p.lang, when: p.when, text: raw });
});
return out;
}
function quizStartPoem() {
const all = poemPairs();
const pool = all.filter(x => x.ans.length >= 6);
$("#quiz-order")?.classList.remove("is-hidden");
const g = $("#gl-quiz"); if (g) { g.innerHTML = ""; g.style.pointerEvents = "none"; }
const mp = document.querySelector("#challenge-card .mode-pill");
if (mp) mp.textContent = L3("诗文接龙", "Finish the verse", "पद्य पूरा कीजिए");
$("#legend")?.classList.add("is-collapsed");
quiz.on = true; quiz.i = 0; quiz.score = 0; quiz.answered = false;
quiz.order = pool.sort(() => Math.random() - 0.5).slice(0, QUIZ_N);
quizPoemRound();
}
function quizPoemRound() {
quiz.answered = false;
const q = quiz.order[quiz.i];
quiz.poem = q;
const en = LANG !== "zh";
const others = (poems => poems.filter(x => x.ans !== q.ans).map(x => x.ans))(poemPairs());
const opts = [q.ans];
while (opts.length < 4 && others.length) {
const pick = others.splice(Math.floor(Math.random() * others.length), 1)[0];
if (opts.indexOf(pick) < 0) opts.push(pick);
}
quiz.poemOpts = opts.sort(() => Math.random() - 0.5);
$("#quiz-step").textContent = L3(`第 ${quiz.i + 1} / ${QUIZ_N} 题`, `Q ${quiz.i + 1} / ${QUIZ_N}`, `प्रश्न ${dvNum(quiz.i + 1)} / ${dvNum(QUIZ_N)}`);
$("#quiz-score").textContent = L3(`得分 ${quiz.score}`, `Score ${quiz.score}`, `अंक ${dvNum(quiz.score)}`);
$("#quiz-prompt").innerHTML = `<span class="qp-lead">${L3("下一句是哪一句？","Which line comes next?","अगली पंक्ति कौन-सी?")}</span><em class="qp-head">${q.head}</em>`;
const ol = $("#quiz-order");
ol.innerHTML = quiz.poemOpts.map((t, idx) =>
`<li><button class="qo-btn po-btn" type="button" data-po="${idx}"><span class="po-no">${L3("甲乙丙丁", "ABCD", "कखगघ")[idx] || idx + 1}</span><span>${t}</span></button></li>`).join("");
ol.querySelectorAll(".po-btn").forEach(btn => {
btn.addEventListener("click", () => quizPoemPick(parseInt(btn.dataset.po, 10)));
});
ol.classList.remove("is-hidden");
$("#quiz-result")?.classList.add("is-hidden");
}
function quizPoemPick(idx) {
if (!quiz.on || quiz.answered) return;
quiz.answered = true;
const q = quiz.poem, en = LANG !== "zh";
const right = quiz.poemOpts[idx] === q.ans;
if (right) quiz.score += 1;
const ol = $("#quiz-order");
ol.querySelectorAll(".po-btn").forEach((btn, i) => {
btn.disabled = true;
if (quiz.poemOpts[i] === q.ans) btn.classList.add("is-right");
else if (i === idx) btn.classList.add("is-wrong");
});
const full = String(q.text || "").split(/\n/).filter(Boolean).join(en ? " " : "");
$("#quiz-verdict").innerHTML = (right ? L3("答对了。", "Right. ", "सही। ") : L3("这句不对。", "Not this one. ", "यह पंक्ति नहीं। "))
+ `<b>${q.title}</b>${q.by ? (en ? " · " : " · ") + q.by : ""}`
+ `<span class="qv-full">${full.length > 160 ? full.slice(0, 160) + "…" : full}</span>`;
$("#quiz-result").classList.remove("is-hidden");
$("#quiz-score").textContent = L3(`得分 ${quiz.score}`, `Score ${quiz.score}`, `अंक ${dvNum(quiz.score)}`);
const btn = $("#quiz-next");
btn.textContent = quiz.i + 1 >= QUIZ_N ? (L("看结果","Finish")) : (L("下一题","Next"));
}
function quizRound() {
quiz.answered = false;
const f = quiz.order[quiz.i];
quiz.target = f;
$("#quiz-step").textContent = L3(`第 ${quiz.i + 1} / ${QUIZ_N} 题`, `Q ${quiz.i + 1} / ${QUIZ_N}`, `प्रश्न ${dvNum(quiz.i + 1)} / ${dvNum(QUIZ_N)}`);
$("#quiz-score").textContent = L3(`得分 ${quiz.score}`, `Score ${quiz.score}`, `अंक ${dvNum(quiz.score)}`);
$("#quiz-prompt").innerHTML = L3("在地图上找出：", "Find on the map: ", "नक्शे पर खोजिए: ") + `<em>${regionName(f)}</em>`;
const res = $("#quiz-result"); if (res) res.classList.add("is-hidden");
const g = $("#gl-quiz");
if (g) g.querySelectorAll("path").forEach(p => { p.setAttribute("fill-opacity", "0"); p.setAttribute("stroke", "none"); });
}
function quizAnswer(key) {
if (!quiz.on || quiz.answered) return;
quiz.answered = true;
const g = $("#gl-quiz");
const targetKey = quiz.target.properties.key;
const ok = key === targetKey;
if (ok) quiz.score += 1;
const mark = (k, color, op) => {
const el = g && g.querySelector(`path[data-key="${k}"]`);
if (el) { el.setAttribute("fill", color); el.setAttribute("fill-opacity", op); el.setAttribute("stroke", color); el.setAttribute("stroke-width", "1.4"); }
};
mark(targetKey, ok ? "#3f6d3a" : "#175d8c", ok ? "0.46" : "0.52");
if (!ok && g) {
const el = g.querySelector(`path[data-key="${targetKey}"]`);
if (el) el.setAttribute("stroke-width", "2.2");
const c = regionCentroid(quiz.target);
const tx = proj.x(c[0]), ty = proj.y(c[1]);
const t = document.createElementNS(NS, "text");
t.setAttribute("x", tx.toFixed(1)); t.setAttribute("y", ty.toFixed(1));
t.setAttribute("text-anchor", "middle"); t.setAttribute("dominant-baseline", "middle");
t.setAttribute("font-size", "12.5"); t.setAttribute("font-weight", "700");
t.setAttribute("fill", "#fffdf6");
t.setAttribute("stroke", "#123f60"); t.setAttribute("stroke-width", "3.2"); t.setAttribute("paint-order", "stroke");
t.textContent = L3("此处", "ANSWER", "यहाँ");
g.appendChild(t);
}
let verdict;
if (ok) {
verdict = L3(`答对了，这里是${regionName(quiz.target)}。`, `Right — that is ${regionName(quiz.target)}.`, `सही — यह ${regionName(quiz.target)} है।`);
} else {
const picked = REGIONS.features.find(f => f.properties.key === key);
const pickedName = picked ? regionName(picked) : L3("另一处", "another region", "कोई और क्षेत्र");
mark(key, "#a8402c", "0.36");
const a = regionCentroid(picked || quiz.target), b = regionCentroid(quiz.target);
const dx = b[0] - a[0], dy = b[1] - a[1];
const dir = Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? L3("东边", "east", "पूर्व") : L3("西边", "west", "पश्चिम"))
: (dy > 0 ? L3("北边", "north", "उत्तर") : L3("南边", "south", "दक्षिण"));
verdict = L3(`这里是${pickedName}。${regionName(quiz.target)}在${dir}，已用蓝色标出。`,
`That is ${pickedName}. ${regionName(quiz.target)} lies to the ${dir}, marked in blue.`,
`यह ${pickedName} है। ${regionName(quiz.target)} ${dir} में है, नीले रंग में चिह्नित।`);
}
$("#quiz-verdict").textContent = verdict;
$("#quiz-result").classList.remove("is-hidden");
$("#quiz-score").textContent = L3(`得分 ${quiz.score}`, `Score ${quiz.score}`, `अंक ${dvNum(quiz.score)}`);
const btn = $("#quiz-next");
btn.textContent = quiz.i + 1 >= QUIZ_N ? L3("看结果", "Finish", "परिणाम") : L3("下一题", "Next", "अगला");
}
function quizNext() {
if (!quiz.answered) return;
if (quiz.i + 1 >= QUIZ_N) { quizFinish(); return; }
quiz.i += 1;
if (quiz.mode === "order") quizOrderRound();
else if (quiz.mode === "poem") quizPoemRound();
else quizRound();
}
function quizFinish() {
const n = quiz.score;
const isPoem = quiz.mode === "poem";
const full = isPoem ? 7 : quiz.mode === "order" ? 26 : 7;
const half = isPoem ? 4 : quiz.mode === "order" ? 16 : 4;
const txt = n >= full
? L3(isPoem ? "记得这些句子，读得够细。" : "很准，这张图你已经读熟了。", "Excellent — you read this map well.", "बहुत अच्छा — यह नक्शा आपने पढ़ लिया।")
: n >= half
? L3("还不错，再来一轮？", "Not bad. Try another round?", "ठीक है। एक दौर और?")
: L3("多看两轮就熟了。", "Keep going; the regions will settle in.", "दो-तीन दौर और, क्षेत्र याद हो जाएँगे।");
const denom = quiz.mode === "order" ? QUIZ_N * 4 : QUIZ_N;
$("#quiz-prompt").innerHTML = L3(`得分 ${n} / ${denom}。`, `Score ${n} / ${denom}. `, `अंक ${dvNum(n)} / ${dvNum(denom)}। `) + txt;
$("#quiz-order")?.classList.add("is-hidden");
const res = $("#quiz-result");
res.classList.remove("is-hidden");
$("#quiz-verdict").textContent = "";
const btn = $("#quiz-next");
btn.textContent = L3("再来一轮", "Play again", "फिर एक दौर");
btn.dataset.again = "1";
}
function quizClose() {
quiz.on = false;
$("#quiz-order")?.classList.add("is-hidden");
$("#challenge-card").classList.add("is-hidden");
const g = $("#gl-quiz"); if (g) { g.innerHTML = ""; g.style.pointerEvents = "none"; }
const lg = $("#legend"); if (lg) { lg.classList.remove("is-collapsed"); lg.style.display = ""; }
}
let quizDown = null;
function bindQuiz() {
const card = $("#challenge-card");
if (!card) return;
document.addEventListener("pointerdown", e => { quizDown = [e.clientX, e.clientY]; }, true);
document.addEventListener("click", e => {
if (!quiz.on || quiz.answered || quiz.mode !== "find") return;
if (e.target.closest && e.target.closest("#challenge-card")) return;
if (quizDown && (Math.abs(e.clientX - quizDown[0]) > 6 || Math.abs(e.clientY - quizDown[1]) > 6)) return;
const el = document.elementFromPoint(e.clientX, e.clientY);
const p = el && el.closest && el.closest("[data-key]");
if (p) quizAnswer(p.getAttribute("data-key"));
}, true);
document.querySelectorAll("[data-quiz-mode]").forEach(chip => {
chip.addEventListener("click", () => {
const m = chip.dataset.quizMode;
if (quiz.mode === m) { if (!quiz.on) quizStart(); return; }
quiz.mode = m;
document.querySelectorAll("[data-quiz-mode]").forEach(c => c.classList.toggle("is-on", c === chip));
$("#quiz-order")?.classList.add("is-hidden");
quizStart();
});
});
$("#quiz-close").addEventListener("click", quizClose);
$("#quiz-next").addEventListener("click", () => {
const btn = $("#quiz-next");
if (btn.dataset.again === "1") { btn.dataset.again = ""; quizStart(); return; }
quizNext();
});
document.addEventListener("keydown", e => { if (e.key === "Escape" && quiz.on) quizClose(); });
window.bharatQuiz = quizStart;
window.bharatQuizState = quiz;
}
let _geoCache = null, _geoDirty = true;
function invalidateGeom() { _geoDirty = true; _geoCache = null; }
function viewGeom() {
const svg = $("#atlas");
const vb = svg.viewBox.baseVal;
const W = svg.clientWidth || 1, H = svg.clientHeight || 1;
const s = Math.min(W / (vb.width || 1), H / (vb.height || 1));
const ox = (W - vb.width * s) / 2, oy = (H - vb.height * s) / 2;
const r = ($("#svg-stage-wrap") || svg).getBoundingClientRect();
return { svg, vb, W, H, s, ox, oy, r };
}
function vbBox() {
const g = viewGeom();
return { r: g.r, vb: g.vb, sc: g.s, ox: g.ox, oy: g.oy, W: g.W, H: g.H };
}
function screenToMap(clientX, clientY) {
const { r, vb, sc, ox, oy } = vbBox();
const px = ((clientX - r.left) - transform.x) / (transform.k * sc) - ox / sc;
const py = ((clientY - r.top) - transform.y) / (transform.k * sc) - oy / sc;
return [px + vb.x, py + vb.y];
}
function mapToScreen(mx, my) {
const { r, vb, sc, ox, oy } = vbBox();
return {
x: r.left + (ox + (mx - vb.x) * sc) * transform.k + transform.x,
y: r.top + (oy + (my - vb.y) * sc) * transform.k + transform.y
};
}
let geneKey = null;
let geneMode = false;
function clientToLonLat(clientX, clientY) {
const m = screenToMap(clientX, clientY);
return proj.inv(m[0], m[1]);
}
let REGION_SEEDS = null;
function regionSeeds() {
if (REGION_SEEDS) return REGION_SEEDS;
REGION_SEEDS = [];
(REGIONS.features || []).forEach(f => {
const g = f.geometry;
const ring = g.type === "Polygon" ? g.coordinates[0] : (g.coordinates[0] || [])[0] || [];
let sx = 0, sy = 0, n = 0;
for (let i = 0; i < ring.length; i += 1) { sx += ring[i][0]; sy += ring[i][1]; n++; }
if (n) REGION_SEEDS.push({ key: f.properties.key, x: sx / n, y: sy / n });
});
return REGION_SEEDS;
}
function regionAt(lon, lat) {
if (!REGIONS || !REGIONS.features) return null;
for (let i = 0; i < REGIONS.features.length; i++) {
const f = REGIONS.features[i];
if (pointInGeom(lon, lat, f.geometry)) return f.properties;
}
if (LAND && pointInGeom(lon, lat, LAND.geometry)) {
let best = null, bd = 1e9;
regionSeeds().forEach(s => {
const d = (s.x - lon) * (s.x - lon) + (s.y - lat) * (s.y - lat) * 1.2;
if (d < bd) { bd = d; best = s; }
});
if (best) {
const f = REGIONS.features.find(x => x.properties.key === best.key);
return f ? f.properties : null;
}
}
return null;
}
function genePlaceholder() {
$("#gen-title").textContent = LANG !== "zh" ? "Click the map" : "点地图任一地";
$("#gen-sub").textContent = LANG !== "zh" ? "Click anywhere on the map" : "点地图上任一处，看它历代归谁";
$("#gen-list").innerHTML = "";
$("#gen-foot").textContent = LANG !== "zh" ? "The 51 regions are the units this atlas is built from" : "五十一大区为这张图的最小单元";
}
function yearSpan(a, b) {
const f = v => LANG !== "zh" ? (v < 0 ? `${-v} BCE` : `${v} CE`) : (v < 0 ? `前${-v}` : `${v}`);
return `${f(a)}–${f(b)}`;
}
function syncGeneCurrent() {
const ul = $("#gen-list");
if (!ul || !geneKey) return;
const cs = curStage && curStage.id;
ul.querySelectorAll("li").forEach(li => li.classList.toggle("is-current", li.dataset.stage === cs));
}
function renderGenealogy(key) {
if (!GENE || !GENE[key]) return;
geneKey = key;
const rec = GENE[key];
const card = $("#genealogy-card");
$("#gen-title").textContent = LANG !== "zh" ? (rec.en || rec.zh) : (rec.zh || rec.en);
const filled = rec.eras.filter(e => e.p && e.p.length).length;
$("#gen-sub").textContent = LANG !== "zh"
? `${filled} of ${rec.eras.length} eras on record`
: `${rec.eras.length} 断代中 ${filled} 代有归属`;
const ul = $("#gen-list");
ul.innerHTML = "";
rec.eras.forEach(e => {
const li = document.createElement("li");
li.dataset.stage = e.id;
if (curStage && e.id === curStage.id) li.classList.add("is-current");
const has = e.p && e.p.length;
const val = has
? e.p.map(x => (LANG !== "zh" ? (x.en || x.zh) : (x.zh || x.en))).join('<span class="chain">›</span>')
: (LANG !== "zh" ? "not on this map" : "未入图");
li.innerHTML = `<span class="t-era">${LANG !== "zh" ? e.en : e.zh}<span>${yearSpan(e.from, e.to)}</span></span>`
+ `<span class="t-val${has ? "" : " is-empty"}">${val}</span>`;
li.addEventListener("click", () => {
const st = DATA.stages.find(x => x.id === e.id);
if (st && st.frames.length) gotoFrame(st.frames[0].id);
});
ul.appendChild(li);
});
$("#gen-foot").textContent = LANG !== "zh" ? "Click a row to jump to that era" : "点一行，跳到该断代的第一帧";
card.classList.remove("is-hidden");
}
function geneClose() {
geneMode = false;
document.body.classList.remove("is-gene-mode");
const card = $("#genealogy-card");
if (card) card.classList.add("is-hidden");
}
let geneDown = null;
function bindGenealogy() {
const card = $("#genealogy-card");
if (!card) return;
const openMode = () => {
geneMode = true;
const pop = $("#more-popover");
if (pop) pop.classList.add("is-hidden");
const btn = $("#btn-about");
if (btn) btn.setAttribute("aria-expanded", "false");
card.classList.remove("is-hidden");
document.body.classList.add("is-gene-mode");
if (!geneKey) genePlaceholder();
};
document.querySelectorAll("[data-open-gene]").forEach(b => b.addEventListener("click", openMode));
const close = $("#gen-close");
if (close) close.addEventListener("click", geneClose);
document.addEventListener("pointerdown", e => { geneDown = [e.clientX, e.clientY]; }, true);
document.addEventListener("click", e => {
if (!geneMode) return;
if (!e.target.closest) return;
if (e.target.closest("#genealogy-card")) return;
if (e.target.closest("header") || e.target.closest("#legend") || e.target.closest("#map-search-box")
|| e.target.closest("#challenge-card") || e.target.closest("#promo-pill") || e.target.closest(".sheet")) return;
if (geneDown && (Math.abs(e.clientX - geneDown[0]) > 6 || Math.abs(e.clientY - geneDown[1]) > 6)) return;
const ll = clientToLonLat(e.clientX, e.clientY);
const p = regionAt(ll[0], ll[1]);
if (!p) return;
renderGenealogy(p.key);
}, true);
document.addEventListener("keydown", e => { if (e.key === "Escape" && geneMode) geneClose(); });
window.bharatGenealogy = renderGenealogy;
window.bharatLonLatToClient = (lon, lat) => mapToScreen(proj.x(lon), proj.y(lat));
window.bharatOpenLore = (kind, o) => openLore(kind, o);
window.bharatGeneState = () => ({ on: geneMode, key: geneKey });
window.bharatGeneProbe = (x, y) => { const ll = clientToLonLat(x, y); const p = regionAt(ll[0], ll[1]); return { lon: ll[0], lat: ll[1], key: p && p.key }; };
}
const SRC_DOC = {
hi: `<h3>प्रशासनिक आधार-नक्शा</h3>
<p>गाडम 4.1 (भारत ज़िला स्तर तक; पाकिस्तान, बांग्लादेश, नेपाल, भूटान, श्रीलंका और म्यांमार प्रांत तक), शैपली से मिलाकर सरलीकृत, फिर इक्यावन ऐतिहासिक महादेशों में काटा गया।</p>
<h3>भू-आकृति</h3>
<p>Mapzen Terrarium ऊँचाई-टाइलें, उत्तरी अटलांटिक संधि संगठन के ऊर्ध्वाधर आधार पर; छाया 315° दिगंश और 45° उन्नयन पर फिर से गणित।</p>
<h3>नदियाँ और तट</h3>
<p>Natural Earth 1:10m नदी-मध्यरेखाएँ, मुख्यधारा और सहायक धारा के क्रम से मोटाई; तटरेखा महादेशों के संयोग से।</p>
<h3>काल और घटनाएँ</h3>
<p>अर्थशास्त्र, महातांग पश्चिमी देशों का विवरण, मनुस्मृति, कैम्ब्रिज हिस्ट्री ऑफ़ इंडिया के खंड, और विकिपीडिया की देश-कालक्रम तालिकाएँ, परस्पर मिलाकर जाँची गईं; विवादित तिथियों में प्रचलित मत लिया गया।</p>
<h3>ध्यान दें</h3>
<p>प्राचीन राजवंशों की आधुनिक सीमाएँ नहीं थीं। रंग प्रभाव-क्षेत्र दिखाते हैं, नियंत्रण की तीव्रता नहीं; नदी-दोआब, वन और सीमांत प्रदेश प्रायः करद या मात्र नाममात्र के अधीन थे। आधुनिक दृश्यों में रजवाड़े और ब्रिटिश प्रांत भी महादेश के अनुसार मिलाए गए हैं, केवल संकेत के रूप में।</p>`,
zh: `<h3>行政底图</h3>
<p>गाडम 4.1（印度到县，巴基斯坦、孟加拉、尼泊尔、不丹、斯里兰卡、缅甸到省），经 shapely 归并、简化后切成五十一历史大区。</p>
<h3>地形</h3>
<p>Mapzen Terrarium 高程瓦片，北大西洋公约组织竖直基准；晕渲按 315° 方位、45° 高度角重算。</p>
<h3>河川与海岸</h3>
<p>Natural Earth 1:10m 河流中心线，按干流／支流分级取粗细；海岸线取自大区并集。</p>
<h3>年代与事件</h3>
<p>《政事论》《大唐西域记》《摩奴法论》、剑桥印度史各卷，以及维基百科各国年表交叉校订；有争议的年代取通行说法。</p>
<h3>须留意</h3>
<p>古代王朝无现代国界，色块表示势力所及，不表示控制强度；河间、丛林、边地多为羁縻或朝贡。近现代帧的土邦与英属省亦按大区归并，仅作示意。</p>`,
en: `<h3>Base boundaries</h3>
<p>गाडम 4.1 (India to district level; Pakistan, Bangladesh, Nepal, Bhutan, Sri Lanka and Myanmar to province), merged and simplified, then cut into 51 historical regions.</p>
<h3>Terrain</h3>
<p>Mapzen Terrarium elevation tiles; hillshade recomputed at azimuth 315° and altitude 45°.</p>
<h3>Rivers and coast</h3>
<p>Natural Earth 1:10m river centrelines, weighted by stream order; coastline taken from the merged regions.</p>
<h3>Dates and events</h3>
<p>Arthashastra, the Great Tang Records, the Laws of Manu, the Cambridge History of India and Wikipedia chronologies, cross-checked; contested dates follow the common reading.</p>
<h3>Caveat</h3>
<p>Premodern realms had no modern borders. Colours show spheres of power, not the strength of control; riverine, forest and frontier tracts were often tributary at best. Princely states and British provinces in the modern frames are merged by region and shown for indication only.</p>`
};
function bindLoreSheet() {
const sh = $("#lore-sheet");
if (!sh) return;
const c = sh.querySelector("[data-lore-close]");
if (c) c.addEventListener("click", loreClose);
sh.addEventListener("click", e => { if (e.target === sh) loreClose(); });
document.addEventListener("keydown", e => { if (e.key === "Escape" && sh.classList.contains("on")) loreClose(); });
}
function bindSrcSheet() {
const sheet = $("#src-sheet");
const trigger = $("#p-src");
if (!sheet || !trigger) return;
const fill = () => {
const ttl = $("#src-title"), body = $("#src-body");
if (ttl) ttl.textContent = LANG === "zh" ? "资料来源" : LANG === "hi" ? "स्रोत" : "Sources";
if (body) body.innerHTML = SRC_DOC[LANG] || SRC_DOC.zh;
};
trigger.style.cursor = "pointer";
trigger.addEventListener("click", () => { fill(); sheet.classList.add("on"); });
sheet.addEventListener("click", e => {
if (e.target === sheet || e.target.closest("[data-src-close]")) sheet.classList.remove("on");
});
document.addEventListener("keydown", e => { if (e.key === "Escape") sheet.classList.remove("on"); });
}
function bindPromo() {
const pill = $("#promo-pill");
if (!pill) return;
if (localStorage.getItem("bharat_promo_off") === "1") pill.classList.add("is-gone");
const close = $("#promo-close");
if (close) close.addEventListener("click", () => { pill.classList.add("is-gone"); localStorage.setItem("bharat_promo_off", "1"); });
document.querySelectorAll("[data-promo]").forEach(btn => btn.addEventListener("click", () => {
const k = btn.dataset.promo;
if (k === "first") gotoFrame("f_harappa_2600");
else if (k === "find") { const si = $("#search-input"); if (si) { si.focus(); si.select(); } }
else if (k === "quiz") quizStart();
else if (k === "random") {
const ids = [];
(DATA ? DATA.stages : []).forEach(st => st.frames.forEach(f => ids.push(f.id)));
if (ids.length) gotoFrame(ids[Math.floor(Math.random() * ids.length)]);
}
}));
}
let pendingFigure = null;
const FIG_LIMIT = {};   // 每段人物列表的展示上限：默认 90，按「再看 90 人」累加
function renderFigures(st) {
const ul = $("#p-figures");
if (!ul) return;
ul.innerHTML = "";
const list = PERSONS.filter(p => p.s === st.id);
const paneClosed = window.innerWidth <= 900 && !document.getElementById("workspace-body").classList.contains("pane-open");
if (!list.length && paneClosed) { const sec = $("#figure-section"); if (sec) sec.style.display = "none"; return; }
if (!list.length && typeof window.__peopleStage === "function" && !PEOPLE_WANT[st.id]) {
PEOPLE_WANT[st.id] = 1;
try { window.__peopleStage(st.id); } catch (e) {}
}
if (list.length) {
const lim = FIG_LIMIT[st.id] || 90;
list.slice().sort((a, b) => (a.y[0] || 0) - (b.y[0] || 0)).slice(0, lim).forEach(p => {
const li = document.createElement("li");
li.className = "fig-rich";
const nm = LANG === "hi" ? personHi(p.zh, p.en) : LANG === "en" ? (p.en || p.zh) : p.zh;
const roleTxt = LANG === "hi" ? (ROLE_HI[p.role] || "") : LANG === "en" ? (p.role_en || p.role || "") : (p.role || "");
const dupRole = roleTxt && nm.indexOf(roleTxt) >= 0 ? roleTxt : "";
const role = (dupRole ? "" : roleTxt) + (p.anon ? (LANG === "zh" ? " · 佚名" : LANG === "hi" ? " · अनाम" : " · unnamed") : "");
const rn = ROLE_NOTES[p.role] || {};
const note = LANG === "zh" ? (p.note || rn.zh || "") : LANG === "hi" ? (p.note_hi || rn.hi || p.note_en || p.en_note || "") : (p.note_en || rn.en || p.en_note || "");
const span = p.y && p.y[0] != null ? `${fmtYear(p.y[0])}` : "";
const nB = (PBIO[p.zh] || []).length;
li.innerHTML = `<b>${span}</b><span class="fig-txt"><span class="fig-name">${nm}<i class="fig-role">${role}</i></span><em class="fig-note">${note}</em></span>`
+ (nB ? `<span class="fig-trail">${nB}</span>` : "");
li.title = L("展开小传","Open the full notice");
li.addEventListener("click", () => openLore("person", p));
ul.appendChild(li);
});
const tot = peopleCountOf(st.id);
const shown = Math.min(list.length, lim);
if (tot > shown) {
const more = document.createElement("li");
more.className = "fig-more";
const step = LANG === "hi" ? dvNum(90) : "90";
more.innerHTML = `<b>+${step}</b><span class="fig-txt">${L3("再看 90 人", "Next 90 people", "अगले ९० लोग")}`
+ `<i class="fig-more-cnt">${LANG === "hi" ? dvNum(shown) + " / " + dvNum(tot) : shown + " / " + tot}</i></span>`;
more.addEventListener("click", () => {
FIG_LIMIT[st.id] = shown + 90;
if (list.length < FIG_LIMIT[st.id] && typeof window.__peopleMore === "function") {
try { window.__peopleMore(st.id); } catch (e) {}
}
renderFigures(st);
});
ul.appendChild(more);
}
const sec0 = $("#figure-section");
if (sec0) sec0.style.display = "";
return;
}
const legacy = (FIGURES && FIGURES[st.id]) || [];
legacy.forEach(f => {
const li = document.createElement("li");
const nm = LANG === "hi" ? personHi(f.name, f.en) : LANG === "en" ? (f.en || f.name) : f.name;
const nt = LANG === "zh" ? f.note : LANG === "hi" ? (f.note_hi || f.note_en || f.en_note || f.note) : (f.note_en || f.en_note || f.note);
li.innerHTML = `<b>${fmtYear(f.y)}</b><span class="fig-txt"><span class="fig-name">${nm}</span><em>${nt}</em></span>`;
li.addEventListener("click", () => jumpToYear(f.y));
ul.appendChild(li);
});
const sec = $("#figure-section");
if (sec) sec.style.display = legacy.length ? "" : "none";
}
function jumpToYear(y) {
if (!frameOrder.length) computeFrameOrder();
let t = frameOrder[0];
frameOrder.forEach(it => { if (Math.abs(it.frame.year - y) < Math.abs(t.frame.year - y)) t = it; });
if (t && t.frame.id !== curFrame) gotoFrame(t.frame.id);
}
function renderQuotes(st) {
const ul = $("#p-quotes");
if (!ul) return;
ul.innerHTML = "";
const list = QUOTES.filter(q => q.s === st.id);
const sec = $("#quote-section");
if (sec) sec.style.display = list.length ? "" : "none";
const bookOf = q => {
const m = /《([^》]+)》/.exec(q.src || "");
return m ? m[1] : (q.src || "");
};
const seen = new Set();
const pick = [];
for (const q of list) {
if (pick.length >= 6) break;
const b = bookOf(q);
if (seen.has(b)) continue;
seen.add(b); pick.push(q);
}
for (const q of list) {
if (pick.length >= 6) break;
if (!pick.includes(q)) pick.push(q);
}
pick.sort((a, b) => qsafeYear(a.y) - qsafeYear(b.y));
pick.forEach(q => {
const li = document.createElement("li");
const txt = LANG === "zh" ? q.zh : LANG === "hi" ? (q.hi || q.en) : q.en;
const srcT = LANG === "hi" ? srcHi(q.src) : q.src;
li.innerHTML = `<span class="q-txt">${txt}</span><em class="q-src">${srcT ? srcT + " · " : ""}${fmtYear(qsafeYear(q.y))}</em>`;
li.addEventListener("click", () => openLore("quote", q));
ul.appendChild(li);
});
if (list.length > 6) {
const more = document.createElement("li");
more.className = "q-more";
more.innerHTML = `<button type="button" class="tr-site">${LANG === "hi" ? "सब " + numHi(list.length) + " अंश" : (LANG === "en" ? "All " + list.length + " passages" : "读全部 " + list.length + " 条")}</button>`;
more.querySelector("button").addEventListener("click", () => openLore("quotelist", { list, st }));
ul.appendChild(more);
}
}
const JIANGSHAN_BASE = "https://jiangshan-map-epp.pages.dev/";
function jiangshanUrl(y) {
const n = Math.round(Number(y));
return JIANGSHAN_BASE + "?year=" + (isFinite(n) ? n : 0);
}
function openJiangshan(y) {
window.open(jiangshanUrl(y), "_blank", "noopener");
}
function renderWorld(st) {
const ul = $("#p-world");
if (!ul) return;
ul.innerHTML = "";
const list = (WORLD[st.id] || []).slice().sort((a, b) => a.y - b.y);
const sec = $("#world-section");
if (sec) sec.style.display = list.length ? "" : "none";
const en = LANG !== "zh";
const ch = CHINAERA[st.id];
if (ch) {
const head = document.createElement("li");
head.className = "wd-china";
const yy = (st && st.from != null) ? st.from : 0;
head.title = L("在江山时序上看这一年","Open the China map at this year");
head.addEventListener("click", ev => {
if (ev.target.closest(".wd-more")) { openLore("chinalist", { st }); return; }
openJiangshan(yy);
});
const hi = LANG === "hi";
const items = (ch.items || []).slice().sort((a, b) => a.y - b.y);
const baseY = (st && st.from != null) ? st.from : 0;
let nowIt = items[0];
items.forEach(it => { if (Math.abs(it.y - baseY) < Math.abs(nowIt.y - baseY)) nowIt = it; });
const liTxt = x => (hi ? (x.text_hi || dv(x.text_en || x.text)) : en ? x.text_en : x.text);
head.innerHTML = `<b>${en ? "China, same centuries" : hi ? "चीन · समान शताब्दियाँ" : "同期唐土"}<span class="wd-ext">↗</span></b><i class="wd-where">${hi ? (ch.dyn_hi || ch.dyn_en) : en ? (ch.dyn_en || ch.dyn) : ch.dyn} · ${hi ? spanHi(ch.span_en || ch.span) : en ? (ch.span_en || ch.span) : ch.span}</i>`
+ `<ul class="wd-items">${items.map(it => `<li class="wd-item${it === nowIt ? " is-now" : ""}" data-y="${it.y}"><b>${fmtYear(it.y)}</b><span>${liTxt(it)}</span></li>`).join("")}</ul>`
+ `<button type="button" class="wd-more">${en ? "all fourteen ages" : hi ? "चौदह युग सारे" : "十四代全表"}</button>`;
head.querySelectorAll(".wd-item").forEach(li => {
li.addEventListener("click", ev => { ev.stopPropagation(); openJiangshan(Number(li.dataset.y)); });
});
ul.appendChild(head);
}
list.forEach(it => {
const li = document.createElement("li");
const wtxt = LANG === "zh" ? it.text : LANG === "hi" ? (it.text_hi || it.text_en || it.text) : (it.text_en || it.text);
const ww = LANG === "zh" ? it.where : LANG === "hi" ? (it.where_hi || whereHi(it.where) || "") : it.where;
li.innerHTML = `<b>${fmtYear(it.y)}</b><i class="wd-where">${ww}</i><span>${wtxt}</span>`;
ul.appendChild(li);
});
}
let TRAIL = null, trailTimer = null;
function trailStops(zh) {
const all = (PBIO[zh] || []).slice().sort((a, b) => a.y - b.y);
const out = [];
all.forEach((b, i) => { if (typeof b.lon === "number" && typeof b.lat === "number") out.push({ b, si: i }); });
return out;
}
const SITE_HI = {
"亚东": "यादोंग",
"凯隆": "केलांग",
"列城": "लेह",
"利多": "लेडो",
"加兹尼": "ग़ज़नी",
"吉里": "जिरी",
"吉隆": "क्यिरोंग",
"哥印拜陀": "कोयंबटूर",
"塔克拉科特": "तकलाकोट",
"奎达": "क्वेटा",
"密支那": "म्यितक्यिना",
"尼提村": "नीति",
"巴德里纳特": "बद्रीनाथ",
"帕拉奇纳尔": "पाराचिनार",
"帕拉尼": "पलनी",
"德拉伊斯梅尔汗": "डेरा इस्माइल ख़ान",
"扎达": "ज़ांडा",
"拉乔里": "राजौरी",
"拉瓦尔品第": "रावलपिंडी",
"木斯塘": "मुस्तांग",
"本努": "बन्नू",
"查曼": "चमन",
"甘托克": "गंगटोक",
"科泽科德": "कोड़िकोड",
"西里古里": "सिलीगुड़ी",
"讷格尔科尔": "नगरकोट",
"贝尔高姆": "बेलगाम",
"贡吉": "गुंजी",
"达木": "दाम",
"金瑙尔": "किन्नौर",
"马尔加奥": "मडगाँव",
"马纳里": "मनाली",
"长安":"चांगआन","洛阳":"लुओयांग","广州":"ग्वांगझोउ","巨港":"पलेमबांग","金陵":"जिनलिंग","嵩山":"सोंगशान",
"青州":"चिंगझोउ","耶婆提":"यवद्वीप","香至":"कांचीपुरम","龟兹":"कूचा","凉州":"लियांगझोउ","那烂陀":"नालंदा",
"华氏城":"पाटलिपुत्र","曲女城":"कन्नौज","鹿野苑":"सारनाथ","菩提伽耶":"बोधगया","王舍城":"राजगृह","舍卫城":"श्रावस्ती",
"桑耶":"समये","尼泊尔":"नेपाल","阿努拉达普拉":"अनुराधपुर","斯里兰卡":"श्रीलंका","坦贾武尔":"तंजावुर",
"马德拉斯":"मद्रास","浦那":"पुणे","拉合尔":"लाहौर","加德满都":"काठमांडू","巴黎":"पेरिस","伦敦":"लंदन","德里":"दिल्ली",
"迈索尔":"मैसूर","斯里兰加帕塔姆":"श्रीरंगपट्टनम","恒伽贡达":"गंगैकोंडचोलपुरम","吉打":"केदाह","优禅尼":"उज्जयिनी",
"建康":"जियानकांग","扶南":"फ़ूनान","乌荼":"ओडिशा","摩赖耶":"मलय","布迪科特":"बुडिकोट","阿尔果德":"आरकाट",
"法泰赫加尔":"फतेहगढ़","廓尔喀":"गोरखा","努瓦科特":"नुवाकोट","帕坦":"पाटन","萨塔拉":"सतारा","萨尔拜":"सालबाई",
"摩图拉":"मथुरा","瓜廖尔":"ग्वालियर","卡瑙杰":"कन्नौज","斋沙默尔":"जैसलमेर","坎奇普拉姆":"कांचीपुरम",
"科尔哈普尔":"कोल्हापुर","维沙卡帕特南":"विशाखापट्टनम","毗舍离":"वैशाली","苏特卡根多尔":"सुत्कागनडोर",
"阿拉哈巴德":"इलाहाबाद","布拉杰":"ब्रज","毗奢耶那伽罗":"विजयनगर","摩揭陀":"मगध","塔克西拉":"तक्षशिला","达尔":"धार",
"建业":"जियानये","帕里普特拉":"पाटलिपुत्र","斯里维利普图尔":"श्रीविल्लीपुत्तूर","卡利亚尼":"कल्याणी",
"恒河上游":"ऊपरी गंगा","楚纳尔":"चुनार","塔克西姆拉":"तक्षशिला","克什米尔":"कश्मीर","弗里因达班":"वृंदावन",
"纳瓦德维普":"नवद्वीप","米欣特莱":"मिहिंतले","乌杜皮":"उडुपी","奎隆":"कोल्लम","勒克瑙":"लखनऊ","罗塔尔":"लोथल",
"罗阇凯亚":"राजगृह","弥提罗":"मिथिला","印度河上游":"ऊपरी सिंधु","曼达索尔":"मंदसौर","科特迪吉":"कोट दीजी",
"兰契":"रांची","达恩迪":"दांडी","法泰赫布尔西克里":"फतेहपुर सीकरी","室利兰甘":"श्रीरंगम","卡拉奇":"कराची",
"室利兰伽姆":"श्रीरंगम","羯陵伽":"कलिंग","俱卢":"कुरु","德奥加尔":"देवगढ़","塔姆拉利普蒂":"ताम्रलिप्ति",
"台拉登":"देहरादून","希瓦吉里":"शिवगिरि","乌塔拉梅鲁尔":"उत्तरमेरूर","达克希内斯瓦尔":"दक्षिणेश्वर",
"库鲁克舍特拉":"कुरुक्षेत्र","案达罗":"आंध्र","比哈尔":"बिहार","毗德沙":"विदिशा","伽色尼":"ग़ज़नी",
"般遮罗":"पांचाल","焦特布尔":"जोधपुर","讷尔":"नेल्लोर","羯罗拿苏伐剌那":"कर्णसुवर्ण","斯瓦米马莱":"स्वामीमलै",
"南卡纳·萨希布":"ननकाना साहिब","萨萨兰":"सासाराम","安伯":"आमेर","纳瓦兑帕":"नवद्वीप","锡尔欣德":"सरहिंद",
"阿迪亚尔":"अड्यार","埃罗德":"ईरोड","昆巴科南":"कुंभकोणम","希夫普里":"शिवपुरी","贾格迪什普尔":"जगदीशपुर",
"巴罗达":"वडोदरा","阿利巴格":"अलीबाग","高哈蒂":"गुवाहाटी","欧兰加巴德":"औरंगाबाद"
}
Object.assign(SITE_HI, {"摩亨佐达罗": "मोहनजोदड़ो", "哈拉帕": "हड़प्पा", "洛塔尔": "लोथल", "昌胡达罗": "चन्हूदड़ो", "梅赫尔格尔": "मेहरगढ़", "多拉维拉": "धोलावीरा", "俱卢之野": "कुरुक्षेत्र", "象城": "हस्तिनापुर", "弥萨罗": "मिथिला", "阿逾陀": "अयोध्या", "拉梅斯瓦拉姆": "रामेश्वरम", "瞻波": "चंपा", "迦毗罗卫": "कपिलवस्तु", "拘尸那揭罗": "कुशीनगर", "吠舍离": "वैशाली", "巴特那": "पटना", "波罗奈": "वाराणसी", "阿马拉瓦蒂": "अमरावती", "乌达亚吉里": "उदयगिरि", "蓝毗尼": "लुंबिनी", "阿努拉德普勒": "अनुराधापुर", "邬阇衍那": "उज्जयिनी", "巴克特拉": "बैक्ट्रा", "呾叉始罗": "तक्षशिला", "毗底沙": "विदिशा", "奢羯罗": "शाकल", "马杜赖": "मदुरै", "布路沙布逻": "पुरुषपुर", "迦湿弥罗": "कश्मीर", "白沙瓦": "पेशावर", "马图拉": "मथुरा", "秣菟罗": "मथुरा", "龙树山": "नागार्जुनकोंडा", "建志补罗": "कांचीपुरम", "迦摩缕波": "कामरूप", "巴达米": "बादामी", "高尔": "गौड़", "曼尼亚凯塔": "मान्यखेट", "斯利那加": "श्रीनगर", "迦尸": "काशी", "普里": "पुरी", "波隆纳鲁沃": "पोलोन्नरुवा", "纳加帕蒂南": "नागपट्टिनम", "索姆纳特": "सोमनाथ", "德瓦吉里": "देवगिरि", "卡利卡特": "कालीकट", "维查耶纳伽尔": "विजयनगर", "喀布尔": "काबुल", "帕尼帕特": "पानीपत", "阿格拉": "आगरा", "法塔赫布尔西克里": "फतेहपुर सीकरी", "苏拉特": "सूरत", "戈尔孔达": "गोलकोंडा", "比贾普尔": "बीजापुर", "艾哈迈德讷格尔": "अहमदनगर", "赖加德": "रायगढ़", "金吉": "जिंजी", "博帕尔": "भोपाल", "瓜利尔": "ग्वालियर", "塞林伽巴丹": "श्रीरंगपट्टनम", "加尔各答": "कलकत्ता", "丹迪": "दांडी", "瓦尔达": "वर्धा", "孟买": "बम्बई", "圣地尼克坦": "शांतिनिकेतन", "詹西": "झांसी", "马哈巴利普兰": "मामल्लपुरम", "比达尔": "बीदर", "阿姆利则": "अमृतसर", "布尔汉普尔": "बुरहानपुर", "奇托尔": "चित्तौड़", "印多尔": "इंदौर", "阿南德普尔": "आनंदपुर", "阿尔科特": "आर्कट", "普拉西": "पलासी", "海得拉巴": "हैदराबाद", "艾哈迈达巴德": "अहमदाबाद", "阿里格尔": "अलीगढ़", "巴尔胡特": "भरहुत", "桑奇": "सांची", "纳西克": "नासिक", "埃罗拉": "एलोरा", "帕塔达卡尔": "पट्टडकल", "贝鲁尔": "बेलूर", "乌仗那": "उद्यान", "超戒寺": "विक्रमशिला", "伽耶": "गया", "曼杜": "मांडू", "阿杰梅尔": "अजमेर", "本地治里": "पांडिचेरी", "戈勒克布尔": "गोरखपुर", "班加罗尔": "बेंगलूरु", "达卡": "ढाका", "吉大港": "चटगाँव", "坎普尔": "कानपुर", "穆尔希达巴德": "मुर्शिदाबाद", "斋浦尔": "जयपुर", "特里凡得琅": "तिरुवनंतपुरम", "憍赏弥": "कौशांबी", "科钦": "कोच्चि", "阿旃陀": "अजंता", "迦毕试": "कपिशा", "卡朱拉霍": "खजुराहो", "卡修拉霍": "खजुराहो", "卡利班甘": "कालीबंगन", "坎贝": "खंभात", "布巴内斯瓦尔": "भुवनेश्वर", "那格浦尔": "नागपुर", "科伦坡": "कोलंबो", "果阿": "गोवा", "贾巴尔普尔": "जबलपुर", "亨比": "हम्पी", "蒲甘": "पगान", "普拉吉约提沙普尔": "प्राग्ज्योतिषपुर", "西布萨加尔": "शिवसागर", "瓦朗加尔": "वारंगल", "因帕尔": "इंफाल", "廷布": "थिम्पू", "布莱尔港": "पोर्ट ब्लेयर", "扎瓦尔": "ज़ावर", "萨迪亚": "सदिया", "吉尔纳尔": "गिरनार", "哈里德瓦尔": "हरिद्वार", "西隆": "शिलांग", "贾姆谢德布尔": "जमशेदपुर", "迪布鲁格尔": "डिब्रूगढ़", "马迪凯里": "मडिकेरी", "鲁帕尔": "रोपड़", "巴纳瓦利": "बनावली", "苏帕拉": "सोपारा", "奇丹巴拉姆": "चिदंबरम", "卡亚尔帕蒂南": "कायलपट्टिनम", "马尔佩": "मालपे", "拉杰蒙德里": "राजमहेंद्रवरम", "温迪亚山": "विंध्याचल", "印度河": "सिंधु नदी", "纳尔默达": "नर्मदा", "通加巴德拉河岸": "तुंगभद्रा तट", "努比亚": "नूबिया", "纽约": "न्यूयॉर्क", "新加坡": "सिंगापुर", "芝加哥": "शिकागो", "西藏": "तिब्बत", "巴士拉": "बसरा", "马斯喀特": "मस्कट", "伊斯法罕": "इस्फ़हान", "坎大哈": "कंधार", "花剌子模": "ख्वारिज़्म", "德班": "डरबन", "巴德里": "बद्री", "阿里巴格": "अलीबाग", "查姆帕兰": "चंपारण", "诺阿卡利": "नोआखाली", "马哈德": "महाड", "希萨尔": "हिसार", "乌达吉里": "उदयगिरि", "马赫什瓦尔": "माहेश्वर", "奥姆卡雷什瓦尔": "ओंकारेश्वर", "肯杜利": "केंदुली", "瓦尔卡拉": "वरकला", "巴道恩": "बदायूँ", "五河": "पंचनद", "伽尔哈通": "गरगाँव", "阿萨瓦尔": "असावर", "比塔": "बीता", "切姆帕日": "चेंपाज़ी", "拉达纳加尔": "रद्दानगर", "古杰兰瓦拉": "गुजरांवाला", "菲鲁扎巴德": "फ़िरोज़ाबाद", "托拉巴德": "तोरा बाद", "梅尔科特": "मेलकोट", "缽罗耶迦": "प्रयाग", "斯里佩鲁姆布杜尔": "श्रीपेरंबदूर", "斯里沙伊拉姆": "श्रीशैलम", "纳罗达": "नारदा", "南丹纳": "नंदना", "卡拉": "कारा", "阿拉格": "अलाग", "般陀衍那": "पाटन", "沙罗多婆罗": "सरस्वती", "迦陵那伽": "कलिंगनगर", "毗拉马拉": "विरामल", "迦拉迪": "कलाडी", "曼达加帕图": "मंडगापट्टु", "马格哈尔": "मगहर", "波利卢尔": "पोलिल्लूर", "塞林加帕坦": "श्रीरंगपट्टनम", "阿尔纳拉": "अर्नाला", "哈尔查": "हरचा", "巴克萨尔": "बक्सर", "卡科里": "काकोरी", "汗瓦": "खानवा", "巴多利": "बदोली", "古吉拉特": "गुजरात", "江布尔": "जौनपुर", "阿梅尔": "आमेर", "丘鲁利亚": "चुरूलिया", "阿拉维": "अलावी", "布里斯托": "ब्रिस्टल", "瓦伊孔塔": "वैकुंठ", "室利帕尔瓦塔": "श्रीपर्वत", "托林": "तोलिंग", "甘吉布勒姆": "कांचीपुरम", "德瓦拉卡": "द्वारका", "卡尔塔普尔": "करतारपुर"});;
Object.assign(SITE_HI, {"丹迪":"दांडी","乌贾因":"उज्जयिनी","五河":"पंजाब","伦敦":"लंदन","俱卢之野":"कुरुक्षेत्र","加尔各答":"कोलकाता","华氏城":"पाटलिपुत्र","卡利班甘":"कालीबंगन","印度河":"सिंधु नदी","吉尔纳尔":"गिरनार","吉打":"केदाह","呾叉始罗":"तक्षशिला","哈拉帕":"हड़प्पा","坦贾武尔":"तंजावुर","埃洛拉":"एलोरा","塔克西拉":"तक्षशिला","塞林伽巴丹":"श्रीरंगपट्टनम","多拉维拉":"धोलावीरा","多拉萨穆德拉":"द्वारसमुद्र","奇托尔":"चित्तौड़","奢羯罗":"शाकल","孟买":"मुंबई","密兴多列":"मिहिंतले","密拉特":"मेरठ","巴克特拉":"बैक्ट्रा","巴尔胡特":"भारहुत","巴达米":"बादामी","布克萨尔":"बक्सर","布路沙布逻":"पुरुषपुर","帕尼帕特":"पानीपत","建志补罗":"कांचीपुरम","德里":"दिल्ली","恒伽贡达":"गंगैकोंडचोलपुरम","恒河":"गंगा","戈尔孔达":"गोलकोंडा","拉合尔":"लाहौर","拉杰加尔":"रायगढ़","摩亨佐达罗":"मोहनजोदड़ो","摩诃巴利普兰":"मामल्लपुरम","文吉":"वेंगी","斯利那加":"श्रीनगर","斯拉瓦纳贝拉戈拉":"श्रवणबेलगोला","斯林格里":"श्रृंगेरी","新德里":"नई दिल्ली","普拉西":"पलासी","曲女城":"कन्नौज","梅赫尔格尔":"मेहरगढ़","比贾普尔":"बीजापुर","比达尔":"बीदर","毗奢耶那伽罗":"विजयनगर","毗提诃":"विदेह","法泰赫普尔西克里":"फतेहपुर सीकरी","波婆":"पावा","波罗奈":"वाराणसी","浦那":"पुणे","王舍城":"राजगृह","甘吉布勒姆":"कांचीपुरम","瞻波":"चंपा","科特迪吉":"कोट दीजी","秣菟罗":"मथुरा","纳加帕蒂南":"नागपट्टिनम","纳尔默达河":"नर्मदा नदी","纳西克":"नासिक","罗塔尔":"लोथल","罗毗河":"रावी","罽宾":"कश्मीर","羯罗拿苏伐剌那":"कर्णसुवर्ण","般陀衍那":"पैठण","艾哈迈德纳加尔":"अहमदनगर","艾哈迈达巴德":"अहमदाबाद","苏拉特":"सूरत","菲鲁扎巴德":"फ़िरोज़ाबाद","蓝毗尼":"लुंबिनी","象城":"हस्तिनापुर","超戒寺":"विक्रमशिला","迦陵那伽":"कलिंगनगर","通加巴德特拉":"तुंगभद्रा","道拉塔巴德":"दौलताबाद","那烂陀":"नालंदा","邬阇衍那":"उज्जयिनी","阿喜差特拉":"अहिच्छत्र","阿姆利则":"अमृतसर","阿拉哈巴德":"प्रयागराज","阿拉姆吉尔普尔":"आलमगीरपुर","阿旃陀":"अजंता","阿格拉":"आगरा","阿逾陀":"अयोध्या","阿里亚姆拜":"अलाहदीनो","陀利":"धौली","马图拉":"मथुरा","马杜赖":"मदुरै","鹿野苑":"सारनाथ"});
Object.assign(SITE_HI, {"加济布尔": "ग़ाज़ीपुर", "卡亚尔": "कायल", "卡奇": "कच्छ", "县治": "ज़िला मुख्यालय", "吴哥": "अंकोर", "喜马拉雅南麓": "हिमालय की दक्षिणी तलहटी", "图蒂科林": "तूतीकोरिन", "塔塔": "टाटा", "塔纳": "थाने", "塞兰坡": "सेरामपुर", "大吉岭": "दार्जिलिंग", "大马士革": "दमिश्क", "婆罗克叉": "भरुकच्छ", "山麓": "तलहटी", "巴利城": "बाली द्वीप", "巴格达": "बग़दाद", "库姆巴科纳姆": "कुंभकोणम", "建志": "कांची", "拉萨": "ल्हासा", "摩诃巴利补罗": "महाबलीपुरम", "撒马尔罕": "समरकंद", "普拉蒂什塔纳": "प्रतिष्ठान", "曼德勒": "मांडले", "木尔坦": "मुल्तान", "波斯湾": "फ़ारस की खाड़ी", "波罗马": "भरोम", "牲口市": "पशु-बाज़ार", "瓦拉纳西": "वाराणसी", "瓦罕": "वाख़ान", "穆吉里斯": "मुज़िरिस", "米尔扎普尔": "मिर्ज़ापुर", "红海": "लाल सागर", "耽摩栗底": "ताम्रलिप्ति", "胡格利": "हुगली", "贾夫纳": "जाफ़ना", "赫拉特": "हेरात", "阿富汗": "अफ़ग़ानिस्तान", "阿散索尔": "आसनसोल", "阿瓦": "अवा", "阿约提亚": "अयोध्या", "阿萨姆": "असम", "马六甲": "मलक्का", "马苏利帕塔姆": "मसूलीपट्टनम", "帕德马纳巴庙": "पद्मनाभ मंदिर", "拉纳克普尔耆那庙": "रणकपुर जैन मंदिर", "莱帕克希庙": "लेपाक्षी मंदिर", "迦摩佉庙": "कामाख्या मंदिर", "索姆纳特庙": "सोमनाथ मंदिर", "帕拉尼穆鲁甘庙": "पलानी मुरुगन मंदिर", "沙尔达庙": "शारदा मंदिर"});
const DGD = "०१२३४५६७८९";
function numHi(n) { return String(n).replace(/[0-9]/g, d => DGD[+d]); }
function yearHi(y) { const v = Math.abs(Math.round(+y || 0)); return y < 0 ? numHi(v) + " ई.पू." : numHi(v) + " ई."; }
function hashHi(s) { let h = 0; for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) >>> 0; return h; }
function siteEn(nm) {
if (!nm) return "";
const g = (typeof GAZ !== "undefined" && GAZ) ? GAZ.find(x => x.zh === nm && x.en) : null;
return g ? g.en : "";
}
function yearEn(y) { const v = Math.abs(Math.round(+y || 0)); return y < 0 ? v + " BCE" : v + " CE"; }
function eraOf(y) {
const v = +y || 0;
if (v < -1200) return "sindhu";
if (v < -600) return "vedic";
if (v < -185) return "maurya";
if (v < 550) return "gupta";
if (v < 1200) return "medieval";
if (v < 1707) return "sultanate";
return "raj";
}
const ERA_EN = {
sindhu: ["An artisan at {s}, among seals and weighted scales, about {y}.",
"Works clay, bead and brick at {s}, about {y}."],
vedic: ["A craftsman at {s} in the age of the hymns, about {y}.",
"Plied a trade at {s} while the settlements spread over the plain, about {y}."],
maurya: ["Keeps a stall in the market row of {s}, about {y}.",
"A maker at {s} under the tax-and-tally of the Mauryan offices, about {y}."],
gupta: ["Works at {s} under the rules of the guild, about {y}.",
"A craftsman of {s}; the guild fixes the price and the wage, about {y}."],
medieval: ["At {s}, in the shadow of temple building, about {y}.",
"A maker at {s} while the stone temples rose, about {y}."],
sultanate: ["Works the caravan-and-bazaar economy of {s}, about {y}.",
"A craftsman at {s} under the Sultanate's market dues, about {y}."],
raj: ["At {s} in the Company's market, about {y}.",
"A maker at {s}; machine cloth and rail freight set the price, about {y}."]
};
const ERA_HI = {
sindhu: ["{s} में मोहरों और बाट-माप के बीच {r} का काम किया, लगभग {y} में।",
"{s} में मिट्टी, मनके और ईंट का काम किया, लगभग {y} में।"],
vedic: ["{s} में सूक्तों के युग में {r} का काम किया, लगभग {y} में।",
"{s} में बस्तियाँ फैलते समय {r} का काम किया, लगभग {y} में।"],
maurya: ["{s} की बाज़ार-पंक्ति में {r} का काम किया, लगभग {y} में।",
"{s} में राजकीय कर और तुला के बीच {r} का काम किया, लगभग {y} में।"],
gupta: ["{s} में श्रेणी के नियमों के भीतर {r} का काम किया, लगभग {y} में।",
"{s} में {r} का काम किया; दाम और मज़दूरी श्रेणी तय करती थी, लगभग {y} में।"],
medieval: ["{s} में मंदिर-निर्माण के बीच {r} का काम किया, लगभग {y} में।",
"{s} में पत्थर के मंदिर उठते समय {r} का काम किया, लगभग {y} में।"],
sultanate: ["{s} की कारवाँ-बाज़ार अर्थव्यवस्था में {r} का काम किया, लगभग {y} में।",
"{s} में सल्तनत के बाज़ार-कर के बीच {r} का काम किया, लगभग {y} में।"],
raj: ["{s} में कंपनी के बाज़ार में {r} का काम किया, लगभग {y} में।",
"{s} में मशीन-कपड़े और रेल-भाड़े के दौर में {r} का काम किया, लगभग {y} में।"]
};
const ERA_TINT = ["#8d6b46", "#9a7b4f", "#7d6a3f", "#96703f", "#8a5a3b", "#7f5236", "#9c6b3c", "#6f5a4a", "#8a5f52", "#7d6b57", "#8f6a4e", "#6d5b46", "#9b6a55", "#7a6b5a"];
function curStageId() { const st = stageOfFrame(curFrame); return st ? st.id : ""; }
function eraSegs(lo, hi, tlMin, tlSpan, key) {
const stages = (DATA.stages || []);
const segs = (key && REGTRACK[key] || []).filter(x => x && x.pid);
let out = "";
stages.forEach((st, si) => {
if (st.from == null || st.to == null) return;
const a = Math.max(lo, st.from), b = Math.min(hi, st.to);
if (b <= a) return;
const left = 100 * (a - tlMin) / tlSpan, wid = Math.max(0.8, 100 * (b - a) / tlSpan);
const on = st.id === (curStageId && curStageId());
let col = ERA_TINT[si % ERA_TINT.length];
if (segs.length) {
let sg = null, best = 0;
segs.forEach(x => {
const ov = Math.min(b, x.to) - Math.max(a, x.from);
if (ov > best) { best = ov; sg = x; }
});
if (!sg) {
const mid = (a + b) / 2;
let bd = 1e9;
segs.forEach(x => {
const d = mid < x.from ? x.from - mid : (mid > x.to ? mid - x.to : 0);
if (d < bd) { bd = d; sg = x; }
});
}
col = sg && sg.pid && POLCOL[sg.pid] ? POLCOL[sg.pid] : "#c9bfae";
}
out += `<i style="left:${left.toFixed(1)}%;width:${wid.toFixed(1)}%;background:${col};opacity:${on ? 0.95 : 0.66}" title="${fmtYear(a)} – ${fmtYear(b)}"></i>`;
});
return out || `<i style="left:0;width:100%;background:rgba(120,96,60,.4)"></i>`;
}
function siteOwnBar(nm, w) {
const gp = (GAZ || []).find(g => g.zh === nm || (g.modern || "").includes(nm) || (nm || "").includes(g.zh || "\u0000"));
const key = gp ? (() => { const r = regionAt(gp.lon, gp.lat); return r && r.key; })() : "";
const segs = ((key && REGTRACK[key]) || []).filter(x => x && x.from != null);
if (!segs.length) return "";
const lo = Math.min.apply(null, segs.map(x => x.from)), hi = Math.max.apply(null, segs.map(x => x.to));
const span = Math.max(1, hi - lo);
return `<span class="rk-own" aria-hidden="true">${segs.map(x => {
const l = 100 * (x.from - lo) / span, wd = Math.max(1.5, 100 * (x.to - x.from) / span);
const col = x.pid && POLCOL[x.pid] ? POLCOL[x.pid] : "#d8cfc0";
const mid = Math.round((x.from + x.to) / 2);
return `<i style="left:${l.toFixed(1)}%;width:${wd.toFixed(1)}%;background:${col}" data-own-pid="${x.pid || ""}" data-own-y="${mid}" title="${fmtYear(x.from)} – ${fmtYear(x.to)}${x.pid ? " · " + (x.zh || "") : ""}"></i>`;
}).join("")}</span>`;
}
function sitePolityNow(nm) {
const ll = SITECOORD[nm] || (() => { const g = (GAZ || []).find(x => x.zh === nm); return g ? [g.lon, g.lat] : null; })();
if (!ll) return null;
const sn = snapCache.get(curFrame);
if (!sn || !sn.polities) return null;
for (let i = 0; i < sn.polities.length; i++) {
const p = sn.polities[i];
if (p && p.geom && pointInGeom(ll[0], ll[1], p.geom)) return p;
}
return null;
}
function polStats(pid) {
const sn = snapCache.get(curFrame);
const pol = sn && (sn.polities || []).find(q => q.id === pid);
if (!pol || !pol.geom) return null;
const towns = [];
Object.keys(SITECOORD).forEach(nm => { const ll = SITECOORD[nm]; if (ll && isFinite(ll[0]) && pointInGeom(ll[0], ll[1], pol.geom)) towns.push(nm); });
const set = new Set(towns);
const cst = (typeof stageOfFrame === "function" ? stageOfFrame(curFrame) : null) || null;
const y0 = cst ? cst.from : -9e9, y1 = cst ? cst.to : 9e9;
let total = 0; const rc = new Map();
for (let i = 0; i < PERSONS.length; i++) {
const pp = PERSONS[i];
if (!pp || !set.has(pp.site)) continue;
if (pp.y && (pp.y[1] < y0 || pp.y[0] > y1)) continue;
total++;
if (pp.role) rc.set(pp.role, (rc.get(pp.role) || 0) + 1);
}
return { pol, towns, total, roles: [...rc.entries()].sort((a, b) => b[1] - a[1]) };
}
function personRegionKey(o) {
const pb = PBIO[o.zh] || [];
for (let i = 0; i < pb.length; i++) {
if (isFinite(pb[i].lon) && isFinite(pb[i].lat)) {
const r = regionAt(pb[i].lon, pb[i].lat);
if (r && r.key) return r.key;
}
}
return "";
}
function bioEnTz(b, i) {
const site = b.site || "";
const se = siteEn(site);
const yr = yearEn(b.y);
const bad = !b.tz_en || / at\s*;|\bat\s*$|^A\s|礼官|匠|僧|王/.test(b.tz_en);
if (!bad) return b.tz_en;
if (i > 0 || /迁|徙|移|往/.test(b.hz || "")) return se ? `Moves to ${se}, keeps the same trade.` : "Keeps the same trade in another town.";
const t = (ERA_EN[eraOf(b.y)] || ERA_EN.maurya)[hashHi((b.hz || "") + site) % 2];
return se ? t.replace("{s}", se).replace("{y}", yr) : t.replace(" at {s},", " and").replace(" of {s}", "").replace("{s}", "the town").replace("{y}", yr);
}
function bioEnHz(b, i) { return (i > 0 || /迁|徙|移|往/.test(b.hz || "")) ? "Moves" : "Begins"; }
function bioHiHz(b, i) {
return (i > 0 || /迁|徙|移|往/.test(b.hz || "")) ? "स्थानांतर" : "प्रारंभ";
}
function bioHiTz(b, per, i) {
const role = (per && per.role) || "";
const rh = ROLE_HI[role] || "शिल्पी";
const site = b.site || (per && per.site) || "";
const sh = site ? siteHi(site) : "";
const y = yearHi(b.y);
const k = hashHi((b.hz || "") + site + b.y) % 2;
if (i > 0 || /迁|徙|移|往/.test(b.hz || "")) {
return sh ? `${sh} चले आए, वहीं ${rh} का काम जारी रखा।` : `फिर ${rh} का काम जारी रखा, ${y} के आसपास।`;
}
const t = (ERA_HI[eraOf(b.y)] || ERA_HI.maurya)[k];
if (sh) return t.replace("{s}", sh).replace("{r}", rh).replace("{y}", y);
return `${rh} का काम सँभाला, लगभग ${y} में।`;
}
const WHERE_HI = {"中国": "चीन", "英国": "ब्रिटेन", "法国": "फ़्रांस", "法兰西": "फ़्रांस", "美国": "अमेरिका", "德国": "जर्मनी", "荷兰": "नीदरलैंड", "意大利": "इटली", "葡萄牙": "पुर्तगाल", "西班牙": "स्पेन", "俄国": "रूस", "苏联": "सोवियत संघ", "西藏": "तिब्बत", "吐蕃": "तिब्बत", "日本": "जापान", "土耳其": "तुर्की", "埃及": "मिस्र", "伊朗": "ईरान", "波斯": "फ़ारस", "阿拉伯": "अरब", "印度": "भारत", "斯里兰卡": "श्रीलंका", "锡兰": "सीलोन", "缅甸": "बर्मा", "暹罗": "स्याम", "柬埔寨": "कंबोडिया", "高棉": "ख्मेर", "越南": "वियतनाम", "印尼": "इंडोनेशिया", "马来": "मलय", "新加坡": "सिंगापुर", "南非": "दक्षिण अफ़्रीका", "埃塞俄比亚": "इथियोपिया", "摩洛哥": "मोरक्को", "阿曼": "ओमान", "巴勒斯坦": "फ़िलिस्तीन", "比利时": "बेल्जियम", "瑞士": "स्विट्ज़रलैंड", "瑞典": "स्वीडन", "挪威": "नॉर्वे", "丹麦": "डेनमार्क", "波兰": "पोलैंड", "希腊": "यूनान", "罗马": "रोम", "拜占庭": "बीज़ान्टियम", "东罗马": "पूर्वी रोम", "奥斯曼": "उस्मानी", "蒙古": "मंगोल", "安息": "पार्थिया", "帕提亚": "पार्थिया", "萨珊": "सासानी", "贵霜": "कुषाण", "扶南": "फ़ूनान", "室利佛逝": "श्रीविजय", "三佛齐": "श्रीविजय", "吴哥": "अंगकोर", "蒲甘": "पगान", "苏门答腊": "सुमात्रा", "爪哇": "जावा", "马六甲": "मलक्का", "吉打": "किदा", "印度洋": "हिंद महासागर", "地中海": "भूमध्य सागर", "爱琴海": "एजियन सागर", "波斯湾": "फ़ारस की खाड़ी", "红海": "लाल सागर", "非洲": "अफ़्रीका", "欧洲": "यूरोप", "亚洲": "एशिया", "北美": "उत्तरी अमेरिका", "东亚": "पूर्वी एशिया", "东南亚": "दक्षिण-पूर्व एशिया", "中亚": "मध्य एशिया", "北欧": "स्कैंडिनेविया", "西印度": "पश्चिम भारत", "全球": "विश्व", "世界": "विश्व", "联合国": "संयुक्त राष्ट्र", "玛雅": "माया", "安第斯": "एंडीज़", "澳洲": "ऑस्ट्रेलिया", "澳大利亚": "ऑस्ट्रेलिया", "美索不达米亚": "मेसोपोटामिया", "两河": "मेसोपोटामिया", "苏美尔": "सुमेर", "埃兰": "ईलाम", "赫梯": "हित्ती", "亚述": "असीरिया", "巴比伦": "बैबिलोन", "乌拉尔图": "उरारतु", "巴克特里亚": "बैक्ट्रिया", "腓尼基": "फ़ोनीशिया", "黎凡特": "लेवंत", "安纳托利亚": "अनातोलिया", "阿富汗": "अफ़ग़ानिस्तान", "兴都库什": "हिंदूकुश", "犍陀罗": "गांधार", "粟特": "सोग़द", "匈奴": "हूण", "诸邦": "रियासतें", "帖木儿王朝": "तैमूरी", "阿提拉": "अत्तिला", "宋": "सोंग", "唐": "तांग", "俱卢之野": "कुरुक्षेत्र", "摩亨佐达罗": "मोहनजो-दारो", "斯堪的纳维亚": "स्कैंडिनेविया", "伦敦": "लंदन", "巴黎": "पेरिस", "柏林": "बर्लिन", "维也纳": "वियना", "雅典": "एथेंस", "斯巴达": "स्पार्टा", "开罗": "काहिरा", "亚历山大港": "अलेक्ज़ेंड्रिया", "亚历山大城": "अलेक्ज़ेंड्रिया", "亚历山大": "अलेक्ज़ेंड्रिया", "伊斯法罕": "इस्फ़हान", "设拉子": "शिराज़", "大不里士": "तबरेज़", "阿巴斯港": "बंदर-ए-अब्बास", "巴格达": "बग़दाद", "巴士拉": "बसरा", "大马士革": "दमिश्क़", "麦加": "मक्का", "麦地那": "मदीना", "亚丁": "अदन", "马斯喀特": "मस्कट", "苏哈尔": "सोहार", "摩卡": "मोखा", "君士坦丁堡": "कॉन्स्टैंटिनोपल", "泰西封": "तेसिफ़ोन", "乌尔": "ऊर", "波斯波利斯": "पर्सेपोलिस", "撒马尔罕": "समरक़ंद", "喀布尔": "काबुल", "华氏城": "पाटलिपुत्र", "曲女城": "कन्नौज", "阿逾陀": "अयोध्या", "迦尸": "काशी", "呾叉始罗": "तक्षशिला", "乌贾因": "उज्जैन", "那烂陀": "नालंदा", "坦贾武尔": "तंजावुर", "科钦": "कोच्चि", "加尔各答": "कोलकाता", "孟买": "मुंबई", "浦那": "पुणे", "德里": "दिल्ली", "阿格拉": "आगरा", "斋沙默尔": "जैसलमेर", "曼德勒": "मांडले", "仰光": "रंगून", "缅甸直通": "बर्मा · थाटन", "阿努拉达普拉": "अनुराधापुर", "波隆纳鲁沃": "पोलोन्नरुवा", "科伦坡": "कोलंबो", "巴邻旁": "पालेमबांग", "旧港": "पालेमबांग", "婆罗浮屠": "बोरोबुदुर", "广州": "ग्वांगझोउ", "泉州": "च्वानझोउ", "扬州": "यांगझोउ", "南京": "नानकिंग", "上海": "शंघाई", "北京": "बीजिंग", "长安": "चांगआन", "洛阳": "लुओयांग", "昆明": "कुनमिंग", "拉萨": "ल्हासा", "东京": "टोक्यो", "大阪": "ओसाका", "神户": "कोबे", "纽约": "न्यूयॉर्क", "芝加哥": "शिकागो", "华盛顿": "वॉशिंगटन", "好莱坞": "हॉलीवुड", "曼彻斯特": "मैनचेस्टर", "利物浦": "लिवरपूल", "牛津": "ऑक्सफ़ोर्ड", "阿姆斯特丹": "एम्स्टर्डम", "里斯本": "लिस्बन", "佛罗伦萨": "फ़्लोरेंस", "威尼斯": "वेनिस", "日内瓦": "जिनेवा", "莱比锡": "लाइपज़िग", "彼得堡": "पीटर्सबर्ग", "阿斯旺": "असवान", "苏伊士": "सुएज़", "德班": "डरबन", "约翰内斯堡": "जोहान्सबर्ग", "墨尔本": "मेलबर्न", "堪培拉": "कैनबरा", "阿卡普尔科": "अकापुल्को", "科尔多瓦": "कोर्दोबा", "格拉纳达": "ग्रेनाडा", "非斯": "फ़ेज़", "摩加迪沙": "मोगादिशु", "阿克苏姆": "अक्सुम", "马萨瓦": "मसावा", "奇克马加卢尔": "चिकमगलूर", "马迪凯里": "मडिकेरी", "维沙卡帕特南": "विशाखापत्तनम", "迪布鲁格尔": "डिब्रूगढ़", "布雷顿森林": "ब्रेटन वुड्स", "田纳西": "टेनेसी", "索姆": "सोम", "巴拿马": "पनामा", "克里米亚": "क्रीमिया", "毛里求斯": "मॉरिशस", "东非": "पूर्वी अफ़्रीका", "西南亚": "दक्षिण-पश्चिम एशिया"};
const WORKS_HI = {"阿闼婆吠陀": "अथर्ववेद", "梨俱吠陀": "ऋग्वेद", "梨俱": "ऋग्वेद", "摩诃婆罗多": "महाभारत", "梵书": "ब्राह्मण-ग्रंथ", "广林奥义书": "बृहदारण्यक उपनिषद्", "大林间奥义书": "बृहदारण्यक उपनिषद्", "歌者奥义书": "छान्दोग्य उपनिषद्", "伊莎奥义书": "ईशोपनिषद्", "泰迪黎耶奥义书": "तैत्तिरीय उपनिषद्", "爱达罗氏奥义书": "ऐतरेय उपनिषद्", "奥义书": "उपनिषद्", "法句经": "धम्मपद", "经集": "सुत्तनिपात", "沙门果经": "सामञ्ञफलसुत्त", "八章书": "अष्टाध्यायी", "长老尼偈": "थेरीगाथा", "摩奴法论": "मनुस्मृति", "罗摩衍那": "रामायण", "政事论": "अर्थशास्त्र", "利论": "अर्थशास्त्र", "弥兰陀王问经": "मिलिन्दपञ्ह", "正理经": "न्यायसूत्र", "瑜伽经": "योगसूत्र", "伽摩经": "कामसूत्र", "佛所行赞": "बुद्धचरित", "美难陀传": "सौन्दरानन्द", "薄伽梵歌": "भगवद्गीता", "俱舍论": "अभिधर्मकोश", "中论": "मध्यमककारिका", "回诤论": "विग्रहव्यावर्तनी", "华严经·入法界品": "गण्डव्यूहसूत्र", "大乘起信论": "महायानश्रद्धोत्पादशास्त्र", "云使": "मेघदूत", "阿耶波多历数书": "आर्यभटीय", "阿利耶毗陀论": "आर्यभटीय", "婆罗摩笈多历数书": "ब्रह्मस्फुटसिद्धांत", "山民与阿周那": "किरातार्जुनीय", "法华经": "सद्धर्मपुण्डरीकसूत्र", "沙恭达罗": "अभिज्ञानशाकुन्तलम्", "五卷书": "पञ्चतन्त्र", "维摩诘经": "विमलकीर्तिनिर्देश", "毗湿奴往世书": "विष्णुपुराण", "般若心经": "प्रज्ञापारमिताहृदय", "戒日王传": "हर्षचरित", "大唐西域记": "सी-यू-ची", "大慈恩寺三藏法师传": "दा-त्ज़-एन-स्ज़ चुआन", "慈恩传": "दा-त्ज़-एन-स्ज़ चुआन", "南海寄归内法传": "नान-हाई जी-गुई नेई-फ़ा चुआन", "童护伏诛记": "शिशुपालवध", "瑜伽师地论": "योगाचारभूमि", "梵经注": "ब्रह्मसूत्रभाष्य", "十地经": "दशभूमिकसूत्र", "千联": "ऋतुसंहार", "普拉纳努鲁": "प्राणनूरु", "韵光": "ध्वन्यालोक", "韵光注": "ध्वन्यालोकलोचन", "牧童歌": "गीतगोविन्द", "王河": "राजतरंगिणी", "提鲁库拉尔": "तिरुक्कुरल", "故事海": "कथासरित्सागर", "舞论": "नाट्यशास्त्र", "五诗": "पंचकाव्य", "菲鲁兹沙史": "फ़िरोज़शाही", "游记": "यात्रावृत्त", "印度的故事": "भारत की कहानी", "菲鲁兹王史记": "फ़िरोज़शाहनामा", "回忆录": "संस्मरण", "阿克巴政书": "आइन-ए-अकबरी", "阿克巴本纪": "अकबरनामा", "阿帕昂": "अपंग", "阿克巴纳玛": "अकबरनामा", "阿因·阿克巴里": "आइन-ए-अकबरी", "五辨": "पंचनिर्णय", "两海合流": "मज्म-उल-बहरैन", "达萨菩提": "दासबोध", "达萨博达": "दासबोध", "佩什瓦相府日札": "पेशवा दफ़्तर", "巴吉拉奥传": "बाजीराव चरित", "财富流失": "धन-हानि", "吉檀迦利": "गीतांजलि", "种姓的消灭": "जाति-भेद का अंत", "印度自治": "हिंद स्वराज", "民族主义": "राष्ट्रवाद", "我体验真理的故事": "सत्य के प्रयोग", "知识的奥秘": "ज्ञान-रहस्य", "古鲁·格兰特·萨希卜": "गुरु ग्रंथ साहिब", "青年印度": "यंग इंडिया", "印度的发现": "भारत की खोज", "与命运之约": "भाग्य से साक्षात्कार", "法论": "धर्मशास्त्र", "数论颂": "सांख्यकारिका", "夜柔吠陀": "यजुर्वेद", "提鲁曼蒂拉姆": "तिरुमन्तिरम्", "罗摩功行之湖": "रामचरितमानस", "百道梵书": "शतपथ ब्राह्मण", "广博": "व्यास", "农书": "कृषिपराशर", "财政书": "अर्थशास्त्र", "诗镜": "काव्यादर्श", "马拉塔战记": "मराठा युद्धवृत्त", "贾汉吉尔本纪": "जहाँगीरनामा", "法显传": "फ़ाहियान की यात्रा", "本生鬘": "जातकमाला", "摩崖敕令": "शिलालेख", "爱陀罗氏梵书": "ऐतरेय ब्राह्मण", "正理经注": "न्यायभाष्य"};
const SRC_HI = {"阿卡德王萨尔贡铭文": "सारगोन का अभिलेख", "弥伽斯提尼残篇": "मेगस्थनीज़ के अंश", "阿育王摩崖敕令第十三": "अशोक का तेरहवाँ शिलालेख", "阿育王第十三摩崖诏书": "अशोक का तेरहवाँ शिलालेख", "阿育王第二摩崖诏书": "अशोक का दूसरा शिलालेख", "阿育王石柱诏书": "अशोक का स्तंभलेख", "阿育王第六石柱诏书": "अशोक का छठा स्तंभलेख", "阿育王石柱敕令": "अशोक का स्तंभलेख", "阿育王小石敕": "अशोक का लघु शिलालेख", "阿育王石柱": "अशोक-स्तंभ", "巴尔胡特栏楯铭": "भरहुत का वेदिकालेख", "迦腻色伽金币铭": "कनिष्क का स्वर्ण-सिक्का अभिलेख", "迦腻色伽铭": "कनिष्क अभिलेख", "朱罗莱顿铜版铭": "चोल लीडेन ताम्रपत्र", "莱顿铜版铭": "लीडेन ताम्रपत्र", "坦贾武尔大塔铭第廿二条": "तंजावुर मंदिर का २२वाँ अभिलेख", "坦贾武尔大庙铭文": "तंजावुर मंदिर अभिलेख", "坦贾武尔庙东壁铭": "तंजावुर की पूर्वी दीवार का अभिलेख", "坦贾武尔壁画题记": "तंजावुर भित्तिचित्र-लेख", "朱罗庙铭·村会议条": "चोल मंदिर-लेख · ग्रामसभा नियम", "朱罗铭文": "चोल अभिलेख", "朱罗海港碑": "चोल बंदरगाह-शिला", "阿米尔·胡斯劳": "अमीर ख़ुसरो", "尼扎穆丁·奥利亚语录": "निज़ामुद्दीन औलिया के वचन", "菲鲁兹沙诏书": "फ़िरोज़शाह का फ़रमान", "菲鲁兹沙·图格鲁克诏书": "फ़िरोज़शाह तुग़लक़ का फ़रमान", "菲鲁兹沙诏": "फ़िरोज़शाह का फ़रमान", "菲鲁兹沙铭": "फ़िरोज़शाह का अभिलेख", "菲鲁兹沙柱铭": "फ़िरोज़शाह का स्तंभलेख", "卡比尔诗": "कबीर के पद", "沙贾汗陵铭": "शाहजहाँ के मक़बरे का अभिलेख", "沙贾汗诏令": "शाहजहाँ का फ़रमान", "希瓦吉加冕铭": "शिवाजी का राज्याभिषेक अभिलेख", "杜卡拉姆偈": "तुकाराम के अभंग", "奥朗则布书信": "औरंगज़ेब के ख़त", "沙胡王赐地铭": "शाहू का दान-लेख", "巴吉·拉奥一世的德里策": "बाजीराव प्रथम की दिल्ली योजना", "佩什瓦军令残件": "पेशवा सैन्यादेश के अंश", "佩什瓦档案": "पेशवा अभिलेखागार", "马拉塔军令残件": "मराठा सैन्यादेश के अंश", "马拉塔军令": "मराठा सैन्यादेश", "马拉塔税册": "मराठा कर-बही", "马拉塔条约": "मराठा संधि", "维韦卡南达芝加哥演说": "विवेकानंद का शिकागो भाषण", "提拉克": "तिलक", "真纳十四点": "जिन्ना के चौदह बिंदु", "甘地食盐进军演说": "गांधी का नमक-यात्रा भाषण", "印度宪法序言": "भारतीय संविधान की प्रस्तावना", "达拉·希科": "दारा शिकोह", "达拉·希科书": "दारा शिकोह का ग्रंथ", "泰戈尔": "टैगोर", "泰戈尔书简": "टैगोर के पत्र", "尼赫鲁": "नेहरू", "尼赫鲁自传": "नेहरू की आत्मकथा", "哈拉帕印章": "हड़प्पा की मुहर", "哈拉帕陶符": "हड़प्पा के मिट्टी-चिह्न", "哈拉帕权衡": "हड़प्पा के बाट", "摩亨佐达罗印文": "मोहनजो-दारो की मुहर-लिपि", "洛塔尔坞池铭": "लोथल का गोदी-अभिलेख", "罗塔尔货签": "लोथल के माल-टिकट", "罗塔尔坞池铭": "लोथल का गोदी-अभिलेख", "伊本·巴图塔": "इब्न बतूता", "伊本·白图泰行纪": "इब्न बतूता की रेहला", "赞那卜": "ज़नब", "义净": "यी-जिंग", "安贝德卡尔演说": "अंबेडकर का भाषण", "退出印度演说": "भारत छोड़ो भाषण", "甘地文集": "गांधी-रचनावली", "甘地": "गांधी", "阿布勒法兹尔书札": "अबुल फ़ज़्ल के पत्र", "阿克巴敕令": "अकबर का फ़रमान", "贾汉吉尔诏": "जहाँगीर का फ़रमान", "寇松书札": "कर्ज़न के पत्र", "拉合尔敕令": "लाहौर का फ़रमान", "频毗沙罗铭": "बिंबिसार का अभिलेख", "波罗铭文": "पाल अभिलेख", "曷萨拉铭文": "होयसल अभिलेख", "铁柱铭": "लौह-स्तंभ अभिलेख", "德干铭文": "दक्खन अभिलेख", "德干行纪": "दक्खन यात्रा-वृत्त", "德干税则": "दक्खन कर-नियम", "印度契约劳工报告": "भारतीय गिरमिटिया रिपोर्ट", "工厂巡查记": "कारख़ाना निरीक्षण-टिप्पणी", "哈拉帕印章文字": "हड़प्पा मुहर-लिपि", "马尔瓦赋册": "मालवा कर-बही"};
const SECT_HI = {"形势": "स्थिति", "制度与宗教": "संस्थाएँ और धर्म", "终结": "अंत", "主要事件": "मुख्य घटनाएँ", "人物 · 略传": "व्यक्ति · संक्षेप", "文献 · 引文": "स्रोत · उद्धरण", "同期寰宇": "समकालीन विश्व", "同期唐土": "चीन · समान शताब्दियाँ", "史料": "स्रोत"};
const WHERE_KEYS = Object.keys(WHERE_HI).sort((a, b) => b.length - a.length);
const SECT_EN = {"形势":"Situation","制度与宗教":"Institutions & religion","终结":"End","主要事件":"Principal events",
"人物 · 略传":"Figures","文献 · 引文":"Sources · quotations","同期寰宇":"The world meanwhile",
"同期唐土":"China, same centuries","史料":"Sources"};
function localizeSections() {
const map = LANG === "hi" ? SECT_HI : LANG === "en" ? SECT_EN : null;
if (!map) return;
document.querySelectorAll("#chronicle-pane h3, #chronicle-pane h4").forEach(h => {
h.childNodes.forEach(n => {
if (n.nodeType === 3) {
const k = n.textContent.trim();
if (map[k]) n.textContent = map[k];
}
});
});
}
function spanHi(s) {
return String(s || "")
.replace(/\bc\.\s*/gi, "लगभग ")
.replace(/\bBCE\b/g, "ई.पू.").replace(/\bBC\b/g, "ई.पू.")
.replace(/\bCE\b/g, "ई.").replace(/\bAD\b/g, "ई.")
.replace(/\bBCE/gi, "ई.पू.").replace(/\bBC(?!\p{L})/gu, "ई.पू.")
.replace(/\d/g, d => DV_DIGIT[+d]).trim();
}
function whereHi(s) {
let rest = String(s || "").replace(/\s+/g, "");
if (!rest) return "";
if (WHERE_HI[rest]) return WHERE_HI[rest];
const out = [];
let guard = 0;
while (rest && guard++ < 6) {
const k = WHERE_KEYS.find(kk => rest.startsWith(kk));
if (!k) return out.length ? out.join(" ") : "";
out.push(WHERE_HI[k]);
rest = rest.slice(k.length);
if (rest && WHERE_HI[rest]) { out.push(WHERE_HI[rest]); rest = ""; }
}
return out.join(" ");
}
const SRC_HI2 = {"专卖则": "एकाधिकार-नियम", "丛林战记": "जंगल-युद्ध-वृत्त", "两体碑": "द्विरूप-अभिलेख", "丧期": "शोक-काल", "乐官簿": "संगीत-अधिकारी-बही", "乐符记": "स्वर-संकेत-वृत्त", "书坊簿": "पुस्तक-कार्यशाला-बही", "书院则": "पुस्तक-संस्था-नियम", "乳场则": "दुग्धशाला-नियम", "五要": "पाँच आवश्यक", "井法": "कुआँ-विधान", "井铭": "कुआँ-अभिलेख", "交易所章": "विनिमय-गृह-अध्यादेश", "仓储则": "भंडार-नियम", "佛寺捐册": "बौद्ध विहार-दान-पंजी", "使则": "दूत-नियम", "使节游记": "दूत-यात्रा-वृत्त", "使节行记": "दूत-यात्रा-वृत्त", "修复记": "जीर्णोद्धार-वृत्त", "借书则": "उधार-पुस्तक-नियम", "免赋令": "कर-मुक्ति-आदेश", "共仓约": "साझा भंडार-अनुबंध", "关市则": "सीमा-बाज़ार-नियम", "兽医疗": "पशु-चिकित्सा", "兽疫令": "पशु-महामारी-आदेश", "兽苑则": "पशु-वन-नियम", "写经则": "लेखन-नियम", "军令": "सेना-आदेश", "军制则": "सेना-गठन-नियम", "军械簿": "शस्त्र-बही", "军营簿": "सेना-शिविर-बही", "军食则": "सेना-भोजन-नियम", "农贷调查": "कृषि-ऋण-सर्वेक्षण", "冰令": "हिम-आदेश", "冰则": "हिम-नियम", "凿像则": "उत्कीर्ण प्रतिमा-नियम", "刃则": "धार-नियम", "分产则": "विभाजन-संपत्ति-नियम", "分水册": "जल-बँटवारा-पंजी", "分水则": "विभाजन-जल-नियम", "判词": "निर्णय", "刮研则": "खराद-नियम", "包税契": "ठेका-कर-पट्टा", "医分八科": "चिकित्सा-विभाजन-आठ-शाखा", "医方": "चिकित्सा-विधि", "医方残卷": "चिकित्सा-विधि-खंडित पत्र", "卫生则": "स्वच्छता-नियम", "印法则": "मुद्रण-नियम", "印章题记": "मुहर-अभिलेख-टिप्पणी", "厂则": "कारखाना-नियम", "双文碑": "द्विभाषी-अभिलेख", "取材则": "सामग्री-चयन-नियम", "受洗记": "बपतिस्मा-वृत्त", "口岸志": "बंदरगाह-विवरण", "口岸记": "बंदरगाह-वृत्त", "司时": "समय-निरीक्षक", "吹法则": "फूँक-नियम", "味论": "स्वाद-शास्त्र", "商埠记": "व्यापार-बंदर-वृत्त", "商行规": "व्यापार-श्रेणी-नियम", "商馆契": "व्यापार-गृह-पट्टा", "园令": "उद्यान-आदेश", "园渠则": "उद्यान-नहर-नियम", "园簿": "उद्यान-बही", "园规": "उद्यान-नियम", "国书式": "राज-पत्र-विधि-प्रारूप", "国法": "राज्य-विधान", "图例": "चित्र-उदाहरण-संग्रह", "土布会约": "देसी वस्त्र-सभा-अनुबंध", "圣庙账": "पवित्र-मंदिर-बही", "圣林记": "पवित्र वन-वृत्त", "地则": "भूमि-नियम", "地志残卷": "भूमि-विवरण-खंडित पत्र", "地籍则": "भू-अभिलेख-नियम", "场规": "प्रांगण-नियम", "坛规": "वेदी-नियम", "城门令": "नगर-द्वार-आदेश", "基线则": "आधार-रेखा-नियम", "堤则": "बाँध-नियम", "堤工则": "बाँध-शिल्प-नियम", "堤簿": "बाँध-बही", "堤防则": "तटबंध-नियम", "塔则": "स्तूप-नियम", "塔铭": "स्तूप-अभिलेख", "墓则": "समाधि-नियम", "复都记": "राजधानी-पुनर्स्थापन-वृत्त", "夜校简章": "रात्रि-पाठशाला-अध्यादेश", "大会则": "महा-सभा-नियम", "大会记": "महासभा-वृत्त", "大学章": "महाविद्यालय-अध्यादेश", "头巾令": "पगड़ी-आदेश", "契则": "पट्टा-नियम", "婚仪": "विवाह-रीति", "婚式": "विवाह-विधि-प्रारूप", "婚礼则": "विवाह-विधि-नियम", "婚礼简则": "विवाह-विधि-नियम", "婚礼辨": "विवाह-विधि", "婚约": "विवाह-अनुबंध", "嫁妆册": "दहेज-पंजी", "字体诀": "अक्षर-रूप-सूत्र", "学则": "विद्या-नियम", "学堂则": "विद्या-सभा-नियम", "学堂语令": "पाठशाला-भाषा-आदेश", "学院章": "विद्या-संस्था-अध्यादेश", "定租告示": "नियत लगान-सूचना", "家常则": "गृहस्थी-नियम", "家庭祷辞": "परिवार-प्रार्थना", "对时则": "समय-मिलान-नियम", "寺产册": "विहार-संपत्ति-पंजी", "寺产簿": "विहार-संपत्ति-बही", "寺规残卷": "विहार-नियम-खंडित पत्र", "封泥则": "मुद्रा-मिट्टी-नियम", "尺式": "मापदंड-विधि-प्रारूप", "山口税则": "दर्रा-कर-नियम", "山国石刻": "पर्वतीय राज्य-पत्थर", "山地炮则": "पहाड़ी तोप-नियम", "山地行记": "पहाड़ी-यात्रा-वृत्त", "山谷口传": "घाटी-द्वार", "山谷行记": "घाटी-यात्रा-वृत्त", "嵌则": "जड़ाऊ-नियम", "工厂则": "शिल्प-कारखाना-नियम", "工房则": "कार्यशाला-नियम", "工约": "शिल्प-अनुबंध", "币监簿": "टकसाल-निरीक्षक-बही", "市场规条": "बाज़ार-प्रांगण-नियम-नियम", "市律": "बाज़ार-विधि", "市门簿": "बाज़ार-द्वार-बही", "帆则": "पाल-नियम", "并省册": "प्रांत-विलय-पंजी", "并省奏": "प्रांत-विलय स्मरण-पत्र", "庙中题记": "मंदिर-वृत्त-अभिलेख-टिप्पणी", "庙宇捐册": "मंदिर-दान-पंजी", "庙库契": "मंदिर-भंडार-पट्टा", "庙舞则": "मंदिर-नृत्य-नियम", "庙账": "मंदिर-बही", "庙钟": "मंदिर-घंटा", "庙门约": "मंदिर-द्वार-अनुबंध", "度量令": "माप-तौल-आदेश", "建交则": "संबंध-स्थापना-नियम", "建塔记": "स्तूप-निर्माण-वृत्त", "录音记": "ध्वनि-लेख-वृत्त", "影戏则": "छाया-नाट्य-नियम", "御膳则": "राज-भोजन-नियम", "成立记": "स्थापना-वृत्त", "战地记": "युद्ध-भूमि-वृत्त", "户册则": "गृह-पंजी-नियम", "技工校章": "शिल्प-पाठशाला-अध्यादेश", "抗震则": "भूकंप-रोधी-नियम", "护林则": "वन-रक्षा-नियम", "报则": "समाचार-पत्र-नियम", "报律": "प्रेस-नियम", "报章社论": "समाचार-पत्र-शास्त्र", "报馆论": "समाचार-पत्र कार्यालय-शास्त्र", "拓碑法": "अभिलेख-उतार-विधान", "指纹则": "अंगुली-धारी-नियम", "换枪记": "बंदूक-बदल-वृत्त", "排字则": "अक्षर-जमाव-नियम", "接枝法": "कलम-विधान", "摩崖敕": "शिला-आदेश", "改历诏": "पंचांग-सुधार", "政事论": "राज-कार्य-शास्त्र", "敕式": "विधि-प्रारूप", "教派会章": "संप्रदाय-सभा-अध्यादेश", "教育议": "शिक्षा-परिषद-वृत्त", "数位记": "वृत्त", "文书则": "पुस्तक-नियम", "文法序": "व्याकरण-प्रस्तावना", "断狱": "न्याय-निर्णय", "旅人笔记": "वृत्त", "时则": "समय-नियम", "时刻则": "समय-सारणी-नियम", "春节记": "वसंत-पर्व-वृत्त", "普查则": "जनगणना-नियम", "曲簿": "राग-बही", "月则": "मास-नियम", "朝仪注": "दरबार-विधि-टीका", "朝圣船则": "तीर्थ-नियम", "木工尺": "काष्ठ-शिल्प मापदंड", "木材令": "लकड़ी-आदेश", "朱罗庙账": "चोल-मंदिर-बही", "朱罗水册序": "चोल-जल-पंजी-प्रस्तावना", "朱罗港规": "चोल-बंदरगाह-नियम", "村会则": "ग्राम-सभा-नियम", "村塾约": "ग्राम-पाठशाला-अनुबंध", "村林约": "ग्राम-वन-अनुबंध", "村社碑": "ग्राम-समाज-अभिलेख", "村约": "ग्राम-अनुबंध", "枕木则": "काष्ठ-नियम", "林则": "वन-नियम", "林地簿": "वन-भूमि-बही", "果阿关税册": "सीमा-शुल्क-पंजी", "染坊则": "रंजन-शाला-नियम", "染坊簿": "रंजन-कार्यशाला-बही", "染工议": "रंजन-शिल्प-परिषद-वृत्त", "染法": "रंजन-विधान", "标准时": "मानक समय", "桔槔则": "नियम", "档房则": "अभिलेख-गृह-नियम", "桥则": "पुल-नियम", "棋则": "शतरंज-नियम", "森林法": "वन-विधान", "榨法则": "पेराई-नियम", "榫则": "नियम", "正字议": "वर्तनी-परिषद-वृत्त", "毗湿奴往世书": "पुस्तक", "水价则": "जल-मूल्य-नियम", "水准则": "जल-स्तर-नियम", "水则": "जल-नियम", "水利碑": "सिंचाई-अभिलेख", "水利记": "सिंचाई-वृत्त", "水务簿": "जल-व्यवस्था-बही", "水厂记": "जलशाला-वृत्त", "水库碑": "जलाशय-अभिलेख", "水志则": "जल-विवरण-नियम", "水林议": "जल-वन-परिषद-वृत्त", "水泥法": "सीमेंट-विधान", "水痕记": "जल-चिह्न-वृत्त", "池则": "हौज़-नियम", "汽水方": "जल-विधि", "沟则": "नाली-नियम", "沟渠则": "नाली-नहर-नियम", "河坛则": "नदी-घाट-नियम", "河运契": "नदी-यातायात-पट्टा", "油税则": "तेल-कर-नियम", "油脂令": "तेल-आदेश", "法敕": "धर्म-आदेश", "法院则": "संस्था-नियम", "洁具则": "सफ़ाई-उपकरण-नियम", "洒红记": "होली-वृत्त", "洗则": "धुलाई-नियम", "活鱼则": "जीवित मछली-नियम", "测局则": "सर्वेक्षण कार्यालय-नियम", "测绘簿": "सर्वेक्षण-बही", "测角则": "कोण-मापन-नियम", "浴则": "स्नान-नियम", "海堤则": "समुद्र-बाँध-नियम", "海港条陈": "समुद्री बंदरगाह-नियम", "海港税册": "समुद्री बंदरगाह-कर-पंजी", "海行会约": "समुद्री यात्रा-सभा-अनुबंध", "海防备忘录": "समुद्र-रक्षा-विवरण", "海防条陈": "समुद्र-रक्षा-नियम", "海险约": "समुद्री बीमा-अनुबंध", "清道则": "मार्ग-सफ़ाई-नियम", "渔禁": "मत्स्य-निषेध", "渠工记": "नहर-शिल्प-वृत्त", "渠街则": "नहर-नियम", "渡则": "घाट-नियम", "渡口则": "पार-घाट-नियम", "港则": "बंदरगाह-नियम", "港口税则": "बंदरगाह-कर-नियम", "港工记": "बंदरगाह-शिल्प-वृत्त", "港市则": "बंदरगाह-बाज़ार-नियम", "港税则": "बंदरगाह-कर-नियम", "滤法": "छानना-विधान", "澡堂则": "स्नान-सभा-नियम", "火坛方位": "अग्नि-वेदी-विधि", "火药方": "बारूद-विधि", "火葬则": "दाह-संस्कार-नियम", "灯则": "दीप-नियम", "灯塔则": "दीप-स्तूप-नियम", "灰浆方": "गारा-विधि", "灾年记": "विपत्ति-वर्ष-वृत्त", "炮则": "तोप-नियम", "照相则": "फ़ोटो-नियम", "煮盐法": "नमक-विधान", "熬糖记": "चीनी-पाक-वृत्त", "版式": "छापा-विधि-प्रारूप", "牙作规": "हाथीदाँत-शिल्प नियम", "牙禁": "निषेध", "牛痘册": "गो-टीका-पंजी", "牛誓": "गो-शपथ", "狱中记": "कारागार-वृत्त-वृत्त", "狱则": "कारागार-नियम", "猎则": "शिकार-नियम", "玉工记": "रत्न-शिल्प-वृत्त", "班车则": "यात्री-गाड़ी-नियम", "球令": "गेंद-आदेश", "琉璃则": "काँच-नियम", "琉璃记": "काँच-वृत्त", "田赋则": "भूमि-कर-नियम", "田赋则例": "भूमि-कर-उदाहरण-संग्रह", "电则": "विद्युत-नियम", "电台则": "रेडियो-नियम", "电报则": "तार-नियम", "电讯则": "संदेश-नियम", "电车则": "ट्राम-नियम", "画则": "चित्र-नियम", "画工簿": "चित्रकार-बही", "画院则": "चित्र-संस्था-नियम", "画院章": "चित्र-संस्था-अध्यादेश", "疟疾报": "मलेरिया-समाचार-पत्र", "疫令": "महामारी-आदेश", "病坊则": "रोगी-गृह-नियम", "登记则": "पंजीकरण-नियम", "皂方": "साबुन-विधि", "皮工则": "चमड़ा-शिल्प-नियम", "盐法": "नमक-विधान", "盐法则": "नमक-नियम", "盐禁记": "नमक-निषेध-वृत्त", "盐税则": "नमक-कर-नियम", "盐约": "नमक-अनुबंध", "盟碑": "संधि-अभिलेख", "石作令": "पत्थर-शिल्प-आदेश", "石作则": "पत्थर-शिल्प-नियम", "石印则": "पत्थर-छाप-नियम", "石场记": "पत्थर-खदान-वृत्त", "石渠记": "पत्थर-नहर-वृत्त", "石谱": "पत्थर-वंशावली", "矿税木牍": "खान-कर-काष्ठ-पत्र-पट्टिका", "矿章": "खान-अध्यादेश", "砖式": "ईंट-विधि-प्रारूप", "砝码铭": "बाट-अभिलेख", "硝皮令": "चमड़ा-आदेश", "礼俗记": "रीति-रिवाज-वृत्त", "礼议": "रीति-परिषद-वृत्त", "社章": "अध्यादेश", "票式": "टिकट-विधि-प्रारूप", "禁书记": "निषेध-पुस्तक-वृत्त", "禁焚令": "निषेध-आदेश", "种植园记": "बागान-वृत्त", "种痘册": "टीका-पंजी", "种痘记": "टीका-वृत्त", "穹顶则": "गुंबद-नियम", "窑则": "भट्टी-नियम", "立嗣议": "परिषद-वृत्त", "立国文书": "राज्य-स्थापना-पुस्तक", "竞走则": "दौड़-नियम", "算书": "गणित-पुस्तक", "算书序": "गणित-पुस्तक-प्रस्तावना", "米制告": "मीट्रिक", "糖匠则": "चीनी-कारीगर-नियम", "糖法": "चीनी-विधान", "纪年则": "वर्ष-गणना-नियम", "纸则": "कागज़-नियम", "纸坊记": "कागज़-कार्यशाला-वृत्त", "细布记": "महीन वस्त्र-वृत्त", "织则": "बुनाई-नियम", "织坊尺": "बुनाई-मापदंड", "织坊账": "बुनाई-शाला-बही", "结晶则": "नियम", "继承法": "विधान", "绳则": "रस्सी-नियम", "绳厂规": "रस्सी-कारखाना नियम", "绳式": "रस्सी-विधि-प्रारूप", "编户则": "जनगणना-पंजी-नियम", "网则": "जाल-नियम", "考课则": "परीक्षा-नियम", "联盟文书": "संघ-पुस्तक", "育种记": "बीज-सुधार-वृत्त", "腌法则": "अचार-नियम", "膳则": "भोजन-नियम", "舞论": "नृत्य-शास्त्र", "航法记": "नौकायन-विधि-वृत्त", "航路记": "जलमार्ग-वृत्त", "航邮记": "जल-डाक-वृत्त", "苏摩则": "सोम-नियम", "茶园手册": "चाय-बागान-पंजी", "茶园簿": "चाय-उद्यान-बही", "茶园记": "चाय-बागान-वृत्त", "茶方": "चाय-विधि", "药典序": "प्रस्तावना", "营缮则": "नियम", "葬则": "अंत्येष्टि-नियम", "螺旋法": "पेच-विधान", "螺纹式": "पेच-धागा-विधि-प्रारूप", "行会约": "मार्ग-सभा-अनुबंध", "行军日记": "मार्ग-सेना-वृत्त", "行记": "यात्रा-वृत्त", "观象台记": "हाथी-वृत्त", "觐仪": "दर्शन-विधि", "警章": "पुलिस-अध्यादेश", "议事记": "परिषद-वृत्त", "论道记": "तत्त्व-चर्चा-वृत्त", "识木": "काष्ठ", "译则": "अनुवाद-नियम", "译语戒": "अनुवाद-भाषा-शिक्षा", "语法则": "भाषा-नियम", "调查局章程": "सर्वेक्षण विभाग-अध्यादेश", "谷地量制": "अनाज-भूमि-माप-व्यवस्था", "象政": "हस्ति-व्यवस्था", "象林界": "हस्ति-वन", "贷则": "ऋण-नियम", "赈厂则": "राहत-कारखाना-नियम", "赈厂章程": "राहत-शाला-अध्यादेश", "赈工则": "राहत-शिल्प-नियम", "轴承则": "बेयरिंग-नियम", "边地木牍": "सीमांत-काष्ठ-पत्र-पट्टिका", "运兵表": "सेना-संचालन-सारणी", "运河章程": "नहर-मार्ग-अध्यादेश", "造像题记": "प्रतिमा-अभिलेख-टिप्पणी", "道堂约": "उपासना-गृह-अनुबंध", "道里记": "मार्ग-दूरी-वृत्त", "邮则": "डाक-नियम", "邮袋记": "डाक-थैला-वृत्त", "酒禁": "मदिरा-निषेध", "酒肆则": "मदिरा-गृह-नियम", "酥油法": "घी-विधान", "采珠则": "मोती-संग्रह-नियम", "釉方": "चमक-विधि", "里程则": "दूरी-सूची-नियम", "量则": "माप-नियम", "量规则": "मापदंड-नियम", "针房戒": "शिक्षा", "钟则": "घंटा-नियम", "钢厂记": "इस्पात-कारखाना-वृत्त", "钢坊簿": "इस्पात-कार्यशाला-बही", "钢法": "इस्पात-विधान", "铁路纪": "रेल-वृत्त", "铆焊则": "रिवेट-वेल्ड-नियम", "铸则": "ढलाई-नियम", "铸厂簿": "ढलाई-कारखाना-बही", "锅则": "नियम", "锌罐记": "जस्ता-वृत्त", "锌记": "जस्ता-वृत्त", "锡兰寺记": "रांगा-विहार-वृत्त", "镜宫记": "दर्पण-वृत्त", "镜行规": "दर्पण-श्रेणी-नियम", "闭合则": "नियम", "闰法": "अधिमास-विधान", "闸令": "जल-द्वार-आदेश", "陵园则": "समाधि-उद्यान-नियम", "集则": "नियम", "雨柱记": "वृत्त", "靛农状": "नील-कृषि-अर्जी", "靛法": "नील-विधान", "革禁": "चर्म-निषेध", "靴式": "जूता-विधि-प्रारूप", "鞍则": "काठी-नियम", "鞣法则": "नियम", "颁历则": "पंचांग-वितरण-नियम", "颜料记": "रंग-वृत्त", "风信": "पवन", "风则": "पवन-नियम", "食堂则": "भोजन-सभा-नियम", "饥年簿": "अकाल-वर्ष-बही", "香坊记": "सुगंध-शाला-वृत्त", "香市规": "सुगंध-बाज़ार नियम", "香法": "सुगंध-विधान", "马市则": "अश्व-बाज़ार-नियम", "马政": "अश्व-व्यवस्था", "驻使则": "दूत-नियम", "驿则": "डाक-नियम", "驿石则": "डाक-स्तंभ-नियम", "驿程表": "डाक-मार्ग-सारणी", "验金则": "स्वर्ण-परीक्षा-नियम", "验银则": "चाँदी-परीक्षा-नियम", "骑令": "अश्वारोही-आदेश", "高程记": "ऊँचाई-वृत्त", "鱼塘则": "मत्स्य-तालाब-नियम", "鱼市则": "मछली-बाज़ार-नियम", "鱼干令": "सूखी मछली-आदेश", "鸽则": "कबूतर-नियम", "鹿苑戒": "मृग-वन-शिक्षा", "鼓则": "ढोल-नियम", "齿轮则": "गियर-नियम"};
function srcHi(src) {
const s2 = String(src || "");
if (SRC_HI2[s2]) return SRC_HI2[s2];
const m = /《([^》]+)》(.*)$/.exec(s2);
if (m) {
const w = WORKS_HI[m[1]] || "";
const tail = (m[2] || "").trim();
const num = (tail.match(/^[0-9]+(\.[0-9]+)*/) || [""])[0];
const t2 = num ? num : "";
if (w) return t2 ? `${w} ${t2}` : w;
if (t2) return t2;
return SRC_HI[s2] || "";
}
if (SRC_HI[s2]) return SRC_HI[s2];
const bare = (s2.match(/^[0-9]+(\.[0-9]+)*/) || [""])[0];
return bare || "";
}
const POEM_LANG_HI = {
"梵语": "संस्कृत", "梵": "संस्कृत", "巴利语": "पालि", "泰米尔语": "तमिल", "印地语": "हिंदी",
"乌尔都语": "उर्दू", "孟加拉语": "बांग्ला", "英语": "अंग्रेज़ी", "卡纳达语": "कन्नड़",
"阿瓦德语": "अवधी", "旁遮普语": "पंजाबी", "布拉吉语": "ब्रज", "拉贾斯坦语": "राजस्थानी",
"泰卢固语": "तेलुगु", "马拉提语": "मराठी", "克什米尔语": "कश्मीरी", "波斯语": "फ़ारसी",
"波斯语／布拉吉语": "फ़ारसी / ब्रज",
hi: "हिंदी", folk: "लोकगीत", saint: "संत-वाणी", classic: "शास्त्रीय"
};
const CN_NUM = { 零: 0, 一: 1, 二: 2, 两: 2, 三: 3, 四: 4, 五: 5, 六: 6, 七: 7, 八: 8, 九: 9, 十: 10 };
function cnNum(txt) {
const t = String(txt || "");
if (!/^[零一二两三四五六七八九十]+$/.test(t)) return "";
if (t === "十") return 10;
const i10 = t.indexOf("十");
if (i10 < 0) return CN_NUM[t] != null ? CN_NUM[t] : "";
const hi = i10 === 0 ? 1 : CN_NUM[t[0]];
const lo = t.slice(i10 + 1);
const lv = lo ? CN_NUM[lo] : 0;
if (hi == null || lv == null) return "";
return hi * 10 + lv;
}
function poemLangHi(v) {
const t = String(v || "");
if (!t) return "";
if (/[\u0900-\u097f]/.test(t)) return t;
return POEM_LANG_HI[t] || POEM_LANG_HI[t.toLowerCase()] || "";
}
function poemWhenHi(v) {
let t = String(v || "").trim();
if (!t) return "";
if (/[\u0900-\u097f]/.test(t)) return numHi(t);
t = t.replace(/世纪/g, " शताब्दी").replace(/约/g, "लगभग ")
.replace(/前\s*([0-9]+)/g, "$1 ई.पू.")   // 前 1200 → 1200 ई.पू.
.replace(/前/g, "ई.पू.")
.replace(/—|–|-/g, " — ").replace(/\s+/g, " ").trim();
t = t.replace(/[零一二两三四五六七八九十]+/g, m => { const n = cnNum(m); return n === "" ? m : String(n); });
t = numHi(t);
return t.replace(/[\u4e00-\u9fff]/g, "").replace(/\s+/g, " ").trim();
}
function poemByHi(by) {
const t = String(by || "");
if (!t) return "";
if (/[\u0900-\u097f]/.test(t)) return t;
const s2 = srcHi(t);
if (s2) return numHi(s2);
const m = /《([^》]+)》/.exec(t);
const w = m ? (WORKS_HI[m[1]] || "") : "";
if (w) return w;
return "";
}
const REL_HI = {"君臣":"राजा-मंत्री","同僚":"सहचर","同代":"समकालीन","师徒":"गुरु-शिष्य"};
const REL_EN = {"君臣":"King & minister","同僚":"Colleagues","同代":"Contemporaries","师徒":"Teacher & pupil"};
function relLabel(k) { return LANG === "hi" ? (REL_HI[k] || k) : LANG === "en" ? (REL_EN[k] || k) : k; }
const KING_RE = /王|皇帝|皇后|苏丹|君主|大帝|法老|罗阇|酋长|统治者|那波勃/;
const MIN_RE = /大臣|宰相|将军|丞相|总督|维齐尔|首相|重臣|军师|枢密|统帅|都督|总督/;
const DISC_RE = /弟子|门徒|受业|师从|法嗣|再传|传法/;
const GURU_RE = /祖师|上师|大师|开山|创派|宗师|尊者/;
function relChips(o) {
if (!o || !o.zh) return [];
const out = [], seen = new Set([o.zh]);
const oy = (o.y && o.y[0]) || 0;
const NAME_OK = /^[\u4e00-\u9fa5·]{2,7}$/;
const curated = pp => !!(pp.note && String(pp.note).length > 6);
const same = PERSONS.filter(pp => pp !== o && pp.s === o.s && !pp.anon && pp.role &&
NAME_OK.test(pp.zh || "") && curated(pp) &&
Math.abs(((pp.y && pp.y[0]) || 0) - oy) <= 90);
const push = (label, pp) => {
if (!pp || seen.has(pp.zh) || out.length >= 6) return;
seen.add(pp.zh); out.push({ label, pp });
};
const iAmKing = KING_RE.test(o.role || ""), iAmMin = MIN_RE.test(o.role || "");
if (iAmKing) same.forEach(pp => { if (MIN_RE.test(pp.role || "")) push("君臣", pp); });
if (iAmMin) same.forEach(pp => { if (KING_RE.test(pp.role || "")) push("君臣", pp); });
if (DISC_RE.test(o.note || "")) same.forEach(pp => { if (GURU_RE.test(pp.role || "") || GURU_RE.test(pp.note || "")) push("师徒", pp); });
if (GURU_RE.test(o.role || "")) same.forEach(pp => { if (DISC_RE.test(pp.note || "")) push("师徒", pp); });
if (o.site) {
let n4 = 0;
same.forEach(pp => { if (n4 < 2 && pp.site === o.site) { const before = out.length; push("同僚", pp); if (out.length > before) n4++; } });
}
let nE = 0;
same.slice().sort((a, b) => Math.abs(((a.y && a.y[0]) || 0) - oy) - Math.abs(((b.y && b.y[0]) || 0) - oy))
.forEach(pp => { if (nE < 3) { const before = out.length; push("同代", pp); if (out.length > before) nE++; } });
return out;
}
function battleName(q) {
if (!q) return "";
if (LANG === "hi") return q.hi || siteHiLoose(q.zh, q.en) || dv(q.en || "") || q.zh || "";
if (LANG === "en") return q.en || q.zh || "";
return q.zh || q.en || "";
}
const ERAZH_HI = {
"印度河文明": "सिंधु सभ्यता",
"十六国": "सोलह महाजनपद",
"孔雀": "मौर्य",
"笈多": "गुप्त",
"塞种": "शक",
"遮娄其": "चालुक्य",
"哲罗": "चेर",
"朱罗": "चोल",
"朱罗前身": "चोल से पहले",
"潘地亚": "पांड्य",
"苏丹国": "सल्तनत",
"孟加拉苏丹国": "बंगाल सल्तनत",
"莫卧儿": "मुग़ल",
"马拉塔": "मराठा",
"英属": "ब्रिटिश",
"葡属": "पुर्तगाली",
"荷兰": "डच",
"戈尔孔达": "गोलकुंडा",
"戈尔康达": "गोलकुंडा",
"奥里萨": "उड़ीसा",
"孔坎": "कोंकण",
"科罗曼德": "कोरोमंडल",
"羯陵伽": "कलिंग",
"东恒伽": "पूर्वी गंग",
"古吉拉特": "गुजरात",
"维查耶纳伽尔": "विजयनगर",
"毗奢耶那伽罗": "विजयनगर",
"卡卡提亚": "काकतीय",
"库特卜沙希": "क़ुतुबशाही",
"乔汉": "चाहमान",
"雅达瓦": "यादव",
"德里": "दिल्ली",
"苏尔": "सूर",
"西海岸": "पश्चिमी तट",
"诸主": "अनेक सरदार",
"多主": "अनेक सत्ताएँ",
"美华尔": "मेवाड़",
"拉贾斯坦": "राजस्थान",
};
function eraZhHi(txt) {
const t = String(txt || "").trim();
if (!t) return "";
if (ERAZH_HI[t]) return ERAZH_HI[t];
const parts = t.split(/\s*[—→\/]\s*/).filter(Boolean);
if (parts.length > 1) {
const joiner = t.includes("→") ? " → " : t.includes("/") ? " / " : " — ";
return parts.map(x => ERAZH_HI[x] || FAITH_HI[x] || polHi(x, "") || "").filter(Boolean).join(joiner);
}
return ERAZH_HI[t] || FAITH_HI[t] || polHi(t, "") || "";
}
const REVOLT_HI = {
0: ["संन्यासी विद्रोह", "कंपनी के सिपाहियों ने दबाया; छिटपुट रूप में दशकों चला"],
1: ["पाबना कृषक संघ", "लगान आंशिक घटा, काश्तकारी क़ानून संशोधित"],
2: ["दक्खन के किसान दंगे", "दक्खन कृषि राहत अधिनियम; कर्ज़ स्थगित, ब्याज बंद"],
3: ["कोल विद्रोह", "कोल क्षेत्र अलग प्रशासन; बाहरी लोगों को ज़मीन ख़रीदने पर रोक"],
4: ["संथाल विद्रोह", "संथाल परगना बना; लगान घटा, बेगार माफ़"],
5: ["नील विद्रोह", "जाँच समिति बनी, नील की खेती सिकुड़ी"],
6: ["१८५७ का महाविद्रोह", "कंपनी समाप्त; भारत ब्रिटिश ताज के अधीन"],
7: ["भील विद्रोह", "वन-अधिकार नियमावली बनी, पहाड़ी पुलिस गठित"],
8: ["मोपला विद्रोह", "सेना-पुलिस ने दबाया; लगान का विवाद अनसुलझा"],
9: ["तेलंगाना किसान विद्रोह", "रियासत भारत में विलीन, आंदोलन भूमिगत"],
10: ["भारत छोड़ो आंदोलन", "दबाया गया, पर युद्ध के बाद अंग्रेज़ों ने जाने का निश्चय किया"],
11: ["रॉयल इंडियन नेवी का विद्रोह", "छह दिन में समाप्त, पर हलचल ताज तक पहुँची"],
12: ["मालाबार विद्रोह", "दबाने के बाद काश्तकारी सुधार"],
13: ["काठियावाड़ में कर-अस्वीकृति", "कर तीस प्रतिशत घटाया"],
14: ["असम चाय बागान हड़ताल", "वेतन और काम के घंटे कुछ सुधरे"],
15: ["बंबई मिल हड़ताल", "पंचाट न्यायालय बना"],
16: ["कांबे बुनकर हड़ताल", "करघा-कर आधा"],
17: ["मालाबार में बोआई का इनकार", "धान की बोआई बहाल"],
18: ["कावेरी जल विवाद", "सीमा के पत्थर खड़े किए गए"],
19: ["दक्षिण में नमक-कर का विरोध", "कर-अधिकारी हट गए"],
20: ["हुगली बुनकरों का कर-इनकार", "गाँव के बुज़ुर्गों से दाम तय हुआ"],
21: ["असम बागान से मज़दूरों का पलायन", "कुछ मज़दूर रिहा हुए"],
22: ["कंदी में कर का इनकार", "मंदिर-भूमि पर लगा कर वापस"],
23: ["बर्मा के धान किसानों का बिक्री-इनकार", "कर्ज़ की तारीख़ टली"],
24: ["असम चाय मज़दूर हड़ताल", "माप पुराने ढंग पर बहाल"],
25: ["कश्मीर में बिक्री के विरुद्ध", "कर पुरानी दर पर"],
26: ["पंजाब में नमक-कर का विरोध", "देसी नमक पर फ़िलहाल रोक नहीं"],
27: ["मालवा में कर्ज़ का इनकार", "पुराना कर्ज़ तीस प्रतिशत घटा"],
28: ["मालाबार में काश्तकारों का उठान", "लगान कुछ घटा"],
29: ["गोंडवाना में वन-अधिकार का झगड़ा", "सूखी लकड़ी बीनने की छूट"],
30: ["संतालों का उठान", "विशेष ज़िला बना"],
31: ["बंगाल विभाजन का बहिष्कार", "विभाजन रद्द"],
32: ["अंडमान के बंदियों का विद्रोह", "चारों ओर दीवार और ऊँची की गई"],
33: ["सिक्किम में कर विवाद", "चरागाह-कर घटा"],
34: ["छींट-छापा कारीगरों का विरोध", "रंग-कर छपाई-कर में मिला दिया"],
35: ["जस्ता खान कारीगरों का झगड़ा", "खान गाँव को लौटी, साल में जस्ते का हिस्सा"],
36: ["रंगरेज़ों का सरकारी आदेश ठुकराना", "काम बाहर ठेके पर, मज़दूरी बीस प्रतिशत बढ़ी"],
37: ["बाज़ार के बाट का झगड़ा", "सरकारी बाट बना, बाज़ार-अधिकारी की निगरानी"],
38: ["चाय मज़दूरों का बागान छोड़ना", "रोज़ एक आना बढ़ा, बीमारी में तीन दिन की छुट्टी"],
39: ["नील उत्पादकों का बिक्री-इनकार", "करार रद्द, धान की खेती"],
40: ["विद्यार्थियों का अंग्रेज़ी-इनकार", "देशी भाषा की कक्षा बनी, अंग्रेज़ी अनिवार्य रही"],
41: ["लिपिकों का दाम-आग्रह", "हर पन्ने पर एक पैसा बढ़ा"],
42: ["संगीतकारों का महफ़िल-इनकार", "दाम तय करने की सभा बनी, हर महफ़िल का पारिश्रमिक"],
43: ["नर्तकियों का भूमि-दावा", "ज़मीन उनके नाम, कर तीस प्रतिशत घटा"],
44: ["सैनिक विद्रोह", "विद्रोह दबा; कंपनी समाप्त, शासन ताज को"],
45: ["नाविकों का यात्रा-इनकार", "भोजन सुधरा, राजनीतिक बंदी रिहा"],
46: ["जल का झगड़ा", "पानी की बारी-बही बनी, एकड़ के हिसाब से समय"],
47: ["कुओं के मालिकों का कर-इनकार", "घरेलू कुओं पर कर माफ़"],
48: ["कर्ज़दारों का फ़र्ज़-इनकार", "ब्याज आधा, कर्ज़ की अवधि तीन साल बढ़ी"],
49: ["ठेकेदारों का लेखा-विरोध", "बही-खाते सील, बकाया क़िस्तों में"],
50: ["टीकाकरण का इनकार", "गाँव के बुज़ुर्ग समझाएँ, ज़ोर-ज़बरदस्ती नहीं"],
51: ["धोबियों की हड़ताल", "मज़दूरी दस प्रतिशत बढ़ी, सार्वजनिक कुआँ खुला"],
52: ["किरायेदारों का लगान-इनकार", "किराया बीस प्रतिशत घटा, छत की मरम्मत"],
53: ["बाल-मज़दूरों की हड़ताल", "दस साल से छोटे बच्चे नहीं, काम दो घंटे घटा"],
54: ["रंगसाज़ों का बाज़ार बंद", "मज़दूरी दस प्रतिशत बढ़ी, कुएँ का पानी मुफ़्त"],
55: ["हथकरघा परिवारों का कर विरोध", "हथकरघा पर कर घटा"],
56: ["मंदिर-द्वार का झगड़ा", "मंदिर का द्वार खुला, पुलिस तैनात"],
57: ["मंदिर-संपत्ति का मुक़दमा", "प्रबंधक नियुक्त, सालाना हिसाब"],
58: ["फ़ीस का इनकार", "ग़रीब बच्चों की फ़ीस तीस प्रतिशत माफ़"],
59: ["लड़कियों का द्वार-प्रवेश", "लड़कियों को हाई स्कूल में प्रवेश, अलग कक्षा"],
60: ["नमक मज़दूरों का विरोध", "छोटे नमक-कुंड घर के लिए खुले"],
61: ["खान मज़दूरों की हड़ताल", "खंभे घने किए, काम एक घंटा घटा"],
62: ["लगान का इनकार", "लगान बीस प्रतिशत घटा, एक साल की मोहलत"],
63: ["सभा-क़ानून के विरुद्ध", "सभा की पूर्व सूचना ज़रूरी, छोटी सभाओं पर रोक नहीं"],
64: ["नमक और अनाज की बगावत", "अनाज के दाम हर तीन दिन तय, सस्ती दुकानें"],
65: ["भोजनालय का बहिष्कार", "शाकाहारी थाली जुड़ी, महिलाओं के लिए अलग पंक्ति"],
66: ["चरागाह का झगड़ा", "चरागाह साझा, सीमा-पत्थर फिर खड़े"],
67: ["दूध के दाम का विरोध", "दूध का दाम सीमित, सुबह-शाम दो बार"],
68: ["मातृभाषा का झगड़ा", "दोनों भाषाएँ चलें, परीक्षा में चुनाव"],
69: ["प्रेस क़ानून के विरुद्ध", "ज़मानत आधी, बंद करने का कारण देना ज़रूरी"],
70: ["माप-दंड का झगड़ा", "सरकारी बाट मान्य, निजी बाट नष्ट"],
71: ["मानक समय के विरुद्ध", "बाज़ार में स्थानीय समय, रेल पर मानक समय"],
72: ["पत्थरों का झगड़ा", "पुराने पत्थर नए मंदिर में, कारीगरों के नाम छिपे रहे"],
73: ["तोड़-फोड़ के विरुद्ध", "कुछ पुराने द्वार बचे, बाक़ी गिरे"],
74: ["नाविकों की बगावत", "वेतन दस प्रतिशत बढ़ा, भोजन में मांस"],
75: ["बंदरगाह मज़दूरों का झगड़ा", "दैनिक मज़दूर मासिक हुए, चोट पर मुआवज़ा"],
76: ["घुटने टेकने का झगड़ा", "विदेशी दूत बराबरी के अभिवादन से; देसी अधिकारी अब भी घुटने टेकते"],
77: ["शर्तों का झगड़ा", "कर का एक अनुच्छेद बचा, बाक़ी दूत के मसविदे पर"],
78: ["विधवा-विवाह का झगड़ा", "क़ानून ने पुनर्विवाह माना, पंचायत ने नहीं; मुक़दमे बढ़ते रहे"],
79: ["दहेज के मुक़दमे", "बही प्रमाण, दहेज लेने वाले को लौटाना"],
80: ["नाटकों के विरुद्ध", "नाटक नगर से बाहर, त्योहारों पर अब भी"],
81: ["मैच का झगड़ा", "खेल अलग-अलग, कप हर संघ का"],
82: ["वन-सत्याग्रह", "लकड़ी बीनने का परमिट ढीला, जुर्माना आधा"],
83: ["शिकारियों का झगड़ा", "राजघरानों पर भी शिकार-रोक, आम शिकारी पर जुर्माना"],
84: ["भट्टी की हड़ताल", "काम दो घंटे घटा, चोट पर मुआवज़ा"],
85: ["लोहे के दाम की बगावत", "तीन महीने दाम सीमित, लोहा सरकारी भंडार में"],
86: ["पानी के दाम की बगावत", "पहले हज़ार गैलन सस्ते, ग़रीब घरों की दर अलग"],
87: ["दीप-कर का झगड़ा", "सड़क-बत्ती का ख़र्च नगरपालिका पर, घरों से वसूली बंद"],
88: ["बुनकरों की बगावत", "काम साढ़े दस घंटे, उँगली कटने पर मुआवज़ा"],
89: ["नील उत्पादकों का मुक़दमा", "अग्रिम कर्ज़ के बदले ज़मीन नहीं, नील का दाम सरकारी"],
90: ["कुम्हारों की हड़ताल", "ईंट का दाम पकाई के हिसाब, घटिया ईंट ऊपर नहीं"],
91: ["चूने की बगावत", "चूने का दाम तय, माप सरकारी बाट से"],
92: ["नमक-कर का प्रतिरोध", "तट पर बना नमक घर के लिए जायज़, कर घटा"],
93: ["गन्ना उत्पादकों का मुक़दमा", "गन्ने का दाम मिठास के हिसाब, मिल मना नहीं कर सकती"],
94: ["प्रेस क़ानून के विरुद्ध", "ज़मानत घटी, मशीन ज़ब्त अदालत के आदेश से"],
95: ["प्रतिबंधित पन्ना", "प्रतिबंधित पुस्तकें चलती रहीं; पकड़े गए ज़्यादा, पढ़ने वाले उससे भी ज़्यादा"],
96: ["कारीगरों का संघ", "काम दस घंटे, प्रशिक्षु को प्रमाण-पत्र"],
97: ["चक्की मालिकों का मुक़दमा", "पानी साझा, पिसाई का दाम तय"],
98: ["सीमा का झगड़ा", "सीमा नाप-नक़्शे से, गाँव की सीमा फिर बनी"],
99: ["आधार-रेखा का विवाद", "आधार-रेखा लोहे की ज़ंजीर से, लकड़ी का गज़ नहीं"],
100: ["नाव-किराये की बगावत", "नाव का किराया आधा, ग़रीब घर मुफ़्त"],
101: ["बाँध का मुक़दमा", "ऊपर बाँध बनाने से पहले नीचे से सलाह, हानि-पूर्ति"],
102: ["घाट की भूमि का झगड़ा", "घाट की ज़मीन सार्वजनिक, लकड़ी का दाम तय"],
103: ["क़ब्रिस्तान का स्थानांतरण", "पुराना क़ब्रिस्तान नगर से बाहर, बही और पत्थर साथ गए"],
104: ["नए कैलेंडर के विरुद्ध", "खेती पुराने कैलेंडर से, कर की तारीख़ दोनों कैलेंडर में"],
105: ["समय का झगड़ा", "स्टेशन की घड़ी मानक समय, बाज़ार की घड़ी पुरानी"],
106: ["चमड़ा कारख़ाने की हड़ताल", "हवा-निकास लगा, काम आठ घंटे"],
107: ["राशन-पर्ची की शिकायत", "साल में एक जोड़ी की जगह डेढ़ जोड़ी"],
108: ["धोबियों का काम बंद", "जगह का किराया तीस प्रतिशत घटा, दो नल और लगे"],
109: ["चर्बी का काला बाज़ार", "बीस सस्ती तेल-दुकानें, राशन-पर्ची में नक़ल-रोक"],
110: ["चाय बागान में काम बंद", "महीने पर एक रुपया बढ़ा, बीमारी में आधा वेतन"],
111: ["शराबबंदी का उपद्रव", "नगर में बिक्री बंद, दस मील बाहर अनुमति"],
112: ["पंजीकरण से इनकार", "पंजीकरण-फ़ीस आधी, गाँव में शाखा"],
113: ["क्लर्कों का काम बंद", "काम सात घंटे, वेतन दस प्रतिशत बढ़ा"],
114: ["बढ़ई-मिस्त्रियों का काम बंद", "मज़दूरी गज़ के हिसाब, नाप संघ तय करे"],
115: ["बुनकरों का दाम", "ख़रीद का दाम तीस प्रतिशत बढ़ा, संघ ख़ुद बेचे"],
116: ["मछली-कर का इनकार", "कर नाव के आकार पर, रात में मछली पकड़ने पर रोक नहीं"],
117: ["मोती-गोताख़ोरों का विश्राम", "हर दस गोते पर एक दिन आराम, बड़े मोती का तीस प्रतिशत गोताख़ोर का"],
};
function revName(v) {
if (LANG !== "hi") return v.en ? v.en : v.zh;
return v.hi || sName(v.zh, v.en) || dvName(v.en, v.zh) || "";
}
function revOut(v) {
if (LANG === "hi") return v.out_hi || "";
if (LANG === "en") return v.out_en || v.out || "";
return v.out || "";
}
function eraOfSite(q) {
const t = String((q && q.era) || "").trim();
if (!t) return "";
return LANG === "hi" ? eraZhHi(t) : t;
}
function sidesOf(q) {
if (!q) return "";
if (LANG === "hi") return q.sides_hi || dv(q.sides || "") || "";
if (LANG === "en") return q.sides_en || "";
return q.sides || "";
}
function eventQuote(e) {
if (!e || !isFinite(e.year) || !QUOTES || !QUOTES.length) return null;
for (const WIDE of [false, true]) {
const hit = eventQuoteScan(e, WIDE);
if (hit) return hit;
}
return null;
}
function eventQuoteScan(e, WIDE) {
const stid = (CUR_ST && CUR_ST.id) || "";
const site = e.site || "";
let best = null, bs = 1e9;
for (const q of QUOTES) {
if (!q || !isFinite(q.y)) continue;
if (stid && q.s && q.s !== stid) continue;
const d = Math.abs(q.y - e.year);
if (d > 150 && (!WIDE || d > 600)) continue;   // 跨代兜底最多 600 年，再远就别硬凑
const t = (q.zh || "") + " " + (q.hi || "") + " " + (q.en || "") + " " + (q.src || "");
const score = d - (site && t.includes(site) ? 55 : 0);
if (score < bs) { bs = score; best = q; }
}
return best;
}
function stopQuote(b, o) {
if (!b || b.y == null || !QUOTES || !QUOTES.length) return null;
const site = b.site || "";
const names = [];
if (o) {
if (o.zh) names.push(String(o.zh));
if (o.en) names.push(String(o.en));
(o.alias || []).forEach(a => { if (a && String(a).length > 1) names.push(String(a)); });
}
const st = (o && o.s) || "";
let best = null, bestScore = -1e9, near = null, nearD = 1e9;
for (const q of QUOTES) {
if (!q || q.s !== st || !isFinite(q.y)) continue;
const d = Math.abs(q.y - b.y);
if (d > 120) continue;
if (d < nearD) { nearD = d; near = q; }
const t = (q.zh || "") + " " + (q.hi || "") + " " + (q.en || "") + " " + (q.note || "") + " " + (q.src || "");
const hitSite = !!site && t.includes(site);
const hitName = names.some(n => n && t.includes(n));
if (!hitSite && !hitName) continue;
const score = (hitSite ? 4 : 0) + (hitName ? 6 : 0) - d / 40;
if (score > bestScore) { bestScore = score; best = q; }
}
if (best) return best;
return (near && nearD <= 40) ? near : null;
}
function quoteSrcLine(q) {
if (!q) return "";
if (LANG === "hi") { const w2 = srcHi(q.src); return w2 ? `《${w2}》` : ""; }
if (LANG === "zh") return q.src ? `《${q.src}》` : "";
return "";
}
function quoteBody(q) {
if (!q) return "";
return LANG === "zh" ? (q.zh || "") : LANG === "hi" ? (q.hi || q.en || "") : (q.en || "");
}
const NAME_HI = {"阿育王": "अशोक", "旃陀罗笈多": "चंद्रगुप्त मौर्य", "宾头娑罗": "बिंदुसार", "玄奘": "ह्वेनसांग", "法显": "फ़ाहियान", "戒日王": "हर्षवर्धन", "甘地": "गांधी", "尼赫鲁": "नेहरू", "泰戈尔": "टैगोर", "阿姆倍伽尔": "अंबेडकर", "巴布尔": "बाबर", "阿克巴": "अकबर", "沙贾汉": "शाहजहाँ", "奥朗则布": "औरंगज़ेब", "湿婆吉": "शिवाजी", "戒日王二世": "हर्ष", "迦腻色伽": "कनिष्क", "米南德": "मिनांडर", "亚历山大": "सिकंदर", "塞琉古": "सेल्यूकस", "普鲁塔克": "प्लूटार्क", "商羯罗": "शंकराचार्य", "罗摩奴阇": "रामानुज", "马哈维拉": "महावीर", "佛陀": "बुद्ध", "筏驮摩那": "महावीर", "大雄": "महावीर", "阿底峡": "अतीश", "莲花生": "पद्मसंभव", "宗喀巴": "त्सोंगखापा", "伊本·白图泰": "इब्न बतूता", "马可·波罗": "मार्को पोलो", "亚美尼乌斯": "अमीर ख़ुसरो", "迦比尔": "कबीर", "苏尔达斯": "सूरदास", "米拉": "मीरा", "拉玛纳": "रमण महर्षि", "维韦卡南达": "विवेकानंद", "辩喜": "विवेकानंद", "罗摩·莫罕·罗易": "राजा राममोहन राय", "提拉克": "तिलक", "帕特尔": "पटेल", "博斯": "बोस", "钱德拉·鲍斯": "सुभाष चंद्र बोस", "甘地夫人": "इंदिरा गांधी", "阿育王之子": "महेंद्र", "摩哂陀": "महिंद", "僧伽蜜多": "संघमित्ता",
"萨利姆·奇什蒂":"सलीम चिश्ती","舍尔沙":"शेरशाह सूरी","米拉巴伊":"मीराबाई","米拉拜":"मीराबाई",
"拉贾·托达·马尔":"तोदर मल","托达尔·马尔":"तोदर मल","拜拉姆汗":"बैराम ख़ाँ","安格德":"अंगद",
"坦森":"तानसेन","胡马雍":"हुमायूँ","阿克巴":"अकबर","贾汉吉尔":"जहाँगीर","沙贾汗":"शाहजहाँ",
"奥朗则布":"औरंगज़ेब","努尔贾汉":"नूरजहाँ","江喜陀":"क्यानज़ित्था","穆因丁·奇什蒂":"मुईनुद्दीन चिश्ती",
"库特布丁·艾伊拜克":"क़ुतुबुद्दीन ऐबक","库特布丁·艾巴克":"क़ुतुबुद्दीन ऐबक","巴巴·法里德":"बाबा फ़रीद",
"伊勒图特米什":"इल्तुतमिश","阿拉乌丁·卡尔吉":"अलाउद्दीन ख़िलजी","菲鲁兹沙":"फ़िरोज़शाह","伊本·白图泰":"इब्न बतूता",
"拉姆·莫汉·罗伊":"राममोहन राय","罗摩·摩罕·罗易":"राममोहन राय","威廉·琼斯":"विलियम जोन्स","迦利布":"मिर्ज़ा ग़ालिब",
"阿迦汗一世":"आग़ा ख़ान प्रथम","普里特维·纳拉扬·沙阿":"पृथ्वीनारायण शाह","戈宾德·辛格":"गोबिंद सिंह",
"特格·巴哈杜尔":"तेग़ बहादुर","巴拉吉·维什瓦纳特":"बालाजी विश्वनाथ","卡纳吉·安格雷":"कान्होजी आंग्रे",
"卡诺吉·昂格雷":"कान्होजी आंग्रे","达利普·辛格":"दलीप सिंह","马尔坦达·瓦尔马":"मार्तंड वर्मा",
"库纳瓦尔·辛格":"कुँवर सिंह","库恩瓦尔·辛格":"कुँवर सिंह",
"榨苏摩者":"सोम-निष्पीड़क","绳匠":"रज्जु-कारीगर","口传师":"मौखिक-पाठक","游行沙门":"घूमंतू श्रमण",
"语法师":"व्याकरणकार","盐官":"लवण-अधिकारी","里程官":"मार्ग-मापक","历官":"पंचांग-अधिकारी",
"酒坊监":"मदिरा-निरीक्षक","算师":"गणक","测星者":"नक्षत्र-मापक","坛主":"वेदी-अधिकारी",
"医者":"वैद्य","译语人":"दुभाषिया","商队头":"काफ़िला-प्रमुख","驼队头":"ऊँट-काफ़िला-प्रमुख",
"刻版工":"पट्टिका-तराश","釉师":"चमक-कारीगर","糖匠":"गुड़-कारीगर","机巧匠":"यंत्रकार",
"水夫":"पनिहारा","星历师":"ज्योतिषी","司账":"लेखाकार","钱商":"साहूकार","苏非歌者":"सूफ़ी गायक",
"采珠人":"मोती-गोताख़ोर","铸铜匠":"ताम्र-मूर्तिकार","铸炮匠":"तोप-निर्माता","硝石工":"सोरा-कारीगार",
"织工":"बुनकर","砖窑主":"ईंट-भट्ठे के स्वामी","建筑匠户":"निर्माण-शिल्पी","海上商":"समुद्री व्यापारी",
"牧马人":"अश्व-पालक","吹玻璃匠":"काँच-फूँकने वाले","火葬者":"अंतिम-संस्कारक","渡口税吏":"घाट-कर-संग्राहक",
"象奴":"महावत","酒坊监工":"मदिरा-निरीक्षक","官陶匠":"राजकीय कुम्हार","凿窟僧":"गुफा-भिक्षु",
};
function dvNum(n) { return String(n).split("").map(d => "०१२३४५६७८९"[+d] || "").join(""); }
const ANON_HI = {
"Seal-cutters of Mohenjo-daro": "मोहनजोदड़ो के मुहर-तराश",
"Shipwrights of Lothal": "लोथल के पोत-निर्माता",
"Hydraulic engineers of Dholavira": "धोलावीरा के जल-अभियंता",
"Carnelian bead-makers of Chanhu-daro": "चन्हूदड़ो के कर्नेलियन मनका-निर्माता",
"Copper smelters of Ganeshwar": "गणेश्वर के ताम्र-गलाने वाले",
"Weight-makers of the Indus": "सिंधु के बाट-निर्माता",
"Potters of Nal and Kulli": "नाल और कुल्ली के कुम्हार",
"Ivory carvers of the Indus": "सिंधु के हाथीदाँत-नक्काश",
"The children of the cities": "नगरों के बच्चे",
"The king of Kalinga": "कलिंग के अज्ञात राजा",
"Craftsmen of Bharhut": "भरहुत के शिल्पी",
"Brahmins of Vidarbha": "विदर्भ के ब्राह्मण व्यापारी",
"Sculptors of Mathura": "मथुरा के मूर्तिकार",
"Sculptors of Gandhara": "गंधार के मूर्तिकार",
"Die-engravers of Bactria": "बैक्ट्रिया के सिक्का-तराश",
"Carvings of Ellora": "एलोरा के गुफा-शिल्पी",
"Bronze casters of Swamimalai": "स्वामीमलै के कांस्य-कारीगर",
"Envoys of Srivijaya": "श्रीविजय के दूत",
"Bath keeper of Mohenjo-daro": "मोहनजोदड़ो का स्नान-रक्षक",
"Potter of Harappa": "हड़प्पा का चाक-कुम्हार",
"Boatman of Lothal": "लोथल का नाविक",
"Fire priest of Kalibangan": "कालीबंगन का अग्नि-पुरोहित",
"Water officer of Dholavira": "धोलावीरा का जल-अधिकारी",
"Tax collector of Magadha": "मगध का कर-संग्राहक",
"Mason of Rajagir": "राजगृह का राजगीर",
"Pillar mason of Ashoka": "अशोक का स्तंभ-शिल्पी",
"Rail carver of Sanchi": "सांची का वेदिका-तराश",
"Painter of Ajanta": "अजंता का चित्रकार",
"Port officer of Nagapattinam": "नागपट्टिनम का बंदरगाह-अधिकारी",
"Herder of Harappa": "हड़प्पा का गड़रिया",
"Figurine maker of Mohenjo-daro": "मोहनजोदड़ो का मूर्तिका-निर्माता",
"Fisher of Lothal": "लोथल का मछुआरा",
"Grain officer of Pataliputra": "पाटलिपुत्र का अन्न-अधिकारी",
"Goldsmith of Vidisha": "विदिशा का सोनार",
"Well digger of Peshawar": "पेशावर का कूप-खनक",
"Monk student of Taxila": "तक्षशिला का भिक्षु-शिष्य",
"Bronze smith of Ujjain": "उज्जयिनी का कांस्य-कारीगर",
"Seal engravers of Harappa": "हड़प्पा के मुहर-तराश",
"Drain-layers of Mohenjo-daro": "मोहनजोदड़ो के नाली-निर्माता",
"Bead-makers of Dholavira": "धोलावीरा के मनका-निर्माता",
"Potters of Kot Diji": "कोट दीजी के कुम्हार",
"Lamp-keepers of Bodh Gaya": "बोधगया के दीप-रक्षक",
};
const TRADE_HI = {
"Accountant-monks":"लेखा-भिक्षु","Accountants":"लेखाकार","Altar builders":"वेदी-निर्माता",
"Arrow makers":"बाण-निर्माता","Astronomers":"ज्योतिषी","Bamboo workers":"बाँस-कारीगर",
"Bards":"चारण","Bath keeper":"स्नान-रक्षक","Bead makers":"मनका-निर्माता","Bead-makers":"मनका-निर्माता",
"Bell-founders":"घंटा-निर्माता","Bhoja":"भोज","Blue potters":"नीली मिट्टी के कुम्हार","Boatman":"नाविक",
"Boatmen":"नाविक","Boatwrights":"पोत-निर्माता","Booksellers":"पुस्तक-विक्रेता","Brahmins":"ब्राह्मण",
"Brick kiln owners":"ईंट-भट्ठे के स्वामी","Brickmakers":"ईंट-निर्माता","Brocade weavers":"ज़री-बुनकर",
"Brokers":"दलाल","Bronze casters":"कांस्य-कारीगर","Bronze smith":"कांस्य-लोहार","Bronze-founder":"कांस्य-निर्माता",
"Bronzers":"कांस्य-कारीगर","Builders":"निर्माता","Building guilds":"निर्माण-श्रेणियाँ","Cane growers":"बेंत-उत्पादक",
"Caravan chiefs":"काफ़िला-प्रमुख","Caravan head":"काफ़िला-प्रमुख","Carnelian bead-makers":"कर्नेलियन मनका-निर्माता",
"Carpenters":"बढ़ई","Carpet weavers":"कालीन-बुनकर","Cartwrights":"रथ-निर्माता","Carvers":"नक्काश",
"Carvings":"नक्काशी","Cave-cutters":"गुफा-तराश","Channel officers":"नहर-अधिकारी","Chariot makers":"रथ-निर्माता",
"Charioteers":"सारथी","Cistern masons":"हौज़-राजगीर","Compilers":"संकलनकार","Compositors":"अक्षर-जोड़ने वाले",
"Copper smelters":"ताम्र-गलाने वाले","Copper smiths":"ताम्र-लोहार","Copper-broker":"ताम्र-दलाल","Copyist":"प्रतिलिपिकार",
"Copyists":"प्रतिलिपिकार","Cord-master":"रज्जु-मापक","Cotton examiners":"सूती-परीक्षक","Cotton weavers":"सूती-बुनकर",
"Craftsmen":"शिल्पी","Debaters":"शास्त्रार्थी","Die-cutter":"सांचा-तराश","Die-engravers":"सिक्का-तराश",
"Donor":"दानकर्ता","Donors":"दानकर्ता","Drain masons":"नाली-राजगीर","Drain-layers":"नाली-निर्माता",
"Drummers":"ढोलकी","Dyers":"रंगरेज़","Edict carver":"अभिलेख-तराश","Edict masons":"अभिलेख-शिल्पी",
"Editors":"संपादक","Elephant commander":"हस्तिपति","Elephant physicians":"हस्ति-वैद्य","Elephant troops":"हस्ति-सेना",
"Embankment builders":"बाँध-निर्माता","Envoys":"दूत","Epigraphists":"अभिलेखविद्","Farmers":"किसान",
"Ferry owners":"घाट-स्वामी","Ferry toll-collectors":"घाट-कर-वसूलने वाले","Figurine maker":"मूर्तिका-निर्माता",
"Fire priest":"अग्नि-पुरोहित","First patron":"प्रथम संरक्षक","Fisher":"मछुआरा","Fort builders":"किला-निर्माता",
"Founders":"संस्थापक","Gem cutters":"रत्न-तराश","Goldsmith":"सोनार","Grain boat owners":"अन्न-नाव के स्वामी",
"Grain dealers":"अन्न-व्यापारी","Grain officer":"अन्न-अधिकारी","Grain officers":"अन्न-अधिकारी",
"Granary clerks":"कोठार-लिपिक","Grooms":"सईस","Gun founders":"तोप-निर्माता","Gunsmiths":"बंदूक़-कारीगर",
"Harbour foreman":"बंदरगाह-मुखिया","Headman":"गाँव-मुखिया","Herder":"गड़रिया","Horse breeders":"घोड़ा-प्रजनक",
"Horse doctors":"घोड़ा-वैद्य","Horse traders":"घोड़ा-व्यापारी","Hydraulic engineers":"जल-अभियंता",
"Indigo growers":"नील-उत्पादक","Inscription writers":"अभिलेख-लेखक","Inscription-cutters":"अभिलेख-तराश",
"Interpreter":"दुभाषिया","Interpreters":"दुभाषिए","Iron miners":"लोहा-खनिक","Ivory carvers":"हाथीदाँत-नक्काश",
"Ivory-carvers":"हाथीदाँत-नक्काश","Jain merchants":"जैन व्यापारी","Jurists":"विधिवेत्ता","Jute brokers":"जूट-दलाल",
"Jute workers":"जूट-कारीगर","Keepers":"रक्षक","Kumarabhasa":"कुमारभस","Lamp-keepers":"दीप-रक्षक",
"Lecture masters":"व्याख्यान-गुरु","Licchavi elder":"लिच्छवि वृद्ध","Madhava":"माधव","Madras inspectors":"मद्रास-निरीक्षक",
"Mahmud":"महमूद","Mahouts":"महावत","Maritime traders":"समुद्री व्यापारी","Mason":"राजगीर","Masons":"राजगीर",
"Master":"मास्टर","Master masons":"प्रधान राजगीर","Measurers":"मापक","Midwives":"दाई","Mill jobbers":"चक्की-मज़दूर",
"Mint-workers":"टकसाल-कारीगर","Mirror workers":"दर्पण-कारीगर","Monk":"भिक्षु","Monk student":"भिक्षु-शिष्य",
"Musicians":"संगीतकार","Opium warehouse":"अफ़ीम-गोदाम","Painter":"चित्रकार","Painters":"चित्रकार",
"Paper makers":"काग़ज़-निर्माता","Pearl divers":"मोती-गोताख़ोर","Pepper merchants":"काली मिर्च-व्यापारी",
"Perfumers":"इत्र-निर्माता","Physician-monks":"वैद्य-भिक्षु","Physicians":"वैद्य","Pietra dura workers":"संगमरमर-जड़ाऊ",
"Pilgrim road keepers":"तीर्थ-मार्ग-रक्षक","Pillar mason":"स्तंभ-शिल्पी","Planners":"नगर-योजक","Ploughmen":"हलवाहे",
"Port officer":"बंदरगाह-अधिकारी","Potter":"कुम्हार","Potters":"कुम्हार","Priests":"पुरोहित",
"Quartermasters":"भंडारी","Rail carver":"वेदिका-तराश","Reciter":"पाठक","Reciters":"पाठक","Reckoners":"गणक",
"Recruiting havildars":"भर्ती-हवलदार","Reliquary-makers":"अवशेष-पात्र-निर्माता","Salt merchants":"नमक-व्यापारी",
"Salt traders":"नमक-व्यापारी","Salt workers":"नमक-कारीगर","Saltpetre makers":"सोरा-निर्माता",
"Sanitary inspectors":"स्वच्छता-निरीक्षक","Scribe":"लेखक","Scribes":"लेखक","Sculptors":"मूर्तिकार",
"Seal engravers":"मुहर-तराश","Seal-carvers":"मुहर-तराश","Seal-cutters":"मुहर-तराश","Settlers":"बसाहट-कर्ता",
"Shawl weavers":"शाल-बुनकर","Shipowners":"जहाज़-स्वामी","Shipwrights":"पोत-निर्माता","Silversmiths":"चाँदी-कारीगर",
"Sluice-keepers":"जल-द्वार-रक्षक","Smallpox inoculators":"चेचक-टीकाकार","Smith":"लोहार","Spice brokers":"मसाला-दलाल",
"Spice merchants":"मसाला-व्यापारी","Stevedores":"बोझा-ढोने वाले","Stone cutters":"पत्थर-तराश",
"Stone-carvers":"पत्थर-तराश","Stonecutter":"पत्थर-तराश","Stucco modelers":"गारे-मूर्तिकार","Survey":"सर्वेक्षण",
"Tally-clerk":"गिनती-लिपिक","Tax collector":"कर-संग्राहक","Tea-garden overseers":"चाय-बाग़-निरीक्षक",
"Terracotta-makers":"पकी-मिट्टी-कारीगर","The appraiser":"मूल्यांकनकर्ता","The children":"बच्चे",
"The chronicler":"इतिहासकार","The council":"परिषद","The court physician":"राजवैद्य","The king":"राजा",
"The master":"गुरु","The priests":"पुरोहित","The war elephants":"युद्ध-हाथी","The woman":"स्त्री",
"The zinc smiths":"जस्ता-कारीगर","Timber engineers":"काष्ठ-अभियंता","Traders":"व्यापारी","Translators":"अनुवादक",
"Treasury clerks":"कोष-लिपिक","Udgatri":"उद्गात्री","Village accountant":"गाँव-लेखाकार",
"Village schoolmaster":"गाँव-गुरु","Vinaya master":"विनय-आचार्य","Vinaya masters":"विनय-आचार्य",
"Wall-builders":"दीवार-निर्माता","Water officer":"जल-अधिकारी","Weavers":"बुनकर","Weighing clerk":"तौल-लिपिक",
"Weight makers":"बाट-निर्माता","Weight-checker":"बाट-जाँचक","Weight-makers":"बाट-निर्माता",
"Weight-setter":"बाट-ज़माने वाले","Well digger":"कूप-खनक","Wharf hands":"घाट-मज़दूर","Yashovarman":"यशोवर्मन",
"萨利姆·奇什蒂":"सलीम चिश्ती","舍尔沙":"शेरशाह सूरी","米拉巴伊":"मीराबाई","米拉拜":"मीराबाई",
"拉贾·托达·马尔":"तोदर मल","托达尔·马尔":"तोदर मल","拜拉姆汗":"बैराम ख़ाँ","安格德":"अंगद",
"坦森":"तानसेन","胡马雍":"हुमायूँ","阿克巴":"अकबर","贾汉吉尔":"जहाँगीर","沙贾汗":"शाहजहाँ",
"奥朗则布":"औरंगज़ेब","努尔贾汉":"नूरजहाँ","江喜陀":"क्यानज़ित्था","穆因丁·奇什蒂":"मुईनुद्दीन चिश्ती",
"库特布丁·艾伊拜克":"क़ुतुबुद्दीन ऐबक","库特布丁·艾巴克":"क़ुतुबुद्दीन ऐबक","巴巴·法里德":"बाबा फ़रीद",
"伊勒图特米什":"इल्तुतमिश","阿拉乌丁·卡尔吉":"अलाउद्दीन ख़िलजी","菲鲁兹沙":"फ़िरोज़शाह","伊本·白图泰":"इब्न बतूता",
"拉姆·莫汉·罗伊":"राममोहन राय","罗摩·摩罕·罗易":"राममोहन राय","威廉·琼斯":"विलियम जोन्स","迦利布":"मिर्ज़ा ग़ालिब",
"阿迦汗一世":"आग़ा ख़ान प्रथम","普里特维·纳拉扬·沙阿":"पृथ्वीनारायण शाह","戈宾德·辛格":"गोबिंद सिंह",
"特格·巴哈杜尔":"तेग़ बहादुर","巴拉吉·维什瓦纳特":"बालाजी विश्वनाथ","卡纳吉·安格雷":"कान्होजी आंग्रे",
"卡诺吉·昂格雷":"कान्होजी आंग्रे","达利普·辛格":"दलीप सिंह","马尔坦达·瓦尔马":"मार्तंड वर्मा",
"库纳瓦尔·辛格":"कुँवर सिंह","库恩瓦尔·辛格":"कुँवर सिंह",
"榨苏摩者":"सोम-निष्पीड़क","绳匠":"रज्जु-कारीगर","口传师":"मौखिक-पाठक","游行沙门":"घूमंतू श्रमण",
"语法师":"व्याकरणकार","盐官":"लवण-अधिकारी","里程官":"मार्ग-मापक","历官":"पंचांग-अधिकारी",
"酒坊监":"मदिरा-निरीक्षक","算师":"गणक","测星者":"नक्षत्र-मापक","坛主":"वेदी-अधिकारी",
"医者":"वैद्य","译语人":"दुभाषिया","商队头":"काफ़िला-प्रमुख","驼队头":"ऊँट-काफ़िला-प्रमुख",
"刻版工":"पट्टिका-तराश","釉师":"चमक-कारीगर","糖匠":"गुड़-कारीगर","机巧匠":"यंत्रकार",
"水夫":"पनिहारा","星历师":"ज्योतिषी","司账":"लेखाकार","钱商":"साहूकार","苏非歌者":"सूफ़ी गायक",
"采珠人":"मोती-गोताख़ोर","铸铜匠":"ताम्र-मूर्तिकार","铸炮匠":"तोप-निर्माता","硝石工":"सोरा-कारीगार",
"织工":"बुनकर","砖窑主":"ईंट-भट्ठे के स्वामी","建筑匠户":"निर्माण-शिल्पी","海上商":"समुद्री व्यापारी",
"牧马人":"अश्व-पालक","吹玻璃匠":"काँच-फूँकने वाले","火葬者":"अंतिम-संस्कारक","渡口税吏":"घाट-कर-संग्राहक",
"象奴":"महावत","酒坊监工":"मदिरा-निरीक्षक","官陶匠":"राजकीय कुम्हार","凿窟僧":"गुफा-भिक्षु",
};
const PLACE_HI = {
"Agra":"आगरा","Ajanta":"अजंता","Ashoka":"अशोक","Assam":"असम","Bactra":"बैक्ट्रा","Bactria":"बैक्ट्रिया",
"Badami":"बादामी","Balochistan":"बलोचिस्तान","Bana":"बाण","Bengal":"बंगाल","Bharhut":"भरहुत",
"Bodh Gaya":"बोधगया","Bombay":"बॉम्बे","Calcutta":"कलकत्ता","Chanhu-daro":"चन्हूदड़ो","Chanhudaro":"चन्हूदड़ो",
"Dahala":"दहल","Delhi":"दिल्ली","Dhar":"धार","Dholavira":"धोलावीरा","Ellora":"एलोरा","Gandhara":"गंधार",
"Ganeshwar":"गणेश्वर","Gangaikonda Cholapuram":"गंगैकोण्ड चोलपुरम","Ghazni":"ग़ज़नी","Gujarat":"गुजरात",
"Gupta times":"गुप्त काल","Harappa":"हड़प्पा","Harsha":"हर्ष","India chainsmen":"भारत के ज़ंजीर-कारीगर",
"Kalibangan":"कालीबंगन","Kalinga":"कलिंग","Kamarupa":"कामरूप","Kanchi":"कांची","Kanchipuram":"कांचीपुरम",
"Kanishka":"कनिष्क","Kannauj":"कन्नौज","Kashmir":"कश्मीर","Khajuraho":"खजुराहो","Kochi":"कोच्चि",
"Kosala":"कोसल","Kot Diji":"कोट दीजी","Kuru":"कुरु","Kurukshetra":"कुरुक्षेत्र","Kutch":"कच्छ",
"Lahore":"लाहौर","Lanka":"लंका","Lothal":"लोथल","Madras":"मद्रास","Magadha":"मगध","Malwa":"मालवा",
"Mathura":"मथुरा","Mehrgarh":"मेहरगढ़","Mohenjo-daro":"मोहनजोदड़ो","Mount Abu":"माउंट आबू","Multan":"मुल्तान",
"Nagapattinam":"नागपट्टिनम","Nal and Kulli":"नाल और कुल्ली","Nalanda":"नालंदा","Nashik":"नासिक",
"Pataliputra":"पाटलिपुत्र","Peshawar":"पेशावर","Pune":"पुणे","Purushapura":"पुरुषपुर","Quilon":"क्विलोन",
"Rajagir":"राजगृह","Rajagriha":"राजगृह","Rajasthan":"राजस्थान","Rajgir":"राजगृह","Rajputana":"राजपूताना",
"Rigveda X":"ऋग्वेद १०","Sanchi":"सांची","Sangamagrama":"संगमग्राम","Somnath":"सोमनाथ","Srivijaya":"श्रीविजय",
"Surat":"सूरत","Swamimalai":"स्वामीमलै","Taxila":"तक्षशिला","Thanjavur":"तंजावुर","Ujjain":"उज्जयिनी",
"Vaishali":"वैशाली","Vidarbha":"विदर्भ","Vidisha":"विदिशा","Vikramashila":"विक्रमशिला","Zawar":"ज़वार",
"a Mathura workshop":"मथुरा की एक कार्यशाला","arms":"शस्त्र","ceremonies":"कर्मकांड","famine":"अकाल",
"five":"पाँच","the Chola":"चोल","the Chola coast":"चोल तट","the Deccan":"दक्खन","the Deccan route":"दक्खन मार्ग",
"the Doab":"दोआब","the Ganga":"गंगा","the Ghaggar":"घग्गर","the Great Bath":"विशाल स्नानागार",
"the Grihya Sutras":"गृह्य सूत्र","the Gulf road":"खाड़ी मार्ग","the Guptas":"गुप्त","the Indus":"सिंधु",
"the Kanyakubja assembly":"कान्यकुब्ज सभा","the Konkan":"कोंकण","the Kuru":"कुरु","the Peshwa":"पेशवा",
"the Punjab":"पंजाब","the Rashtrakuta horse":"राष्ट्रकूट अश्व","the Rigveda":"ऋग्वेद","the Samaveda":"सामवेद",
"the Sanchi railings":"सांची की वेदिकाएँ","the Sanchi toranas":"सांची के तोरण","the Satavahanas":"सातवाहन",
"the Silk Road":"रेशम मार्ग","the Vakatakas":"वाकाटक","the cities":"नगर","the domestic rites":"गृह्य-कर्म",
"the elephant stables":"हस्तिशाला","the fire altar":"अग्निवेदी","the fourth council":"चौथी संगीति",
"the iron plough":"लोहे का हल","the land":"भूमि","the sacrificial fire":"यज्ञाग्नि","the southern road":"दक्षिण मार्ग",
"weights":"बाट",
};
const GROUP_HI_RE = /^(.+?) of (.+)$/;
const TRADE_LOW = Object.keys(TRADE_HI).reduce((m, k) => (m[k.toLowerCase()] = TRADE_HI[k], m), {});
function groupHi(en) {
const t = String(en || "").trim().replace(/^The /, "");
const bare = TRADE_LOW[t.toLowerCase()];
if (bare) return bare;
const m = GROUP_HI_RE.exec(t);
if (!m) return "";
const x = TRADE_HI[m[1].trim()], y = PLACE_HI[m[2].trim()];
if (!x || !y) return "";
return y + " के " + x;
}
const CORR_HI = {
"Asoka": "अशोक", "Ashoka": "अशोक", "Aśoka": "अशोक",
"Panini": "पाणिनि", "Dharmakirti": "धर्मकीर्ति", "Chandrakirti": "चंद्रकीर्ति",
"Jiddu Krishnamurti": "जिद्दू कृष्णमूर्ति", "Krishnamurti": "कृष्णमूर्ति",
"Valmiki": "वाल्मीकि", "Brihaspati": "बृहस्पति", "Ambapali": "अंबपाली",
"Rajyashri": "राज्यश्री", "Upali": "उपालि", "Subhuti": "सुभूति", "Devabhuti": "देवभूति",
"Maitreyi": "मैत्रेयी", "Ajita Kesakambali": "अजित केसकंबली",
"Mahapajapati Gotami": "महाप्रजापती गौतमी", "Aurobindo": "अरविंद", "Sri Aurobindo": "श्री अरविंद",
"Vivekananda": "विवेकानंद", "Ramakrishna": "रामकृष्ण", "Ramakrishna Paramahamsa": "रामकृष्ण परमहंस",
"Sankaracharya": "शंकराचार्य", "Ramanujacharya": "रामानुजाचार्य", "Madhvacharya": "मध्वाचार्य",
"Basavanna": "बसवण्णा", "Allama Prabhu": "अल्लम प्रभु", "Akka Mahadevi": "अक्का महादेवी",
"Purandara Dasa": "पुरंदर दास", "Kanaka Dasa": "कनक दास", "Tyagaraja": "त्यागराज",
"Syama Sastri": "श्याम शास्त्री", "Muthuswami Dikshitar": "मुत्तुस्वामी दीक्षितर"
};
const NAME_EN_HI = {"Shankar":"शंकर","Hari":"हरि","Gopal":"गोपाल","Mohan":"मोहन","Vishnu":"विष्णु","Jivan":"जीवन","Nanda":"नंदा","Kishan":"किशन","Bhola":"भोला","Bansi":"बंसी","Tara":"तारा","Kamala":"कमला","Indra":"इंद्र","Chetan":"चेतन","Hira":"हीरा","Raghunath":"रघुनाथ","Prabhu":"प्रभु","Umed":"उमेद","Bishan":"बिशन","Kalu":"कालू","Lachman":"लछमन","Sita":"सीता","Meera":"मीरा","Tulsi":"तुलसी","Savitri":"सावित्री","Lalita":"ललिता","Lakshmi":"लक्ष्मी","Devki":"देवकी","Ravi":"रवि","Yash":"यश","Bhima":"भीमा","Amba":"अंबा","Udai":"उदय","Dina":"दीना","Narayan":"नारायण","Mangal":"मंगल","Keshav":"केशव","Omkar":"ओंकार","Madan":"मदन","Jasu":"जसु","Vasu":"वासु","Anand":"आनंद","Champa":"चंपा","Chandu":"चंदू","Yamuna":"यमुना","Hema":"हेमा","Girdhar":"गिरधर","Mani":"मणि","Eknath":"एकनाथ","Agni":"अग्नि","Panna":"पन्ना","Nara":"नर","Jaya":"जया","Rama":"राम","Soma":"सोमा","Ishwar":"ईश्वर","Vithal":"विठ्ठल","Chand":"चंद","Bharat":"भरत","Arjuna":"अर्जुन","Ahilyabai":"अहिल्याबाई","Guru":"गुरु","Kanhoji":"कान्होजी","Abul":"अबुल","Akka":"अक्का","Rani":"रानी","Dayananda":"दयानंद","Pushyamitra":"पुष्यमित्र","Jyotirao":"ज्योतिराव","Kunwar":"कुँवर","Kazi":"क़ाज़ी","Rudra":"रुद्र","Deva":"देव","Ananda":"आनंद","Vima":"विम","Sikandar":"सिकंदर","Bankim":"बंकिम","Sarojini":"सरोजिनी","Vidhi":"विधि","Kosala":"कोसल","Yashwant":"यशवंत","Qasim":"क़ासिम","Dadabhai":"दादाभाई","Raghuji":"रघुजी","Kamaladevi":"कमलादेवी","Kasi":"काशी","Asva":"अश्व","Bahlul":"बहलूल","Homi":"होमी","Bappa":"बप्पा","Mir":"मीर","Jamsetji":"जमशेदजी","Walchand":"वालचंद","Maithilisharan":"मैथिलीशरण","Pandita":"पंडिता","Bulleh":"बुल्ले","Varuna":"वरुण","Sarat":"सरत","Amir":"अमीर","Surendranath":"सुरेंद्रनाथ","Gautamiputra":"गौतमीपुत्र","Sachal":"सचल","Nigan":"निगण","Muhammad":"मुहम्मद","Brahma":"ब्रह्मा","Sangha":"संघ","Lakshminath":"लक्ष्मीनाथ","Sir":"सर","Anagarika":"अनगारिक","Waris":"वारिस","Sadashivrao":"सदाशिवराव","Chandrashekhar":"चंद्रशेखर","Kaccayana":"कच्चायन","Tukoji":"तुकोजी","Sari":"सारी","Sardar":"सरदार","Sumitranandan":"सुमित्रानंदन","Badruddin":"बदरुद्दीन","Sankhya":"सांख्य","Ramalinga":"रामलिंग","Kosa":"कोश","Bipin":"बिपिन","Aryabhata":"आर्यभट","Mirza":"मिर्ज़ा","Raksha":"रक्षा","Naga":"नाग","Prafulla":"प्रफुल्ल","Insha":"इंशा","Jaswant":"जसवंत","Pakudha":"पकुध","Kumarabhaskaravarman":"कुमारभास्करवर्मन","Kaunda":"कौंड","Balaji":"बालाजी","Jagadish":"जगदीश","Baji":"बाजी","Ugyen":"उग्येन","Danta":"दंत","Sucheta":"सुचेता","Qutb-ud-din":"क़ुतुबुद्दीन","Tej":"तेज","Radha":"राधा","Dev":"देव","Ramdas":"रामदास","Nanhe":"नन्हे","Sunder":"सुंदर","Asha":"आशा","Fattu":"फत्तू","Ganga":"गंगा","Nirmal":"निर्मल","Ratan":"रतन","Krishna":"कृष्ण","Manu":"मनु","Padma":"पद्मा","Damodar":"दामोदर","Jamna":"जमना","Gauri":"गौरी","Lal":"लाल","Nizamuddin":"निज़ामुद्दीन","Raja":"राजा","Upa":"उपा","William":"विलियम","Nandalal":"नंदलाल","Robert":"रॉबर्ट","Cara":"कारा","Gargi":"गार्गी","Tegh":"तेग़","Siraj-ud-Daula":"सिराजुद्दौला","Dadu":"दादू","Jaishankar":"जयशंकर","Thunchaththu":"तुंचत्तु","Alauddin":"अलाउद्दीन","Vira":"वीरा","Garcia":"गार्सिया","Subhas":"सुभाष","Shaikh":"शैख़","Mian":"मियाँ","Rammohan":"राममोहन","Ghiyath":"ग़ियास","Hala":"हाल","Jahanara":"जहाँआरा","Jai":"जय","Lala":"लाला","Visha":"विशा","Nur":"नूर","Vasistha":"वसिष्ठ","Vachaspati":"वाचस्पति","Rajendra":"राजेंद्र","Sultan":"सुल्तान","Birbal":"बीरबल","Jung":"जंग","Salim":"सलीम","Rudrama":"रुद्रमा","Kalya":"कल्या","Purna":"पूर्ण","Bhagat":"भगत","Vatsana":"वत्सना","Adi":"आदि","Zain-ul-Abidin":"ज़ैनुलआबिदीन","Visva":"विश्व","Bai":"बाई","Bibi":"बीबी","Sahib":"साहिब","Din":"दीन","Bakht":"बख़्त","Yusuf":"यूसुफ","Ismail":"इस्माइल","Ibrahim":"इब्राहिम","Hasan":"हसन","Husain":"हुसैन","Ali":"अली","Umar":"उमर","Khan":"ख़ान","Malik":"मलिक","Begum":"बेगम","Shah":"शाह","Pir":"पीर","Faqir":"फ़क़ीर","Mira":"मीरा","Pema":"पेमा","Tenzin":"तेनज़िन","Dorje":"दोरजे","Lhatsun":"ल्हात्सुन","Gyaltsen":"ग्यालत्सेन","Namgyal":"नामग्याल","Uday":"उदय","Chandra":"चंद्र","Devi":"देवी","Prasad":"प्रसाद","Kumar":"कुमार","Singh":"सिंह","Ram":"राम","Shyam":"श्याम","Bala":"बाला","Kishor":"किशोर","Mohanlal":"मोहनलाल","Kanhaiya":"कन्हैया","Ghanshyam":"घनश्याम","Girdhari":"गिरधारी","Bholaram":"भोलाराम","Hariprasad":"हरिप्रसाद","Narottam":"नरोत्तम","Bishnupada":"बिष्णुपद","Nabinchandra":"नबीनचंद्र","Abanindranath":"अबनिंद्रनाथ","Gaganendranath":"गगनेंद्रनाथ","Ravindranath":"रवींद्रनाथ","Kadambari":"कादंबरी","Premchand":"प्रेमचंद","Fanishwar":"फणीश्वर","Kuru":"कुरु","Anga":"अंग","Vikram":"विक्रम","Maudgalya":"मौद्गल्य","Zafar":"ज़फ़र","Tantia":"तांत्या","Saadat":"सआदत","Avan":"अवन","Bharadvaja":"भरद्वाज","Asura":"असुर","Pherozeshah":"फिरोज़शाह","Mandana":"मंडन","Sayajirao":"सयाजीराव","Roshanara":"रोशनआरा","Maha":"महा","Bodhi":"बोधि","Suva":"सुवा","Marthanda":"मार्तंड","Mumtaz":"मुमताज़","Bindu":"बिंदु","Qurratulain":"क़ुर्रतुलऐन","Firuz":"फ़िरोज़","Maulana":"मौलाना","Banda":"बंदा","Srinivasa":"श्रीनिवास","Ziauddin":"ज़ियाउद्दीन","Garuda":"गरुड़","Vishwasrao":"विश्वासराव","Birsa":"बिरसा","Mahadji":"महादजी","Dara":"दारा","Warren":"वॉरेन","Kasyapa":"कश्यप","Siddhartha":"सिद्धार्थ","Kulothunga":"कुलोत्तुंग","Todar":"टोडर","Ustad":"उस्ताद","Dilawar":"दिलावर","Satyendra":"सत्येंद्र","Virarajendra":"वीरराजेंद्र","Mahesa":"महेश","Aruna":"अरुणा","Niccolo":"निकोलो","Sala":"साला","Durga":"दुर्गा","Vasudeva":"वासुदेव","Shiva":"शिव","Kamban":"कंबन","Ottakoothar":"ओट्टकूत्तर","Sekkizhar":"सेक्किळार","Nammalvar":"नम्मालवार","Andal":"आंडाल","Karaikkal":"कारैक्काल","Manikkavacakar":"माणिक्कवाचकर","Appar":"अप्पर","Sundarar":"सुंदरर","Kumarabhasa":"कुमारभास","Vija":"विजा","Maga":"मग","Asoka":"अशोक","Suma":"सुमा","Chandragupta":"चंद्रगुप्त","Muinuddin":"मुईनुद्दीन","Shaista":"शाइस्ता","Hyder":"हैदर","Mahapadma":"महापद्म","Prithvi":"पृथ्वी","Chandar":"चंदर","Ibn":"इब्न","Nazir":"नज़ीर","Amrita":"अमृता","Ahmad":"अहमद","Satyakama":"सत्यकाम","Vardayal":"वरदयाल","Mahavir":"महावीर","Altaf":"अल्ताफ़","Ajita":"अजित","Annie":"एनी","Surya":"सूर्य","Abdul":"अब्दुल","Sidhu":"सिधु","Manik":"माणिक","Mahmud":"महमूद","Jatavarman":"जटावर्मन","Gautama":"गौतम","Ranjit":"रणजीत","Amarasimha":"अमरसिंह","Vatsa":"वत्स","Ayi":"अयि","Rana":"राणा","Murshid":"मुर्शिद","Dana":"दाना","Vallathol":"वल्लत्तोल","Sawai":"सवाई","Kanak":"कनक","Jiva":"जीव","Mula":"मूल","Sena":"सेन","Guha":"गुह","Bhaga":"भग","Virabhadra":"वीरभद्र","Sadasiva":"सदाशिव","Nandi":"नंदि","Kali":"काली","Ganesa":"गणेश","Faiz":"फ़ैज़","Yaksha":"यक्ष","Shahu":"शाहू","Duleep":"दलीप","Subramania":"सुब्रमण्य","Nana":"नाना","Swathi":"स्वाति","Makkhali":"मक्खलि","Sanjaya":"संजय","Baba":"बाबा","Jalal-ud-din":"जलालुद्दीन","Krishnadevaraya":"कृष्णदेवराय","Vassakara":"वस्सकार","Brahmagupta":"ब्रह्मगुप्त","Varahamihira":"वराहमिहिर","Samprati":"संप्रति","Nagasena":"नागसेन","Patanjali":"पतंजलि","Huvishka":"हुविष्क","Nagarjuna":"नागार्जुन","Skandagupta":"स्कंदगुप्त","Sushruta":"सुश्रुत","Harshavardhana":"हर्षवर्धन","Gopala":"गोपाल","Dharmapala":"धर्मपाल","Devapala":"देवपाल","Amoghavarsha":"अमोघवर्ष","Abhinavagupta":"अभिनवगुप्त","Kabir":"कबीर","Mirabai":"मीराबाई","Tarabai":"ताराबाई","Ramanuja":"रामानुज","Chaitanya":"चैतन्य","Bhartrihari":"भर्तृहरि","Namdev":"नामदेव","Janabai":"जनाबाई","Kunala":"कुणाल","Vishvamitra":"विश्वामित्र","Bana":"बाण","Bhasa":"भास","Sudraka":"शूद्रक","Kalidasa":"कालिदास"};
if (location.search.indexOf("dbg=1") >= 0) {
window.__dbg = { dv, dvCore, personHi, siteLabel, siteHi, polHi, srcHi, eventQuote, QUOTES, qsafeYear };
}
function personHi(zh, en) {    const rawEn = String(en || "").trim();
const hit = CORR_HI[rawEn] || ANON_HI[rawEn] || NAME_EN_HI[rawEn];
if (hit) return hit;
const grp = groupHi(en);
if (grp) return grp;
const z = String(zh || "");
const ze = /^(.*?)([一二三四五六七八九十])世$/.exec(z);
if (ze) {
const n = "一二三四五六七八九十".indexOf(ze[2]) + 1;
const en2 = String(en || "").replace(/\s+(I|II|III|IV|V|VI|VII|VIII|IX|X)\s*$/i, "");
const base = NAME_HI[ze[1]] || NAME_HI[z] || dvName(en2, ze[1]) || ze[1];
if (base && !/[\u4e00-\u9fff]/.test(base)) return base + " " + dvNum(n);
}
return (zh && NAME_HI[zh]) || sName(zh, en) || dvName(en, zh) || zh || en || "";
}
function dvName(en, zh) {
if (zh && NAME_HI[zh]) return NAME_HI[zh];
let t = String(en || "").replace(/^The\s+/i, "").replace(/^(A|An)\s+/i, "").trim();
if (!t) return zh || "";
const d = dv(t);
return /[\u4e00-\u9fff]/.test(d) ? (zh || d) : d;
}
const POL_HI = {
"Samatata": "समतट",
"Bhutan": "भूटान",
"Eastern Ganga": "पूर्वी गंग",
"Jaunpur Sultanate": "जौनपुर सल्तनत",
"Chahamana": "चाहमान",
"Vakataka": "वाकाटक",
"Gahadavala": "गहड़वाल",
"Ghaznavid": "ग़ज़नवी",
"Sindh": "सिंध",
"Sindhu Tribes": "सिंधु जनजातियाँ",
"Kuru": "कुरु",
"Baloch Cultures": "बलोच संस्कृतियाँ",
"Sinhala": "सिंहल",
"Kashmir": "कश्मीर",
"Kamboja": "कंबोज",
"Indo-Greek": "भारत-यूनानी",
"Indus Civilization": "सिंधु सभ्यता",
"Union of India": "भारतीय संघ",
"Gujarat Sultanate": "गुजरात सल्तनत",
"Chera": "चेर",
"Seleucid": "सेल्यूकस",
"Maurya": "मौर्य साम्राज्य",
"Bengal Sultanate": "बंगाल सल्तनत",
"Nepal": "नेपाल",
"Pakistan": "पाकिस्तान",
"Bahmani": "बहमनी",
"Shunga": "शुंग",
"Pallava": "पल्लव",
"Paramara": "परमार",
"Delhi Sultanate": "दिल्ली सल्तनत",
"Kosala": "कोसल",
"Golconda": "गोलकुंडा",
"Harsha": "हर्ष साम्राज्य",
"Rajputana": "राजपूताना",
"Magadha": "मगध",
"Malwa Sultanate": "मालवा सल्तनत",
"Matsya": "मत्स्य",
"Madra": "मद्र",
"Chedi": "चेदि",
"Vanga": "वंग",
"Chandella": "चंदेल",
"Late Harappan": "परवर्ती हड़प्पा",
"Hoysala": "होयसल",
"Chola": "चोल",
"Chola Empire": "चोल साम्राज्य",
"Bijapur": "बीजापुर",
"Vijayanagara": "विजयनगर",
"Videha": "विदेह",
"Pala": "पाल साम्राज्य",
"Hyderabad": "हैदराबाद",
"Pandya": "पांड्य",
"Travancore": "त्रावणकोर",
"Sena": "सेन",
"Gandhara": "गांधार",
"Alchon Huns": "श्वेत हूण",
"Satavahana": "सातवाहन साम्राज्य",
"Gurjara-Pratihara": "गुर्जर-प्रतिहार",
"Surasena": "शूरसेन",
"Gupta": "गुप्त साम्राज्य",
"Rashtrakuta": "राष्ट्रकूट",
"Mewar": "मेवाड़",
"Kalinga": "कलिंग",
"Panchala": "पांचाल",
"British India": "ब्रिटिश भारत",
"British Ceylon": "ब्रिटिश सीलोन",
"Mughal Empire": "मुग़ल साम्राज्य",
"Portuguese India": "पुर्तगाली भारत",
"Western Ganga": "पश्चिमी गंग",
"Western Satraps": "पश्चिमी क्षत्रप",
"Kushan": "कुषाण",
"Ochre Pottery": "गेरू मृद्भांड संस्कृति",
"Vatsa": "वत्स",
"Vajji": "वज्जि",
"Mysore": "मैसूर",
"Kashi": "काशी",
"Kalachuri": "कलचुरि",
"Kamarupa": "कामरूप",
"Kadamba": "कदंब",
"Kakatiya": "काकतीय",
"Chalukya": "चालुक्य",
"Sikh Empire": "सिख साम्राज्य",
"Sikkim": "सिक्किम",
"Ahar Culture": "आहाड़ संस्कृति",
"Afghanistan": "अफ़ग़ानिस्तान",
"Avanti": "अवंति",
"Assaka": "अस्सक",
"Awadh": "अवध",
"Ahom": "आहोम",
"Yadava": "यादव",
"Marwar": "मारवाड़",
"Maratha": "मराठा",
"Gauda": "गौड़",
"Anga": "अंग",
};
function hiTidy(t) {
if (!t) return t;
return t.replace(/\u091b\u094d(?![\u093e-\u094d])/g, "\u091a")
.replace(/([\u0915-\u0939])\u094d(?![\u093e-\u094d])/g, "$1");
}
function polHi(zh, en) {
const hit = POL_HI[(en || "").trim()] || POL_HI[(zh || "").trim()];
if (hit) return hit;
for (const c of [en, zh].filter(Boolean)) {
const r = dv(c);
if (r && !/[A-Za-z\u4e00-\u9fff]/.test(r) && /[\u0900-\u097f]/.test(r)) return hiTidy(r);
}
return "";
}
function siteHiLoose(zh, en) {
const hit = siteHi(zh);
if (hit) return hit;
const key = String(en || "").toLowerCase();
if (key) {
const g = (typeof GAZ !== "undefined" && GAZ) ? GAZ.find(x => String(x.en || "").toLowerCase() === key) : null;
if (g) { const h2 = siteHi(g.zh); if (h2) return h2; }
}
return "";
}
function siteLabel(zh, en) {
if (LANG === "zh") return zh || en || "";
if (LANG === "en") return siteEn(zh) || en || zh || "";
const hz = String(zh || "").trim(), he = String(en || "").trim();
const h = (siteHi(hz) || siteHiLoose(hz, he) || nameHi(he) || "").trim();
if (h) return hiTidy(h);
const d = hiTidy(dv(he || hz));
return /[\u0900-\u097f]/.test(d) ? d : "";
}
let SITE_HI_REV = null;
function siteHiRev() {
if (SITE_HI_REV) return SITE_HI_REV;
SITE_HI_REV = Object.create(null);
Object.keys(SITE_HI).forEach(zh => { const h = SITE_HI[zh]; if (h && !SITE_HI_REV[h]) SITE_HI_REV[h] = zh; });
(typeof GAZ !== "undefined" && GAZ ? GAZ : []).forEach(g => { const h = siteHi(g.zh); if (h && !SITE_HI_REV[h]) SITE_HI_REV[h] = g.zh; });
return SITE_HI_REV;
}
const FAITH_HI = { "印度教": "हिंदू", "佛教": "बौद्ध", "湿婆": "शैव", "伊斯兰": "इस्लामी", "女神": "देवी", "三教并置": "त्रि-धर्म", "基督教": "ईसाई", "耆那教": "जैन", "耆那": "जैन", "锡克教": "सिख", "锡克": "सिख", "毗湿奴": "वैष्णव", "穆鲁甘": "मुरुगन", "美华尔": "मेवाड़", "摩腊婆": "मालवा", "泰米尔": "तमिल", "西迪": "सिद्दी", "拉贾斯坦": "राजस्थान", "迈索尔": "मैसूर", "卡卡提亚": "काकतीय", "库特卜沙希": "क़ुतुबशाही", "诸主": "अनेक सरदार", "多主": "अनेक सत्ताएँ", "葡萄牙": "पुर्तगाली", "荷兰": "डच", "乔汉": "चाहमान" };
function faithHi(z) { return FAITH_HI[z] || siteHiLoose(z, "") || z || ""; }
const HI_LAB = {"Relations": "संबंध", "by rank, town and era": "पद, नगर और युग से", "Set out": "प्रस्थान", "Contemporary record": "समकालीन उद्धरण", "Which line comes next?": "अगली पंक्ति कौन-सी?", "ABCD": "अ ब स द", "Right. ": "सही। ", "Not this one. ": "यह नहीं। ", "Finish": "परिणाम", "Next": "अगला", "Open the China map at this year": "इस वर्ष का चीन-नक्शा खोलिए", "this age": "यह युग", "China · parallel record": "चीन · समांतर अभिलेख", "China, century by century": "सदी-दर-सदी चीन", "Open this year in the China atlas ↗": "चीन-नक्शे में यह वर्ष खोलिए ↗", "Person": "व्यक्ति", " · unnamed, known from the record": " · अनाम, अभिलेख से ज्ञात", "Life": "जीवन", "▶ Trail": "▶ यात्रा", "Contemporaries on one line": "समकालीन, एक रेखा पर", "Related events": "संबंधित घटनाएँ", "Others in this town": "इस नगर के अन्य लोग", "Open the town record": "नगर-अभिलेख खोलिए", "Contemporaries": "समकालीन", "Go to this year": "इस वर्ष पर जाइए", "Place note": "स्थान-अभिलेख", "Polity": "राज्य", "Through the frames": "ढाँचों में", "frame": "यह ढाँचा", "Powers of the same frame": "इसी ढाँचे की सत्ताएँ", "People inside this realm": "इस राज्य के लोग", "Compare": "तुलना", "All named here": "सभी नामांकित", "Towns in this realm": "इस राज्य के नगर", "People": "जनसंख्या", "Span": "अवधि", "Region through time": "समय में क्षेत्र", "segments": "खंड", "rulers": "शासक", "no colour": "रंग-रहित", "this frame": "यह ढाँचा", "Temple": "मंदिर", "Locate on map": "नक्शे पर देखें", "Temples & stupas": "मंदिर व स्तूप", "Stone, brick and the long decay": "पत्थर, ईंट और लंबा क्षय", "Locate": "देखें", "Fort": "दुर्ग", "Forts": "दुर्ग", "Where the plateau ends": "जहाँ पठार थमता है", "Port": "बंदरगाह", "Ports": "बंदरगाह", "The doors to the sea": "समुद्र के द्वार", "Battle": "युद्ध", "Battles": "युद्ध", "Twenty fields that moved the map": "बीस मैदान जिन्होंने नक्शा बदला", "Pass": "दर्रा", "Poetry": "काव्य", "Roads": "मार्ग", "Fourteen roads that made the map": "चौदह मार्ग, जिन्होंने नक्शा जोड़ा", "km": "किमी", "Road": "मार्ग", "Uprisings": "विद्रोह", "Twelve times the countryside moved": "देहात सौ से अधिक बार उठा", "Uprising": "विद्रोह", "Mountain passes": "पर्वत-दर्रे", "The gates of the subcontinent": "उपमहाद्वीप के द्वार", "Poetry & scripture": "काव्य व शास्त्र", "From the Rigveda to the midnight of 1947": "ऋग्वेद से 1947 की आधी रात तक", "All": "सभी", "Layers of this town": "इस नगर की परतें", "Place": "स्थान", "Rank of towns": "नगर-सूची", "People of this town": "इस नगर के लोग", "Index": "सूची", "Towns by headcount": "जनसंख्या से नगर", "Source": "स्रोत",
"What was being written, built and fought over in China while each age of India ran its course. Tap any year to open the China map at that same year.": "भारत के हर युग के साथ-साथ चीन में क्या लिखा, बना और लड़ा गया। किसी भी वर्ष पर क्लिक कर उसी वर्ष का चीन-नक्शा खोलिए।",
"A stupa is a mound, a temple is a mountain, a mosque is a courtyard. What survives of Indian religion is mostly what was heavy enough to outlast the men who sacked it.": "स्तूप एक टीला है, मंदिर एक पर्वत, मस्जिद एक आँगन। भारतीय धर्म से जो बचा, वह प्रायः इतना भारी था कि लूटने वाले भी उठा न सके।",
"Almost every fort on this list sits where a plateau breaks or a pass opens. The wall is secondary; the site chose the war.": "इस सूची का लगभग हर दुर्ग वहीं है जहाँ पठार टूटता या दर्रा खुलता है। दीवार गौण है; युद्ध का रूप स्थान ने तय किया।",
"Rome paid for pepper at Muziris, China came for it at Calicut, and the Company took Bengal through Hughli. Every change of power on this map shows first at a quay.": "रोम ने मुज़िरिस में काली मिर्च का दाम दिया, चीन कालीकट आया, और कंपनी ने हुगली से बंगाल लिया। नक्शे पर हर सत्ता-परिवर्तन पहले बंदरगाह पर दिखता है।",
"Few of these were decided by numbers. Guns, horses, river water, a bridge held or a defection at noon did the work; the colouring of this atlas changes where they did.": "इनमें से थोड़े ही संख्या से तय हुए। तोप, घोड़े, नदी का पानी, बचा हुआ पुल या दोपहर का दल-बदल निर्णायक रहा; इस नक्शे का रंग उन्हीं के साथ बदलता है।",
"India is not one road but many: two trunk lines along the rivers, passes through the mountains, and a coasting route that took a month to a monsoon. Armies and pilgrims took the same road; a snowfall could close it for half a year.": "भारत एक मार्ग नहीं, अनेक हैं: नदियों के साथ दो राजमार्ग, पहाड़ों में दर्रे, और तट से चलने वाला मार्ग जो मानसून के साथ महीना भर लेता था। सेनाएँ और तीर्थयात्री एक ही रास्ते चलते थे; एक हिमपात छह महीने मार्ग बंद कर सकता था।",
"Not the wars of kings but the movements of tenants, forest peoples and sepoys: rent, forest rights, debt and pay. Most were put down; several changed a law, and two shook a government.": "राजाओं के युद्ध नहीं, बल्कि काश्तकारों, वनवासियों और सिपाहियों की चाल: लगान, वन-अधिकार, क़र्ज़ और तनख़्वाह। अधिकांश दबा दिए गए; कुछ ने क़ानून बदला, दो ने सरकार हिलाई।",
"India is walled by mountains and opened by a handful of gaps. Armies, pilgrims, horses and salt all moved through the same few doors, and whoever held them held the road.": "भारत तीन ओर से पहाड़ों से घिरा है और कुछ ही दर्रों से खुलता है। सेनाएँ, तीर्थयात्री, घोड़े और नमक सब उन्हीं द्वारों से चले; जिसके पास द्वार, उसके पास मार्ग।"
};
function L(zh, en) {
if (LANG === "zh") return zh;
if (LANG === "en") return en;
return HI_LAB[en] || en;
}
function L3(zh, en, hi) {
return LANG === "zh" ? zh : LANG === "en" ? en : hi;
}
const EN_WORD_HI = {"great": "महा", "stupa": "स्तूप", "stupas": "स्तूप", "temple": "मंदिर", "temples": "मंदिर", "fort": "दुर्ग", "forts": "दुर्ग", "port": "बंदरगाह", "ports": "बंदरगाह", "at": "", "of": "", "the": "", "and": "", "old": "पुराना", "new": "नया", "city": "नगर", "palace": "महल", "mosque": "मस्जिद", "tomb": "मक़बरा", "cave": "गुफा", "caves": "गुफाएँ", "rock": "शैल", "hill": "पहाड़ी", "river": "नदी", "gate": "द्वार", "tower": "मीनार", "lake": "झील", "island": "द्वीप", "garden": "उद्यान", "bridge": "सेतु", "market": "बाज़ार", "well": "कूप", "stepwell": "बावड़ी", "tank": "तालाब", "monastery": "विहार", "ruins": "खंडहर", "group": "समूह", "monuments": "स्मारक", "national": "राष्ट्रीय", "park": "उद्यान", "museum": "संग्रहालय", "empire": "साम्राज्य", "kingdom": "राज्य", "dynasty": "वंश", "sultanate": "सल्तनत", "republic": "गणराज्य", "confederacy": "संघ", "culture": "संस्कृति", "civilization": "सभ्यता", "period": "काल", "chiefs": "सरदार", "upper": "ऊपरी", "lower": "निचला", "north": "उत्तर", "south": "दक्षिण", "east": "पूर्व", "west": "पश्चिम", "bay": "खाड़ी", "sea": "सागर", "coast": "तट", "pass": "दर्रा", "passes": "दर्रे", "road": "मार्ग", "roads": "मार्ग", "harbour": "बंदरगाह", "harbor": "बंदरगाह", "ancient": "प्राचीन", "site": "स्थल", "mound": "टीला", "school": "विद्यालय", "painting": "चित्र", "sculpture": "मूर्ति", "iron": "लोह", "pillar": "स्तंभ", "edict": "अभिलेख"};
function nameHi(en) {
const whole = siteHiLoose("", en);
if (whole) return whole;
const toks = String(en || "").replace(/[()\[\]]/g, " ").split(/[\s,·/]+/).filter(Boolean);
const out = [];
toks.forEach(t => {
const k = t.toLowerCase().replace(/[^a-z]/g, "");
if (k && Object.prototype.hasOwnProperty.call(EN_WORD_HI, k)) { const v2 = EN_WORD_HI[k]; if (v2) out.push(v2); return; }
const g2 = siteHiLoose("", t);
if (g2) { out.push(g2); return; }
const d = dv(t);
if (d && !/[A-Za-z]/.test(d)) out.push(d);
});
return out.join(" ").replace(/\s+/g, " ").trim();
}
function sName(zh, en, hiTxt) {
if (LANG === "zh") return zh || en || "";
if (LANG === "en") return en || zh || "";
return hiTxt || siteHiLoose(zh, en) || nameHi(en) || polHi(zh, en) || dvName(en, zh) || en || zh || "";
}
function sKind(zh, en, hiTxt) {
if (LANG === "zh") return zh;
if (LANG === "en") return en;
return hiTxt || en;
}
function siteHi(nm) {
if (!nm) return "";
const hit = SITE_HI[nm];
if (hit) return hit;
const g = (typeof GAZ !== "undefined" && GAZ) ? GAZ.find(x => x.zh === nm && x.en) : null;
if (g) { const d = dv(g.en); if (d && !/[\u4e00-\u9fff]/.test(d)) return d; }
return "";
}
function trailLabel(s) {
const nm = s.site || "";
if (LANG === "hi") { const d = siteHi(nm); if (d) return d; }
return nm;
}
function declutterTrail() {
const g = $("#gl-trail"); if (!g || !TRAIL) return;
const ns = [...g.querySelectorAll(".jnode")];
if (!ns.length) return;
const cx = TRAIL.idx;
ns.sort((a, b) => Math.abs(+a.dataset.i - cx) - Math.abs(+b.dataset.i - cx));
const kept = [];
ns.forEach(n => {
const t = n.querySelector(".jn-label"); if (!t) return;
const r = t.getBoundingClientRect();
if (!r.width) { return; }
const x = r.x + r.width / 2, y = r.y + r.height / 2;
const hit = kept.some(k => Math.abs(k[0] - x) < (k[2] + r.width) / 2 - 2 && Math.abs(k[1] - y) < 16);
if (hit && +n.dataset.i !== cx) t.style.display = "none";
else { t.style.display = ""; kept.push([x, y, r.width]); }
});
}
function splinePath(pts) {
if (!pts.length) return "";
if (pts.length === 1) return `M${pts[0][0].toFixed(1)},${pts[0][1].toFixed(1)}`;
let d = `M${pts[0][0].toFixed(1)},${pts[0][1].toFixed(1)}`;
for (let i = 0; i < pts.length - 1; i++) {
const p0 = pts[i - 1] || pts[i], p1 = pts[i], p2 = pts[i + 1], p3 = pts[i + 2] || p2;
const c1x = p1[0] + (p2[0] - p0[0]) / 6, c1y = p1[1] + (p2[1] - p0[1]) / 6;
const c2x = p2[0] - (p3[0] - p1[0]) / 6, c2y = p2[1] - (p3[1] - p1[1]) / 6;
d += ` C${c1x.toFixed(1)},${c1y.toFixed(1)} ${c2x.toFixed(1)},${c2y.toFixed(1)} ${p2[0].toFixed(1)},${p2[1].toFixed(1)}`;
}
return d;
}
function trailScale() {
const k = Math.max(transform.k || 1, .0001) * Math.max(viewScale || 1, .0001);
return Math.max(.25, Math.min(3.2, 1 / k)).toFixed(3);
}
function trailLayer() {
let g = $("#gl-trail");
if (!g) {
const svg = $("#atlas"); if (!svg) return null;
g = document.createElementNS(NS, "g"); g.id = "gl-trail"; g.setAttribute("pointer-events", "none");
svg.appendChild(g);
}
return g;
}
function stopTrail() { clearInterval(trailTimer); trailTimer = null; TRAIL = null;
document.body.classList.remove("trail-mode");
const g = $("#gl-trail"); if (g) g.innerHTML = ""; }
function paintTrail() {
const g = $("#gl-trail"); if (!g || !TRAIL) return;
const i = TRAIL.idx;
g.querySelectorAll(".jnode").forEach(n => {
const j = parseInt(n.dataset.i, 10);
n.classList.toggle("is-cur", j === i);
n.classList.toggle("is-past", j < i);
n.classList.toggle("is-next", j > i);
n.setAttribute("transform", `translate(${n.dataset.x} ${n.dataset.y}) scale(${trailScale()})`);
const halo = n.querySelector(".jn-halo");
if (halo) halo.style.display = j === i ? "" : "none";
const dot = n.querySelector(".jn-disc");
if (dot) dot.setAttribute("r", j === i ? "7.9" : "6.6");
});
g.querySelectorAll(".jleg").forEach(l => {
const j = parseInt(l.dataset.leg, 10);
l.classList.toggle("is-cur", j === i + 1);
l.classList.toggle("is-past", j <= i);
});
requestAnimationFrame(declutterTrail);
}
function startTrail(zh) {
const stops = trailStops(zh), g = trailLayer();
if (!g) return;
g.innerHTML = "";
if (!stops.length) { TRAIL = null; document.body.classList.remove("trail-mode"); return; }
let near = 0, best = Infinity;
stops.forEach((st, i) => { const d = Math.abs(st.b.y - focusYear); if (d < best) { best = d; near = i; } });
TRAIL = { zh, stops, idx: near };
const p = stops.map(st => [proj.x(st.b.lon), proj.y(st.b.lat)]);
for (let i = 0; i < p.length; i++) {
let dup = 0;
for (let j = 0; j < i; j++) if (Math.hypot(p[j][0] - p[i][0], p[j][1] - p[i][1]) < 9) dup++;
if (dup) {
const ang = (-Math.PI / 2) + dup * (Math.PI * 2 / 5), r = 15 + Math.floor(dup / 5) * 10;
p[i] = [p[i][0] + Math.cos(ang) * r, p[i][1] + Math.sin(ang) * r];
}
}
const _g0 = viewGeom(), _vb = _g0.vb;
const _pane = $("#chronicle-pane");
const _k = Math.max(transform.k || 1, .0001) * Math.max(viewScale || 1, .0001);
const _pad = 1 / Math.max(transform.k || 1, .0001) / Math.max(viewScale || 1, .0001);
const vbx0 = _vb.x + 26, vbx1 = _vb.x + _vb.width - 26 - 58 * _pad, vby0 = _vb.y + 26, vby1 = _vb.y + _vb.height - 26 - 34 * _pad;
const POS = [], OFF = [], ANG = [];
p.forEach(q => {
const off = q[0] < 0 || q[0] > proj.W || q[1] < 0 || q[1] > proj.H;
OFF.push(off);
if (!off) { POS.push(q); ANG.push(0); return; }
const mx = (vbx0 + vbx1) / 2, my = (vby0 + vby1) / 2;
const dx = q[0] - mx, dy = q[1] - my, d = Math.hypot(dx, dy) || 1;
const tx = Math.abs((vbx1 - vbx0) / 2 / (dx / d)) || Infinity;
const ty = Math.abs((vby1 - vby0) / 2 / (dy / d)) || Infinity;
const t = Math.min(tx, ty);
POS.push([mx + dx / d * t, my + dy / d * t]);
ANG.push(Math.atan2(dy, dx) * 180 / Math.PI);
});
for (let i = 0; i < POS.length; i++) {
if (!OFF[i]) continue;
const nearSide = Math.abs(POS[i][0] - vbx0) < 34 || Math.abs(POS[i][0] - vbx1) < 34;
const vert = nearSide || Math.abs(Math.sin(ANG[i] * Math.PI / 180)) > 0.7;
for (let j = 0; j < i; j++) {
if (!OFF[j]) continue;
if (Math.hypot(POS[j][0] - POS[i][0], POS[j][1] - POS[i][1]) >= 30) continue;
if (vert) {
let ny = POS[j][1] - 30 * (1 + (j % 2));
if (ny < vby0) ny = POS[j][1] + 30 * (1 + (j % 2));
POS[i] = [POS[i][0], Math.min(vby1, Math.max(vby0, ny))];
} else {
let nx = POS[j][0] - 34 * (1 + (j % 2));
if (nx < vbx0) nx = POS[j][0] + 34 * (1 + (j % 2));
POS[i] = [Math.min(vbx1, Math.max(vbx0, nx)), POS[i][1]];
}
}
}
const viaOf = VIA[zh] || {};
const inMap = c => c[0] > 0 && c[0] < proj.W && c[1] > 0 && c[1] < proj.H;
for (let i = 1; i < p.length; i++) {
const x0 = POS[i - 1][0], y0 = POS[i - 1][1], x1 = POS[i][0], y1 = POS[i][1];
const raw = viaOf[String(stops[i].si)];
let pts;
if (OFF[i] || OFF[i - 1]) {
pts = [[x0, y0], [x1, y1]];
} else if (raw && raw.length) {
const mids = raw.map(c => [proj.x(c[0]), proj.y(c[1])]).filter(inMap);
pts = [[x0, y0]].concat(mids).concat([[x1, y1]]);
} else {
const dx = x1 - x0, dy = y1 - y0, d = Math.hypot(dx, dy) || 1;
const bend = Math.min(52, d * 0.17);
pts = [[x0, y0], [(x0 + x1) / 2 - dy / d * bend, (y0 + y1) / 2 + dx / d * bend], [x1, y1]];
}
const path = document.createElementNS(NS, "path");
path.setAttribute("d", splinePath(pts));
path.setAttribute("class", "jleg"); path.dataset.leg = String(i);
g.appendChild(path);
}
stops.forEach((st, i) => {
const s = st.b, pos = POS[i], off = OFF[i], ang = ANG[i];
const n = document.createElementNS(NS, "g");
n.setAttribute("class", "jnode" + (off ? " is-out" : ""));
n.dataset.i = String(i);
n.dataset.x = pos[0].toFixed(1); n.dataset.y = pos[1].toFixed(1);
n.setAttribute("transform", `translate(${pos[0].toFixed(1)} ${pos[1].toFixed(1)}) scale(${trailScale()})`);
const below = !off && i % 2 === 1;
n.style.pointerEvents = "auto";
n.style.cursor = "pointer";
n.addEventListener("pointerdown", ev => { ev.stopPropagation(); });
n.addEventListener("click", ev => { ev.stopPropagation(); setTrailStop(i, true); });
const tie = off ? `<line class="jn-ext" x1="8.4" y1="0" x2="14.6" y2="0" transform="rotate(${Math.round(ang)})"></line>` +
`<path class="jn-tip" d="M14.4,-3.1 L19.4,0 L14.4,3.1 Z" transform="rotate(${Math.round(ang)})"></path>` : "";
const rgt = pos[0] > (_vb.x + _vb.width / 2);
n.innerHTML = `<circle class="jn-hit" r="13" fill="transparent"></circle>` +
`<circle class="jn-halo" r="11" style="display:none"></circle>` + tie +
`<circle class="jn-disc" r="6.6"></circle>` +
`<text class="jn-num" x="0" y="2.4" text-anchor="middle">${i + 1}</text>` +
`<text class="jn-label" x="${off ? (rgt ? -9 : 9) : 0}" y="${off ? 3.4 : (below ? 18 : -12)}" text-anchor="${off ? (rgt ? "end" : "start") : "middle"}">${trailLabel(s)}</text>`;
g.appendChild(n);
});
document.body.classList.add("trail-mode");
paintTrail();
requestAnimationFrame(declutterTrail);
requestAnimationFrame(() => {
if (!TRAIL) return;
const g0 = viewGeom(), vb = g0.vb;
const seen = p.some(q => q[0] > vb.x + 20 && q[0] < vb.x + vb.width - 20 && q[1] > vb.y + 20 && q[1] < vb.y + vb.height - 20);
if (seen) return;
const k = TRAIL.stops.findIndex(st => {
const x = proj.x(st.b.lon), y = proj.y(st.b.lat);
return x > proj.W * 0.02 && x < proj.W * 0.98 && y > 0 && y < proj.H;
});
if (k >= 0) {
const st = TRAIL.stops[k].b;
focusSite({ lon: st.lon, lat: st.lat, site: st.site || "" }, { noPin: true });
}
});
}
function setTrailStop(i, pan) {
if (!TRAIL || !TRAIL.stops.length) return;
const n = TRAIL.stops.length;
TRAIL.idx = ((i % n) + n) % n;
const s = TRAIL.stops[TRAIL.idx].b;
if (typeof s.y === "number") setYear(s.y);
if (pan) {
const px = proj.x(s.lon), py = proj.y(s.lat);
const g0 = viewGeom(), vb = g0.vb;
const inside = px > vb.x + 24 && px < vb.x + vb.width - 24 && py > vb.y + 24 && py < vb.y + vb.height - 24;
if (inside) focusSite({ lon: s.lon, lat: s.lat, site: s.site || "" }, { noPin: true });
}
paintTrail(); syncTrailCard();
}
function syncTrailCard() {
const body = $("#lore-body"); if (!body || !TRAIL) return;
const curSi = TRAIL.stops[TRAIL.idx] ? TRAIL.stops[TRAIL.idx].si : -1;
body.querySelectorAll("[data-trail-i]").forEach(li => {
const cur = parseInt(li.dataset.trailI, 10) === curSi;
li.classList.toggle("is-cur", cur);
if (cur) {
const box = li.closest(".lore-trail");
if (box && box.scrollHeight > box.clientHeight + 4) {
const top = li.offsetTop - (box.offsetTop || 0), bot = top + li.offsetHeight;
if (bot > box.scrollTop + box.clientHeight - 6) box.scrollTop = bot - box.clientHeight + 6;
else if (top < box.scrollTop + 6) box.scrollTop = Math.max(0, top - 6);
}
}
});
const tb = body.querySelector("[data-trail-play]");
if (tb) {
const on = !!trailTimer;
tb.classList.toggle("is-on", on);
tb.textContent = on ? (LANG === "zh" ? "■ 停" : "■ Stop") : (LANG === "zh" ? "▶ 行迹" : "▶ Trail");
}
}
function toggleTrailPlay(btn) {
if (trailTimer) { clearInterval(trailTimer); trailTimer = null; syncTrailCard(); return; }
if (!TRAIL) return;
setTrailStop(TRAIL.idx, true);
trailTimer = setInterval(() => {
if (!TRAIL) { clearInterval(trailTimer); trailTimer = null; return; }
setTrailStop(TRAIL.idx + 1, true);
if (TRAIL.idx === TRAIL.stops.length - 1) { clearInterval(trailTimer); trailTimer = null; syncTrailCard(); }
}, 1900);
syncTrailCard();
}
function fitTrail() {
if (!TRAIL || !TRAIL.stops.length) return;
let x0 = Infinity, x1 = -Infinity, y0 = Infinity, y1 = -Infinity;
TRAIL.stops.forEach(st => {
const px = Math.max(0, Math.min(proj.W, proj.x(st.b.lon)));
const py = Math.max(0, Math.min(proj.H, proj.y(st.b.lat)));
if (px < x0) x0 = px; if (px > x1) x1 = px;
if (py < y0) y0 = py; if (py > y1) y1 = py;
});
if (!isFinite(x0)) return;
const geo = viewGeom();
let visW = geo.W, visH = geo.H, leftInset = 0;
const paneEl = $("#chronicle-pane");
if (paneEl) {
const pr = paneEl.getBoundingClientRect();
const openTop = pr.top - geo.r.top, paneLeft = pr.left - geo.r.left;
if (geo.W < 760) { if (openTop > 160 && openTop < geo.H - 40) visH = openTop; }
else if (pr.width > 120 && paneLeft > geo.W * 0.5 && paneLeft < geo.W - 40) visW = paneLeft;
}
if (geo.W >= 760) {
const card = $("#lore-sheet .lore-card");
if (card) { const cr = card.getBoundingClientRect(); leftInset = Math.max(0, cr.width + 26); }
}
const padX = 64, padY = 58;
const bw = Math.max((x1 - x0) * geo.s, 24), bh = Math.max((y1 - y0) * geo.s, 24);
const kw = Math.max(40, visW - leftInset - padX * 2) / bw;
const kh = Math.max(40, visH - padY * 2) / bh;
const k = Math.max(1, Math.min(5, Math.min(kw, kh)));
const ccx = (x0 + x1) / 2, ccy = (y0 + y1) / 2;
transform = {
k,
x: leftInset + (visW - leftInset) / 2 - (geo.ox + (ccx - geo.vb.x) * geo.s) * k,
y: visH / 2 - (geo.oy + (ccy - geo.vb.y) * geo.s) * k
};
cameraLockUntil = Date.now() + 1000;
animateCamera(transform, 540);
syncViewUrl();
paintTrail();
}
function loreClose() {
const sh = $("#lore-sheet");
if (sh) sh.classList.remove("on");
stopTrail();
}
let LAST_LORE = null, TOWN_MORE = 0;
const PEOPLE_ASKED = new Set();
function openLore(kind, o) {
if (kind === "person" && o && o.s && !PEOPLE_ASKED.has(o.s)) {
PEOPLE_ASKED.add(o.s);
ensurePeople(o.s).then(() => openLore(kind, o));
}
if (kind === "rank") {
const need = (o && o.st) || window.__curStage();
if (need && !PEOPLE_ASKED.has(need)) {
PEOPLE_ASKED.add(need);
ensurePeople(need).then(() => openLore(kind, { st: need }));
return;
}
}
if (!LAST_LORE || LAST_LORE.kind !== kind || LAST_LORE.o !== o) TOWN_MORE = 0;
const sh = $("#lore-sheet"), body = $("#lore-body");
if (!sh || !body) return;
LAST_LORE = { kind, o };
if (kind === "person" && o && o.zh && !PBIO[o.zh] && !BIO_TRIED.has(o.zh)) {
BIO_TRIED.add(o.zh);
ensureBio(o.zh).then(() => openLore(kind, o));
return;
}
const en = LANG !== "zh";
let h = "";
if (kind === "chinalist") {
const stages = (DATA.stages || []).filter(x => CHINAERA[x.id]);
const focusStage = o && o.st ? o.st : null;
const focus = focusStage ? focusStage.id : null;
const rows = stages.map(st => {
const ch = CHINAERA[st.id];
const its = (ch.items || []).slice().sort((a, b) => a.y - b.y);
const hi = LANG === "hi";
return `<div class="chead${st.id === focus ? " is-now" : ""}"><b>${hi ? (ch.dyn_hi || ch.dyn_en) : en ? (ch.dyn_en || ch.dyn) : ch.dyn}</b><i>${hi ? spanHi(ch.span_en || ch.span) : en ? (ch.span_en || ch.span) : ch.span}</i>${st.id === focus ? `<em class="chead-now">${hi ? "यह युग" : L("此代","this age")}</em>` : ""}</div>
<ul class="lore-list clist">` + its.map(it => `<li class="cjump" data-jy="${it.y}" title="${en ? (LANG === "hi" ? "इस वर्ष का चीन-नक्शा खोलिए " : "Open the China map at ") : "在江山时序上看 "}${fmtYear(it.y)}"><b>${fmtYear(it.y)}</b><span>${en ? (LANG === "hi" ? (it.text_hi || it.text_en || it.text) : (it.text_en || it.text)) : it.text}</span><i class="cjump-ext">↗</i></li>`).join("") + `</ul>`;
}).join("");
h = `<div class="lore-kicker">${L("同年中国 · 对照","China · parallel record")}</div>
<h2>${L("同期中国","China, century by century")}</h2>
<p class="lore-lead">${L("印度每一断代前后，中国正在发生的事。点任一行，即在「江山时序」上打开同年地图。","What was being written, built and fought over in China while each age of India ran its course. Tap any year to open the China map at that same year.")}</p>
<div class="lore-acts"><button type="button" data-jy="${(focusStage && focusStage.from != null) ? focusStage.from : 0}" class="cje-sheet">${L("在江山时序上打开这一年 ↗","Open this year in the China atlas ↗")}</button></div>
${rows}`;
} else if (kind === "person") {
const span = o.y && o.y[0] != null ? fmtSpan(o.y[0], o.y[1]) : "";
const al = (o.alias || []).filter(Boolean)
.filter(x => LANG === "zh" || !/[\u4e00-\u9fff]/.test(x))   // 天城文界面不吐中文别号
.map(x => (LANG === "hi" ? (CORR_HI[x] || dv(x)) : x))
.filter(x => x && !/[A-Za-z]/.test(x))                       // 也不吐拉丁别号
.join(" · ");
const st = (DATA.stages || []).find(x => x.id === o.s);
const rel = [];
if (st) {
const keys = [o.zh, o.en, o.site].filter(Boolean);
(st.events || []).forEach(ev => {
const hay = (ev.text || "") + " " + (ev.site || "") + " " + (ev.text_en || "");
if (keys.some(k => k && hay.includes(k))) rel.push(ev);
});
}
const townMates = o.site ? PERSONS.filter(x => x !== o && x.site === o.site && x.s === o.s)
.sort((a, b) => Math.abs((a.y[0] || 0) - (o.y[0] || 0)) - Math.abs((b.y[0] || 0) - (o.y[0] || 0))) : [];
const tStopNo = new Map();
trailStops(o.zh).forEach((s, i) => tStopNo.set(s.si, i + 1));
const peers = PERSONS.filter(x => x.s === o.s && x !== o && Math.abs((x.y[0] || 0) - (o.y[0] || 0)) <= 160)
.sort((a, b) => Math.abs((a.y[0] || 0) - (o.y[0] || 0)) - Math.abs((b.y[0] || 0) - (o.y[0] || 0)))
.slice(0, 4);
const gazHit = o.site ? GAZ.find(gp => (gp.zh && o.site.includes(gp.zh)) || (o.site && gp.modern && gp.modern.includes(o.site))) : null;
const spanPeople = [o].concat(peers.slice(0, 4));
const spanKey = kind === "person" ? personRegionKey(o) : "";
const tlVals = [];
spanPeople.forEach(pp => { (pp.y || []).forEach(v => { if (isFinite(v)) tlVals.push(+v); }); });
(PBIO[o.zh] || []).forEach(rr => { if (isFinite(rr.y)) tlVals.push(+rr.y); });
const tlMin = tlVals.length ? Math.min.apply(null, tlVals) : -600;
const tlMax = tlVals.length ? Math.max.apply(null, tlVals) : 600;
const tlSpan = Math.max(60, tlMax - tlMin);
h = `<div class="lore-kicker"><span class="lore-tag">${L("人物小传","Life")}</span>${L("人物志","Person")}${o.role ? ((LANG === "hi" ? (ROLE_HI[o.role] || "") : o.role) ? " · " + (LANG === "hi" ? ROLE_HI[o.role] : o.role) : "") : ""}</div>
<h2>${en ? (LANG === "hi" ? personHi(o.zh, o.en) : (o.en || o.zh)) : o.zh}</h2>
<div class="lore-meta">${span}${o.site ? " · " + (LANG === "hi" ? (siteHi(o.site) || o.site) : LANG === "en" ? (siteEn(o.site) || o.site) : o.site) : ""}${al ? " · " + al : ""}${o.anon ? (L(" · 名佚，据实物或铭文见"," · unnamed, known from the record")) : ""}</div>
${(() => {
const bio = PBIO[o.zh] || [];
const lo = o.y && o.y[0] != null ? o.y[0] : (bio.length ? bio[0].y : null);
const hiY = o.y && o.y[1] != null ? o.y[1] : (bio.length ? bio[bio.length - 1].y : null);
const eraN = lo == null ? 0 : (DATA.stages || []).filter(st => st.from != null && Math.min(hiY == null ? lo : hiY, st.to) > Math.max(lo, st.from)).length;
const towns = new Set(bio.map(rr => rr.site).filter(Boolean)).size;
if (!bio.length) return "";
return `<div class="tr-hint"><span>${en
? (LANG === "hi" ? `${numHi(bio.length)} चरण · ${numHi(eraN)} युग · ${numHi(towns)} नगर` : `${bio.length} stops · ${eraN} eras · ${towns} towns`)
: `精选 ${bio.length} 处行迹 · 历 ${eraN} 朝 · 跨 ${towns} 城`}</span><button type="button" class="tr-fit" data-trail-fit="1">${en ? (LANG === "hi" ? "पूरा मार्ग" : "Fit route") : "全国总览"}</button></div>`;
})()}
<p class="lore-lead">${en ? (LANG === "hi" ? (o.note_hi || (ROLE_NOTES[o.role] || {}).hi || o.note_en || "") : (o.note_en || (ROLE_NOTES[o.role] || {}).en || "")) : (o.note || (ROLE_NOTES[o.role] || {}).zh || "")}</p>
${(() => {
if (!o.zh) return "";
const rels = relChips(o);
if (!rels.length) return "";
return `<div class="rel-row"><b class="rel-hd">${L("人物关系","Relations")}</b><span class="rel-n">${LANG === "hi" ? numHi(rels.length) : rels.length}</span><span class="rel-hint">${L("按身份、同城、同代推定","by rank, town and era")}</span></div>
<div class="rel-chips">${(() => {
const seenN = new Set();
return rels.map(x => {
const nm4 = LANG === "hi" ? personHi(x.pp.zh, x.pp.en) : LANG === "en" ? (x.pp.en || x.pp.zh) : x.pp.zh;
if (!nm4 || seenN.has(nm4)) return "";
seenN.add(nm4);
return `<button type="button" class="rel-chip" data-lore-peer="${x.pp.zh}"><i>${relLabel(x.label)}</i>${nm4}</button>`;
}).join("");
})()}</div>`;
})()}
${(PBIO[o.zh] || []).length ? `<h3 class="lore-sub">${L("行迹","Life")}<span class="lore-count">${PBIO[o.zh].length}</span><button type="button" class="trail-play" data-trail-play="1">${L("▶ 行迹","▶ Trail")}</button></h3>
<ol class="lore-trail with-num">${PBIO[o.zh].slice().sort((x, y) => x.y - y.y).map((b, bi) => {
const no = tStopNo.get(bi);
return `<li data-trail-i="${bi}">
<em class="tr-num${no ? "" : " is-off"}">${no || "·"}</em>
<b>${fmtYear(b.y)}</b>
<span class="tr-body"><em>${en ? (LANG === "hi" ? (b.hz_hi || bioHiHz(b, bi)) : (bioEnHz(b, bi) || b.hz_en || b.hz)) : b.hz}</em>${en ? (LANG === "hi" ? (b.tz_hi || bioHiTz(b, o, bi) || b.tz_en || b.tz) : (bioEnTz(b, bi) || b.tz)) : b.tz}</span>
${(qq2 => qq2 ? `<span class="tr-quote"><b>${L("同期文献","Contemporary record")}${quoteSrcLine(qq2)}</b>${quoteBody(qq2)}</span>` : "")(stopQuote(b, o))}
${b.site ? `<button type="button" class="tr-site" data-lore-go="${b.lon},${b.lat}">${LANG === "hi" ? (siteHi(b.site) || b.site) : b.site}</button>${(GAZ.find(gp => gp.zh === b.site || (gp.alias || []).includes(b.site))) ? `<button type="button" class="tr-hist" data-lore-place="${b.site}">${en ? (LANG === "hi" ? "इतिहास ›" : "record ›") : "沿革 ›"}</button>` : ""}` : ""}
</li>`; }).join("")}</ol>` + (() => {
const bt = PBIO[o.zh].slice().sort((x, y) => x.y - y.y)[0];
if (!bt) return "";
const nm3 = bt.site ? (LANG === "hi" ? (siteHi(bt.site) || bt.site) : LANG === "en" ? (siteEn(bt.site) || bt.site) : bt.site) : "";
return `<button type="button" class="tr-go" data-trail-go="1"><span class="tr-go-k">${L("出发","Set out")}</span>${nm3 ? " · " + nm3 : ""}${isFinite(bt.y) ? " · " + fmtYear(bt.y) : ""}<em>→</em></button>`;
})() : ""}
${spanPeople.length > 1 ? `<h3 class="lore-sub">${L("同代横向对照","Contemporaries on one line")}<span class="lore-count">${spanPeople.length}</span></h3>
<div class="lore-timeline">
${spanPeople.map((pp, pi) => {
const yy = (pp.zh === o.zh ? (PBIO[o.zh] || []).map(rr => rr.y) : []).concat(pp.y || []);
const lo = Math.min.apply(null, yy), hi = Math.max.apply(null, yy);
const l = 100 * (lo - tlMin) / tlSpan, w = Math.max(1.2, 100 * (hi - lo) / tlSpan);
return `<div class="tl-row${pp === o ? " is-me" : ""}" data-lore-peer="${pp.zh}">
<span class="tl-nm">${en ? (LANG === "hi" ? personHi(pp.zh, pp.en) : (pp.en || pp.zh)) : pp.zh}</span>
<span class="tl-track">${eraSegs(lo, hi, tlMin, tlSpan, kind === "person" ? (pp === o ? spanKey : personRegionKey(pp)) : "")}${
pp.zh === o.zh ? (PBIO[o.zh] || []).map(rr => `<u style="left:${(100 * (rr.y - tlMin) / tlSpan).toFixed(1)}%"></u>`).join("") : ""
}</span>${pp === o ? (() => { const n = (DATA.stages || []).filter(st => st.from != null && Math.min(hi, st.to) > Math.max(lo, st.from)).length; return n > 1 ? `<em class="tl-era">${en ? (LANG === "hi" ? `${numHi(n)} युग` : `${n} eras`) : `${n} 代`}</em>` : ""; })() : ""}
</div>`;
}).join("")}
${(() => {
if (!spanKey) return "";
const segs = (REGTRACK[spanKey] || []).filter(x => x && x.pid && x.to >= tlMin && x.from <= tlMin + tlSpan);
const yy = (PBIO[o.zh] || []).map(r => r.y).concat(o.y || []).filter(isFinite);
const mlo = yy.length ? Math.min.apply(null, yy) : tlMin, mhi = yy.length ? Math.max.apply(null, yy) : tlMin + tlSpan;
const own = segs.filter(x => Math.min(mhi, x.to) > Math.max(mlo, x.from));
if (!own.length) return "";
return `<div class="tl-owners">${own.map(x => {
const mid = Math.round((Math.min(mhi, x.to) + Math.max(mlo, x.from)) / 2);
return `<button type="button" class="tl-own" data-tl-own="${x.pid}" data-tl-y="${mid}" title="${fmtYear(x.from)} – ${fmtYear(x.to)}"><i style="background:${POLCOL[x.pid] || "#c9bfae"}"></i>${en ? (LANG === "hi" ? (polHi(x.zh, x.en) || x.en || "") : (x.en || x.zh)) : x.zh}</button>`;
}).join("")}</div>`;
})()}
<div class="tl-axis"><span>${fmtYear(tlMin)}</span><span>${fmtYear(tlMin + tlSpan / 2)}</span><span>${fmtYear(tlMin + tlSpan)}</span></div>
${rel.length ? `<div class="tl-evline">${rel.filter(ev => isFinite(ev.year)).slice(0, 5).map(ev => `<b class="tl-ev" style="left:${(100 * (ev.year - tlMin) / tlSpan).toFixed(1)}%" data-ev-year="${ev.year}" title="${String(ev.text || "").replace(/"/g, "&quot;")}"></b>`).join("")}</div>` : ""}
</div>` : ""}
${rel.length ? `<h3 class="lore-sub">${L("关联史事","Related events")}</h3><ul class="lore-list">${rel.slice(0, 4).map(ev => `<li><b>${fmtYear(ev.year)}</b>${en ? (LANG === "hi" ? (ev.text_hi || ev.text_en || ev.text) : (ev.text_en || ev.text)) : ev.text}<i>${en ? (LANG === "hi" ? (siteHi(ev.site) || dv(ev.site_en || "") || ev.site || "") : (siteEn(ev.site) || ev.site_en || ev.site || "")) : (ev.site || "")}</i></li>`).join("")}</ul>` : ""}
${townMates.length ? `<h3 class="lore-sub">${L("同城之人","Others in this town")}<span class="lore-count">${townMates.length}</span></h3>
<div class="lore-chips">${townMates.slice(0, TOWN_MORE ? 36 : 12).map(pp => `<button type="button" class="lore-chip" data-lore-peer="${pp.zh}">${en ? (LANG === "hi" ? personHi(pp.zh, pp.en) : (pp.en || pp.zh)) : pp.zh}${pp.role && !String(pp.zh).includes(pp.role) ? `<i>${LANG === "hi" ? (ROLE_HI[pp.role] || "") : pp.role}</i>` : ""}</button>`).join("")}${townMates.length > (TOWN_MORE ? 36 : 12) ? `<button type="button" class="lore-chip lore-more" data-lore-more="1">${en ? (LANG === "hi" ? `और ${townMates.length - (TOWN_MORE ? 36 : 12)} लोग` : `+${townMates.length - (TOWN_MORE ? 36 : 12)} more`) : `还有 ${townMates.length - (TOWN_MORE ? 36 : 12)} 人`}</button>` : ""}</div>
${gazHit ? `<div class="lore-acts"><button type="button" data-lore-place="${o.site}">${L("打开此城志","Open the town record")}</button></div>` : ""}` : ""}
${peers.length ? `<h3 class="lore-sub">${L("同代人物","Contemporaries")}</h3><div class="lore-chips">${peers.map(pp => `<button type="button" class="lore-chip" data-lore-peer="${pp.zh}">${en ? (pp.en || pp.zh) : pp.zh}</button>`).join("")}</div>` : ""}
<div class="lore-acts">
<button type="button" data-lore-year="${o.y ? o.y[0] : ""}">${L("跳到这一年","Go to this year")}</button>
${gazHit ? `<button type="button" data-lore-place="${gazHit.zh}">${L("地名志","Place note")}</button>` : ""}
</div>`;
} else if (kind === "polity") {
const m = (DATA.polity_meta || {})[o.id] || {};
const pn = POLNOTES[o.id] || {};
h = `<div class="lore-kicker">${L("政权志","Polity")}</div>
<h2>${en ? (LANG === "hi" ? (sName(m.zh || o.zh, m.en || o.en) || dvName(m.en || o.en, m.zh || o.zh)) : (m.en || o.en)) : (m.zh || o.zh)}</h2>
<div class="lore-meta">${m.cap ? (en ? m.capEn : m.cap) + " · " : ""}${pn.from != null ? fmtSpan(pn.from, pn.to) : ""}</div>
<p class="lore-lead">${en ? (LANG === "hi" ? (pn.note_hi || pn.note_en || "") : (pn.note_en || "")) : (pn.note || "")}</p>` +
((pn.more && pn.more.length) ? `<dl class="pol-sect">${pn.more.map(x => `<dt>${en ? x.en : x.zh}</dt><dd>${en ? (LANG === "hi" ? (x.text_hi || x.text_en || x.text) : (x.text_en || x.text)) : x.text}</dd>`).join("")}</dl>` : "");
const tr = (POLTRACK[o.id] && POLTRACK[o.id].rows) || [];
if (tr.length > 1) {
const first = tr[0], last = tr[tr.length - 1];
const peak = tr.slice().sort((a, b) => b.pct - a.pct)[0];
h += `<h3 class="lore-sub">${L("政权沿革","Through the frames")}<span class="lore-count">${tr.length}</span></h3>
<p class="lore-lead">${en
? `On the map in ${tr.length} frames, ${fmtYear(first.y)} to ${fmtYear(last.y)}; widest at ${fmtYear(peak.y)}, ${peak.pct}% of the coloured area.`
: `在本图 ${tr.length} 帧中出现，${fmtYear(first.y)} 至 ${fmtYear(last.y)}；${fmtYear(peak.y)} 时最盛，占着色面积 ${peak.pct}%。`}</p>
<ol class="lore-trail pol-track">${tr.map(r => `<li>
<b>${fmtYear(r.y)}</b>
<span class="tr-body"><em>${r.pct}%</em>${r.cap ? (en ? (r.capEn || r.cap) : r.cap) : ""}</span>
<button type="button" class="tk-go" data-lore-frame="${r.fid}">${L("看这一帧","frame")}</button>
</li>`).join("")}</ol>`;
}
const sn = snapCache.get(curFrame);
const others = sn ? (sn.polities || []).filter(q => q.id !== o.id && POLNOTES[q.id]).slice(0, 8) : [];
if (others.length) {
h += `<h3 class="lore-sub">${L("同帧诸政权","Powers of the same frame")}</h3>
<div class="lore-chips">${others.map(q => `<button type="button" class="lore-chip" data-lore-polity="${q.id}">${en ? (q.en || q.zh) : q.zh}</button>`).join("")}</div>`;
}
const pcur = sn && (sn.polities || []).find(q => q.id === o.id);
if (pcur && pcur.geom) {
const towns = [];
Object.keys(SITECOORD).forEach(nm => {
const ll = SITECOORD[nm];
if (ll && isFinite(ll[0]) && pointInGeom(ll[0], ll[1], pcur.geom)) towns.push(nm);
});
if (towns.length) {
const set = new Set(towns);
const cst = (typeof stageOfFrame === "function" ? stageOfFrame(curFrame) : null) || null;
const y0 = cst ? cst.from : -9e9, y1 = cst ? cst.to : 9e9;
let total = 0; const named = []; const roleCnt = new Map(); const townCnt = new Map(); const townSpan = new Map(); const townEra = new Map();
for (let i = 0; i < PERSONS.length; i++) {
const pp = PERSONS[i];
if (!pp || !set.has(pp.site)) continue;
if (pp.y && (pp.y[1] < y0 || pp.y[0] > y1)) continue;
total++;
const rk = pp.role || "";
if (rk) roleCnt.set(rk, (roleCnt.get(rk) || 0) + 1);
townCnt.set(pp.site, (townCnt.get(pp.site) || 0) + 1);
if (pp.y) {
const sp = townSpan.get(pp.site) || [pp.y[0], pp.y[1]];
townSpan.set(pp.site, [Math.min(sp[0], pp.y[0]), Math.max(sp[1], pp.y[1])]);
const midY = (pp.y[0] + pp.y[1]) / 2;
const stg = (DATA.stages || []).find(q => midY >= q.from && midY <= q.to);
if (stg) {
let em = townEra.get(pp.site);
if (!em) { em = {}; townEra.set(pp.site, em); }
em[stg.id] = (em[stg.id] || 0) + 1;
}
}
if (!pp.anon && (pp.en || pp.zh) && named.length < 40) named.push(pp);
}
named.sort((a, b) => (b.y && b.y[1] || -9e9) - (a.y && a.y[1] || -9e9));
POL_CTX = { pid: o.id, towns: set, y0, y1, o };
const pending = !total && PERSONS.length < 1000;
h += `<h3 class="lore-sub">${L("境内之人","People inside this realm")}<span class="lore-count">${pending ? "…" : total.toLocaleString()}</span></h3>
<p class="lore-lead">${pending ? (LANG === "hi" ? "नामावली अभी लद रही है; क्षण भर में स्वयं भर जाएगी।" : (en ? "The roster is still loading; it fills in by itself in a moment." : "名录尚在载入，稍候自动补齐。")) : LANG === "hi"
? `${fmtYear((sn && sn.year) || 0)} के इस राज्य में ${numHi(towns.length)} नगर दर्ज हैं; उनमें ${numHi(total)} व्यक्ति रहते हैं।`
: (en ? `At ${fmtYear((sn && sn.year) || 0)} this realm holds ${towns.length} recorded towns; ${total.toLocaleString()} persons in the roster live in them.`
: `此帧疆域含 ${towns.length} 座有记录的城，名录中住在其间的有 ${total.toLocaleString()} 人。`)}</p>
${(() => {
const roles = [...roleCnt.entries()].sort((a, b) => b[1] - a[1]).slice(0, 8);
if (!roles.length) return "";
const mx = roles[0][1] || 1;
return `<div class="pol-roles">${roles.map(([rk, n]) => `<button type="button" class="pol-role" data-pol-role="${rk.replace(/"/g, "&quot;")}">
<span class="pr-nm">${LANG === "hi" ? (ROLE_HI[rk] || "") : (LANG === "en" ? rk : rk)}</span>
<span class="pr-bar"><i style="width:${(100 * n / mx).toFixed(1)}%"></i></span>
<em>${n.toLocaleString()}</em>
</button>`).join("")}</div>`;
})()}
${named.length ? `<div class="lore-chips">${named.slice(0, 10).map(pp => `<button type="button" class="lore-chip" data-lore-peer="${pp.zh}">${en ? (LANG === "hi" ? personHi(pp.zh, pp.en) : (pp.en || pp.zh)) : pp.zh}${pp.role && !String(pp.zh).includes(pp.role) ? `<i>${LANG === "hi" ? (ROLE_HI[pp.role] || "") : pp.role}</i>` : ""}</button>`).join("")}</div>` : ""}
<div class="lore-acts"><button type="button" data-pol-cmp="${o.id}">${L("与他国对比","Compare")}</button>${named.length ? `<button type="button" data-pol-people="${o.id}">${L("看全部有名者","All named here")}</button>` : ""}</div>
${(() => {
const tl = [...townCnt.entries()].sort((a, b) => b[1] - a[1]);
if (!tl.length) return "";
const bySpan = TOWN_SORT === "span";
const spanOf = nm => { const sp = townSpan.get(nm); return sp ? sp[1] - sp[0] : 0; };
if (bySpan) tl.sort((a, b) => spanOf(b[0]) - spanOf(a[0]) || b[1] - a[1]);
const tmx = bySpan ? Math.max(1, spanOf(tl[0][0])) : (tl[0][1] || 1);
return `<h3 class="lore-sub">${L("境内城址","Towns in this realm")}<span class="lore-count">${tl.length}</span>
<span class="tsort"><button type="button" class="${bySpan ? "" : "is-on"}" data-town-sort="n">${LANG === "hi" ? "जन" : (L("人数","People"))}</button><button type="button" class="${bySpan ? "is-on" : ""}" data-town-sort="span">${LANG === "hi" ? "काल" : (L("延续","Span"))}</button></span></h3>
<div class="pol-towns">${tl.slice(0, 10).map(([nm2, n2]) => `<button type="button" class="pol-town" data-pol-town="${nm2}">
<span class="pt-nm">${LANG === "hi" ? (siteHi(nm2) || dv(nm2)) : (LANG === "en" ? (siteEn(nm2) || nm2) : nm2)}</span>
${bySpan ? (() => {
const em = townEra.get(nm2) || {};
const maxE = Math.max(1, ...Object.values(em));
const stgs = DATA.stages || [];
return `<span class="pt-bar is-era">${stgs.map(st => {
const c = em[st.id] || 0;
const l = 100 * (st.from + 3300) / 5247, w = Math.max(0.6, 100 * (st.to - st.from) / 5247);
const op = c ? (0.28 + 0.62 * (c / maxE)).toFixed(2) : 0;
return `<i style="left:${l.toFixed(1)}%;width:${w.toFixed(1)}%;background:${c ? "#8a6a3f" : "transparent"};opacity:${op}" title="${st.zh} · ${c}"></i>`;
}).join("")}</span>`;
})() : `<span class="pt-bar"><i style="width:${(100 * n2 / tmx).toFixed(1)}%"></i></span>`}
<em>${bySpan ? (spanOf(nm2) ? numHi(spanOf(nm2)) + (LANG === "hi" ? " व" : "y") : "—") : n2.toLocaleString()}</em>
</button>`).join("")}</div>
${tl.length > 10 ? `<p class="lore-more2">${LANG === "hi" ? `और ${numHi(tl.length - 10)} नगर` : (en ? `+${tl.length - 10} more towns` : `还有 ${tl.length - 10} 座城`)}</p>` : ""}`;
})()}`;
}
}
} else if (kind === "polcmp") {
const aId = (o && o.a) || "", bId = (o && o.b) || "";
const A = polStats(aId), B = bId ? polStats(bId) : null;
const hiNm = q => {
if (!q || !q.pol) return "";
const cands = [q.pol.en, q.pol.zh].filter(Boolean);
for (const c of cands) { const r = dv(c); if (r && !/[A-Za-z]/.test(r) && /[\u0900-\u097f]/.test(r)) return r; }
return "";
};
const nmOf = q => q ? (LANG === "hi" ? (hiNm(q) || q.pol.en || q.pol.zh) : (LANG === "en" ? (q.pol.en || q.pol.zh) : q.pol.zh)) : "—";
const row = (lab, va, vb, na, nb, mx) => `<div class="pcmp-row"><span class="pc-l">${lab}</span>
<span class="pc-a">${va}<i style="width:${(100 * (na || 0) / Math.max(1, mx)).toFixed(1)}%"></i></span>
<span class="pc-b">${vb}<i style="width:${(100 * (nb || 0) / Math.max(1, mx)).toFixed(1)}%"></i></span></div>`;
const rmax = Math.max(1, (A && A.roles[0] ? A.roles[0][1] : 1), (B && B.roles[0] ? B.roles[0][1] : 1));
const tmax = Math.max(1, A ? A.towns.length : 1, B ? B.towns.length : 1);
const pmax = Math.max(1, A ? A.total : 1, B ? B.total : 1);
h = `<div class="lore-kicker">${LANG === "hi" ? "तुलना" : (LANG === "en" ? "Compare" : "并比")}</div>
<h2><span class="pc-nm">${nmOf(A)}</span><span class="pc-vs">/</span><span class="pc-nm">${nmOf(B)}</span></h2>
<div class="lore-meta">${fmtYear((snapCache.get(curFrame) || {}).year || 0)}</div>
<div class="pcmp-head"><span></span><b>${nmOf(A)}</b><b>${nmOf(B)}</b></div>
${row(LANG === "hi" ? "नगर" : (LANG === "en" ? "Towns" : "城址"), A ? A.towns.length : "—", B ? B.towns.length : "—", A ? A.towns.length : 0, B ? B.towns.length : 0, tmax)}
${row(LANG === "hi" ? "जनसंख्या" : (LANG === "en" ? "People" : "人口"), A ? A.total.toLocaleString() : "—", B ? B.total.toLocaleString() : "—", A ? A.total : 0, B ? B.total : 0, pmax)}
${(() => {
const rs = [];
const push = (q, key) => { if (!q) return; q.roles.slice(0, 5).forEach(([r, n]) => { if (!rs.find(x => x.r === r)) rs.push({ r }); }); };
push(A); push(B);
return rs.slice(0, 6).map(({ r }) => {
const na = A ? (A.roles.find(x => x[0] === r) || [0, 0])[1] : 0;
const nb = B ? (B.roles.find(x => x[0] === r) || [0, 0])[1] : 0;
return `<div class="pcmp-row is-role"><span class="pc-l">${LANG === "hi" ? (ROLE_HI[r] || "") : r}</span><span class="pc-a">${na || "—"}<i style="width:${(100 * na / rmax).toFixed(1)}%"></i></span><span class="pc-b">${nb || "—"}<i style="width:${(100 * nb / rmax).toFixed(1)}%"></i></span></div>`;
}).join("");
})()}
<p class="lore-lead">${LANG === "hi" ? `${nmOf(A)} में ${numHi(A ? A.towns.length : 0)} नगर तथा ${numHi(A ? A.total : 0)} व्यक्ति; ${nmOf(B)} में ${numHi(B ? B.towns.length : 0)} नगर तथा ${numHi(B ? B.total : 0)} व्यक्ति।` : (LANG === "en" ? `${nmOf(A)}: ${A ? A.towns.length : 0} towns, ${(A ? A.total : 0).toLocaleString()} people. ${nmOf(B)}: ${B ? B.towns.length : 0} towns, ${(B ? B.total : 0).toLocaleString()} people.` : `${nmOf(A)} ${A ? A.towns.length : 0} 城 ${(A ? A.total : 0).toLocaleString()} 人，${nmOf(B)} ${B ? B.towns.length : 0} 城 ${(B ? B.total : 0).toLocaleString()} 人。`)}</p>
<div class="lore-acts"><button type="button" data-pol-cmp="${aId}">${LANG === "hi" ? "दूसरा पक्ष चुनें" : (LANG === "en" ? "Pick other side" : "换一个对手")}</button></div>`;
} else if (kind === "regionx") {
const key = o || "";
const segs = (REGTRACK[key] || []).filter(x => x && x.frames && x.frames.length);
const rf = (REGIONS.features || []).find(f => f.properties.key === key);
const rp = (rf && rf.properties) || {};
const owned = segs.filter(x => x.pid);
const names = [];
owned.forEach(x => { if (!names.includes(x.zh)) names.push(x.zh); });
const longest = owned.slice().sort((a, b) => (b.to - b.from) - (a.to - a.from))[0];
const first = owned[0] || segs[0], last = owned[owned.length - 1] || segs[segs.length - 1];
h = `<div class="lore-kicker">${L("区域沿革","Region through time")}</div>
<h2>${en ? (LANG === "hi" ? (sName(rp.zh || key, rp.en || key) || dvName(rp.en || key, rp.zh || key)) : (rp.en || key)) : (rp.zh || key)}</h2>
<div class="lore-meta">${segs.length} ${L("段","segments")} · ${names.length} ${L("个主人","rulers")}${first ? " · " + fmtYear(first.from) + " — " + fmtYear(last.to) : ""}</div>
<p class="lore-lead">${en
? `Coloured differently in ${segs.length} frames; ${names.length} powers in all.${longest ? ` The longest run belongs to ${longest.en || longest.zh}, ${fmtYear(longest.from)} to ${fmtYear(longest.to)}.` : ""}`
: `此区在图上 ${segs.length} 帧各有其主，先后属 ${names.length} 个势力。${longest ? `最久的一段属${longest.zh}，${fmtYear(longest.from)} 至 ${fmtYear(longest.to)}。` : ""}`}</p>
${(REGPOEMS[key] ? `<p class="lore-regpoem">${en ? (LANG === "hi" ? (REGPOEMS[key].hi || REGPOEMS[key].en) : REGPOEMS[key].en) : REGPOEMS[key].zh}</p>` : "")}
<ul class="lore-track">${segs.map(x => `<li>
<b>${fmtYear(x.from)}${x.to !== x.from ? " — " + fmtYear(x.to) : ""}</b>
<span class="tk-owner">${x.pid ? (en ? (x.en || x.zh) : x.zh) : (L("图上无主色","no colour"))}</span>
${x.pid && x.cap ? `<em>${en ? (x.capEn || x.cap) : x.cap}</em>` : ""}
<button type="button" class="tk-go" data-lore-frame="${x.frames[x.frames.length - 1]}">${L("看这一帧","this frame")}</button>
</li>`).join("")}</ul>
<p class="lore-lead" style="color:var(--text-muted);font-size:11.4px">${en
? "Ownership follows the colouring of this atlas, not a settled verdict; a gap means the frame leaves the region uncoloured, or it belonged to a power this atlas does not map. Overlaps under fifteen per cent are ignored."
: "归属只据本图着色，不作史学定论；「图上无主色」表示该帧此区未着色，或属本图未列的势力。重叠不足本区一成半者不计。"}</p>`;
} else if (kind === "templex") {
const q = o;
h = `<div class="lore-kicker">${L("寺塔","Temple")}${eraOfSite(q) ? " · " + eraOfSite(q) : ""}</div>
<h2>${en ? (LANG === "hi" ? (sName(q.zh, q.en) || dvName(q.en, q.zh)) : q.en) : q.zh}</h2>
<div class="lore-meta">${fmtSpan(q.from, q.to)}</div>
<p class="lore-lead">${(LANG === "zh" ? q.note : LANG === "hi" ? (q.note_hi || q.note_en || q.note) : (q.note_en || q.note))}</p>
<button type="button" class="tr-site" data-lore-go="${q.lon},${q.lat}">${L("在地图上定位","Locate on map")}</button>`;
} else if (kind === "templelist") {
h = `<div class="lore-kicker">${L("寺塔志","Temples & stupas")}</div>
<h2>${L("砖石所存","Stone, brick and the long decay")}</h2>
<div class="lore-meta">${sKind(TEMPLES.length + " 处，自桑奇至康提", TEMPLES.length + " shrines, from Sanchi to Kandy", numHi(TEMPLES.length) + " तीर्थ, सांची से कंदी तक")}</div>
<p class="lore-lead">${L("塔是土丘，庙是山形，清真寺是院落。印度宗教存下来的，多半是重得让毁它的人也搬不动的那一部分。","A stupa is a mound, a temple is a mountain, a mosque is a courtyard. What survives of Indian religion is mostly what was heavy enough to outlast the men who sacked it.")}</p>
<ul class="lore-list lore-passes">${TEMPLES.slice().sort((a, b) => a.from - b.from).map(q => `<li>
<b>${sName(q.zh, q.en)}</b><em>${q.from != null ? fmtSpan(q.from, q.to) + " · " : ""}${eraOfSite(q)}</em>
<span class="ps-note">${(LANG === "zh" ? q.note : LANG === "hi" ? (q.note_hi || q.note_en || q.note) : (q.note_en || q.note))}</span>
<button type="button" class="tr-site" data-lore-go="${q.lon},${q.lat}">${L("定位","Locate")}</button>
</li>`).join("")}</ul>`;
} else if (kind === "fortx") {
const q = o;
h = `<div class="lore-kicker">${L("城堡","Fort")}${eraOfSite(q) ? " · " + eraOfSite(q) : ""}</div>
<h2>${en ? (LANG === "hi" ? (sName(q.zh, q.en) || dvName(q.en, q.zh)) : q.en) : q.zh}</h2>
<div class="lore-meta">${fmtSpan(q.from, q.to)}</div>
<p class="lore-lead">${(LANG === "zh" ? q.note : LANG === "hi" ? (q.note_hi || q.note_en || q.note) : (q.note_en || q.note))}</p>
<button type="button" class="tr-site" data-lore-go="${q.lon},${q.lat}">${L("在地图上定位","Locate on map")}</button>`;
} else if (kind === "fortlist") {
h = `<div class="lore-kicker">${L("城堡志","Forts")}</div>
<h2>${L("据险者","Where the plateau ends")}</h2>
<div class="lore-meta">${sKind(FORTS.length + " 座，自奇托尔至拉合尔", FORTS.length + " strongholds, from Chittor to Lahore", numHi(FORTS.length) + " दुर्ग, चित्तौड़ से लाहौर तक")}</div>
<p class="lore-lead">${L("这些堡几乎都压在高原断口或山口上。墙是后话，位置先定了仗怎么打。","Almost every fort on this list sits where a plateau breaks or a pass opens. The wall is secondary; the site chose the war.")}</p>
<ul class="lore-list lore-passes">${FORTS.slice().sort((a, b) => a.from - b.from).map(q => `<li>
<b>${sName(q.zh, q.en)}</b><em>${q.from != null ? fmtSpan(q.from, q.to) + " · " : ""}${eraOfSite(q)}</em>
<span class="ps-note">${(LANG === "zh" ? q.note : LANG === "hi" ? (q.note_hi || q.note_en || q.note) : (q.note_en || q.note))}</span>
<button type="button" class="tr-site" data-lore-go="${q.lon},${q.lat}">${L("定位","Locate")}</button>
</li>`).join("")}</ul>`;
} else if (kind === "portx") {
const q = o;
h = `<div class="lore-kicker">${L("海港","Port")}</div>
<h2>${en ? (LANG === "hi" ? (sName(q.zh, q.en) || dvName(q.en, q.zh)) : q.en) : q.zh}</h2>
<div class="lore-meta">${fmtSpan(q.from, q.to)}${eraOfSite(q) ? " · " + eraOfSite(q) : ""}</div>
<p class="lore-lead">${(LANG === "zh" ? q.note : LANG === "hi" ? (q.note_hi || q.note_en || q.note) : (q.note_en || q.note))}</p>
<button type="button" class="tr-site" data-lore-go="${q.lon},${q.lat}">${L("在地图上定位","Locate on map")}</button>`;
} else if (kind === "portlist") {
h = `<div class="lore-kicker">${L("海港志","Ports")}</div>
<h2>${L("向海之门","The doors to the sea")}</h2>
<div class="lore-meta">${sKind(PORTS.length + " 处港口，自罗塔尔至图蒂科林", PORTS.length + " harbours, from Lothal to Tuticorin", numHi(PORTS.length) + " बंदरगाह, लोथल से तूतीकोरिन तक")}</div>
<p class="lore-lead">${L("罗马在穆吉里斯付胡椒的钱，中国在卡利卡特来买，公司由胡格利取孟加拉。图上每一次易主，最先动的都是码头。","Rome paid for pepper at Muziris, China came for it at Calicut, and the Company took Bengal through Hughli. Every change of power on this map shows first at a quay.")}</p>
<ul class="lore-list lore-passes">${PORTS.slice().sort((a, b) => a.from - b.from).map(q => `<li>
<b>${sName(q.zh, q.en)}</b><em>${q.from != null ? fmtSpan(q.from, q.to) + " · " : ""}${eraOfSite(q)}</em>
<span class="ps-note">${(LANG === "zh" ? q.note : LANG === "hi" ? (q.note_hi || q.note_en || q.note) : (q.note_en || q.note))}</span>
<button type="button" class="tr-site" data-lore-go="${q.lon},${q.lat}">${L("定位","Locate")}</button>
</li>`).join("")}</ul>`;
} else if (kind === "battlex") {
const q = o;
h = `<div class="lore-kicker">${L("战役","Battle")} · ${fmtYear(q.y)}</div>
<h2>${battleName(q)}</h2>
<div class="lore-meta">${sidesOf(q)}${q.site ? " · " + siteLabel(q.site, "") : ""}</div>
<p class="lore-lead">${(LANG === "zh" ? q.note : LANG === "hi" ? (q.note_hi || q.note_en || q.note) : (q.note_en || q.note))}</p>
<button type="button" class="tr-site" data-lore-go="${q.lon},${q.lat}">${L("在地图上定位","Locate on map")}</button>`;
} else if (kind === "battlelist") {
h = `<div class="lore-kicker">${L("战役志","Battles")}</div>
<h2>${L("改图之阵","Twenty fields that moved the map")}</h2>
<div class="lore-meta">${LANG === "hi" ? numHi(BATTLES.length) + " युद्ध, ४८४ ई.पू. से १८५८ तक" : LANG === "en" ? BATTLES.length + " engagements, 484 BCE to 1858" : BATTLES.length + " 役，自前 484 年至 1858 年"}</div>
<p class="lore-lead">${L("这些仗少有靠人多取胜的。炮、马、河水、一座守住的桥、正午时的一次倒戈，才是分晓；本图的着色，就是跟着它们改的。","Few of these were decided by numbers. Guns, horses, river water, a bridge held or a defection at noon did the work; the colouring of this atlas changes where they did.")}</p>
<ul class="lore-list lore-passes">${BATTLES.slice().sort((a, b) => a.y - b.y).map(q => `<li>
<b>${fmtYear(q.y)} · ${battleName(q)}</b>${sidesOf(q) ? `<em>${sidesOf(q)}</em>` : ""}
<span class="ps-note">${(LANG === "zh" ? q.note : LANG === "hi" ? (q.note_hi || q.note_en || q.note) : (q.note_en || q.note))}</span>
<button type="button" class="tr-site" data-lore-go="${q.lon},${q.lat}">${L("定位","Locate")}</button>
</li>`).join("")}</ul>`;
} else if (kind === "passx") {
const p2 = o;
h = `<div class="lore-kicker">${L("关隘","Pass")}</div>
<h2>${sName(p2.zh, p2.en, p2.hi)}</h2>
<div class="lore-meta">${passAlt(p2.alt)} ${sKind("米","m","मी")}${p2.era ? " · " + passEraText(p2.era) : ""}</div>
${passEnds(p2)}
<p class="lore-lead">${(LANG === "zh" ? p2.note : LANG === "hi" ? (p2.note_hi || p2.note_en || p2.note) : (p2.note_en || p2.note))}</p>
<button type="button" class="tr-site" data-lore-go="${p2.lon},${p2.lat}">${L("在地图上定位","Locate on map")}</button>
<button type="button" class="tr-site tr-more" data-open-lore="passlist">${L3("看全部 " + PASSES.length + " 处关隘","All " + PASSES.length + " passes","सभी " + numHi(PASSES.length) + " दर्रे देखें")}</button>`;
} else if (kind === "poemx") {
const q = o;
const hiBy = LANG === "hi" ? poemByHi(q.by) : "";
const hiMeta = LANG === "hi" ? [poemLangHi(q.lang), poemWhenHi(q.when)].filter(Boolean).join(" · ") : "";
h = `<div class="lore-kicker">${L("诗文","Poetry")}</div>
<h2>${LANG === "hi" ? (hiBy || L("诗选","Selected verse")) : (en ? q.en : q.zh)}</h2>
<div class="lore-meta">${LANG === "hi" ? hiMeta : q.by + " · " + q.when}</div>
<p class="lore-lead pm-orig" style="font-style:italic">${q.orig}</p>
<p class="lore-lead" style="white-space:pre-line">${en ? (LANG === "hi" ? (q.text_hi || q.text_en) : q.text_en) : q.text}</p>
${en ? "" : `<p class="lore-lead" style="color:var(--text-muted);font-size:11.6px">${q.note}</p>`}`;
} else if (kind === "routelist") {
h = `<div class="lore-kicker">${L("驿路志","Roads")}</div>
<h2>${L("十四条路，把这幅图连起来","Fourteen roads that made the map")}</h2>
<div class="lore-meta">${L3(ROUTES.length + " 条，自北方大道至阿萨姆茶马道", ROUTES.length + " routes, from the Uttarapatha to the Assam road", numHi(ROUTES.length) + " मार्ग, उत्तरपथ से असम के चाय-मार्ग तक")}</div>
<p class="lore-lead">${L("印度不是一条路，而是许多条：沿河两条干道，穿山几处隘口，沿海一条随季风走的航线。军队与香客走的是同一条道，一场雪可以把一条路封半年。","India is not one road but many: two trunk lines along the rivers, passes through the mountains, and a coasting route that took a month to a monsoon. Armies and pilgrims took the same road; a snowfall could close it for half a year.")}</p>
<ul class="lore-list lore-passes">${ROUTES.map(r => `<li>
<b>${LANG === "hi" ? (sName(r.zh, r.en) || dvName(r.en, r.zh) || r.zh) : (en ? r.en : r.zh)}</b><em>${siteLabel(r.a, "")} — ${siteLabel(r.b, "")} · ${r.km.toLocaleString()} ${L("公里","km")}</em>
<span class="ps-note">${(LANG === "zh" ? r.note : LANG === "hi" ? (r.note_hi || r.note_en || r.note) : (r.note_en || r.note))}</span>
<button type="button" class="tr-site" data-lore-go="${r.lon},${r.lat}">${L("定位","Locate")}</button>
</li>`).join("")}</ul>`;
} else if (kind === "routex") {
const r = o;
h = `<div class="lore-kicker">${L("驿路","Road")}</div>
<h2>${en ? (LANG === "hi" ? (sName(r.zh, r.en) || dvName(r.en, r.zh)) : r.en) : r.zh}</h2>
<div class="lore-meta">${siteLabel(r.a, "")} — ${siteLabel(r.b, "")} · ${r.km.toLocaleString()} ${L("公里","km")}</div>
<p class="lore-lead">${(LANG === "zh" ? r.note : LANG === "hi" ? (r.note_hi || r.note_en || r.note) : (r.note_en || r.note))}</p>
<button type="button" class="tr-site" data-lore-go="${r.lon},${r.lat}">${L("在地图上定位","Locate on map")}</button>`;
} else if (kind === "revoltlist") {
h = `<div class="lore-kicker">${L("民变志","Uprisings")}</div>
<h2>${L3("乡野动过十二次","Twelve times the countryside moved","देहात सौ से अधिक बार उठा")}</h2>
<div class="lore-meta">${L3(REVOLTS.length + " 起，自一七六〇至一九四六", REVOLTS.length + " risings, 1760 to 1946", numHi(REVOLTS.length) + " विद्रोह, १७६० से १९४६ तक")}</div>
<p class="lore-lead">${L("不是王朝的战争，而是佃农、林民与士兵的动作：为租、为林权、为债、为饷。多数被压下去，有几起改了一条法，两起动摇了政府。","Not the wars of kings but the movements of tenants, forest peoples and sepoys: rent, forest rights, debt and pay. Most were put down; several changed a law, and two shook a government.")}</p>
<ul class="lore-list lore-passes">${REVOLTS.map(v => `<li>
<b>${revName(v)}</b><em>${fmtSpan(v.y0, v.y1)}${v.place ? " · " + siteLabel(v.place, "") : ""}</em>
<span class="ps-note">${(LANG === "zh" ? v.note : LANG === "hi" ? (v.note_hi || v.note_en || v.note) : (v.note_en || v.note))}</span>
<span class="ps-note" style="color:#8a6a44">${LANG === "hi" ? "परिणाम: " + revOut(v) : (en ? "Outcome: " + revOut(v) : "结局：" + revOut(v))}</span>
<button type="button" class="tr-site" data-lore-go="${v.lon},${v.lat}">${L("定位","Locate")}</button>
</li>`).join("")}</ul>`;
} else if (kind === "revoltx") {
const v = o;
h = `<div class="lore-kicker">${L("民变","Uprising")}</div>
<h2>${revName(v)}</h2>
<div class="lore-meta">${fmtSpan(v.y0, v.y1)}${v.place ? " · " + siteLabel(v.place, "") : ""}</div>
<p class="lore-lead">${(LANG === "zh" ? v.note : LANG === "hi" ? (v.note_hi || v.note_en || v.note) : (v.note_en || v.note))}</p>
<p class="lore-lead lore-note">${LANG === "hi" ? "परिणाम: " + revOut(v) : (en ? "Outcome: " + revOut(v) : "结局：" + revOut(v))}</p>
<button type="button" class="tr-site" data-lore-go="${v.lon},${v.lat}">${L("在地图上定位","Locate on map")}</button>`;
} else if (kind === "passlist") {
h = `<div class="lore-kicker">${L3("关隘志","Mountain passes","दर्रे")}</div>
<h2>${L3("出入之门","The gates of the subcontinent","उपमहाद्वीप के द्वार")}</h2>
<div class="lore-meta">${L3(PASSES.length + " 处山口，自兴都库什至西高止", PASSES.length + " passes, from the Hindu Kush to the Western Ghats", numHi(PASSES.length) + " दर्रे, हिंदुकुश से पश्चिमी घाट तक")}</div>
<p class="lore-lead">${L3("印度三面为山所围，只在几处裂口可通。军队、香客、马匹与盐，走的都是这同一批门；谁守住山口，谁就守住了路。","India is walled by mountains and opened by a handful of gaps. Armies, pilgrims, horses and salt all moved through the same few doors, and whoever held them held the road.","भारत तीन ओर से पर्वतों से घिरा है, केवल कुछ दर्रों से खुलता है। सेनाएँ, तीर्थयात्री, घोड़े और नमक सब इन्हीं दरवाज़ों से गुज़रे; जो दर्रों पर काबू रखता था, मार्ग उसी का था।")}</p>
<ul class="lore-list lore-passes">${passGroups()}</ul>`;
} else if (kind === "poemlist") {
const langs = [...new Set(POEMS.map(q => q.lang))];
h = `<div class="lore-kicker">${L("诗文 · 选读","Poetry & scripture")}</div>
<h2>${L3("自吠陀至一九四七年的午夜","From the Rigveda to the midnight of 1947","ऋग्वेद से १९४७ की आधी रात तक")}</h2>
<div class="lore-meta">${sKind(POEMS.length + " 段，凡 " + langs.length + " 种语言", POEMS.length + " passages in " + langs.length + " tongues", numHi(POEMS.length) + " पद्य, " + numHi(langs.length) + " भाषाओं में")}</div>
<div class="pm-filter"><button type="button" class="pm-chip on" data-lang="*">${L("全部","All")} ${LANG === "hi" ? numHi(POEMS.length) : POEMS.length}</button>${langs.map(l => `<button type="button" class="pm-chip" data-lang="${l}">${LANG === "hi" ? (poemLangHi(l) || l) : l} ${LANG === "hi" ? numHi(POEMS.filter(q => q.lang === l).length) : POEMS.filter(q => q.lang === l).length}</button>`).join("")}</div>
<ul class="lore-list lore-poems">${POEMS.map((q, i) => `<li data-lang="${q.lang}">
<b>${LANG === "hi" ? numHi(i + 1) : (i + 1)}. ${LANG === "hi" ? (poemByHi(q.by) || L("诗选","Selected verse")) : (en ? q.en : q.zh)}</b>
<em>${LANG === "hi" ? [poemLangHi(q.lang), poemWhenHi(q.when)].filter(Boolean).join(" · ") : q.by + " · " + q.when}</em>
<span class="pm-orig">${q.orig}</span>
<span class="pm-text">${en ? (LANG === "hi" ? (q.text_hi || q.text_en) : q.text_en) : q.text}</span>
<span class="pm-note">${en ? "" : q.note}</span>
</li>`).join("")}</ul>`;
} else if (kind === "quotelist") {
const en2 = en;
const rows = o.list.slice().sort((a, b) => a.y - b.y);
h = `<div class="lore-kicker">${en2 ? "Passages" : "文献"} · ${en2 ? "" : "对读"}</div>
<h2>${en2 ? (o.st.en || o.st.zh) : o.st.zh}</h2>
<div class="lore-meta">${fmtSpan(o.st.from, o.st.to)} · ${rows.length} ${en2 ? "passages" : "条"}</div>
<p class="lore-lead">${en2
? "The same age read from its own books: the passage on the left, the reading on the right. Click a line to go to its year."
: "同一断代，从它自己的书里读：左为文献引文，右为按语。点一行跳到那一年。"}</p>
<ul class="lore-src">${rows.map(qq => `<li data-src-year="${qq.y}">
<div class="sr-y">${fmtYear(qq.y)}</div>
<div class="sr-q">${en2 ? (LANG === "hi" ? (qq.hi || qq.en || qq.zh) : (qq.en || qq.zh)) : qq.zh}</div>
<div class="sr-n">${qq.note ? (en2 ? (qq.note_en || "") : qq.note) : ""}</div>
<em class="sr-src">${LANG === "hi" ? srcHi(qq.src) : qq.src}</em>
</li>`).join("")}</ul>`;
} else if (kind === "place") {
const townAll = PERSONS.filter(x => x.site === o.zh);
const stNow = (DATA.stages || []).find(s => s.from != null && focusYear >= s.from && focusYear <= s.to);
const townIn = stNow ? townAll.filter(x => x.s === stNow.id) : townAll;
const townNear = (townIn.length ? townIn : townAll).slice()
.sort((a, b) => Math.abs((a.y[0] || 0) - focusYear) - Math.abs((b.y[0] || 0) - focusYear))
.slice(0, 14);
const eraLayers = (DATA.stages || []).map(st => ({ st, n: townAll.filter(x => x.s === st.id).length }))
.filter(e => e.n > 0).sort((a, b) => (a.st.from || 0) - (b.st.from || 0));
const eraRow = eraLayers.length ? `<h3 class="lore-sub">${L("此城断代分层","Layers of this town")}<span class="lore-count">${townAll.length}</span></h3>
<div class="lore-chips lore-eras">${eraLayers.map(e => `<button type="button" class="lore-chip${e.st.id === (stNow && stNow.id) ? " is-on" : ""}" data-place-era="${e.st.from}">${LANG === "hi" ? (e.st.hi || e.st.id) : (en ? (e.st.en || e.st.id) : (e.st.zh || e.st.id))}<i>${e.n}</i></button>`).join("")}</div>` : "";
h = `<div class="lore-kicker">${L("地名志","Place")} · ${o.kind || ""}</div>
<h2>${en && LANG === "hi" && siteHi(o.zh) ? siteHi(o.zh) : o.zh}</h2>
<div class="lore-meta">${o.modern}${(() => {
const al = (o.alias || []).filter(Boolean)
.filter(x => LANG === "zh" || !/[\u4e00-\u9fff]/.test(x));   // 非中文界面不吐中文别号
return al.length ? " · " + al.join(" · ") : "";
})()}</div>
<p class="lore-lead">${en ? (LANG === "hi" ? (o.note_hi || o.note_en) : o.note_en) : o.note}</p>
${eraRow}
<div class="lore-acts"><button type="button" data-lore-go="${o.lon},${o.lat}">${L("在地图上定位","Locate on map")}</button><button type="button" data-open-rank="1">${LANG === "hi" ? "नगर-सूची" : (L("城址总榜","Rank of towns"))}</button></div>
${townNear.length ? `<h3 class="lore-sub">${L("此城名录","People of this town")}<span class="lore-count">${townIn.length || townAll.length}</span></h3>
<p class="lore-townnote">${townIn.length
? (en ? (LANG === "hi" ? "इस नगर के अभिलेखित व्यक्ति, वर्तमान युग में।" : "Recorded residents of this town in the current age.") : "本城当前断代内见于市籍的人物。")
: (en ? (LANG === "hi" ? "इस युग में कोई अभिलेख नहीं; अन्य युगों से।" : "No record in this age; nearest entries from other ages.") : "本城此代无录，下列为跨代人物。")}</p>
<div class="lore-chips">${townNear.map(pp => `<button type="button" class="lore-chip" data-lore-peer="${pp.zh}">${(en ? (LANG === "hi" ? personHi(pp.zh, pp.en) : (pp.en || pp.zh)) : pp.zh)}${pp.role && !String(pp.zh || "").includes(pp.role) ? `<i>${LANG === "hi" ? (ROLE_HI[pp.role] || "") : pp.role}</i>` : ""}</button>`).join("")}</div>` : ""}`;
} else if (kind === "rank") {
const stSel = (o && o.st) || window.__curStage() || "";
const cnt = new Map();
let pplNow = 0;
PERSONS.forEach(pp => { if (pp.site && (!stSel || pp.s === stSel)) { cnt.set(pp.site, (cnt.get(pp.site) || 0) + 1); pplNow++; } });
const eraTabs = (DATA.stages || []).map(st => ({ st, n: peopleCountOf(st.id) })).filter(e => e.n > 0);
const pplAll = ((window.__peopleManifest && window.__peopleManifest()) || {}).total || pplNow;
const top = [...cnt].sort((a, b) => b[1] - a[1]).slice(0, 40);
const maxC = top.length ? top[0][1] : 1;
h = `<div class="lore-kicker">${LANG === "hi" ? "सूची" : (L("总榜","Index"))} · ${cnt.size}</div>
<h2>${LANG === "hi" ? "नगर-सूची" : (L("城址总榜","Towns by headcount"))}</h2>
<div class="lore-meta">${LANG === "hi" ? `कुल ${numHi(pplAll)} व्यक्ति · इस युग में ${numHi(pplNow)} · ${numHi(cnt.size)} नगर` : (en ? `${pplAll.toLocaleString()} in all · ${pplNow.toLocaleString()} in this age · ${cnt.size} towns` : `全库 ${pplAll.toLocaleString()} 人 · 本代 ${pplNow.toLocaleString()} 人 · ${cnt.size} 城`)}</div>
<p class="lore-lead">${LANG === "hi" ? "नामावली में दर्ज व्यक्तियों की संख्या के क्रम में; किसी नगर पर क्लिक करें।" : (en ? "Ranked by the number of recorded people; click a town to open its record." : "按此城见于名录的人数排序，点一行打开该城地名志。")}</p>
<div class="lore-chips lore-eras"><button type="button" class="lore-chip${!stSel ? " is-on" : ""}" data-rank-era="">${LANG === "hi" ? "यह युग" : (L("本代","This age"))}<i>${pplNow.toLocaleString()}</i></button>${eraTabs.map(e => `<button type="button" class="lore-chip${e.st.id === stSel ? " is-on" : ""}" data-rank-era="${e.st.id}">${LANG === "hi" ? (e.st.hi || e.st.id) : (en ? (e.st.en || e.st.id) : (e.st.zh || e.st.id))}<i>${e.n.toLocaleString()}</i></button>`).join("")}</div>
<ol class="lore-rank">${top.map(([nm, n], i) => `<li data-rank-site="${nm}">
<b>${i + 1}</b>
<span class="rk-nm">${LANG === "hi" ? (siteHi(nm) || dv(nm)) : (LANG === "en" ? (siteEn(nm) || nm) : nm)}</span>
<span class="rk-bar"><i style="width:${(100 * n / maxC).toFixed(1)}%"></i></span>
${siteOwnBar(nm)}
${(() => { const q = sitePolityNow(nm); return q ? `<b class="rk-pol" data-pol-now="${q.id}" title="${q.zh || ""}"><i style="background:${q.tint || "#c9bfae"}"></i>${LANG === "hi" ? (dv(q.zh || "") || "") : (LANG === "en" ? (q.en || "") : (q.zh || ""))}</b>` : `<b class="rk-pol is-none">—</b>`; })()}
<em>${n.toLocaleString()}</em>
</li>`).join("")}</ol>`;
} else if (kind === "quote") {
const qy = qsafeYear(o.y);
const srcTxt = LANG === "hi" ? srcHi(o.src) : o.src;
const mainTxt = LANG === "hi" ? (o.hi || o.en || "") : (en ? (o.en || "") : (o.zh || ""));
const sideTxt = LANG === "hi" ? "" : (en ? (o.zh || "") : (o.en || ""));
h = `<div class="lore-kicker">${L3("文献","Source","स्रोत")} · ${fmtYear(qy)}${(CUR_ST && o.s) ? " · " + (LANG === "hi" ? (CUR_ST.hi || CUR_ST.en || "") : (LANG === "en" ? (CUR_ST.en || "") : CUR_ST.zh)) : ""}</div>
<h2 class="lore-quote">${mainTxt}</h2>
${srcTxt ? `<div class="lore-meta">${LANG === "hi" ? srcTxt : "《" + srcTxt + "》"}</div>` : ""}
${sideTxt ? `<p class="lore-lead">${sideTxt}</p>` : ""}
${o.note && LANG !== "hi" ? `<p class="lore-lead lore-note">${o.note}</p>` : ""}
${(o._near != null && isFinite(o._near) && Math.abs(o._near - qy) > 150) ? `<p class="lore-lead lore-note">${L3("同期无直接文献，此处为年代最近的一条。","No record within 150 years; showing the nearest one.","इस युग में निकट का अभिलेख नहीं; यह वर्ष में सबसे निकट का है।")}</p>` : ""}
<div class="lore-acts"><button type="button" class="lore-go" data-quote-year="${qy}">${L3("跳到这一年","Go to this year","इस वर्ष पर जाएँ")} · ${fmtYear(qy)}</button></div>`;
}
body.innerHTML = h;
body.querySelectorAll("[data-quote-year]").forEach(el => {
el.addEventListener("click", ev => {
ev.stopPropagation();
const yy = Number(el.getAttribute("data-quote-year"));
if (isFinite(yy)) jumpToYear(yy);
});
});
body.querySelectorAll("[data-jy]").forEach(el => {
el.addEventListener("click", ev => {
ev.stopPropagation();
openJiangshan(Number(el.getAttribute("data-jy")));
});
});
if (kind === "poemlist") {
const chips = body.querySelectorAll(".pm-chip");
chips.forEach(ch => ch.addEventListener("click", () => {
chips.forEach(c2 => c2.classList.toggle("on", c2 === ch));
const want = ch.dataset.lang;
body.querySelectorAll(".lore-poems li").forEach(li => {
li.style.display = (want === "*" || li.dataset.lang === want) ? "" : "none";
});
sh.scrollTop = 0;
}));
}
sh.classList.add("on");
sh.scrollTop = 0;
if (kind === "chinalist") {
const cur = body.querySelector(".chead.is-now");
const sc = sh.querySelector(".lore-card") || sh;
if (cur) requestAnimationFrame(() => { sc.scrollTop = Math.max(0, cur.offsetTop - 64); });
}
body.querySelectorAll("[data-lore-place]").forEach(btn => {
btn.addEventListener("click", () => {
const nm = btn.getAttribute("data-lore-place");
const gp2 = (typeof GAZ !== "undefined" ? GAZ : []).find(gp => gp.zh === nm || (gp.alias || []).includes(nm));
if (gp2) openLore("place", gp2);
});
});
const moreBtn = body.querySelector("[data-lore-more]");
if (moreBtn) moreBtn.addEventListener("click", () => { TOWN_MORE = 1; if (LAST_LORE) openLore(LAST_LORE.kind, LAST_LORE.o); });
body.querySelectorAll("[data-lore-peer]").forEach(btn => {
btn.addEventListener("click", () => {
const pp = PERSONS.find(x => x.zh === btn.dataset.lorePeer);
if (pp) openLore("person", pp);
});
});
body.querySelectorAll("[data-tl-own]").forEach(btn => {
btn.addEventListener("click", () => {
const pid = btn.dataset.tlOwn, y = parseFloat(btn.dataset.tlY);
loreClose();
if (isFinite(y)) jumpToYear(y);
setTimeout(() => {
try {
if (activePolity === pid) highlightPolity(pid);
highlightPolity(pid);
openPanel();
} catch (e) {}
}, 1100);
});
});
const pbtn = body.querySelector("[data-lore-place]");
if (pbtn) pbtn.addEventListener("click", () => {
const gp = GAZ.find(x => x.zh === pbtn.dataset.lorePlace);
if (gp) openLore("place", gp);
});
body.querySelectorAll("[data-lore-polity]").forEach(btn => {
btn.addEventListener("click", () => {
const q = ((snapCache.get(curFrame) || {}).polities || []).find(x => x.id === btn.dataset.lorePolity);
const m = (DATA.polity_meta || {})[btn.dataset.lorePolity] || {};
openLore("polity", q || { id: btn.dataset.lorePolity, zh: m.zh, en: m.en });
});
});
body.querySelectorAll(".lore-src li[data-src-year]").forEach(li => {
li.addEventListener("click", () => {
const y = parseFloat(li.dataset.srcYear);
if (!isNaN(y)) { jumpToYear(y); loreClose(); }
});
});
body.querySelectorAll("[data-lore-frame]").forEach(bf => {
bf.addEventListener("click", () => { gotoFrame(bf.dataset.loreFrame); loreClose(); });
});
body.querySelectorAll(".rk-own i[data-own-pid]").forEach(seg => {
seg.addEventListener("click", ev => {
const pid = seg.dataset.ownPid, y = parseFloat(seg.dataset.ownY);
if (!pid) return;
ev.stopPropagation();
loreClose();
if (isFinite(y)) jumpToYear(y);
setTimeout(() => {
try {
if (activePolity === pid) highlightPolity(pid);
highlightPolity(pid);
openPanel();
} catch (e) {}
}, 1100);
});
});
body.querySelectorAll("[data-town-sort]").forEach(btn => {
btn.addEventListener("click", () => {
TOWN_SORT = btn.dataset.townSort || "n";
if (POL_CTX && POL_CTX.o) openLore("polity", POL_CTX.o);
});
});
body.querySelectorAll("[data-pol-cmp]").forEach(btn => {
btn.addEventListener("click", () => {
const aId = btn.dataset.polCmp;
const sn = snapCache.get(curFrame);
const list = sn ? (sn.polities || []).filter(q => q.id !== aId).sort((x, y) => (y.area || 0) - (x.area || 0)).slice(0, 8) : [];
const host = $("#lore-body");
if (!host) return;
host.querySelectorAll(".pol-cmp-picker").forEach(n => n.remove());
const box = document.createElement("div");
box.className = "pol-cmp-picker";
box.innerHTML = `<h3 class="lore-sub">${LANG === "hi" ? "किससे तुलना" : (LANG === "en" ? "Compare with" : "与谁并比")}</h3>
<div class="lore-chips">${list.map(q => `<button type="button" class="lore-chip" data-pol-cmp-to="${q.id}"><i style="display:inline-block;width:7px;height:7px;border-radius:2px;margin-right:4px;background:${q.tint || "#c9bfae"}"></i>${LANG === "hi" ? (dv(q.zh || "") || q.zh) : (LANG === "en" ? (q.en || q.zh) : q.zh)}</button>`).join("")}</div>`;
host.appendChild(box);
box.querySelectorAll("[data-pol-cmp-to]").forEach(b2 => b2.addEventListener("click", () => openLore("polcmp", { a: aId, b: b2.dataset.polCmpTo })));
if (typeof devaPass === "function") try { devaPass(); } catch (e) {}
box.scrollIntoView({ block: "nearest" });
});
});
body.querySelectorAll("[data-pol-town]").forEach(btn => {
btn.addEventListener("click", () => {
const nm2 = btn.dataset.polTown;
const gp = (GAZ || []).find(g => g.zh === nm2 || (g.alias || []).includes(nm2));
if (gp) openLore("place", gp);
else {
const pp = PERSONS.find(x => x.site === nm2);
if (pp) openLore("person", pp);
else openLore("place", { zh: nm2, lon: (SITECOORD[nm2] || [0, 0])[0], lat: (SITECOORD[nm2] || [0, 0])[1] });
}
});
});
body.querySelectorAll("[data-pol-role]").forEach(btn => {
btn.addEventListener("click", () => {
if (!POL_CTX) return;
const rk = btn.dataset.polRole;
const out = [];
for (let i = 0; i < PERSONS.length && out.length < 200; i++) {
const pp = PERSONS[i];
if (!pp || pp.anon || (pp.role || "") !== rk) continue;
if (!POL_CTX.towns.has(pp.site)) continue;
if (pp.y && (pp.y[1] < POL_CTX.y0 || pp.y[0] > POL_CTX.y1)) continue;
out.push(pp);
}
out.sort((a, b) => (b.y && b.y[1] || -9e9) - (a.y && a.y[1] || -9e9));
const host0 = $("#lore-body");
if (host0) host0.querySelectorAll(".pol-people-more").forEach(n => n.remove());
const box = document.createElement("div");
box.className = "pol-people-more";
box.innerHTML = `<h3 class="lore-sub">${LANG === "hi" ? (ROLE_HI[rk] || "") : rk}<span class="lore-count">${out.length}</span><i class="pm-note">${LANG === "hi" ? "नामित" : (LANG === "en" ? "named" : "有名者")}</i></h3>` +
`<div class="lore-chips">${out.slice(0, 60).map(pp => `<button type="button" class="lore-chip" data-lore-peer="${pp.zh}">${LANG === "hi" ? personHi(pp.zh, pp.en) : (LANG === "en" ? (pp.en || pp.zh) : pp.zh)}</button>`).join("")}</div>`;
const host = $("#lore-body") || btn.parentElement;
host.appendChild(box);
box.querySelectorAll("[data-lore-peer]").forEach(b2 => b2.addEventListener("click", () => {
const pp = PERSONS.find(x => x.zh === b2.dataset.lorePeer);
if (pp) openLore("person", pp);
}));
if (typeof devaPass === "function") try { devaPass(); } catch (e) {}
box.scrollIntoView({ block: "nearest" });
});
});
body.querySelectorAll("[data-pol-people]").forEach(btn => {
btn.addEventListener("click", () => {
const pid = btn.dataset.polPeople;
const sn2 = snapCache.get(curFrame);
const p2 = sn2 && (sn2.polities || []).find(q => q.id === pid);
if (!p2 || !p2.geom) return;
const set = new Set();
Object.keys(SITECOORD).forEach(nm => { const ll = SITECOORD[nm]; if (ll && isFinite(ll[0]) && pointInGeom(ll[0], ll[1], p2.geom)) set.add(nm); });
const cst2 = (typeof stageOfFrame === "function" ? stageOfFrame(curFrame) : null) || null;
const ly0 = cst2 ? cst2.from : -9e9, ly1 = cst2 ? cst2.to : 9e9;
const list = [];
for (let i = 0; i < PERSONS.length && list.length < 400; i++) {
const pp = PERSONS[i];
if (!pp || pp.anon || !set.has(pp.site)) continue;
if (pp.y && (pp.y[1] < ly0 || pp.y[0] > ly1)) continue;
list.push(pp);
}
list.sort((a, b) => (b.y && b.y[1] || -9e9) - (a.y && a.y[1] || -9e9));
const box = document.createElement("div");
box.className = "pol-people-more";
box.innerHTML = `<h3 class="lore-sub">${LANG !== "zh" ? "Named people" : "有名者"}<span class="lore-count">${list.length}</span></h3>` +
`<div class="lore-chips">${list.slice(0, 60).map(pp => `<button type="button" class="lore-chip" data-lore-peer="${pp.zh}">${LANG === "hi" ? personHi(pp.zh, pp.en) : (LANG === "en" ? (pp.en || pp.zh) : pp.zh)}</button>`).join("")}</div>`;
const host = $("#lore-body") || btn.parentElement.parentElement;
host.appendChild(box);
box.querySelectorAll("[data-lore-peer]").forEach(b2 => b2.addEventListener("click", () => {
const pp = PERSONS.find(x => x.zh === b2.dataset.lorePeer);
if (pp) openLore("person", pp);
}));
if (typeof devaPass === "function") try { devaPass(); } catch (e) {}
btn.remove();
});
});
body.querySelectorAll(".rk-pol[data-pol-now]").forEach(b => {
b.addEventListener("click", ev => {
ev.stopPropagation();
const q = ((snapCache.get(curFrame) || {}).polities || []).find(x => x.id === b.dataset.polNow);
const m = (DATA.polity_meta || {})[b.dataset.polNow] || {};
openLore("polity", q || { id: b.dataset.polNow, zh: m.zh, en: m.en });
});
});
body.querySelectorAll("[data-rank-site]").forEach(row => {
row.addEventListener("click", () => {
const nm = row.dataset.rankSite;
const gp = (typeof GAZ !== "undefined" ? GAZ : []).find(g => g.zh === nm || (g.alias || []).includes(nm));
if (gp) openLore("place", gp);
else { const pp = PERSONS.find(x => x.site === nm); if (pp) openLore("person", pp); }
});
});
body.querySelectorAll("[data-open-rank]").forEach(btn => btn.addEventListener("click", () => openLore("rank", null)));
body.querySelectorAll("[data-rank-era]").forEach(b2 => b2.addEventListener("click", () => openLore("rank", { st: b2.dataset.rankEra || "" })));
body.querySelectorAll("[data-ev-year]").forEach(bv => {
bv.addEventListener("click", ev => {
ev.stopPropagation();
const y = parseFloat(bv.dataset.evYear);
if (!isNaN(y)) jumpToYear(y);
});
});
body.querySelectorAll("[data-place-era]").forEach(btn => {
btn.addEventListener("click", () => {
const y = parseFloat(btn.dataset.placeEra);
if (!isNaN(y)) { jumpToYear(y); openLore("place", o); }
});
});
const by = body.querySelector("[data-lore-year]");
if (by) by.addEventListener("click", () => { const y = parseFloat(by.dataset.loreYear); if (!isNaN(y)) jumpToYear(y); loreClose(); });
if (kind === "person" && o && o.zh && PBIO[o.zh]) {
startTrail(o.zh);
body.querySelectorAll("[data-trail-i]").forEach(li => li.addEventListener("click", () => {
const si = parseInt(li.dataset.trailI, 10);
if (isNaN(si) || !TRAIL) return;
const j = TRAIL.stops.findIndex(st => st.si === si);
if (j >= 0) setTrailStop(j, true);
}));
const tb = body.querySelector("[data-trail-play]");
if (tb) tb.addEventListener("click", () => toggleTrailPlay(tb));
const fb = body.querySelector("[data-trail-fit]");
if (fb) fb.addEventListener("click", () => fitTrail());
const gb = body.querySelector("[data-trail-go]");
if (gb) gb.addEventListener("click", () => {
if (!TRAIL) return;
setTrailStop(0, true);
const tb2 = body.querySelector("[data-trail-play]");
if (!trailTimer) toggleTrailPlay(tb2 || gb);
});
syncTrailCard();
} else if (kind !== "person") stopTrail();
body.querySelectorAll("[data-open-lore]").forEach(bb => {
bb.addEventListener("click", () => { if (bb.dataset.openLore === "passlist") openLore("passlist"); });
});
body.querySelectorAll("[data-lore-go]").forEach(bg => {
bg.addEventListener("click", () => {
const [lon, lat] = bg.dataset.loreGo.split(",").map(Number);
if (isNaN(lon) || isNaN(lat)) return;
focusSite({ lon, lat, site: bg.textContent || o.zh }, { keepPane: true });
loreClose();
});
});
}
function qsafeYear(y) { return typeof y === "number" ? y : 0; }
let atFlashTimer = null;
function highlightPolityAt(lon, lat) {
const g = $("#gl-polities");
if (!g) return;
g.querySelectorAll(".polity.is-flash").forEach(n => n.classList.remove("is-flash"));
const nodes = g.querySelectorAll(".polity");
let hit = null;
nodes.forEach(n => {
const p = (snapCache.get(curFrame) || {}).polities || [];
const item = p.find(x => x.id === n.dataset.id);
if (!item) return;
if (pointInGeom(lon, lat, item.geom)) hit = n;
});
if (!hit) return;
hit.classList.add("is-flash");
clearTimeout(atFlashTimer);
atFlashTimer = setTimeout(() => hit.classList.remove("is-flash"), 2400);
}
let cameraLockUntil = 0;
function animateCamera(target, dur) {
cancelAnimationFrame(animateCamera._raf || 0);
const from = { k: transform.k, x: transform.x, y: transform.y };
const atlas = $("#atlas");
if (atlas) atlas.classList.add("is-cam-anim");
const t0 = performance.now();
const ease = p => (p < .5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2);
const step = () => {
const p = Math.min(1, (performance.now() - t0) / Math.max(1, dur));
const e = ease(p);
transform.k = from.k + (target.k - from.k) * e;
transform.x = from.x + (target.x - from.x) * e;
transform.y = from.y + (target.y - from.y) * e;
applyTransform();
if (p < 1) animateCamera._raf = requestAnimationFrame(step);
else if (atlas) { atlas.classList.remove("is-cam-anim"); applyTransform(); }
};
step();
}
let CUR_PIN = null;
let lastMoved = 0;
function focusSite(e, opt) {
if (!e) return;
opt = opt || {};
CUR_PIN = { lon: e.lon, lat: e.lat, name: e.site || "" };
const g = $("#gl-pin") || $("#gl-markers");
const cx = proj.x(e.lon), cy = proj.y(e.lat);
if (opt.noPin) { /* 行迹模式下针脚由 #gl-trail 自绘，不再叠一枚大针 */ } else {
if (marker) marker.remove();
g.innerHTML = "";
marker = document.createElementNS(NS, "g");
const nm = siteLabel(e.site, e.site_en || "") || "";
const lw = nm ? Math.max(36, nm.length * (LANG === "zh" ? 11.6 : 7.6) + 16) : 0;
marker.innerHTML = `<circle cx="${cx}" cy="${cy}" r="16" fill="none" stroke="#fdf6e6" stroke-width="3.6" opacity=".0"><animate attributeName="r" values="6;24;6" dur="2.4s" repeatCount="indefinite"/><animate attributeName="opacity" values=".55;0;.55" dur="2.4s" repeatCount="indefinite"/></circle>
<circle cx="${cx}" cy="${cy}" r="7.6" fill="#fdf6e6" fill-opacity=".92" stroke="#a63f2e" stroke-width="1.1" stroke-opacity=".75"/>
<circle cx="${cx}" cy="${cy}" r="4.2" fill="#a63f2e"/>` +
(nm ? `<g><rect x="${cx + 10}" y="${cy - 11}" width="${lw}" height="21" rx="4" fill="#fdf8ec" fill-opacity=".95" stroke="#a63f2e" stroke-opacity=".5" stroke-width=".8"/>
<text x="${cx + 10 + lw / 2}" y="${cy + 4.4}" font-size="11.5" text-anchor="middle" fill="#7a2e20" font-weight="600" style="pointer-events:none">${nm}</text></g>` : "");
g.appendChild(marker); }
const geo = viewGeom();
const k = Math.max(transform.k, 1.6);
const stage = geo.svg;
let visH = geo.H, visW = geo.W;
const paneEl = $("#chronicle-pane");
if (paneEl) {
const pr = paneEl.getBoundingClientRect();
const openTop = pr.top - geo.r.top;
const paneLeft = pr.left - geo.r.left;
if (geo.W < 760) {
if (openTop > 160 && openTop < geo.H - 40) visH = openTop;
} else if (pr.width > 120 && paneLeft > geo.W * 0.5 && paneLeft < geo.W - 40) {
visW = paneLeft;
}
}
const vbx0 = geo.vb.x + 30, vbx1 = geo.vb.x + geo.vb.width - 30;
const vby0 = geo.vb.y + 30, vby1 = geo.vb.y + geo.vb.height - 30;
const ccx = Math.max(vbx0, Math.min(vbx1, cx)), ccy = Math.max(vby0, Math.min(vby1, cy));
let leftInset = 0;
if (document.body.classList.contains("trail-mode") && geo.W >= 760) {
const card = $("#lore-sheet .lore-card");
if (card) { const cr = card.getBoundingClientRect(); leftInset = Math.max(0, cr.width + 28); }
}
transform = {
k,
x: leftInset + (visW - leftInset) / 2 - (geo.ox + (ccx - geo.vb.x) * geo.s) * k,
y: visH / 2 - (geo.oy + (ccy - geo.vb.y) * geo.s) * k
};
cameraLockUntil = Date.now() + 1000;
if (opt.instant) { applyTransform(); } else animateCamera(transform, 460);
syncViewUrl();
highlightPolityAt(e.lon, e.lat);
}
function frameInfo() {
const stages = (DATA && DATA.stages) || [];
for (const st of stages) {
for (const f of st.frames || []) {
if (f.id === curFrame) {
return { stageId: st.id, stageZh: st.zh, stageEn: st.en, frameId: f.id, caption: f.caption, caption_en: f.caption_en, from: st.from, to: st.to };
}
}
}
return { stageId: "map", frameId: "map", caption: "", caption_en: "", from: -3300, to: 1947 };
}
function toast(msg) {
const tip = $("#tooltip");
if (!tip) return;
tip.textContent = msg;
tip.classList.add("is-on", "is-toast");
clearTimeout(toast._t);
toast._t = setTimeout(() => tip.classList.remove("is-on", "is-toast"), 2000);
}
const PNG_STYLE_KEYS = ["fill", "fill-opacity", "fill-rule", "stroke", "stroke-width", "stroke-opacity",
"stroke-linecap", "stroke-linejoin", "stroke-dasharray", "opacity", "font-family", "font-size",
"font-weight", "font-style", "letter-spacing", "text-anchor", "dominant-baseline", "paint-order",
"display", "visibility", "stop-color", "stop-opacity", "shape-rendering"];
function copyComputedStyles(src, dst) {
const a = [src], b = [dst];
while (a.length) {
const s0 = a.pop(), d0 = b.pop();
if (s0.nodeType === 1 && d0.nodeType === 1) {
const cs = getComputedStyle(s0);
let decl = "";
PNG_STYLE_KEYS.forEach(k => {
const v = cs.getPropertyValue(k);
if (v && v !== "none" || k === "fill" || k === "stroke") {
if (v) decl += `${k}:${v};`;
}
});
d0.setAttribute("style", decl);
}
const sc = s0.children || [], dc = d0.children || [];
for (let i = sc.length - 1; i >= 0; i--) { a.push(sc[i]); b.push(dc[i]); }
}
}
async function reliefDataURL() {
const img = document.querySelector("#relief-img");
if (!img) return null;
const href = img.getAttribute("href") || img.getAttributeNS("http://www.w3.org/1999/xlink", "href") || "";
if (href.startsWith("data:")) return href;
try {
const res = await fetch(href, { cache: "force-cache" });
const blob = await res.blob();
return await new Promise(r => { const fr = new FileReader(); fr.onload = () => r(fr.result); fr.readAsDataURL(blob); });
} catch (e) { return null; }
}
async function exportFrameImage() {
const stage = $("#svg-stage-wrap");
const svg = $("#atlas");
const rect = stage.getBoundingClientRect();
const vb = svg.viewBox.baseVal;
const sc = svg.clientWidth / (vb.width || 1);
const k = transform.k;
const vx = vb.x - ox / sc + (0 - transform.x) / (sc * k);
const vy = vb.y + (0 - transform.y) / (sc * k);
const vw = rect.width / (sc * k);
const vh = rect.height / (sc * k);
const clone = svg.cloneNode(true);
copyComputedStyles(svg, clone);
const dataURL = await reliefDataURL();
if (dataURL) {
const ri = clone.querySelector("#relief-img");
if (ri) { ri.setAttribute("href", dataURL); ri.removeAttribute("style"); }
}
clone.querySelectorAll("#gl-labels text, #gl-markers text").forEach(t => {
t.setAttribute("stroke", "#f4efe4");
t.setAttribute("stroke-width", "2.6");
t.setAttribute("stroke-linejoin", "round");
t.setAttribute("paint-order", "stroke");
});
clone.querySelectorAll("#gl-quiz").forEach(n => n.remove());
const S = 2;                              // 2 倍图
const W = Math.round(rect.width * S), H = Math.round(rect.height * S);
clone.setAttribute("viewBox", `${vx.toFixed(2)} ${vy.toFixed(2)} ${vw.toFixed(2)} ${vh.toFixed(2)}`);
clone.setAttribute("width", W);
clone.setAttribute("height", H);
clone.setAttribute("preserveAspectRatio", "none");
clone.setAttribute("xmlns", "http://www.w3.org/2000/svg");
const xml = new XMLSerializer().serializeToString(clone);
const svgURL = URL.createObjectURL(new Blob([xml], { type: "image/svg+xml;charset=utf-8" }));
const im = await new Promise((res, rej) => {
const i = new Image();
i.onload = () => res(i);
i.onerror = rej;
i.src = svgURL;
});
const strip = Math.round(96 * S);
const canvas = document.createElement("canvas");
canvas.width = W; canvas.height = H + strip;
const ctx = canvas.getContext("2d");
ctx.fillStyle = "#93a7b3"; ctx.fillRect(0, 0, W, H);
try {
const bg = getComputedStyle(stage).backgroundImage || "";
const m = bg.match(/url\("?([^")]+)"?\)/);
if (m) {
const tile = await new Promise((res) => {
const t = new Image();
t.onload = () => res(t); t.onerror = () => res(null);
t.src = m[1];
});
if (tile) {
const ts = 214 * S;
for (let y = 0; y < H; y += ts) for (let x = 0; x < W; x += ts) ctx.drawImage(tile, x, y, ts, ts);
}
}
} catch (e) { /* 贴图缺失不影响出图 */ }
ctx.drawImage(im, 0, 0, W, H);
URL.revokeObjectURL(svgURL);
const st = DATA.stages.find(x => x.id === (frameInfo().stageId)) || null;
const fr = frameInfo();
ctx.fillStyle = "#f4efe4"; ctx.fillRect(0, H, W, strip);
ctx.fillStyle = "rgba(120,100,72,.42)"; ctx.fillRect(0, H, W, 1.6 * S);
const serif = '"Noto Serif SC","Source Han Serif SC","Songti SC",serif';
const title = (LANG !== "zh" ? (fr.caption_en || fr.caption) : fr.caption) || "";
const stageName = st ? (LANG === "zh" ? st.zh : LANG === "hi" ? (st.hi || st.en) : st.en) : "";
const years = fmtSpan(fr.from, fr.to);
ctx.textBaseline = "middle";
ctx.fillStyle = "#2b2622";
ctx.font = `600 ${20 * S}px ${serif}`;
const head = (stageName && title && !title.toLowerCase().startsWith(stageName.toLowerCase()))
? `${stageName} · ${title}` : (title || stageName);
ctx.fillText(head, 26 * S, H + strip * 0.44);
ctx.fillStyle = "rgba(70,60,48,.62)";
ctx.font = `${13 * S}px ${serif}`;
ctx.fillText(years, 26 * S, H + strip * 0.74);
ctx.textAlign = "right";
ctx.fillStyle = "rgba(150,52,36,.78)";
ctx.font = `600 ${13 * S}px ${serif}`;
ctx.fillText(LANG !== "zh" ? "FIVE INDIAS ATLAS" : "五天竺图谱", W - 26 * S, H + strip * 0.44);
ctx.fillStyle = "rgba(70,60,48,.5)";
ctx.font = `${11.5 * S}px ${serif}`;
ctx.fillText(LANG !== "zh" ? "Schematic reconstruction, areas only" : "示意性复原 · 以大区归并着色", W - 26 * S, H + strip * 0.72);
const blob = await new Promise(r => canvas.toBlob(r, "image/png"));
const a = document.createElement("a");
a.href = URL.createObjectURL(blob);
a.download = `${frameInfo().stageId}-${frameInfo().frameId}.png`;
document.body.appendChild(a); a.click(); a.remove();
setTimeout(() => URL.revokeObjectURL(a.href), 4000);
toast(LANG !== "zh" ? "Saved · check your downloads" : "已存图 · 看下载目录");
}
function naturalBox() {
if (nbox) return nbox;
const f = $("#svg-stage-wrap").getBoundingClientRect();
const s = $("#atlas").getBoundingClientRect();
const k = transform.k || 1;
nbox = {
x: (s.left - f.left - transform.x) / k,
y: (s.top - f.top - transform.y) / k,
w: s.width / k,
h: s.height / k
};
return nbox;
}
let camRect = null;
function clampTransform() {
const f = camRect || $("#svg-stage-wrap").getBoundingClientRect();
const W = f.width || 1, H = f.height || 1;
const b = naturalBox();
const k = transform.k;
const cw = b.w * k, ch = b.h * k;
const slackX = W < 700 ? W * 0.15 : 0;
const slackY = W < 700 ? H * 0.12 : 0;
if (cw <= W) {
const cx = (W - cw) / 2 - b.x * k;
transform.x = slackX ? Math.max(cx - slackX, Math.min(cx + slackX, transform.x)) : cx;
} else transform.x = Math.min(-b.x * k, Math.max(W - (b.x + b.w) * k, transform.x));
if (ch <= H) {
const cy = (H - ch) / 2 - b.y * k;
transform.y = slackY ? Math.max(cy - slackY, Math.min(cy + slackY, transform.y)) : cy;
} else transform.y = Math.min(-b.y * k, Math.max(H - (b.y + b.h) * k, transform.y));
}
const NICE_KM = [25, 50, 100, 200, 300, 500, 1000, 2000, 3000];
let lastScaleK = -1;
function updateScaleBar(force) {
const k = transform.k;
if (!force && Math.abs(k - lastScaleK) / Math.max(0.001, lastScaleK) < 0.01) return;
lastScaleK = k;
const bar = $("#scale-ruler-bar"), lab = $("#scale-label-text");
if (!bar || !lab || !proj) return;
const svg = $("#atlas");
const vbW = (svg.viewBox.baseVal && svg.viewBox.baseVal.width) || 1;
const sc = (svg.clientWidth || 1) / vbW;          // 屏幕像素/投影单位（只在停手后算一次，不必缓存）
const pxPerDeg = proj.s * (Math.PI / 180) * sc * k; // 屏幕像素/经度
const kmPerPx = 103.2 / Math.max(0.0001, pxPerDeg); // 取北纬 22° 附近
let best = NICE_KM[0], bestW = 0, bestErr = 1e9;
NICE_KM.forEach(km => {
const w = km / kmPerPx;
if (w < 42 || w > 104) return;
const err = Math.abs(w - 72);
if (err < bestErr) { bestErr = err; best = km; bestW = w; }
});
if (!bestW) {
let d = 1e9;
NICE_KM.forEach(km => {
const w = km / kmPerPx, e = Math.abs(w - 72);
if (e < d) { d = e; best = km; bestW = w; }
});
}
bar.style.width = Math.round(bestW) + "px";
lab.textContent = (LANG !== "zh" ? `${best} km` : `${best} 公里`);
}
let cameraLightT = 0;
function cameraLightSync() {
clearTimeout(cameraLightT);
try { updateScaleBar(false); } catch (e) {}
try { positionEventBalloon(); } catch (e) {}
if (typeof syncViewUrl === "function") { try { syncViewUrl(); } catch (e) {} }
}
function applyTransform() {
const stage = $("#atlas");
if (!stage) return;
clampTransform();
stage.style.transformOrigin = "0 0";
const moving = stage.classList.contains("is-camera-moving") || stage.classList.contains("is-cam-anim");
stage.style.transform = moving
? `translate3d(${transform.x.toFixed(2)}px, ${transform.y.toFixed(2)}px, 0) scale(${transform.k.toFixed(3)})`
: `translate(${transform.x.toFixed(2)}px, ${transform.y.toFixed(2)}px) scale(${transform.k.toFixed(3)})`;
applyLabelScale(false);
if (moving) {
clearTimeout(cameraLightT);
cameraLightT = setTimeout(cameraLightSync, 110);
} else cameraLightSync();
if (labelDensity) {
const dens = transform.k >= 2.6 ? 3 : transform.k >= 1.6 ? 2 : 1;
if (dens !== labelDensity) {
clearTimeout(renderLabels._t);
renderLabels._t = setTimeout(() => {
const snap = snapCache.get(curFrame);
if (snap) { renderLabels(snap); applyLabelScale(true); renderSites(curFrameObj()); renderRegionNames(); }
}, 180);
}
}
}
function animateZoom(clientX, clientY, targetK) {
const { r } = vbBox();
const k0 = transform.k, x0 = transform.x, y0 = transform.y;
const k1 = Math.max(1, Math.min(6, targetK));
const u = clientX - r.left, v = clientY - r.top;
const x1 = u - (u - x0) * (k1 / k0);
const y1 = v - (v - y0) * (k1 / k0);
const t0 = performance.now(), dur = 220;
const atlas = $("#atlas");
atlas.classList.add("is-camera-moving");
const step = () => {
const t = Math.min(1, (performance.now() - t0) / dur);
const e = 1 - Math.pow(1 - t, 3);
transform.x = x0 + (x1 - x0) * e;
transform.y = y0 + (y1 - y0) * e;
transform.k = k0 + (k1 - k0) * e;
applyTransform();
if (t < 1) requestAnimationFrame(step);
else { atlas.classList.remove("is-camera-moving"); applyTransform(); }
};
requestAnimationFrame(step);
}
function bindUI() {
const svg = $("#atlas");
let drag = null, svgRect = null, rafId = 0, pending = null, idleTimer = 0;
function markMoving() {
svg.classList.add("is-camera-moving");
clearTimeout(idleTimer);
idleTimer = setTimeout(() => { svg.classList.remove("is-camera-moving"); applyTransform(); }, 90);
}
const pointers = new Map();
let pinch = null, glide = 0, lastTap = 0, lastTapXY = null;
function flushCamera() {
if (rafId) return;
rafId = requestAnimationFrame(() => {
rafId = 0;
if (!pending) return;
transform.x = pending.x; transform.y = pending.y;
if (pending.k != null) transform.k = pending.k;
applyTransform();
});
}
function pinchStart() {
const pts = [...pointers.values()];
const a = pts[0], b = pts[1];
const mx = (a.x + b.x) / 2, my = (a.y + b.y) / 2;
const { r, vb, sc, ox, oy } = vbBox();
pinch = {
d0: Math.max(1, Math.hypot(a.x - b.x, a.y - b.y)),
k0: transform.k,
cx: (mx - r.left - transform.x) / (transform.k * sc) - ox / sc + vb.x,
cy: (my - r.top - transform.y) / (transform.k * sc) - oy / sc + vb.y
};
drag = null; pending = null;
if (glide) { cancelAnimationFrame(glide); glide = 0; }
cancelAnimationFrame(animateCamera._raf || 0);
markMoving();
}
svg.addEventListener("pointerdown", e => {
if (e.pointerType === "mouse") { pointers.clear(); pinch = null; }   // 清掉触摸残留
pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
svg.setPointerCapture(e.pointerId);
if (pointers.size === 2) { pinchStart(); svg.classList.add("dragging"); return; }
if (pointers.size > 2) return;
svgRect = svg.getBoundingClientRect();
camRect = $("#svg-stage-wrap").getBoundingClientRect();
if (glide) { cancelAnimationFrame(glide); glide = 0; }
const base = { x: e.clientX, y: e.clientY, tx: transform.x, ty: transform.y, moved: 0, t: performance.now(), vx: 0, vy: 0, target: e.target };
if (e.target.closest(".polity") || e.target.closest(".ms-dot")) drag = base;
else drag = Object.assign(base, { pan: true });
svg.classList.add("dragging");
});
svg.addEventListener("pointermove", e => {
if (!pointers.has(e.pointerId)) return;
pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
if (pinch && pointers.size >= 2) {
const pts = [...pointers.values()];
const a = pts[0], b = pts[1];
const d = Math.max(1, Math.hypot(a.x - b.x, a.y - b.y));
const k = Math.max(1, Math.min(6, pinch.k0 * (d / pinch.d0)));
const { r, vb, sc, ox, oy } = vbBox();
const mx = (a.x + b.x) / 2, my = (a.y + b.y) / 2;
pending = {
x: (mx - r.left) - (ox + (pinch.cx - vb.x) * sc) * k,
y: (my - r.top) - (oy + (pinch.cy - vb.y) * sc) * k,
k
};
markMoving();
flushCamera();
return;
}
if (!drag) return;
const dx = e.clientX - drag.x, dy = e.clientY - drag.y;
drag.moved = Math.max(drag.moved, Math.abs(dx) + Math.abs(dy));
if (drag.moved <= 4 && !drag.pan) return;
const now = performance.now(), dt = Math.max(1, now - drag.t);
drag.vx = ((e.clientX - drag.lastX) || 0) / dt;
drag.vy = ((e.clientY - drag.lastY) || 0) / dt;
drag.lastX = e.clientX; drag.lastY = e.clientY; drag.t = now;
pending = { x: drag.tx + dx, y: drag.ty + dy, k: transform.k };
markMoving();
flushCamera();
});
function endDrag(e) {
if (e && e.pointerId != null) pointers.delete(e.pointerId);
if (pointers.size < 2) pinch = null;
if (pointers.size > 0) return;             // 还有手指按着，继续
const wasDrag = drag;
drag = null; svgRect = null; camRect = null;
lastMoved = wasDrag ? (wasDrag.moved || 0) : 0;
if (pointers.size === 1) {
const p = [...pointers.values()][0];
drag = { x: p.x, y: p.y, tx: transform.x, ty: transform.y, moved: 0, pan: true, lastX: p.x, lastY: p.y, t: performance.now(), vx: 0, vy: 0 };
}
svg.classList.remove("dragging");
if (rafId) { cancelAnimationFrame(rafId); rafId = 0; }
if (pending) { transform.x = pending.x; transform.y = pending.y; if (pending.k != null) transform.k = pending.k; pending = null; applyTransform(); }
if (wasDrag && window.innerWidth < 700 && !(window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches)) {
const k2 = transform.k;
const nx = k2 > 1.02 ? transform.x : fitHome.x;
const ny = k2 > 1.02 ? transform.y : fitHome.y;
if (Math.abs(nx - transform.x) > 0.5 || Math.abs(ny - transform.y) > 0.5) {
const sx = transform.x, sy = transform.y, t0 = performance.now();
const back = () => {
const t = Math.min(1, (performance.now() - t0) / 200);
const e = 1 - Math.pow(1 - t, 3);
transform.x = sx + (nx - sx) * e;
transform.y = sy + (ny - sy) * e;
applyTransform();
if (t < 1) requestAnimationFrame(back);
};
requestAnimationFrame(back);
}
}
clearTimeout(idleTimer);
svg.classList.remove("is-camera-moving");
if (wasDrag && wasDrag.pan && wasDrag.lastX != null) {
let vx = wasDrag.vx || 0, vy = wasDrag.vy || 0;
if (Math.hypot(vx, vy) > 0.25) {
const t0 = performance.now();
const step = () => {
const t = (performance.now() - t0) / 1000;
const damp = Math.exp(-t * 7);
if (damp < 0.04) { glide = 0; applyTransform(); return; }
transform.x += vx * 22 * damp;
transform.y += vy * 22 * damp;
applyTransform();
glide = requestAnimationFrame(step);
};
markMoving();
glide = requestAnimationFrame(step);
}
}
}
svg.addEventListener("pointerup", endDrag);
svg.addEventListener("pointercancel", endDrag);
svg.addEventListener("click", e => {
if (!CUR_PIN || lastMoved > 5) return;
const t = e.target;
if (t && t.closest && (t.closest(".site") || t.closest("#gl-pin"))) return;
CUR_PIN = null;
if (marker) { marker.remove(); marker = null; }
syncViewUrl();
});
svg.addEventListener("dblclick", e => {
e.preventDefault();
if (typeof geneMode !== "undefined" && geneMode) return;
if (transform.k > 2.6) { transform = { k: 1, x: 0, y: 0 }; applyTransform(); return; }
animateZoom(e.clientX, e.clientY, 1.9);
});
svg.addEventListener("wheel", e => {
e.preventDefault();
markMoving();
zoomAt(e.clientX, e.clientY, e.deltaY < 0 ? 1.15 : 0.87, $("#svg-stage-wrap").getBoundingClientRect());
}, { passive: false });
const saveBtn = $("#btn-save-img");
if (saveBtn) saveBtn.addEventListener("click", async () => {
const pop = $("#more-popover"); if (pop) pop.classList.add("is-hidden");
try { await exportFrameImage(); }
catch (err) { console.warn("export failed", err); toast(LANG !== "zh" ? "Export failed, try again" : "存图失败，再试一次"); }
});
const shareBtn = $("#btn-share-link");
if (shareBtn) shareBtn.addEventListener("click", async () => {
const q = new URLSearchParams(location.search);
if (curFrame) q.set("f", curFrame);
q.delete("year");
if (LANG !== "zh") q.set("lang", "en"); else q.delete("lang");
const vp = viewIsMoved() ? currentViewParam() : "";
if (vp) q.set("v", vp); else q.delete("v");
const url = location.origin + location.pathname + "?" + q.toString();
const tip = $("#tooltip");
let ok = false;
try { await navigator.clipboard.writeText(url); ok = true; } catch (err) { ok = false; }
if (!ok) {
const ta = document.createElement("textarea");
ta.value = url; ta.style.position = "fixed"; ta.style.opacity = "0";
document.body.appendChild(ta); ta.select();
try { ok = document.execCommand("copy"); } catch (err) { ok = false; }
ta.remove();
}
const pop = $("#more-popover"); if (pop) pop.classList.add("is-hidden");
if (tip) {
tip.innerHTML = ok ? (LANG !== "zh" ? "Link copied" : "链接已复制") : url;
tip.classList.add("is-toast", "on");
setTimeout(() => tip.classList.remove("is-toast", "on"), 1600);
}
});
const resetView = () => {
viewFromUrl = false; CUR_PIN = null;
if (marker) { marker.remove(); marker = null; }
transform = { k: 1, x: 0, y: 0 }; applyTransform();
};
window.addEventListener("popstate", () => {
const q = new URLSearchParams(location.search);
const f = q.get("f");
if (f && f !== curFrame && stageOfFrame(f)) gotoFrame(f, {});
if (q.get("v")) applyUrlView();
else { viewFromUrl = false; transform = { k: 1, x: 0, y: 0 }; applyTransform(); }
});
const btnReset = $("#act-reset-camera");
if (btnReset) btnReset.addEventListener("click", resetView);
const tlTrack = $("#tl-track");
let tlDrag = false;
const tlPctFromX = clientX => {
const vis = $("#tl-bands") || tlTrack;
const r = vis.getBoundingClientRect();
const f = Math.min(1, Math.max(0, (clientX - r.left) / r.width));
return tlView.a + f * (tlView.b - tlView.a);
};
const tlGrow = f => {
if (!tlView || tlView.a == null) return;
if (f > 0.98 && tlView.b < 0.999) applyTlView(tlView.a, Math.min(1, tlView.b + 0.06));
else if (f < 0.02 && tlView.a > 0.001) applyTlView(Math.max(0, tlView.a - 0.06), tlView.b);
};
const tlFromX = clientX => {
const f = Math.min(1, Math.max(0, (clientX - ($("#tl-bands") || tlTrack).getBoundingClientRect().left) / Math.max(1, ($("#tl-bands") || tlTrack).getBoundingClientRect().width)));
tlGrow(f);
setYear(yearOfPos(tlPctFromX(clientX)), true);
};
const tlBubble = clientX => {
const rail = $("#scrubber-rail-wrap"), b = $("#scrubber-Bubble");
if (!rail || !b) return;
const y = yearOfPos(tlPctFromX(clientX));
setBubble(y, frameForYear(y).stage);
b.classList.add("is-on");
b.style.left = (clientX - rail.getBoundingClientRect().left) + "px";
};
const tlBubbleOff = () => { const b = $("#scrubber-Bubble"); if (b) b.classList.remove("is-on"); };
if (tlTrack) {
tlTrack.addEventListener("pointerdown", e => {
e.preventDefault(); stopPlay(); tlDrag = true;
try { tlTrack.setPointerCapture(e.pointerId); } catch (_) {}
tlFromX(e.clientX); tlBubble(e.clientX);
});
tlTrack.addEventListener("pointermove", e => { if (!tlDrag) return; tlFromX(e.clientX); tlBubble(e.clientX); });
const endDrag = e => {
if (!tlDrag) return;
tlDrag = false;
tlBubbleOff();
try { tlTrack.releasePointerCapture(e.pointerId); } catch (_) {}
};
tlTrack.addEventListener("pointerup", endDrag);
tlTrack.addEventListener("pointercancel", endDrag);
tlTrack.addEventListener("pointerleave", e => { if (!tlDrag) return; });
const tlStopScroll = e => { if (tlDrag && e.cancelable) e.preventDefault(); };
tlTrack.addEventListener("touchmove", tlStopScroll, { passive: false });
tlTrack.addEventListener("dblclick", e => { e.preventDefault(); applyTlView(0, 1); });
}
const applyTlView = (a, b) => {
a = Math.max(0, Math.min(a, b - 0.06));
b = Math.min(1, Math.max(b, a + 0.06));
tlView = { a, b };
if (typeof buildTimeline === "function" && DATA) buildTimeline();
const dock = $("#scrubber-dock");
if (dock) dock.classList.toggle("is-tl-zoom", a > 0.002 || b < 0.998);
const p = posOfYear(focusYear);
if (p < a - 1e-4 || p > b + 1e-4) {
const mid = (a + b) / 2;
const y = yearOfPos(Math.max(a, Math.min(b - 1e-6, mid)));
setYear(y, true);
} else {
positionPlayhead(focusYear);
setBubble(focusYear, stageOfFrame(curFrame));
}
};
const bindTlEdge = (el, which) => {
if (!el) return;
let drag = null;
el.addEventListener("pointerdown", e => {
if (e.button) return;
e.preventDefault(); e.stopPropagation(); stopPlay();
const bands = $("#tl-bands");
if (!bands) return;
drag = { x: e.clientX, w: bands.getBoundingClientRect().width || 1, a: tlView.a, b: tlView.b };
el.classList.add("is-drag");
try { el.setPointerCapture(e.pointerId); } catch (_) {}
});
el.addEventListener("pointermove", e => {
if (!drag) return;
const d = (e.clientX - drag.x) / Math.max(1, drag.w);
if (which === "a") applyTlView(Math.max(0, Math.min(drag.b - 0.06, drag.a + d)), drag.b);
else applyTlView(drag.a, Math.min(1, Math.max(drag.a + 0.06, drag.b + d)));
});
const up = e => {
if (!drag) return;
drag = null; el.classList.remove("is-drag"); tlBubbleOff();
try { el.releasePointerCapture(e.pointerId); } catch (_) {}
};
el.addEventListener("pointerup", up);
el.addEventListener("pointercancel", up);
el.addEventListener("dblclick", ev => { ev.preventDefault(); applyTlView(0, 1); });
el.addEventListener("keydown", ev => {
if (ev.key !== "ArrowLeft" && ev.key !== "ArrowRight") return;
ev.preventDefault();
const d = ev.key === "ArrowRight" ? 0.04 : -0.04;
if (which === "a") applyTlView(Math.max(0, Math.min(tlView.b - 0.06, tlView.a + d)), tlView.b);
else applyTlView(tlView.a, Math.min(1, Math.max(tlView.a + 0.06, tlView.b + d)));
});
};
bindTlEdge($("#tl-edge-a"), "a");
bindTlEdge($("#tl-edge-b"), "b");
$("#tl-range").addEventListener("input", e => {
stopPlay();
const y = yearOfPos(parseInt(e.target.value, 10) / 1000);
setYear(y, true);
const pick = frameForYear(y);
if (pick.frame.id !== curFrame) gotoFrame(pick.frame.id, { silent: true });
});
$("#btn-play").addEventListener("click", togglePlay);
(function bindLangMenu() {
const btn = $("#btn-lang"), menu = $("#lang-menu");
if (!btn || !menu) return;
const close = () => { menu.classList.add("is-hidden"); btn.setAttribute("aria-expanded", "false"); };
btn.addEventListener("click", (e) => {
e.stopPropagation();
const open = menu.classList.contains("is-hidden");
menu.classList.toggle("is-hidden", !open);
btn.setAttribute("aria-expanded", open ? "true" : "false");
});
menu.querySelectorAll(".lang-item").forEach(it => {
it.addEventListener("click", (e) => {
e.stopPropagation();
close();
if (it.dataset.lang !== LANG) setLang(it.dataset.lang);
});
});
document.addEventListener("click", (e) => { if (!menu.contains(e.target) && e.target !== btn && !btn.contains(e.target)) close(); });
document.addEventListener("keydown", (e) => { if (e.key === "Escape") close(); });
})();
const btnMore = $("#btn-about");
btnMore.addEventListener("click", () => {
const pop = $("#more-popover");
const hidden = pop.classList.toggle("is-hidden");
btnMore.setAttribute("aria-expanded", String(!hidden));
});
const docSheet = $("#doc-sheet"), docBody = $("#doc-body");
function openDoc(kind) {
if (!docSheet || !docBody) return;
const page = DOC_PAGES[kind];
if (!page) return;
docBody.innerHTML = (LANG === "hi" ? (DOC_HI[kind] || page.en) : page[LANG === "zh" ? "zh" : "en"]) || page.zh;
docSheet.classList.add("on");
docSheet.scrollTop = 0;
$("#more-popover").classList.add("is-hidden");
btnMore.setAttribute("aria-expanded", "false");
}
document.querySelectorAll("[data-open-doc]").forEach(b => b.addEventListener("click", () => openDoc(b.dataset.openDoc)));
document.querySelectorAll("[data-open-lore]").forEach(b => b.addEventListener("click", () => {
$("#more-popover").classList.add("is-hidden");
btnMore.setAttribute("aria-expanded", "false");
openLore(b.dataset.openLore, {});
}));
const docClose = $("[data-doc-close]");
if (docClose) docClose.addEventListener("click", () => docSheet.classList.remove("on"));
if (docSheet) docSheet.addEventListener("click", e => { if (e.target.id === "doc-sheet") docSheet.classList.remove("on"); });
document.addEventListener("keydown", e => { if (e.key === "Escape" && docSheet && docSheet.classList.contains("on")) docSheet.classList.remove("on"); });
$("[data-open-sheet='about']").addEventListener("click", () => {
$("#more-popover").classList.add("is-hidden");
btnMore.setAttribute("aria-expanded", "false");
$("#about-sheet").classList.add("on");
});
{ const ac = $("[data-close]"); if (ac) ac.addEventListener("click", () => $("#about-sheet").classList.remove("on")); }
$("#about-sheet").addEventListener("click", e => { if (e.target.id === "about-sheet") e.currentTarget.classList.remove("on"); });
$("#search-input").addEventListener("input", doSearch);
let searchIdx = -1;
function searchItems() { return [...document.querySelectorAll("#search-results li:not(.empty)")]; }
function setSearchActive(i) {
const items = searchItems();
if (!items.length) return;
searchIdx = (i + items.length) % items.length;
items.forEach((li, k) => li.classList.toggle("is-active", k === searchIdx));
const el = items[searchIdx];
if (el.scrollIntoView) el.scrollIntoView({ block: "nearest" });
}
const sInput = $("#search-input");
sInput.addEventListener("keydown", e => {
if (e.key === "ArrowDown") { e.preventDefault(); setSearchActive(searchIdx + 1); }
else if (e.key === "ArrowUp") { e.preventDefault(); setSearchActive(searchIdx - 1); }
else if (e.key === "Enter") {
const items = searchItems();
const el = items[searchIdx] || items[0];
if (el) { e.preventDefault(); el.click(); sInput.blur(); searchIdx = -1; }
} else if (e.key === "Escape") {
$("#search-results").classList.add("is-hidden");
sInput.blur();
}
});
sInput.addEventListener("input", () => { searchIdx = -1; });
$("#search-input").addEventListener("focus", () => {
if ($("#search-input").value.trim()) $("#search-results").classList.remove("is-hidden");
});
$("#search-input").addEventListener("blur", () => {
setTimeout(() => {
const box = $("#map-search-box"), si = $("#search-input");
if (!box || !si) return;
if (!si.value.trim() && !box.contains(document.activeElement)) box.classList.remove("is-open");
}, 180);
});
document.addEventListener("click", e => {
if (!e.target.closest("#map-search-box")) $("#search-results").classList.add("is-hidden");
const box = $("#map-search-box");
if (box && window.matchMedia("(max-width: 640px)").matches) {
if (e.target.closest("#map-search-box")) box.classList.add("is-open");
else if (!box.querySelector("#search-input").value.trim()) box.classList.remove("is-open");
}
});
document.addEventListener("keydown", e => {
if (e.key === "Escape") { $("#search-results").classList.add("is-hidden"); $("#about-sheet").classList.remove("on"); $("#layers-popover").classList.add("is-hidden"); $("#more-popover").classList.add("is-hidden"); }
if (e.key === "/" && document.activeElement.tagName !== "INPUT") { e.preventDefault(); $("#search-input").focus(); }
});
const btnLayers = $("#btn-layers");
if (btnLayers) btnLayers.addEventListener("click", () => {
const pop = $("#layers-popover");
const on = pop.classList.toggle("is-hidden");
btnLayers.setAttribute("aria-expanded", String(!on));
});
const bindLayer = (id, fn) => { const el = $(id); if (el) el.addEventListener("change", () => fn(el.checked)); };
bindLayer("#chk-polities", v => { $("#gl-polities").style.display = v ? "" : "none"; });
bindLayer("#chk-labels", v => { $("#gl-labels").style.display = v ? "" : "none"; });
bindLayer("#chk-sites", () => renderSites(curFrameObj()));
bindLayer("#chk-events", () => { const st = curStage, fr = curFrame ? stageOfFrame(curFrame).frames.find(f => f.id === curFrame) : null; if (st && fr) renderMilestones(st, fr); });
bindLayer("#chk-terrain", v => { $("#relief-img").style.display = v ? "" : "none"; $("#veil").style.display = v ? "" : "none"; });
bindLayer("#chk-paleo", v => {
const g = $("#gl-paleo"); if (g) g.style.display = v ? "" : "none";
const st = stageOfFrame(curFrame), fr = st ? st.frames.find(f => f.id === curFrame) : null;
fadePaleo(fr ? fr.year : 0);
});
bindLayer("#chk-regions", v => { const el = $("#gl-regions"); if (el) el.style.display = v ? "" : "none"; });
bindLayer("#chk-rivers", v => { const el = $("#gl-rivers"); if (el) el.style.display = v ? "" : "none"; });
const pane = $("#chronicle-pane");
$("#act-toggle-pane").addEventListener("click", () => {
const wb = $("#workspace-body");
wb.classList.toggle("pane-closed");
const closed = wb.classList.contains("pane-closed");
const btn = $("#act-toggle-pane");
if (btn) {
btn.title = closed ? "展开编年侧栏" : "收起编年侧栏（全屏看图）";
btn.setAttribute("aria-expanded", String(!closed));
}
requestAnimationFrame(() => requestAnimationFrame(() => {
nbox = null; labelBoxes = [];
if (typeof fitView === "function") fitView();
window.dispatchEvent(new Event("resize"));
}));
});
const mChron = $("#act-mobile-chronicle");
const syncChronLabel = () => {
if (!mChron) return;
const on = $("#workspace-body").classList.contains("pane-open");
const evN = (CUR_ST && CUR_ST.events ? CUR_ST.events.length : 0);
mChron.textContent = on
? (LANG === "zh" ? "收起史志 ▲" : LANG === "hi" ? "इतिहास समेटें ▲" : "Collapse ▲")
: (LANG === "zh" ? `史志 · 事件 (${evN}) ▼` : LANG === "hi" ? `इतिहास · घटनाएँ (${evN}) ▼` : `Chronicle · Events (${evN}) ▼`);
mChron.setAttribute("aria-expanded", String(on));
if (on && CUR_ST && !document.querySelector("#p-figures li")) renderFigures(CUR_ST);
};
if (mChron) mChron.addEventListener("click", () => {
$("#workspace-body").classList.toggle("pane-open");
syncChronLabel();
});
const mOpen = $("#m-open-pane");
if (mOpen) mOpen.addEventListener("click", () => { $("#workspace-body").classList.add("pane-open"); syncChronLabel(); });
const mEvt = $("#m-events-btn");
if (mEvt) mEvt.addEventListener("click", () => {
const body = $("#workspace-body");
const willOpen = !body.classList.contains("pane-open");
body.classList.toggle("pane-open");
syncChronLabel();
if (willOpen) setTimeout(() => {
const t = $("#t-events");
if (t && t.scrollIntoView) t.scrollIntoView({ block: "start", behavior: "smooth" });
}, 280);
});
new MutationObserver(syncChronLabel).observe($("#workspace-body"), { attributes: true, attributeFilter: ["class"] });
$("#act-legend-collapse").addEventListener("click", () => $("#legend").classList.toggle("is-collapsed"));
const lgHead = document.querySelector("#legend .legend-head");
if (lgHead) lgHead.addEventListener("click", () => $("#legend").classList.remove("is-collapsed"));
const lgTip = $("#lg-tip");
if (lgTip) lgTip.addEventListener("click", () => {
const sn = snapCache.get(curFrame);
const first = sn && (sn.polities || [])[0];
if (first) openLore("polity", first);
});
const grip = document.querySelector(".pane-grip");
if (grip) grip.addEventListener("click", () => { $("#workspace-body").classList.remove("pane-open"); });
const fs = $("#btn-fs");
if (fs) fs.addEventListener("click", () => {
if (document.fullscreenElement) document.exitFullscreen();
else document.documentElement.requestFullscreen && document.documentElement.requestFullscreen();
});
const stepTo = dir => {
const pick = frameForYear(focusYear);
const idx = frameOrder.findIndex(it => it.frame.id === pick.frame.id);
const next = frameOrder[Math.max(0, Math.min(frameOrder.length - 1, idx + dir))];
if (next) gotoFrame(next.frame.id);
};
$("#step-prev").addEventListener("click", () => stepTo(-1));
$("#step-next").addEventListener("click", () => stepTo(1));
const mPrev = $("#m-frame-prev"), mNext = $("#m-frame-next");
if (mPrev) mPrev.addEventListener("click", () => stepTo(-1));
if (mNext) mNext.addEventListener("click", () => stepTo(1));
const mAll = $("#m-tl-all");
if (mAll) mAll.addEventListener("click", () => { applyTlView(0, 1); });
let installEvt = null;
window.addEventListener("beforeinstallprompt", e => {
e.preventDefault(); installEvt = e;
const b = $("#install-app"); if (b) { b.style.display = ""; }
});
const btnInstall = $("#install-app");
if (btnInstall) btnInstall.addEventListener("click", async () => {
if (!installEvt) return;
installEvt.prompt();
try { await installEvt.userChoice; } catch (_) {}
installEvt = null; btnInstall.style.display = "none";
});
const btnJS = $("#open-jiangshan");
if (btnJS) btnJS.addEventListener("click", () => openJiangshan(focusYear));
$("#inp-year").addEventListener("change", e => {
const raw = e.target.value.replace(/\s/g, "");
const m = raw.match(/^(前|BCE?|bc|e?)/i);
let n = parseInt(raw.replace(/[^0-9-]/g, ""), 10);
if (isNaN(n)) { e.target.value = fmtYear(focusYear); return; }
if ((raw.indexOf("前") === 0 || /bce?/i.test(raw)) && n > 0) n = -n;
if (n < -3300 || n > 1947) n = Math.max(-3300, Math.min(1947, n));
setYear(n);
e.target.value = fmtYear(n);
});
const speedBtn = $("#act-speed");
const SPEEDS = [1, 0.5, 2, 4];
let speedIdx = 0;
speedBtn.addEventListener("click", () => {
speedIdx = (speedIdx + 1) % SPEEDS.length;
playSpeed = SPEEDS[speedIdx];
speedBtn.querySelector("span").textContent = playSpeed + "×";
speedBtn.setAttribute("aria-label", LANG !== "zh" ? `Playback speed ${playSpeed}x` : `播放倍速 ${playSpeed} 倍`);
if (playing) startPlayTimer();   // 播放中即时换挡
});
const railWrap = $("#scrubber-rail-wrap");
railWrap.addEventListener("pointermove", e => {
const r = ($("#tl-bands") || $("#tl-track")).getBoundingClientRect();
if (e.clientX < r.left - 4 || e.clientX > r.right + 4) return;
const pct = Math.min(1, Math.max(0, (e.clientX - r.left) / r.width));
const y = yearOfPos(pct);
const pick = frameForYear(y);
setBubble(y, pick.stage);
const b = $("#scrubber-Bubble");
b.classList.add("is-on");
b.style.left = (e.clientX - railWrap.getBoundingClientRect().left) + "px";
});
railWrap.addEventListener("pointerleave", () => $("#scrubber-Bubble").classList.remove("is-on"));
window.addEventListener("resize", () => {
nbox = null; labelBoxes = [];
if (Date.now() < cameraLockUntil) return;
if (viewFromUrl) return;
fitView();
});
function renderStageMenu() {
const menu = $("#stage-menu");
if (!menu || !DATA) return;
menu.innerHTML = DATA.stages.map((st, i) => {
const color = STAGE_COLORS[i % STAGE_COLORS.length];
const nm = LANG === "zh" ? st.zh : LANG === "hi" ? (STAGE_SHORT_HI[st.id] || st.hi || "") : (STAGE_SHORT[st.id] || st.en);
const now = st.id === (curStage && curStage.id);
const fns = st.frames.map(f => {
const cap = LANG !== "zh" ? (f.caption_en || "") : (f.caption || "");
return `<button type="button" class="sm-fr${f.id === curFrame ? " is-cur" : ""}" data-frame="${f.id}" title="${cap}">${f.year}</button>`;
}).join("");
return `<div class="sm-item${now ? " is-now" : ""}">
<button type="button" class="sm-row" data-stage="${st.id}">
<i class="sm-dot" style="background:${color}"></i>
<span class="sm-name">${nm}</span>
<span class="sm-years">${fmtSpan(st.from, st.to)}</span>
</button>
<div class="sm-frames">${fns}</div>
</div>`;
}).join("");
menu.querySelectorAll(".sm-row").forEach(b => {
b.addEventListener("click", () => {
const st = DATA.stages.find(x => x.id === b.dataset.stage);
if (!st) return;
setStageMenu(false);
gotoFrame(st.frames[0].id);
});
});
menu.querySelectorAll(".sm-fr").forEach(b => {
b.addEventListener("click", () => {
setStageMenu(false);
gotoFrame(b.dataset.frame);
});
});
}
function setStageMenu(open) {
const menu = $("#stage-menu");
if (!menu) return;
if (open) {
renderStageMenu();
const btn = $("#btn-panel");
const b = btn.getBoundingClientRect();
const w = menu.offsetWidth || 260;
const h = menu.offsetHeight || 420;
let left = b.right - w;
left = Math.max(10, Math.min(left, window.innerWidth - w - 10));
let top = b.bottom + 6;
if (top + h > window.innerHeight - 8) top = Math.max(10, window.innerHeight - h - 8);
menu.style.left = Math.round(left) + "px";
menu.style.top = Math.round(top) + "px";
}
menu.classList.toggle("is-hidden", !open);
$("#btn-panel").setAttribute("aria-expanded", String(open));
}
$("#btn-panel").addEventListener("click", e => {
e.stopPropagation();
if (window.matchMedia("(max-width: 900px)").matches) {
$("#workspace-body").classList.toggle("pane-open");
return;
}
renderStageMenu();
setStageMenu($("#stage-menu").classList.contains("is-hidden"));
});
document.addEventListener("click", e => {
const menu = $("#stage-menu");
if (!menu || menu.classList.contains("is-hidden")) return;
if (e.target.closest("#stage-menu") || e.target.closest("#btn-panel")) return;
setStageMenu(false);
});
document.addEventListener("keydown", e => {
if (e.key === "Escape") setStageMenu(false);
});
svg.addEventListener("click", e => {
if (!e.target.closest(".polity") && !e.target.closest(".ms-dot")) highlightPolity(null);
if (window.innerWidth <= 900) {
const body = $("#workspace-body");
if (body && body.classList.contains("pane-open") && !document.body.classList.contains("is-gene-mode")) {
body.classList.remove("pane-open");
}
}
});
document.addEventListener("keydown", e => {
const t = e.target;
const tag = (t && t.tagName || "").toLowerCase();
if (tag === "input" || tag === "textarea" || tag === "select" || (t && t.isContentEditable)) return;
if (e.metaKey || e.ctrlKey || e.altKey) return;
const box = vbBox().r;
const cx = box.left + box.width / 2, cy = box.top + box.height / 2;
if (e.key === "ArrowRight" || e.key === "ArrowLeft") {
if (!DATA) return;
const ids = flatFrames();
const i = ids.indexOf(curFrame);
if (i < 0) return;
const n = i + (e.key === "ArrowRight" ? 1 : -1);
if (n < 0 || n >= ids.length) return;
e.preventDefault(); stopPlay(); gotoFrame(ids[n]);
} else if (e.code === "Space" && tag !== "button") {
e.preventDefault(); togglePlay();
} else if (e.key === "+" || e.key === "=") {
e.preventDefault(); animateZoom(cx, cy, transform.k * 1.3);
} else if (e.key === "-" || e.key === "_") {
e.preventDefault(); animateZoom(cx, cy, transform.k / 1.3);
} else if (e.key === "0") {
e.preventDefault();
transform = { k: 1, x: 0, y: 0 }; applyTransform();
}
});
}
function zoomAt(clientX, clientY, factor, rect) {
rect = rect || ($("#svg-stage-wrap") || $("#atlas")).getBoundingClientRect();
const u = clientX - rect.left, v = clientY - rect.top;
const k2 = Math.max(1, Math.min(6, transform.k * factor));
transform.x = u - (u - transform.x) * (k2 / transform.k);
transform.y = v - (v - transform.y) * (k2 / transform.k);
transform.k = k2;
applyTransform();
}
function buildTimelineStatic() {}
const STAGE_SHORT_HI = { sindhu: "सिंधु", vedic: "वैदिक", mahajanapada: "महाजनपद", maurya: "मौर्य",
shunga: "शुंग", kushan: "कुषाण", gupta: "गुप्त", harsha: "हर्ष", tripartite: "त्रिपक्ष",
chola: "चोल", sultanate: "दिल्ली", mughal: "मुग़ल", maratha: "मराठा", raj: "ब्रिटिश राज" };
const STAGE_SHORT = { sindhu: "Indus", vedic: "Vedic", mahajanapada: "16 States", maurya: "Maurya",
shunga: "Shunga", kushan: "Kushan", gupta: "Gupta", harsha: "Harsha", tripartite: "Tripartite",
chola: "Chola", sultanate: "Delhi", mughal: "Mughal", maratha: "Maratha", raj: "British Raj" };
const STAGE_COLORS = ["#a89f63", "#b5934f", "#b3814f", "#a9714f", "#9a6b57",
"#8a6d5f", "#6f7d6b", "#5f857f", "#4f8a86", "#4a7f8a", "#557487", "#66707f", "#6a6273", "#5f5a68"];
let tlView = { a: 0, b: 1 };
let STAGE_POP = null, STAGE_POP_MAX = 1;
function stagePop() {
if (STAGE_POP) return STAGE_POP;
const m = Object.create(null), st = DATA.stages || [];
let max = 1;
st.forEach(q => { const n = peopleCountOf(q.id); if (n) { m[q.id] = n; if (n > max) max = n; } });
(PERSONS || []).forEach(pp => {
if (!pp || !pp.y) return;
const mid = (pp.y[0] + pp.y[1]) / 2;
const g = st.find(q => mid >= q.from && mid <= q.to);
if (!g) return;
m[g.id] = (m[g.id] || 0) + 1;
if (m[g.id] > max) max = m[g.id];
});
STAGE_POP = m; STAGE_POP_MAX = max;
return m;
}
const tlPct = p => (p - tlView.a) / Math.max(1e-6, tlView.b - tlView.a);
let compSeq = 0;
async function stageCompositionBars() {
const seq = ++compSeq;
const small = window.innerWidth < 700;
const bands = [...document.querySelectorAll("#tl-bands .tl-band")];
for (const b of bands) {
const st = (DATA.stages || []).find(x => x.id === b.dataset.stage);
if (!st || !st.frames || !st.frames.length) continue;
const fid = st.frames[st.frames.length - 1].id;
let sn = null;
try { sn = await getSnap(fid); } catch (_) { continue; }
if (seq !== compSeq) return;
if (!b.isConnected) continue;
const pol = (sn.polities || []).slice().sort((x, y) => (y.area || 0) - (x.area || 0));
const tot = pol.reduce((n, q) => n + (q.area || 0), 0) || 1;
const bar = document.createElement("i");
bar.className = "tl-comp";
const share = pol.slice(0, small ? 5 : 9).map(q => ({
nm: LANG === "hi" ? (polHi(q.zh, q.en) || "") : LANG === "en" ? (q.en || q.zh) : q.zh,
pct: Math.round((q.area || 0) / tot * 100),
w: (q.area || 0) / tot,
tint: q.tint || "#8a7a5f",
}));
bar.innerHTML = share.map(q => `<u style="flex:${q.w.toFixed(4)};background:${q.tint}"></u>`).join("");
b.appendChild(bar);
if (!b.dataset.tipBound) {
b.dataset.tipBound = "1";
const head = LANG === "hi" ? (STAGE_SHORT_HI[st.id] || st.hi || "") : LANG === "en" ? (st.en || st.zh) : st.zh;
const line = share.filter(q => q.nm && q.pct >= 3).slice(0, 3).map(q => `${q.nm} ${q.pct}%`).join(" · ");
b.addEventListener("mouseenter", ev => {
const tip = $("#tooltip");
if (!tip || !line) return;
tip.innerHTML = `${head}<small>${line}</small>`;
tip.classList.add("on"); moveTip(ev);
});
b.addEventListener("mousemove", moveTip);
b.addEventListener("mouseleave", hideTip);
}
}
}
function buildTimeline() {
const bands = $("#tl-bands");
bands.innerHTML = "";
const nStage = DATA.stages.length || 14;
DATA.stages.forEach((s, i) => {
const ps = i / nStage, pe = (i + 1) / nStage;
const s0 = Math.max(ps, tlView.a), s1 = Math.min(pe, tlView.b);
if (s1 - s0 <= 1e-6) return;
const b = document.createElement("div");
b.className = "tl-band";
b.dataset.stage = s.id;
b.style.left = `${(tlPct(s0) * 100).toFixed(4)}%`;
b.style.width = `${((s1 - s0) / (tlView.b - tlView.a) * 100).toFixed(4)}%`;
b.style.background = STAGE_COLORS[i % STAGE_COLORS.length];
const popMap = stagePop();
const pc = popMap[s.id] || 0;
b.title = `${s.zh} ${fmtSpan(s.from, s.to)} · ${pc.toLocaleString()} ${LANG === "hi" ? "व्यक्ति" : (LANG === "en" ? "persons" : "人")}`;
const EN_SHORT = { sindhu: "Indus", vedic: "Vedic", mahajanapada: "16 States", maurya: "Maurya",
shunga: "Shunga", kushan: "Kushan", gupta: "Gupta", harsha: "Harsha", tripartite: "Tripartite",
chola: "Chola", sultanate: "Delhi", mughal: "Mughal", maratha: "Maratha", raj: "British Raj" };
const label = LANG === "zh" ? s.zh : LANG === "hi" ? (STAGE_SHORT_HI[s.id] || s.hi || "") : (EN_SHORT[s.id] || s.en);
b.dataset.label = label;
b.innerHTML = `<span>${label}</span>${pc ? `<i class="tl-dens" style="height:${(4 + 16 * pc / STAGE_POP_MAX).toFixed(1)}px;opacity:${(0.16 + 0.40 * pc / STAGE_POP_MAX).toFixed(2)}"></i>` : ""}`;
bands.appendChild(b);
});
document.querySelectorAll(".tl-band").forEach(b => {
b.classList.toggle("is-cur", !!(curStage && b.dataset.stage === curStage.id));
});
requestAnimationFrame(() => {
document.querySelectorAll(".tl-band").forEach(b => {
const w = b.getBoundingClientRect().width;
const sp = b.querySelector("span");
sp.style.whiteSpace = "nowrap";
if (!sp.scrollWidth) { sp.style.display = "none"; return; }
if (w < 40) {
if (!b.classList.contains("is-cur")) { sp.style.display = "none"; return; }
const fs = LANG !== "zh" ? 7.6 : 8.2;
sp.style.fontSize = fs + "px";
sp.style.letterSpacing = "0";
sp.style.padding = "0 0 0 2px";
const max = Math.max(2, Math.floor((w - 4) / (LANG !== "zh" ? fs * 0.56 : fs)));
const txt = b.dataset.label || sp.textContent;
if (txt.length > max) sp.textContent = txt.slice(0, max);
return;
}
if (sp.scrollWidth > w - 10) {
sp.style.fontSize = LANG !== "zh" ? "8.5px" : "9.5px";
sp.style.letterSpacing = "0";
if (sp.scrollWidth > w - 8) {
if (b.classList.contains("is-cur")) sp.style.fontSize = LANG !== "zh" ? "8px" : "9px";
else sp.style.display = "none";
}
}
});
});
const ticks = $("#tl-ticks");
ticks.innerHTML = "";
const tickEm = [];
DATA.stages.forEach((s, i) => {
const p = i / nStage;
if (p < tlView.a - 1e-6 || p > tlView.b + 1e-6) return;
const pct = tlPct(p) * 100;
const bar = document.createElement("i");
bar.style.left = pct + "%";
ticks.appendChild(bar);
const e = document.createElement("em");
e.style.left = pct + "%";
e.textContent = window.innerWidth < 700 ? fmtYearTick(s.from) : fmtYearShort(s.from);
e.style.transform = pct < 2 ? "translateX(0)" : "translateX(-50%)";
ticks.appendChild(e);
tickEm.push(e);
});
const endPct = tlPct(1) * 100;
if (endPct <= 100.5) {
const end = document.createElement("em");
end.style.left = "100%"; end.textContent = fmtYearShort(1947); end.classList.add("is-major");
end.style.transform = "translateX(-100%)";
ticks.appendChild(end);
}
requestAnimationFrame(() => {
const w = ticks.getBoundingClientRect().width || 900;
const step = w / nStage < 42 ? 2 : 1;
tickEm.forEach((e, i) => { if (step > 1 && i % step !== 0) e.style.display = "none"; });
});
positionPlayhead(focusYear);
if (window.innerWidth >= 700) setTimeout(stageCompositionBars, 700);
}
let playSpeed = 1;
function startPlayTimer() {
clearInterval(playTimer);
let y = focusYear;
if (y >= 1947) y = (DATA && DATA.stages[0] && DATA.stages[0].frames[0].year) || -3300;
playTimer = setInterval(() => {
y += 8 * playSpeed;
if (y >= 1947) { y = 1947; setYear(y); stopPlay(); return; }
setYear(y, true);
const pick = frameForYear(y);
if (pick.frame.id !== curFrame) gotoFrame(pick.frame.id, { silent: true });
}, Math.max(42, 90 / Math.max(0.25, playSpeed)));
}
function togglePlay() {
if (playing) { stopPlay(); return; }
playing = true;
$("#atlas").classList.add("is-play");
$("#btn-play").textContent = "❚❚";
startPlayTimer();
}
function stopPlay() {
playing = false;
$("#atlas").classList.remove("is-play");
clearInterval(playTimer);
$("#btn-play").textContent = "▶";
const fr = curFrameObj();
if (fr && fr.year !== focusYear) {
focusYear = fr.year;
setYear(fr.year, true);
const tn = $("#tl-range"); if (tn) tn.value = Math.round(posOfYear(fr.year) * 1000);
if ($("#inp-year")) $("#inp-year").value = fmtYear(fr.year);
}
}
function showTip(e, p) {
const tip = $("#tooltip");
const name = LANG !== "zh" ? p.en : p.zh;
const cap = LANG !== "zh" ? p.capEn : p.cap;
tip.innerHTML = `${name}<small>${LANG !== "zh" ? "capital" : "都"} · ${cap}</small>`;
tip.classList.add("on");
moveTip(e);
}
function moveTip(e) {
const wrap = $("#svg-stage-wrap").getBoundingClientRect();
const tip = $("#tooltip");
tip.style.left = (e.clientX - wrap.left) + "px";
tip.style.top = (e.clientY - wrap.top) + "px";
}
function hideTip() { $("#tooltip").classList.remove("on"); }
window.__curStage = () => (stageOfFrame(curFrame) || {}).id || "";
window.__PEOPLE_APPEND = function (list, stId) {
if (!Array.isArray(list) || !list.length) return;
PERSONS = PERSONS.concat(list);
STAGE_POP = null;
try { buildTimeline(); } catch (e) {}
const _si = $("#search-input");
if (_si && _si.value.trim()) { try { doSearch({ target: _si }); } catch (e) {} }
if (LAST_LORE) { try { openLore(LAST_LORE.kind, LAST_LORE.o); } catch (e) {} }
if (CUR_ST && CUR_ST.id === stId) { try { renderPanel(CUR_ST, CUR_FRAME); } catch (e) {} }
};
function ensurePeople(st) {
const id = st || window.__curStage();
if (!id || typeof window.__peopleStage !== "function") return Promise.resolve();
const pr = window.__peopleStage(id);
if (window.__peoplePrefetch) { /* 组内加载已含空闲调度 */ }
return Promise.resolve(pr);
}
function peopleCountOf(stId) {
const m = (window.__peopleManifest && window.__peopleManifest()) || null;
const g = m && m.byStage && m.byStage[stId];
return g ? g.n : 0;
}
window.__PEOPLE_READY = function (list) {
if (!Array.isArray(list) || !list.length) return;
PERSONS = list;
STAGE_POP = null;
try { buildTimeline(); } catch (e) {}
const _si = $("#search-input");
if (_si && _si.value.trim()) { try { doSearch({ target: _si }); } catch (e) {} }
if (LAST_LORE) { try { openLore(LAST_LORE.kind, LAST_LORE.o); } catch (e) {} }
};
function buildIndex() {
const idx = [];
DATA.stages.forEach(s => {
s.events.forEach(e => idx.push({ type: "event", stage: s, year: e.year, label: e.text, sub: `${fmtYear(e.year)} · ${e.site}`, e }));
});
Object.entries(snapCache).forEach(() => {});
return idx;
}
function curYear() {
const st = stageOfFrame(curFrame);
const fr = st ? st.frames.find(x => x.id === curFrame) : null;
return fr ? fr.year : 0;
}
function midPointOfLine(geom) {
if (!geom) return null;
const line = geom.type === "LineString" ? geom.coordinates
: geom.type === "MultiLineString" ? geom.coordinates[0] : null;
if (!line || !line.length) return null;
const m = line[Math.floor(line.length / 2)];
return [m[0], m[1]];
}
let PIDX = null;
function ensurePidx() {
if (PIDX) return Promise.resolve(PIDX);
PIDX = fetch("data/people-index.json?b=" + BUILD)
.then(r => r.json()).catch(() => []);
return Promise.resolve(PIDX);
}
async function doSearch(e) {
let q = e.target.value.trim().toLowerCase();
q = q.replace(/[०-९]/g, d => String(d.charCodeAt(0) - 0x0966));
if (/[\u0900-\u097f]/.test(q)) {
const rev = siteHiRev()[e.target.value.trim()];
if (rev) q = rev;
}
const ul = $("#search-results");
ul.innerHTML = "";
if (!q) return;
if (!PERSONS.length && typeof window.__peopleStage === "function") ensurePeople(window.__curStage());
ul.classList.remove("is-hidden");
const hits = [];
const ym = q.match(/^(?:前|bce\s*)?(\d{1,4})$/) || q.match(/^-(\d{1,4})$/);
if (ym) {
let y = parseInt(ym[1], 10);
if (/^(前|bce)/.test(q) || q.startsWith("-")) y = -y;
if (y >= -3300 && y <= 1947) hits.push({ label: fmtYear(y), sub: T[LANG].year + " · " + sKind("跳到该年", "jump to this year", "इस वर्ष पर जाएँ"), kind: "year", y });
}
if (/总榜|城址榜|排行榜|rank|city list/.test(q)) {
hits.unshift({ label: sKind("城址总榜", "Rank of towns", "नगर-सूची"), sub: sKind("按人数排的城址", "cities by headcount", "जनसंख्या के क्रम में नगर"), kind: "rank" });
}
DATA.stages.forEach(s => {
if ((s.zh + s.en + " " + (s.hi || "")).toLowerCase().includes(q)) hits.push({ label: sName(s.zh, s.en, s.hi), sub: sKind("断代", "period", "युग"), kind: "stage", s });
s.frames.forEach(f => {
if (f.caption.toLowerCase().includes(q)) hits.push({ label: f.caption, sub: fmtYear(f.year), kind: "frame", fid: f.id });
});
s.events.forEach(ev => {
if ((ev.text + ev.site + " " + (ev.text_en || "") + " " + (ev.site_en || "")).toLowerCase().includes(q))
hits.push({ label: sKind(ev.text, (ev.text_en || ev.text), (ev.text_hi || ev.text_en || ev.text)),
sub: `${fmtYear(ev.year)} · ${LANG === "hi" ? (siteHi(ev.site) || dv(ev.site_en || ev.site) || ev.site) : (LANG === "en" ? (ev.site_en || ev.site) : ev.site)}`,
kind: "event", fid: s.frames[0].id, ev });
});
});
const pi = DATA.polity_index || {}, pm = DATA.polity_meta || {};
Object.keys(pi).forEach(pid => {
const m = pm[pid] || {};
if (((m.zh || "") + (m.en || "") + (m.cap || "") + (m.capEn || "")).toLowerCase().includes(q)) {
hits.push({ label: sName(m.zh, m.en), sub: `${sKind(m.cap || "", m.capEn || "", polHi(m.cap, m.capEn) || "")} · ${fmtYear(m.year || 0)}`, kind: "polityjump", fid: pi[pid][0], id: pid });
}
});
const snap = snapCache.get(curFrame);
if (snap) snap.polities.forEach(p => {
if ((p.zh + p.en).toLowerCase().includes(q))
hits.push({ label: sName(p.zh, p.en), sub: sKind(p.cap || "", p.capEn || "", polHi(p.cap, p.capEn) || ""), kind: "polity", id: p.id });
});
Object.keys(FIGURES || {}).forEach(sid => {
(FIGURES[sid] || []).forEach(f => {
const hay = ((f.name || "") + " " + (f.en || "") + " " + (f.note || "") + " " + (f.note_en || "") + " " + (f.en_note || "")).toLowerCase();
if (!hay.includes(q)) return;
if (PERSONS.some(pp => pp.zh === f.name || (f.en && pp.en === f.en))) return;
const tf = frameForYear(f.y);
hits.push({ label: sName(f.name, f.en), sub: `${fmtYear(f.y)} · ${sKind("人物", "figure", "व्यक्ति")}`, kind: "figure", f, fid: tf ? tf.frame.id : null });
});
});
(SITES || []).forEach(st => {
if (((st.zh || "") + " " + (st.en || "")).toLowerCase().includes(q)) {
const tf = frameForYear(st.from);
hits.push({ label: sName(st.zh, st.en), sub: `${fmtYear(st.from)} — ${fmtYear(st.to)} · ${sKind("圣迹", "site", "तीर्थ")}`, kind: "site", st, fid: tf ? tf.frame.id : null });
}
});
((RIVERS_GEO && RIVERS_GEO.features) || []).forEach(r => {
const en = (r.properties && r.properties.name) || "";
const zh = (RIVER_ZH && RIVER_ZH[en]) || "";
if (!en && !zh) return;
if (!(en + " " + zh).toLowerCase().includes(q)) return;
const mid = midPointOfLine(r.geometry);
if (!mid) return;
const rv = sName(zh, en);
hits.push({ label: rv, sub: `${sKind("河川", "river", "नदी")} · ${fmtYear(curYear())}`, kind: "river", name: LANG === "zh" ? (zh || en) : en, lon: mid[0], lat: mid[1] });
});
if (PALEO && PALEO.sites) PALEO.sites.forEach(pt => {
if (((pt.zh || "") + (pt.en || "") + " " + (pt.zh_note || "")).toLowerCase().includes(q))
hits.push({ label: sName(pt.zh, pt.en), sub: `${sKind("古港", "Old port", "पुराना बंदरगाह")} · ${fmtYear(pt.year)}`, kind: "paleo", pt });
});
if (hits.length < 6 && q.length >= 1) {
const idx = await ensurePidx();
let n = 0;
for (const row of idx) {
if (n >= 6) break;
const [pz, pe, py, ps0, prole, palias] = row;
let hay = (pz + " " + pe + " " + (palias || "")).toLowerCase();
if (/[\u0900-\u097f]/.test(q)) hay += " " + String(personHi(pz, pe) || "").toLowerCase();
if (!hay.includes(q)) continue;
if (PERSONS.some(pp => pp.zh === pz || (pe && pp.en === pe))) continue;
hits.push({ label: LANG === "hi" ? personHi(pz, pe) : sName(pz, pe), sub: `${fmtYear(py)} · ${LANG === "hi" ? (ROLE_HI[prole] || prole || "") : (prole || "")}`, kind: "personidx", pz, pe, py, st: ps0 });
n++;
}
}
PERSONS.forEach(p => {
const hay = ((p.zh || "") + " " + (p.en || "") + " " + (p.alias || []).join(" ") + " " + (p.role || "") + " " + (p.site || "") + " " + (p.note || "")).toLowerCase();
if (!hay.includes(q)) return;
hits.push({ label: LANG === "hi" ? personHi(p.zh, p.en) : sName(p.zh, p.en), sub: `${fmtYear((p.y || [0])[0])} · ${LANG === "hi" ? (ROLE_HI[p.role] || p.role || "") : (p.role || "")}`, kind: "personx", p });
});
Object.keys(PBIO).forEach(nm => {
PBIO[nm].forEach(bb => {
const hay = ((bb.hz || "") + " " + (bb.tz || "") + " " + (bb.hz_en || "") + " " + (bb.site || "")).toLowerCase();
if (!hay.includes(q)) return;
const pp = PERSONS.find(x => x.zh === nm);
if (!pp) return;
hits.push({ label: (LANG === "en" && bb.hz_en ? bb.hz_en : (LANG === "hi" ? (bb.hz_hi || bioHiHz(bb, 0) || bb.hz_en || bb.hz) : bb.hz)),
sub: `${fmtYear(bb.y)} · ${sName(nm, pp.en)}${bb.site ? " · " + (LANG === "hi" ? (siteHi(bb.site) || bb.site) : bb.site) : ""}`, kind: "bio", p: pp, bio: bb });
});
});
ROUTES.forEach(r => {
const hay = ((r.zh || "") + " " + (r.en || "") + " " + (r.a || "") + " " + (r.b || "")).toLowerCase();
if (!hay.includes(q)) return;
hits.push({ label: sName(r.zh, r.en), sub: `${LANG === "hi" ? (siteHi(r.a) || r.a) : r.a} — ${LANG === "hi" ? (siteHi(r.b) || r.b) : r.b}`, kind: "routex", r });
});
REVOLTS.forEach(v => {
const hay = ((v.zh || "") + " " + (v.en || "") + " " + (v.place || "")).toLowerCase();
if (!hay.includes(q)) return;
hits.push({ label: sName(v.zh, v.en), sub: `${fmtYear(v.y0)} · ${LANG === "hi" ? (siteHi(v.place) || v.place) : v.place}`, kind: "revoltx", v });
});
GAZ.forEach(gp => {
const hay = ((gp.zh || "") + " " + (gp.modern || "") + " " + (gp.en || "") + " " + (gp.alias || []).join(" ")).toLowerCase();
if (!hay.includes(q)) return;
hits.push({ label: LANG === "hi" ? (siteHi(gp.zh) || gp.zh) : gp.zh, sub: `${gp.modern} · ${sKind("地名", "place", "स्थान")}`, kind: "placex", gp });
});
Object.keys(POLNOTES).forEach(pid => {
const pn = POLNOTES[pid], m = (DATA.polity_meta || {})[pid] || {};
const hay = ((m.zh || "") + " " + (m.en || "") + " " + (pn.note || "") + " " + (pn.note_en || "") + " " + (pn.alias || []).join(" ")).toLowerCase();
if (!hay.includes(q)) return;
if (hits.some(h => h.kind === "polityjump" && h.id === pid)) return;
hits.push({ label: sName(m.zh, m.en), sub: `${sKind("政权", "polity", "राज्य")} · ${fmtSpan(pn.from, pn.to)}`, kind: "polityx", id: pid });
});
QUOTES.forEach(qt => {
let hay = ((qt.zh || "") + " " + (qt.en || "") + " " + (qt.src || "")).toLowerCase();
if (LANG === "hi") hay += " " + ((qt.hi || "") + " " + srcHi(qt.src)).toLowerCase();
if (!hay.includes(q)) return;
const lab = LANG === "hi" ? (qt.hi || qt.en || "") : (LANG === "en" ? (qt.en || "") : (qt.zh || ""));
const srcL = LANG === "hi" ? srcHi(qt.src) : qt.src;
hits.push({ label: String(lab).slice(0, 26), sub: `${srcL || L3("文献","Source","स्रोत")} · ${fmtYear(qsafeYear(qt.y))}`, kind: "quotex", qt });
});
((REGIONS && REGIONS.features) || []).forEach(f => {
const p3 = f.properties || {};
if (!((p3.zh || "") + " " + (p3.en || "")).toLowerCase().includes(q)) return;
const sg = (REGTRACK[p3.key] || []).filter(x => x.pid);
hits.push({ label: sName(p3.zh, p3.en), sub: `${sKind("区域沿革", "region", "क्षेत्र-इतिहास")} · ${sg.length} ${sKind("段", "spans", "खंड")}`, kind: "regionx", k: p3.key });
});
PASSES.forEach(p2 => {
if (((p2.zh || "") + " " + (p2.en || "") + " " + (p2.hi || "") + " " + (p2.note || "") + " " + (p2.note_hi || "") + " " + (p2.era || "")).toLowerCase().includes(q))
hits.push({ label: sName(p2.zh, p2.en, p2.hi), sub: `${sKind("关隘", "pass", "दर्रा")} · ${passAlt(p2.alt)} ${sKind("米", "m", "मी")}`, kind: "passx", p: p2 });
});
POEMS.forEach(q2 => {
if (((q2.zh || "") + " " + (q2.en || "") + " " + (q2.by || "") + " " + (q2.text || "")).toLowerCase().includes(q))
hits.push({ label: LANG === "hi" ? (poemByHi(q2.by) || (q2.text_hi || "").slice(0, 22)) : sName(q2.zh, q2.en),
sub: LANG === "hi" ? [poemLangHi(q2.lang), poemWhenHi(q2.when)].filter(Boolean).join(" · ") : `${q2.by} · ${q2.when}`, kind: "poemx", q: q2 });
});
(DATA.stages || []).forEach(st => {
const ch = CHINAERA[st.id];
if (!ch) return;
const hay = ((ch.dyn || "") + " " + (ch.dyn_en || "") + " " + (ch.items || []).map(x => x.text + " " + (x.text_en || "")).join(" ")).toLowerCase();
if (!hay.includes(q)) return;
hits.push({ label: sKind("同期中国", "China", "चीन") + " · " + sKind(ch.dyn, (ch.dyn_en || ch.dyn), (ch.dyn_hi || ch.dyn_en || ch.dyn)), sub: sKind(ch.span, (ch.span_en || ch.span), (ch.span_hi || ch.span_en || ch.span)), kind: "chinalist", st });
});
PORTS.forEach(q3 => {
if (((q3.zh || "") + " " + (q3.en || "") + " " + (q3.note || "") + " " + (q3.era || "")).toLowerCase().includes(q))
hits.push({ label: sName(q3.zh, q3.en), sub: `${sKind("海港", "port", "बंदरगाह")} · ${q3.era}`, kind: "portx", q: q3 });
});
BATTLES.forEach(q4 => {
if (((q4.zh || "") + " " + (q4.en || "") + " " + (q4.site || "") + " " + (q4.sides || "") + " " + (q4.sides_hi || "") + " " + (q4.sides_en || "") + " " + (q4.note || "")).toLowerCase().includes(q))
hits.push({ label: LANG === "hi" ? battleName(q4) : q4.zh, sub: `${fmtYear(q4.y)} · ${sidesOf(q4)}`, kind: "battlex", q: q4 });
});
TEMPLES.forEach(q5 => {
if (((q5.zh || "") + " " + (q5.en || "") + " " + (q5.note || "") + " " + (q5.era || "")).toLowerCase().includes(q))
hits.push({ label: sName(q5.zh, q5.en), sub: `${sKind("寺塔", "temple", "मंदिर")} · ${faithHi(q5.era)}`, kind: "templex", q: q5 });
});
FORTS.forEach(q6 => {
if (((q6.zh || "") + " " + (q6.en || "") + " " + (q6.note || "") + " " + (q6.era || "")).toLowerCase().includes(q))
hits.push({ label: sName(q6.zh, q6.en), sub: `${sKind("城堡", "fort", "दुर्ग")} · ${faithHi(q6.era)}`, kind: "fortx", q: q6 });
});
const PRI = { year: -1, passx: 0.5, portx: 0.52, templex: 0.54, fortx: 0.56, battlex: 0.58, poemx: 0.6, chinalist: 6.1, routex: 0.5, revoltx: 0.55, regionx: 1.4, polityjump: 0, stage: 1, frame: 2, polityx: 2.5, figure: 3, bio: 3.2, personx: 3.5, site: 4, placex: 4.5, river: 5, polity: 6, quotex: 6.5, paleo: 7, event: 8 };
const exact = x => ((x.label || "").toLowerCase() === q ? 0 : 1);
hits.sort((a, b) => exact(a) - exact(b) || (PRI[a.kind] ?? 9) - (PRI[b.kind] ?? 9));
if (!hits.length) { ul.innerHTML = `<li class="empty">${T[LANG].empty}</li>`; return; }
hits.slice(0, 30).forEach(h => {
const li = document.createElement("li");
li.innerHTML = `<b>${h.label}</b><em>${h.sub}</em>`;
li.addEventListener("click", () => {
$("#search-results").classList.add("is-hidden");
if (h.kind === "year") { setYear(h.y); $("#inp-year").value = fmtYear(h.y); }
else if (h.kind === "frame") gotoFrame(h.fid);
else if (h.kind === "stage") gotoFrame(h.s.frames[0].id);
else if (h.kind === "event") { gotoFrame(h.fid); focusSite(h.ev); }
else if (h.kind === "polity") highlightPolity(h.id);
else if (h.kind === "site") {
const go = h.fid ? gotoFrame(h.fid) : Promise.resolve();
go.then(() => focusSite({ lon: h.st.lon, lat: h.st.lat, site: LANG !== "zh" ? h.st.en : h.st.zh }));
}
else if (h.kind === "regionx") openLore("regionx", h.k);
else if (h.kind === "passx") openLore("passx", h.p);
else if (h.kind === "portx") openLore("portx", h.q);
else if (h.kind === "battlex") openLore("battlex", h.q);
else if (h.kind === "templex") openLore("templex", h.q);
else if (h.kind === "fortx") openLore("fortx", h.q);
else if (h.kind === "poemx") openLore("poemx", h.q);
else if (h.kind === "chinalist") openLore("chinalist", { st: h.st });
else if (h.kind === "river") {
focusSite({ lon: h.lon, lat: h.lat, site: h.name });
}
else if (h.kind === "paleo") {
const cb = $("#chk-paleo"); if (cb && !cb.checked) { cb.checked = true; $("#gl-paleo").style.display = ""; fadePaleo(0); }
const st = stageOfFrame(curFrame), fr = st ? st.frames.find(x => x.id === curFrame) : null;
fadePaleo(fr ? fr.year : 0);
focusSite({ lon: h.pt.lon, lat: h.pt.lat, site: LANG !== "zh" ? h.pt.en : h.pt.zh });
toast(`${LANG !== "zh" ? h.pt.en : h.pt.zh} — ${LANG !== "zh" ? h.pt.en_note : h.pt.zh_note}`);
}
else if (h.kind === "polityjump") { gotoFrame(h.fid).then(() => highlightPolity(h.id)); }
else if (h.kind === "rank") { openLore("rank", null); }
else if (h.kind === "personx") { openLore("person", h.p); }
else if (h.kind === "personidx") {
const stg = DATA.stages.find(x => x.id === h.st);
if (stg) gotoFrame(stg.frames[0].id);
const openIt = () => {
const full = PERSONS.find(pp => pp.zh === h.pz || (h.pe && pp.en === h.pe));
if (full) openLore("person", full);
else toast(L("这位人物的小传尚未载入", "This notice is not loaded yet"));
};
if (h.st && typeof window.__peopleStage === "function") {
toast(L("正在取这一代的人物…", "Loading this age's people…"));
window.__peopleStage(h.st).then(openIt).catch(openIt);
} else openIt();
}
else if (h.kind === "bio") { jumpToYear(h.bio.y); openLore("person", h.p); }
else if (h.kind === "routex") { jumpToYear(h.r.y0); openLore("routex", h.r); }
else if (h.kind === "revoltx") { jumpToYear(h.v.y0); openLore("revoltx", h.v); }
else if (h.kind === "placex") { openLore("place", h.gp); }
else if (h.kind === "polityx") { openLore("polity", { id: h.id }); }
else if (h.kind === "quotex") { jumpToYear(qsafeYear(h.qt.y)); openLore("quote", h.qt); }
else if (h.kind === "figure") {
const nm = LANG !== "zh" ? (h.f.en || h.f.name) : h.f.name;
const go = h.fid ? gotoFrame(h.fid) : Promise.resolve();
go.then(() => {
const li = [...document.querySelectorAll("#p-figures li")].find(x => x.querySelector(".fig-name")?.textContent === nm);
if (!li) return;
document.querySelectorAll("#p-figures li").forEach(x => x.classList.remove("is-now"));
li.classList.add("is-now");
li.scrollIntoView({ block: "nearest", behavior: "smooth" });
});
}
});
ul.appendChild(li);
});
}
const DOC_HI = {
guide: "<div class=\"doc-body\">\n<p class=\"doc-kicker\">भारतवर्ष · FIVE INDIAS ATLAS</p>\n<h1>पढ़ने और चलाने का तरीक़ा</h1>\n<p class=\"doc-lead\">एक खींचा जा सकने वाला, वर्ष-दर-वर्ष चलने वाला भारतीय उपमहाद्वीप का ऐतिहासिक नक्शा। इक्यावन ऐतिहासिक क्षेत्र रंग की सबसे छोटी इकाई हैं, अट्ठाईस ढाँचे ३३०० ई.पू. से १९४७ तक फैले हैं।</p>\n<h2>१ · चलाना</h2>\n<ul>\n<li>नक्शा खींचकर खिसकाइए, पहिये या दो उँगलियों से ज़ूम, दोहरे क्लिक से और बड़ा। नीचे दाएँ “रीसेट” पूरा नक्शा लौटाता है; पैमाना ज़ूम के साथ बदलता है।</li>\n<li>नीचे की रंगीन पट्टी खींचिए, किसी युग पर क्लिक कीजिए, या दाईं ओर वर्ष लिखिए — ढाँचा बदल जाएगा।</li>\n<li>प्ले बटन वर्तमान वर्ष से आगे बढ़ाता है; गति बटन ०.५× / १× / २× / ४× पर घूमता है।</li>\n<li>“स्थान-प्रश्नोत्तरी” के तीन ढंग हैं: <em>स्थान खोजिए</em> (क्षेत्र का नाम दिया जाए, नक्शे पर क्लिक कीजिए), <em>काल-क्रम</em> (चार व्यक्ति, जन्म-क्रम में), <em>अगली पंक्ति</em> (पद्य की अगली पंक्ति चुनिए, फिर पूरा पाठ)। तीनों में आठ-आठ प्रश्न।</li>\n<li>कुंजियाँ: <code>←</code> <code>→</code> ढाँचे बदलें, <code>स्पेस</code> चलाएँ या रोकें, <code>+</code> <code>-</code> ज़ूम, <code>0</code> रीसेट, <code>/</code> खोज पर जाएँ।</li>\n<li>नक्शे पर किसी सत्ता के रंग-खंड या सूची की पंक्ति पर क्लिक करने से वह उभर आता है; दाईं ओर की घटना पर क्लिक उस स्थान तक ले जाता है।</li>\n<li>ऊपर “परतें” में आठ स्विच: सत्ता-क्षेत्र, नाम, क्षेत्र-रेखाएँ, नदियाँ, तीर्थ-स्थल, घटना-चिह्न, भू-छाया, पुराने तट व बंदरगाह। समुद्र की सजावट आधार-पटल का हिस्सा है।</li>\n<li>दाएँ किनारे का “पूरा नक्शा” टैब इतिहास-स्तंभ समेटता है; मोबाइल पर नक्शे के खाली हिस्से पर टैप करने से भी बंद होता है।</li>\n<li>ऊपर <em>⋯</em> में: “इस क्षण का लिंक” मौजूदा ढाँचे का हिस्सा-योग्य पता बनाता है, “यह ढाँचा सहेजें” आँखों के सामने का नक्शा शीर्षक-पट्टी के साथ PNG में उतारता है।</li>\n<li>दाईं ओर पहला पैराग्राफ़ “ढाँचा-टिप्पणी” है, हर ढाँचे के साथ बदलता है; उसके नीचे उस युग का समग्र विवरण आता है।</li>\n<li>“व्यक्ति · संक्षेप” में हर नाम खुलता है: जीवनकाल, पद, चरित, संबंधित घटनाएँ, समकालीन; समकालीन पर क्लिक करने से व्यक्ति बदलता है, “इस वर्ष पर जाइए” समय-रेखा को उस वर्ष पर ले जाता है।</li>\n<li>सूची में हर राज्य के नाम के बाद छोटा “अभिलेख” उस राज्य का इतिहास खोलता है; बग़ल के स्तंभ में “स्रोत · उद्धरण” पर क्लिक करने से मूल और टिप्पणी दिखती है।</li>\n<li>ज़ूम करने पर नक्शे पर ऐतिहासिक क्षेत्रों के नाम आते हैं (मगध, चोल, चेर); किसी नाम पर क्लिक कर उस क्षेत्र के दो हज़ार वर्षों का हस्तांतरण पढ़िए।</li>\n</ul>\n<h2>२ · “क्षेत्र” क्या है</h2>\n<p>मगध, कोसल, कलिंग, चेर, चोल, पांड्य और उनके पड़ोसी — इक्यावन खंड, जिनका भौगोलिक अर्थ स्थिर है। हर ढाँचे में हर खंड किसी एक सत्ता को दिया जाता है, इसलिए एक रंग का अर्थ एक शासक। रेखाएँ आधुनिक प्रशासनिक इकाइयों के जोड़ से बनी हैं, ऐतिहासिक सीमाओं से नहीं।</p>\n<h2>३ · युग और ढाँचे</h2>\n<p>चौदह युग, अट्ठाईस ढाँचे, एक रैखिक पैमाने पर। बाद की शताब्दियाँ पैमाने के कारण ही सिकुड़ी दिखती हैं — यह मापनी की क़ीमत है, इतिहास का दावा नहीं।</p>\n<h2>४ · सीमाओं का अर्थ</h2>\n<p>प्राचीन राज्यों की सीमाएँ आज के अर्थ में नहीं थीं। रंग का अर्थ है “प्रभाव यहाँ तक पहुँचा”; नदी-किनारे, वन और सरहदी इलाक़े प्रायः केवल करदाता या मातहत रहे। रंग की गहराई और क्षेत्रफल नियंत्रण की कड़छाई नहीं बताते।</p>\n<h2>५ · आधार-सामग्री</h2>\n<ul>\n<li>प्रशासनिक आधार-नक्शा: गाडम ४.१ (भारत ज़िले तक, पड़ोसी देश प्रांत तक), जोड़-छाँट कर इक्यावन क्षेत्रों में बदला गया।</li>\n<li>भू-आकृति: AWS Open Data Terrain Tiles (SRTM / GMTED2010 / ETOPO), छाया ३१५°/४५°।</li>\n<li>तिथियाँ और घटनाएँ: अर्थशास्त्र, सी-यू-ची (बौद्ध तीर्थयात्री का यात्रा-वृत्त), मानक भारतीय इतिहास और विकिपीडिया की काल-सूचियाँ, मिलाकर जाँची गईं।</li>\n<li>यह एक स्वतंत्र ऐतिहासिक-नक्शा अभ्यास है; विन्यास और इंजन जापानी “यामातो” प्रांत-नक्शे से लिए गए हैं।</li>\n</ul>\n<h2>६ · अभिलेख</h2>\n<p>नक्शे के बाहर चौदह अभिलेख हैं, कुछ युग के साथ बदलते हैं, बाक़ी पूरे नक्शे पर चलते हैं:</p>\n<ul>\n<li><b>व्यक्ति</b>: चार लाख से अधिक नाम, चौदह युगों में बँटे; जहाँ अभिलेख है वहाँ जीवनकाल, पद और चरित, साथ में नक्शे पर ठहराव।</li>\n<li><b>स्थान</b>: चार सौ से अधिक प्रविष्टियाँ — पुराना नाम, आज का स्थल, उपनाम और व्युत्पत्ति।</li>\n<li><b>गतिशील व्यक्ति</b>: हर नाम के साथ तिथि-युक्त यात्रा-क्रम, हर पड़ाव नक्शे पर खोजा जा सकता है।</li>\n<li><b>राज्य</b>: बानवे अभिलेख — राजधानी, आरंभ और अंत; इक्यावन में “स्थापना, चरम, पतन” के अलग खंड, और एक ही ढाँचे की सत्ताएँ आपस में जुड़ी हैं।</li>\n<li><b>स्रोत</b>: सात सौ से अधिक अंश, ऋग्वेद से संविधान और चौदह-सूत्रीय माँग तक, मूल पाठ और टिप्पणी के साथ।</li>\n<li><b>क्षेत्र-इतिहास</b>: इक्यावन क्षेत्रों का एक-एक विवरण — कितनी सत्ताओं ने रखा, किन वर्षों में, सबसे लंबा किसका रहा; “यह ढाँचा” सीधे उस ढाँचे पर ले जाता है।</li>\n<li><b>तीर्थ</b>: एक सौ तिरसठ स्थल — सांची, बोधगया, अजंता, एलोरा से तंजावुर, कोणार्क, खजुराहो, जामा मस्जिद और गोवा के बॉम जीसस तक; तिथि, सम्प्रदाय और शेषावशेष।</li>\n<li><b>दुर्ग</b>: एक सौ बावन किले — चित्तौड़, कुंभलगढ़, ग्वालियर से रायगढ़, गोलकुंडा, लाहौर तक; निर्माता, स्थिति और हाथ-बदल।</li>\n<li><b>बंदरगाह</b>: बयासी बंदरगाह — लोथल, मुज़िरिस से कालीकट, सूरत, बम्बई तक; खुलने का वर्ष और उतार-चढ़ाव।</li>\n<li><b>युद्ध</b>: छप्पन मैदान — वज्जि-युद्ध से दिल्ली की घेराबंदी तक; वर्ष, पक्ष और नक्शे पर असर।</li>\n<li><b>काव्य</b>: दो सौ चवालीस अंश — ऋग्वेद के सृष्टि-गीत से १९४७ की आधी रात के भाषण तक, संस्कृत, पालि, तमिल, हिंदी, उर्दू, बांग्ला में; मूल, लिप्यंतरण, अनुवाद और टिप्पणी।</li>\n<li><b>मार्ग</b>: एक सौ सत्ताईस मार्ग — उत्तरापथ, दक्षिणापथ से ग्रैंड ट्रंक, चीन-समुद्री मार्ग और चाय-घोड़ा मार्ग तक, मील और राह का हाल।</li>\n<li><b>विद्रोह</b>: एक सौ अठारह उठान — किसान, वनवासी, सिपाही; कारण, क्रम और परिणाम।</li>\n</ul>\n<p>घटनाएँ तीन सौ छप्पन हैं, पहले संस्करण से दोगुनी से अधिक; ज़ोर शिल्प, व्यापार और स्थानीय बदलाव पर, केवल लड़ाइयों पर नहीं।</p>\n<p>हर युग के साथ “समकालीन विश्व” और “समकालीन चीन” के छोटे खंड भी हैं — अलेक्ज़ेंडर की चढ़ाई से संयुक्त राष्ट्र की स्थापना तक, और लियांगझू व यिन-अभिलेखों से १९११ तक।</p>\n<p class=\"doc-note\">सभी सीमाएँ शास्त्र के आधार पर बनी संकेतात्मक पुनर्रचनाएँ हैं, सर्वेक्षण नहीं। किसी तिथि या स्वामी में भूल दिखे तो बताइए — एक ढाँचा डेटा-पाइपलाइन की एक पंक्ति में रहता है, सुधार तुरंत हो जाता है।</p>\n</div>",
story: "<div class=\"doc-body\">\n<p class=\"doc-kicker\">निर्माण-टिप्पणी · MAKING OF</p>\n<h1>रंग क्षेत्र से क्यों</h1>\n<p class=\"doc-lead\">भारत के इतिहास का कोई भी नक्शा उसी उलझन से टकराता है: मौर्य, गुप्त और मुग़ल — किसी की सीमा आज के अर्थ में नहीं थी। ग्रंथ विजय बताते हैं, पुरातत्त्व सांस्कृतिक क्षेत्र, अभिलेख दो शताब्दियाँ। तीनों में मेल नहीं।</p>\n<h2>१ · सरहद खींचना छोड़ दिया</h2>\n<p>पहला प्रयास स्रोतों से सीमाएँ निकालता था। वही राजा दूसरी किताब में दोगुना बड़ा निकला, और परतें चढ़े रंग पढ़ने वाले को कुछ नहीं बताते थे। इसलिए नक्शा उलटी तरफ़ से बना: उपमहाद्वीप को इक्यावन ऐसे क्षेत्रों में काटा जिनका भौगोलिक अर्थ स्थिर है, फिर ढाँचा-दर-ढाँचा तय किया कि कौन किसे रखता था।</p>\n<h2>२ · एक क्षेत्र, एक शासक</h2>\n<p>एक ढाँचे में एक क्षेत्र केवल एक सत्ता का हो सकता है। निर्माण-स्क्रिप्ट इसे लागू करती है और टकराव पर रुक जाती है। इसलिए नक्शे में कभी रंग नहीं चढ़ते, न अंतःक्षेत्र, न गुँथी रेखाएँ; क़ीमत यह है कि मातहत और साझा इलाक़ों को एक ही पक्ष में डालना पड़ता है, और हर ढाँचे की टिप्पणी बताती है कि कौन-सा।</p>\n<h2>३ · भू-आकृति सजावट नहीं</h2>\n<p>उभार सार्वजनिक ऊँचाई-टाइलों से जोड़ा गया, नए प्रक्षेप में डाला गया और ३१५°/४५° पर छाया दी गई। ख़ैबर और बोलान के दर्रे, दक्कन की वर्षा-छाया, गंगा-सिंधु की कछारी मिट्टी तय करती है कि सेनाएँ और काफ़िले कैसे चलेंगे — यह किसी सरहद की रेखा से अधिक भरोसेमंद तथ्य है।</p>\n<h2>४ · “यामातो” की छत्रछाया में</h2>\n<p>विन्यास जापानी प्रांत-नक्शे से आया: चावल-काग़ज़ की ज़मीन, सिंदूरी, छोटा अक्षर, दाईं ओर इतिहास-स्तंभ, नीचे अनुपातिक पट्टी। दूसरे महाद्वीप पर एक ही दृश्य-भाषा, ताकि कुछ नया सीखना न पड़े। इंजन और डेटा-संरचना नई हैं।</p>\n<h2>५ · शेष काम</h2>\n<ul>\n<li>तट-रेखाओं में ज़िला-जोड़ के कारण पाँच-दस किलोमीटर के अंतराल रह जाते हैं, जहाँ भू-आकृति झलकती है।</li>\n<li>छोटे राज्य ज़ूम करने तक केवल राजधानी-बिंदु बनकर रहते हैं।</li>\n<li>अट्ठाईस ढाँचों का स्वामित्व अभी जाँचा जा रहा है, विशेषकर दक्कन और पूर्वोत्तर।</li>\n</ul>\n<p class=\"doc-note\">कुछ ग़लत लगे तो ढाँचा और खंड बताइए: एक निर्धारण पाइपलाइन की एक पंक्ति है, और पूरा नक्शा एक मिनट में फिर बन जाता है।</p>\n</div>"
};
const DOC_PAGES = {
"guide": {
"zh": "<div class=\"doc-body\">\n  <div class=\"doc-kicker\" style=\"margin-top:22px\">五天竺图谱 · FIVE INDIAS ATLAS</div>\n  <h1>使用说明与凡例</h1>\n  <p class=\"doc-lead\">一张可拖动、可按年推进的印度次大陆历史地图。五十一历史大区为最小着色单元，二十八帧覆盖前 3300 年至 1947 年。</p>\n  <h2>一 · 怎么操作</h2>\n  <ul>\n    <li>拖动地图平移，滚轮或双指缩放，双击放大，松手带一点惯性；右下角「复位视图」回到全图，比例尺随缩放换算。</li>\n    <li>拖动底部色带、点击某一段断代，或在右侧输入年份，都可切换帧。</li>\n    <li>播放钮从当前年份连续推进，点击倍速可在 0.5× / 1× / 2× / 4× 间切换。</li>\n    <li>「寻址小测」有三种玩法：<b>寻址</b>给大区名，在地图上点出来，答错会标出方位；<b>排年代</b>给四个人名，按生年由早到晚依次点选，交卷后标出正确次序；<b>接句</b>给一段诗文的上句，从四项中挑出下一句，答后补出全篇与出处。三式各八题。</li>\n    <li>键盘：<code>←</code> <code>→</code> 逐节点跳转，<code>空格</code> 播放或暂停，<code>+</code> <code>-</code> 缩放，<code>0</code> 复位，<code>/</code> 聚焦搜索；搜索结果用 <code>↑</code> <code>↓</code> 选、<code>回车</code> 跳、<code>Esc</code> 收起。</li>\n    <li>点击地图上的势力色块或图例条目可高亮；点击右栏事件会定位到该地点。</li>\n    <li>右上「图层」八类开关：势力疆域、国名、大区界线、河川、圣迹地名、史迹、地形晕渲、旧岸古港；海纹为底图装饰，不单列开关。</li>\n    <li>地图右缘「全图」标签收起右栏；手机上点地图空白处可收起史志抽屉。</li>\n    <li>右上 <code>⋯</code>：「复制此刻的链接」把当前帧做成可分享的地址，「存下这一帧 · 图片」把眼前这幅图连同题签导出为 PNG。</li>\n    <li>右栏首段为「帧记」，随每一帧更换：同一断代的两帧，所记的事也不同；其下才是这一断代的总述。</li>\n    <li>右栏「人物 · 略传」每人可点开：生卒、身份、小传、关联史事、同代人物；点同代人物换人，点「跳到这一年」把年表拨到该年。</li>\n    <li>图例每个政权名后的小「志」，可读该政权的本末；侧栏「文献 · 引文」点开可见出处与按语。</li>\n    <li>放大后地图上会出现历史大区名（如摩揭陀、哲罗），点它可读该区两千余年的归属沿革。</li>\n  </ul>\n  <h2>二 · 什么是「大区」</h2>\n  <p>以摩揭陀、憍萨罗、羯陵伽、哲罗、朱罗、潘地亚等五十一个大区为最小单元，把每个断代的势力归属折算为整块色块。同一帧内一个大区只归一个势力，因此不会出现叠色、飞地或界线穿插。大区边界取现代行政单元的归并，不是历史疆界。</p>\n  <h2>三 · 断代与帧</h2>\n  <p>十四断代、二十八帧。首段自前 3300 年始，1947 年终。年表为线性刻度，近世断代在幅度上被压缩，这是刻度的代价，不是史实的比例。</p>\n  <h2>四 · 边界性质</h2>\n  <p>古代王朝没有现代国界。色块表示「势力所及」，河间、丛林、边地往往只是羁縻或朝贡；着色深浅与面积都不表示控制强度。近现代帧的土邦与英属省亦按大区归并，仅作示意。</p>\n  <h2>五 · 数据与许可</h2>\n  <ul>\n    <li>行政底图：गाडम 4.1（印度到县，邻国到一级），经合并、简化后归并为五十一大区。</li>\n    <li>地形：AWS Open Data Terrain Tiles（SRTM / GMTED2010 / ETOPO 合成），hillshade 315°/45°。</li>\n    <li>年代与事件：《政事论》《大唐西域记》、各家印度史及维基百科年表校订。</li>\n    <li>本项目为独立的历史地图习作，版式与引擎参考「大和物语」日本令制国图。</li>\n  </ul>\n  <h2>六 · 志书</h2>\n  <p>地图之外另立十四部志书，或随断代更换，或通览全图：</p>\n  <ul>\n    <li><b>人物志</b>五百七十七人，分属十四代，各记生卒、身份、小传；五百七十七人皆有行迹，共一千三百二十三条，逐年系事、可点地定位。</li>\n    <li><b>地名志</b>二百一十九条，古称与今地对校：梵名、巴利名、汉译名并列，附今属与词源。</li>\n    <li><b>政权志</b>九十二条，记都城、起讫与制度大略；其中五十二家另分「立国、极盛、亡」三段细述，同一帧并存诸政权可互跳。</li>\n    <li><b>文献</b>一百三十条，自《梨俱吠陀》至宪法序言与真纳十四点，均附原文对照与按语。</li>\n    <li><b>区域沿革</b>五十一大区各一条：点地图上的大区名，或搜区名，可读此区二十八帧换了几个主人、各在哪一年、最长一段属谁，「看这一帧」直接跳到那一帧。</li>\n    <li><b>关隘志</b>二十三处山口，自开伯尔、波伦至帕尔加特，记海拔、所属与扼守之要；点「定位」可落到图上。</li>\n    <li><b>寺塔志</b>二十六处，自桑奇、摩诃菩提、阿旃陀、埃洛拉至坦贾武尔、科纳拉克、卡朱拉霍、贾玛清真寺、果阿仁慈耶稣堂，记起讫、宗派与存毁。</li>\n    <li><b>城堡志</b>二十座，自奇托尔、贡布尔加尔、瓜利尔至赖格尔、戈尔孔达、拉合尔堡，记筑者、扼守之要与几次易手。</li>\n    <li><b>海港志</b>二十二处码头，自罗塔尔、穆吉里斯至卡利卡特、苏拉特、孟买，记开港年代、所属与兴废；点「定位」可落到图上。</li>\n    <li><b>战役志</b>二十役，自跋阇之役至德里之围，记年份、双方与何以改图；点「定位」落到战场。</li>\n    <li><b>诗文</b>三十八段，自《梨俱吠陀》创造之歌至一九四七年的午夜演说，梵、巴利、泰米尔、印地、乌尔都、孟加拉诸语并列拉丁转写、中译与按语。关隘、海港、战役、寺塔、城堡、诗文与「同年中国」对照在右上 <code>⋯</code> 中打开，亦可搜索直达。</li><li><b>驿路</b>十四条，自北方大道、南方大道至大干道、中国海路与茶马道，各记起讫、里程与道上所见；每条可在地图上定位。</li><li><b>民变</b>十二起，自一七六〇年桑亚西起义至一九四六年特伦甘纳与皇家海军起义，各记缘由、经过与结局；每起可在地图上定位。</li>\n  </ul>\n  <p>史事三百五十六条，较初版增一倍余，多补社会、工艺、海贸与地方之变，不专记征伐。</p>\n  <p>右栏末尾另有「同期寰宇」与「同期唐土」两段：「同期唐土」每代四至六条，列中国同时之大事，自良渚、殷墟甲骨至洋务、辛亥，点这一段可展开十四断代的中国对照表，看清印度每一代时华夏在做什么；「同期寰宇」每代四至五条，自亚历山大东征至联合国成立，以便与印度之变对照。</p>\n  <p class=\"doc-note\">所有边界均为据史籍的示意性复原，不可用作权威或测绘依据。若发现年代或归属有误，请以史料为据指出，图上可改。</p>\n</div>",
"en": "<div class=\"doc-body\">\n<p class=\"doc-kicker\">FIVE INDIAS ATLAS</p>\n<h1>How to read this map</h1>\n<p class=\"doc-lead\">A draggable, year-by-year historical atlas of the Indian subcontinent. Fifty-one historical regions are the smallest unit of colour; twenty-eight frames run from 3300 BCE to 1947.</p>\n<h2>1 · Moving about</h2>\n<ul>\n<li>Drag to pan, scroll or pinch to zoom, double-click to zoom in. <em>Reset view</em> returns to the whole map; the scale bar follows the zoom.</li>\n<li>Drag the bottom band, click a period, or type a year to change frame.</li>\n<li>Play advances year by year; the speed button cycles 0.5× / 1× / 2× / 4×.</li>\n<li>Keys: <code>←</code> <code>→</code> step frames, <code>space</code> plays, <code>+</code> <code>-</code> zoom, <code>0</code> resets, <code>/</code> focuses search.</li>\n<li>The quiz has three modes: <em>locate</em> (name a region, click it), <em>order</em> (put four lives in date order) and <em>finish the verse</em> (choose the closing line of a passage, then read the whole text). Eight questions each.</li>\n<li>Click a coloured region, a legend entry or an event to highlight or locate it.</li>\n<li><em>Layers</em> holds eight switches: polity fills, names, region outlines, rivers, sites and shrines, milestones, hillshade, and old shores. The sea ornament belongs to the base plate and is always on.</li>\n<li>In <em>⋯</em>: copy the link to this frame, or save the frame as a PNG plate.</li>\n<li>Every name under <em>Persons</em> opens a note: dates, office, life, related events, contemporaries. Contemporaries switch the panel; <em>Go to this year</em> moves the timeline.</li>\n<li>The small “note” after a polity in the legend opens its account; quotations in the side column open with source and comment.</li>\n<li>Zoom in and the historical region names appear; click one to read how that region changed hands over two thousand years.</li>\n</ul>\n<h2>2 · What a “region” is</h2>\n<p>Magadha, Koshala, Kalinga, Chera, Chola, Pandya and their neighbours: fifty-one blocks with stable geographic meaning. Every frame assigns each block to one power, so one colour means one ruler. The lines follow modern administrative unions, not historical frontiers.</p>\n<h2>3 · Periods and frames</h2>\n<p>Fourteen periods, twenty-eight frames, on a linear scale. Later centuries are compressed by the scale itself — a cost of the ruler, not a claim about history.</p>\n<h2>4 · What the borders mean</h2>\n<p>Ancient states had no borders in the modern sense. A colour means “influence reached here”; riverine, forested and frontier tracts were often tributary at most. Depth of colour and size of area say nothing about how tightly a place was held.</p>\n<h2>5 · Data</h2>\n<ul>\n<li>Base: गाडम 4.1, merged and simplified into fifty-one regions.</li>\n<li>Terrain: AWS Open Data Terrain Tiles, hillshade 315°/45°.</li>\n<li>Dates and events: Arthashastra, the Great Tang Records, standard histories and Wikipedia chronologies, cross-checked.</li>\n<li>An independent exercise in historical cartography; layout and engine follow the Nihon map of “Yamato Monogatari”.</li>\n</ul>\n<h2>6 · The registers</h2>\n<p>Fourteen registers: a few change with the period, the rest span the whole map.</p>\n<ul>\n<li><b>Persons</b>, 577 across fourteen periods, each with dates, office and a short life, plus two stops apiece on the map.</li>\n<li><b>Places</b>, 219 entries pairing the old name with the modern site, with etymology.</li>\n<li><b>Persons in motion</b>: all 577 carry dated itineraries, 1303 stops in all, each locatable on the map.</li>\n<li><b>Polities</b>, 92 accounts of seat and span, of which 52 add separate sections on foundation, height and fall; powers of the same frame link to one another.</li>\n<li><b>Sources</b>, 130 passages from the Rigveda to the Constitution and the Fourteen Points, each with text and comment.</li>\n<li><b>Region through time</b>, one account for each of the 51 regions: click a region name on the map, or search it, to see how many powers held it across the 28 frames, in which years, and which held it longest.</li>\n<li><b>Temples</b>, 26 shrines from Sanchi and Bodh Gaya through Ajanta and Ellora to Thanjavur, Konark, Khajuraho, the Jama Masjid and Bom Jesus, with dates, faith and what survives.</li>\n<li><b>Forts</b>, 20 strongholds from Chittor and Kumbhalgarh to Raigad, Golconda and Lahore, with builder, site and the hands they passed through.</li>\n<li><b>Ports</b>, 22 harbours from Lothal and Muziris to Calicut, Surat and Bombay, with their opening years and fortunes; each can be located.</li>\n<li><b>Battles</b>, 20 fields from the Vajji war to the siege of Delhi, with the year, the sides and how the map changed after; each can be located.</li>\n<li><b>Passes</b>, 23 mountain gates from the Khyber and the Bolan to the Palghat, with altitude and what they commanded; each can be located on the map.</li>\n<li><b>Poetry</b>, 38 passages from the Hymn of Creation to the midnight speech of 1947, in Sanskrit, Pali, Tamil, Hindi, Urdu and Bengali, each with transliteration, translation and a note. Passes, ports, battles, temples, forts, poetry and the China table open from <code>⋯</code> and are searchable.</li>\n</ul>\n<p>Events now number 356, more than twice the first edition, weighted towards craft, trade and local change rather than battles alone.</p>\n<p>Each period also carries a short <b>world chronicle</b>, four or five dated entries from Alexander's march to the founding of the United Nations, so that Indian change can be read against events abroad. A <b>China</b> strip gives four to six dated entries for the same centuries; clicking it opens the full table across all fourteen periods.</p>\n<p class=\"doc-note\">All boundaries are schematic reconstructions, not survey data. Point out a wrong date or owner and it can be fixed: one frame lives in one line of the data pipeline.</p>\n</div>"
},
"story": {
"zh": "<div class=\"doc-body\">\n  <div class=\"doc-kicker\" style=\"margin-top:22px\">制作笔记 · MAKING OF</div>\n  <h1>为什么按「大区」着色</h1>\n  <p class=\"doc-lead\">做印度历史地图，绕不开一个麻烦：孔雀、笈多、莫卧儿这类帝国，从来没有现代意义上的边界。史书给的是「某王征服某地」，考古给的是文化分布，行政档案只有近两百年。三条线对不上。</p>\n  <h2>一 · 放弃画边界线</h2>\n  <p>最早试过按史料逐段手绘，结果同一位王在不同书里疆域差出一倍，图上一层一层的套色也读不出信息。于是改成：先把次大陆切成五十一片有稳定地理含义的大区，再判断每一帧里这块地归谁。色块只有归属，没有强弱，读者不会把推定的边界误当成测绘结果。</p>\n  <h2>二 · 一区一主</h2>\n  <p>同一帧内一个大区只能归一个势力。这条硬约束在生成脚本里校验，冲突直接报错。好处是图上永远不会出现叠色、飞地、界线互相穿插；代价是藩属、羁縻、双主之地只能择一。取舍写在每一帧的旁注里。</p>\n  <h2>三 · 地形不是装饰</h2>\n  <p>底图用 AWS 公开高程瓦片拼成，重投影到墨卡托后做 315°/45° 晕渲，再按高程分层配色。开伯尔山口、波伦山口、德干高原的雨影带、恒河与印度河的冲积平原，这些决定了军队和商队怎么走，比任何一条国界线都稳定。</p>\n  <h2>四 · 与「大和物语」的关系</h2>\n  <p>版式取自日本令制国那张图：米纸底、朱砂、细字标、右栏编年、底部比例色带。同一套视觉语言换一片大陆，读者不必重新学怎么读图。引擎与数据结构重写，只保留设计约定。</p>\n  <h2>五 · 还没做完的</h2>\n  <ul>\n    <li>海岸线在 GADM 县级单元并集处留有五到十公里的缝隙，现以地形本色呈现。</li>\n    <li>小国在默认缩放下只显示都城点，需放大才见国名。</li>\n    <li>二十八帧的势力归属仍在逐帧复核，尤其德干与东北部。</li>\n  </ul>\n  <p class=\"doc-note\">发现错误请直接指出具体帧与区块，改起来很快：一帧的归属写在数据管线里，重跑一次即可重建全站。</p>\n</div>",
"en": "<div class=\"doc-body\">\n<p class=\"doc-kicker\">MAKING OF</p>\n<h1>Why colour by region</h1>\n<p class=\"doc-lead\">Any map of Indian history runs into the same trouble: Mauryas, Guptas and Mughals never had borders in the modern sense. Texts give conquests, archaeology gives culture areas, archives cover two centuries. The three do not agree.</p>\n<h2>1 · Give up on drawing frontiers</h2>\n<p>The first attempt traced frontiers from the sources. The same king's realm came out twice as large in a different book, and stacked tints told the reader nothing. So the map was rebuilt the other way round: cut the subcontinent into fifty-one regions with stable geographic meaning, then decide, frame by frame, who held each one.</p>\n<h2>2 · One region, one ruler</h2>\n<p>A region can belong to only one power in a frame. The build script enforces it and fails on conflict. The map therefore never shows overlapping colour, enclaves or interleaved lines; the price is that tributaries and condominiums must be assigned to one side, and each frame's note says which.</p>\n<h2>3 · Terrain is not decoration</h2>\n<p>The relief is assembled from public elevation tiles, reprojected and shaded at 315°/45°. The Khyber and Bolan passes, the rain shadow of the Deccan, the alluvium of the Ganges and Indus decide how armies and caravans move — steadier facts than any frontier line.</p>\n<h2>4 · Under the aegis of “Yamato”</h2>\n<p>The layout comes from the Japanese province map: rice-paper ground, vermilion, small type, a chronicle column on the right, a proportional band below. One visual language across a second continent, so nothing has to be relearned. The engine and data structures are new.</p>\n<h2>5 · Still to do</h2>\n<ul>\n<li>Coastlines leave five-to-ten-kilometre gaps where county unions meet; terrain shows through.</li>\n<li>Small states appear only as capital dots until you zoom in.</li>\n<li>Ownership of all twenty-eight frames is still being rechecked, the Deccan and the north-east above all.</li>\n</ul>\n<p class=\"doc-note\">If something is wrong, name the frame and the block: an assignment is one line in the pipeline, and the whole atlas rebuilds in a minute.</p>\n</div>"
}
};
function applyLang() {
document.documentElement.lang = LANG === "zh" ? "zh" : LANG === "en" ? "en" : "hi";
const crestEl = document.querySelector(".crest-mark");
if (crestEl) crestEl.textContent = LANG === "hi" ? "भा" : LANG === "en" ? "IA" : "竺";
if (typeof buildPhysLabels === "function" && document.querySelector("#gl-phys")) buildPhysLabels();
const LOPT = {
hi: [["देव", "देवनागरी"], ["अं", "अंग्रेज़ी"], ["ची", "चीनी"]],
en: [["DEV", "Devanagari"], ["EN", "English"], ["中", "Chinese"]],
zh: [["天", "天城文"], ["EN", "英文"], ["中", "中文"]],
}[LANG] || [];
document.querySelectorAll(".lang-item").forEach((b, i) => {
const pair = LOPT[i]; if (!pair) return;
const c = b.querySelector(".li-code"), n = b.querySelector(".li-name");
if (c) c.textContent = pair[0];
if (n) n.textContent = pair[1];
});
const t = T[LANG];
$("#t-brand").textContent = t.brand;
$("#t-sub").textContent = t.sub;
const elLayers = $("#t-layers"); if (elLayers) elLayers.textContent = t.layers;
$("#t-stage").textContent = t.stage;
{ const e1 = $("#t-events"); if (e1) e1.textContent = LANG === "zh" ? "本断代全部事件" : LANG === "hi" ? "इस युग की सभी घटनाएँ" : "All events of this age"; }
{ const e2 = $("#t-major"); if (e2) e2.textContent = LANG === "zh" ? "重大事件" : LANG === "hi" ? "मुख्य घटनाएँ" : "Principal events"; }
{ const q1 = $("#t-quotes"); if (q1) q1.textContent = L3("文献 · 引文", "Sources · quotations", "स्रोत · उद्धरण"); }
{ const q2 = $("#t-world"); if (q2) q2.textContent = L3("同期寰宇", "The world meanwhile", "समकालीन विश्व"); }
const elFig = $("#t-figures"); if (elFig) elFig.textContent = t.figures || (LANG !== "zh" ? "Figures" : "人物 · 略传");
const elSeat = $("#t-seat-label"); if (elSeat) elSeat.textContent = t.seatLabel;
const elTp = $("#t-toggle-pane"); if (elTp) elTp.textContent = t.togglePane;
const elReset = $("#act-reset-camera span"); if (elReset) elReset.textContent = t.reset;
const elUnit = $("#inp-year"); if (elUnit) elUnit.setAttribute("aria-label", LANG !== "zh" ? "Year" : "年份");
$("#t-year").textContent = t.year;
$("#search-input").placeholder = t.ph;
document.querySelectorAll("[data-en],[data-hi]").forEach(el => {
if (el.dataset.zh == null) el.dataset.zh = el.textContent;
el.textContent = LANG === "zh" ? el.dataset.zh
: LANG === "en" ? (el.dataset.en || el.dataset.zh)
: (el.dataset.hi || el.dataset.en || el.dataset.zh);
});
{ const qc = $("#quiz-close"); if (qc) qc.title = L3("退出小测", "Close the quiz", "प्रश्नोत्तरी बंद कीजिए"); }
const pr = $("#promo-text");
if (pr) pr.textContent = LANG === "zh" ? "初来？" : LANG === "hi" ? "नए हैं?" : "New here?";
const pb = LANG === "zh"
? { first: "从哈拉帕看起", find: "找一处地名", random: "换一帧", quiz: "寻址小测" }
: LANG === "hi"
? { first: "हड़प्पा से शुरू करें", find: "स्थान खोजें", random: "दूसरा दृश्य", quiz: "क्षेत्र प्रश्नोत्तरी" }
: { first: "Start at Harappa", find: "Find a place", random: "Another frame", quiz: "Region quiz" };
document.querySelectorAll("[data-promo]").forEach(b => { const v = pb[b.dataset.promo]; if (v) b.textContent = v; });
$("#about-body").innerHTML = t.about;
const lb = $("#t-lang-label"); if (lb) lb.textContent = LANG === "zh" ? "中文" : LANG === "en" ? "EN" : "देव";
syncLangMenu();
document.querySelectorAll("[data-zh][data-en]").forEach(el => {
const v = el.dataset[LANG === "zh" ? "zh" : LANG === "hi" ? (el.dataset.hi || el.dataset.en) : "en"];
if (v) el.textContent = (LANG === "hi" && !el.dataset.hi) ? dv(v) : v;
});
document.title = LANG === "zh" ? "五天竺图谱 · 天竺历史地图" : LANG === "hi" ? "भारतवर्ष · भारत का ऐतिहासिक नक्शा" : "Five Indias Atlas";
const sBody = $("#src-body");
if (sBody && sBody.innerHTML) { sBody.innerHTML = SRC_DOC[LANG] || SRC_DOC.zh; const st2 = $("#src-title"); if (st2) st2.textContent = LANG === "zh" ? "资料来源" : LANG === "hi" ? "स्रोत" : "Sources"; }
document.querySelectorAll("[data-en]").forEach(el => {
if (!el.dataset.zh) el.dataset.zh = el.textContent;
el.textContent = LANG === "zh" ? el.dataset.zh : (LANG === "hi" ? (el.dataset.hi || dv(el.dataset.en)) : el.dataset.en);
if (el.dataset.ariaEn) {
if (!el.dataset.ariaZh) el.dataset.ariaZh = el.getAttribute("aria-label") || "";
el.setAttribute("aria-label", LANG !== "zh" ? el.dataset.ariaEn : el.dataset.ariaZh);
}
});
if (geneMode) { if (geneKey) renderGenealogy(geneKey); else genePlaceholder(); }
buildPaleo();
if (RIVERS_GEO) buildRivers(RIVERS_GEO);
if (DATA) {
buildTimeline();
const st = curStage || DATA.stages[0];
const fid = curFrame || st.frames[0].id;
gotoFrame(fid, { silent: true });
}
}
function syncLangInUrl() {
const q = new URLSearchParams(location.search);
if (LANG === "zh") q.delete("lang"); else q.set("lang", LANG);
const qs = q.toString();
history.replaceState(null, "", qs ? "?" + qs : location.pathname);
}
function setLang(next) {
if (next !== "zh" && next !== "en" && next !== "hi") return;
const svg = $("#atlas");
const pane = $("#chronicle-pane");
const keepPane = pane ? pane.scrollTop : 0;
if (svg) svg.classList.add("is-lang-switch");
LANG = next;
localStorage.setItem("bharat-lang", LANG);
applyLang();
if (pane && keepPane) {
pane.scrollTop = keepPane;
requestAnimationFrame(() => { if (pane.scrollTop !== keepPane) pane.scrollTop = keepPane; });
}
if (svg) requestAnimationFrame(() => requestAnimationFrame(() => svg.classList.remove("is-lang-switch")));
syncLangInUrl();
syncLangMenu();
}
function syncLangMenu() {
const menu = $("#lang-menu");
if (!menu) return;
menu.querySelectorAll(".lang-item").forEach(it => it.setAttribute("aria-checked", it.dataset.lang === LANG ? "true" : "false"));
}
function openPanel() { if (window.innerWidth <= 900) $("#workspace-body").classList.add("pane-open"); }
const isLocal = /^(localhost|127\.0\.0\.1)$/.test(location.hostname);
if ("serviceWorker" in navigator && location.protocol.startsWith("http")) {
if (isLocal) {
navigator.serviceWorker.getRegistrations().then(rs => rs.forEach(r => r.unregister())).catch(() => {});
caches && caches.keys && caches.keys().then(ks => ks.forEach(k => caches.delete(k))).catch(() => {});
} else {
window.addEventListener("load", () => navigator.serviceWorker.register("sw.js").catch(() => {}));
}
}
boot();
})();