# -*- coding: utf-8 -*-
import json
Q=[]
def a(zh,en,by,lang,when,orig,text,text_en,note):
    Q.append({"zh":zh,"en":en,"by":by,"lang":lang,"when":when,"orig":orig,"text":text,"text_en":text_en,"note":note})

a("创造之歌（末四句）","The Hymn of Creation","《梨俱吠陀》10.129","梵语","约前 1200—前 900",
  "ko addhā veda ka iha pra vocat / kuta ājātā kuta iyaṃ visṛṣṭiḥ",
  "谁知其真？谁于此言之？此造物自何而生？\n神祇后于世界而生，则谁知之？\n彼之监临者，或在最高之天，唯彼知之，或亦不知。",
  "Who truly knows? Who here can say from where this creation came?\nThe gods came after, so who can tell?\nPerhaps the One who watches from the highest heaven knows — or does not.",
  "印度最古老的怀疑之诗。它不回答创世，只把「不知」写成了庄严的句子，与后世一切创世神话相区别。")
a("黎明颂","Hymn to Dawn","《梨俱吠陀》1.113","梵语","约前 1400—前 1000",
  "eṣā divo duhitā praty adarśi / jyotir vapuṣī prasāritāntā",
  "天之女已现于东方，光之形展开其边；\n她如少女盛装而行，众目随之而开。",
  "The daughter of heaven has appeared in the east, her body of light unfolding;\nlike a girl dressed for the day she walks, and every eye opens with her.",
  "黎明是吠陀诗中最常被歌唱的女神。她每日新生、每日老去，成为「时间」最早的抒情形象。")
a("彼即尔","That Thou Art","《歌者奥义书》6.8.7","梵语","约前 700—前 500",
  "sa ya eṣo 'ṇimā etad ātmyam idaṃ sarvaṃ / tat satyaṃ sa ātmā / tat tvam asi śvetaketo",
  "此至微者，即此万物之我。\n此即真实，此即自我。\n「彼即尔」，室吠多迦。",
  "The subtle essence here is the self of all this.\nThis is the real, this is the self.\nThat thou art, Svetaketu.",
  "父以盐水、以种子、以树心三次教子，末以一句收束。此句后世成为不二论之根本。")
a("从虚妄引我至真实","Lead Me from the Unreal","《广林奥义书》1.3.28","梵语","约前 700—前 500",
  "asato mā sad gamaya / tamaso mā jyotir gamaya / mṛtyor mā amṛtaṃ gamaya",
  "引我自虚妄至真实，\n自黑暗至光明，\n自死亡至不死。",
  "From the unreal lead me to the real,\nfrom darkness lead me to light,\nfrom death lead me to the deathless.",
  "三句一组的祈愿，后世一切印度教仪式的收束语。短、直、无譬喻，是奥义书最著名的一句。")
a("业瑜伽","On Action","《薄伽梵歌》2.47","梵语","约前 200—200",
  "karmaṇy evādhikāras te / mā phaleṣu kadācana",
  "汝之权利唯在行动，不在其果；\n勿以果为动机，亦勿执于不为。",
  "Your right is to action alone, never to its fruits;\nlet not the fruit be your motive, nor cling to inaction.",
  "克里希纳对阿周那所说。此颂把「责任」与「结果」分开，是印度伦理最常被引用的一节。")
a("双品首颂","The First Verse","《法句经》1","巴利语","约前 300—100",
  "manopubbaṅgamā dhammā / manoseṭṭhā manomayā",
  "诸法意先行，意主、意所造。\n若人以染污之意而言而行，\n苦即随之，如轮随牛足。",
  "Mind precedes all things, mind is their chief, they are mind-made.\nIf one speaks or acts with a corrupted mind,\npain follows, as the wheel follows the ox's hoof.",
  "南传佛典第一句。车轮随牛足之喻，把因果说成最日常、也最不可逃的事。")
a("首颂","The First Kural","蒂鲁库拉尔 1","泰米尔语","约前 300—300",
  "akara mudala eḻutt ellām / ādi bhagavan mudarṟē",
  "「阿」为诸字之首，\n如神为世界之始；\n此字母之序，即万物之序。",
  "As 'a' is the first of letters,\nso the Primal One is the beginning of the world;\nthe order of the alphabet is the order of things.",
  "泰米尔语最尊的箴言集，一千三百三十对句，讲德、利、欲。首颂以字母起兴，把语言本身当作神学的入口。")
a("《云使》首颂","The Cloud Messenger","迦梨陀娑","梵语","约 4—5 世纪",
  "kaścit kāntāvirahaguruṇā svādhikārāt pramattaḥ / śāpenāstaṃgamitamahimā varṣabhogyena bhartuḥ",
  "有药叉，因主之诅咒而失其威光，\n与爱妻别，居罗摩山之一年；\n于雨月之初，见云，遂托之传语。",
  "A yaksha, stripped of his power by his master's curse, separated from his wife for a year,\nsees a cloud at the first month of rain, and asks it to carry a message.",
  "一百二十颂的长诗，写一个被贬的精灵托云传书。印度「 messenger poem 」体例之祖，自此仿作者不绝。")
a("「你到哪里找我」","Where Do You Seek Me","卡比尔","印地语","15 世纪",
  "moko kahāṃ ḍhūṇḍhe re bande / maiṃ to tere pāsa meṃ",
  "你到哪里找我，我的仆从？\n我就在你身边。\n我既不在庙里，也不在清真寺，\n不在迦尸，不在麦加。",
  "Where do you seek me, O man? I am beside you.\nI am neither in the temple nor in the mosque,\nnot in Kashi, not in Mecca.",
  "织工卡比尔以此讥两教之仪。他的诗不立庙、不设像，只说「身边」，因此最难被制度收编。")
a("《Japji》开篇","The Opening of Japji","那纳克","旁遮普语","约 1500",
  "ādi sach jugādi sach / hai bhī sach nānak hosī bhī sach",
  "太初为真，历劫为真，\n今亦为真；那纳克说：将来亦为真。",
  "True in the beginning, true through the ages,\ntrue now; says Nanak, true it shall be hereafter.",
  "锡克教根本祷文之首。四句只用「真」一字反复，把神的永恒写成时间的四段。")
a("「母亲，我没吃黄油」","Mother, I Did Not Eat the Butter","苏尔达斯","布拉吉语","16 世纪",
  "maiyā morī maiṃ nahīṃ mākhana khāyo",
  "母亲，我没吃黄油。\n你看我嘴上有没有？\n——黑天说谎，眼里全是笑。",
  "Mother, I did not eat the butter.\nLook, is there any on my lips?\n— Krishna lies, and his eyes are laughing.",
  "苏尔达斯写黑天童年最著名的一首。神被写成撒谎的孩子，虔信因此有了家常的温度。")
a("「我唯有基里达尔」","None but the Mountain-Holder","米拉巴伊","拉贾斯坦语","16 世纪",
  "mere to giridhara gopāla / dūsarā nā koī",
  "我唯有持山者，别无他。\n无论世人称我疯、称我弃妇，\n我既属他，便不再属谁。",
  "I have none but the mountain-holder.\nCall me mad, call me a woman cast off —\nhaving given myself to him, I am no one else's.",
  "米拉巴伊弃宫室、行遍北印，以此句答一切非难。她的诗在民间传唱至今，比任何碑铭都久。")
a("「心无畏惧处」","Where the Mind Is Without Fear","泰戈尔《吉檀迦利》35","孟加拉语","1910",
  "citta jethā bhayaśūnya, śira jethā unnata",
  "心无畏惧处，头高昂处，\n知识自由处，世界未裂为墙处，\n言辞自真理之渊流出之处——\n父啊，让我的国醒入那样的天。",
  "Where the mind is without fear and the head is held high,\nwhere knowledge is free, where the world has not been broken into fragments by narrow walls —\ninto that heaven of freedom, my Father, let my country awake.",
  "英译于 1912 年，次年得诺贝尔文学奖。印度独立后此诗常被当作「国之祷词」诵读。")
a("「我们的印度斯坦」","Our Hindustan","伊克巴尔","乌尔都语","1904",
  "sāre jahāṃ se acchā hindostāṃ hamārā",
  "我们的印度斯坦，胜过全世界；\n我们是它的夜莺，它是我们的花园。",
  "Better than all the world is our Hindustan;\nwe are its nightingales, and it is our garden.",
  "伊克巴尔早年的爱国诗，后被两地分别传唱。一首诗分属两国，是南亚近代史最沉默的注脚。")
a("「与命运的相约」","A Tryst with Destiny","尼赫鲁","英语","1947",
  "Long years ago we made a tryst with destiny, and now the time comes when we shall redeem our pledge",
  "多年以前，我们与命运有约；\n如今时候到了，我们要践此约。\n不是全部，也不是部分，而是全部地。",
  "Long years ago we made a tryst with destiny, and now the time comes when we shall redeem our pledge —\nnot wholly or in full measure, but very substantially.",
  "一九四七年八月十四日午夜，制宪会议前的演说。开篇一句成为印度独立最常被引用的句子。")
a("「万物皆吾乡」","Every Town Is Home","迦尼亚恩·蓬贡德兰纳尔《八卷诗集》192","泰米尔语","约 1—3 世纪",
  "yātum ūrē yāvarum kēḷir",
  "万物皆吾乡，众人皆吾亲；\n恶与善非他处所生，\n皆自人为。",
  "Every town is my home, every man my kin;\nneither evil nor good comes from elsewhere —\nboth are made by men.",
  "桑伽姆诗中最早表达「天下皆乡」的一首。二十世纪泰米尔纳德邦以此句为铭，刻于邦徽。")
a("「我见大地如母」","The Earth as Mother","《阿闼婆吠陀》12.1","梵语","约前 1000—前 700",
  "mātā bhūmiḥ putro ahaṃ pṛthivyāḥ",
  "大地为母，我为大地之子；\n雨为父，此处为吾家。",
  "The earth is my mother, I am the earth's son;\nrain is the father, and here is my home.",
  "《地母赞》以母子关系说人与土。此诗与后世一切「土地」观念直接相连，也是印度环境思想最早的文本之一。")
json.dump(Q,open("/home/user/Doubao/chats/38459493251114242/bharat-site/data/poems.json","w",encoding="utf-8"),ensure_ascii=False,separators=(",",":"))
print("poems",len(Q))
