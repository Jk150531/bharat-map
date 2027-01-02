# -*- coding: utf-8 -*-
import json
B=json.load(open("data/person-bio.json",encoding="utf-8"))
P=json.load(open("data/persons.json",encoding="utf-8"))
C={"王舍城":(24.88,85.42),"舍卫城":(27.51,82.05),"憍赏弥":(25.34,81.39),"迦毗罗卫":(27.58,83.05),
"呾叉始罗":(33.75,72.79),"弥萨罗":(26.73,85.93),"华氏城":(25.60,85.14),"布路沙布逻":(34.00,71.55),
"波罗奈":(25.32,82.97),"斯利那加":(34.08,74.80),"建志补罗":(12.84,79.70),"那烂陀":(25.14,85.44),
"阿逾陀":(26.80,82.20),"象城":(28.03,77.60),"秣菟罗":(27.49,77.67),"斯林格里":(13.42,75.25),
"阿努拉德普勒":(8.35,80.40),"吠舍离":(25.99,85.13)}
ZH={p["zh"] for p in P}
N=[]
def a(nm,y,site,hz,tz,hz_en,tz_en):
    if nm not in ZH: print("no person",nm); return
    lo,la=C[site]
    N.append((nm,{"y":y,"hz":hz,"tz":tz,"site":site,"lon":lo,"lat":la,"hz_en":hz_en,"tz_en":tz_en}))

a("阿耆多·翅舍钦婆罗",-520,"王舍城","四大成身","谓身但地水火风，死则四散，施与杀、善与恶皆无来世之报，故不立戒。","Four elements","The body is only earth, water, fire and air; death scatters them, and giving and killing bear no fruit hereafter.")
a("阿耆多·翅舍钦婆罗",-500,"王舍城","断灭之论","其说被佛经列为「断灭见」之首，与耆那「不害」、佛「业报」三方对立。","Annihilation","The canon lists his as the first annihilationist view, against Jain non-harm and Buddhist karma.")
a("波拘陀·迦旃延",-520,"王舍城","七要素常住","立地水火风苦乐命七者常住不坏，互不相犯，故杀人者刀过其间而无罪。","Seven permanents","Earth, water, fire, air, pleasure, pain and life are permanent and untouched, so a blade kills nothing.")
a("波拘陀·迦旃延",-500,"王舍城","命与非命","其说以「命」为独立之实，不依身而住，与耆那「命」说相近而结论相反。","Life as substance","He made life a substance apart from the body, close to the Jain view and opposite in result.")
a("散惹耶·毗罗梨子",-520,"王舍城","鳗鱼之智","遇他宗问难，辄以「亦非亦不非」两可之答回避，时人称为「鳗鱼之智」。","The eel-wriggle","Pressed by rivals, he answered neither so nor otherwise, and men called it the eel-wriggle.")
a("散惹耶·毗罗梨子",-500,"王舍城","二大弟子去","舍利弗与目犍连率二百五十人从其学，后转依佛，其众遂空。","His pupils leave","Sariputta and Moggallana brought two hundred and fifty followers, then went over to the Buddha.")
a("末伽梨·拘舍罗",-520,"王舍城","一切命定","主「无因无缘，众生自净」，谓经八万四千劫皆自尽苦，修与不修无别。","All is fixed","He taught that beings purify themselves without cause through eighty-four thousand aeons, effort making no difference.")
a("末伽梨·拘舍罗",-500,"王舍城","裸形苦行","其派以裸形、不浴、不卧为戒，与耆那同苦行而异其说，后与摩诃毗罗分裂。","Naked austerity","His Ajivikas went naked, unwashed and unsleeping, close to the Jains in practice and apart in doctrine.")
a("富兰那·迦叶",-520,"王舍城","无作无报","谓自作、教他作、杀、盗、施皆无功德罪报，为六师中最彻底之否定业说者。","No action, no fruit","Doing, causing to do, killing, giving — none carries merit or guilt, the most radical denial of karma.")
a("富兰那·迦叶",-500,"王舍城","百千人之师","传说其众五百，与佛、耆那并称当世三大教团，其说后不传。","Five hundred followers","Tradition gives him five hundred, a third teacher beside the Buddha and Mahavira; his doctrine died out.")
a("波斯匿王",-540,"舍卫城","并迦尸","即位后与迦尸联姻而并其地，憍萨罗遂为恒河中游之强。","Taking Kashi","He married into Kashi and absorbed it, making Koshala the power of the middle Ganges.")
a("波斯匿王",-510,"舍卫城","祇园布金","以黄金铺地之价购祇陀太子之园，施佛为精舍，佛于此说经二十余年。","Buying the Jetavana","He bought Prince Jeta's grove by covering it with gold and gave it to the Buddha.")
a("优陀延王",-490,"憍赏弥","琴手之王","传说为最早之「维纳」琴手，以琴喻法，与佛弟子论「声」之有无。","The vina player","Legend makes him the first vina player, who reasoned on sound with the Buddha's monks.")
a("优陀延王",-470,"憍赏弥","联姻争衡","娶摩揭陀之女而联姻，后与摩揭陀争，憍赏弥终为孔雀之东都。","Marriage and rivalry","He married a Magadhan princess, then fought Magadha; Kaushambi later served the Mauryas.")
a("迦毗罗",-560,"迦毗罗卫","二十五谛","立「自性」与「神我」，演为二十五谛，谓「知」与「境」之辨即解脱之门。","Twenty-five categories","He set nature against spirit in twenty-five categories, and knowledge of their difference as release.")
a("迦毗罗",-540,"迦毗罗卫","数论之祖","其说后为《数论颂》所本，与瑜伽合为「数论-瑜伽」一派，为六派之一。","Samkhya","His teaching, versified later, joined yoga as one of the six schools.")
a("迦那陀",-560,"呾叉始罗","极微之聚","立「极微」为不可分之实，以二微和合生「二微体」，层层聚为粗色。","Atoms","He made the atom indivisible, pairing into dyads and so upward into bodies.")
a("迦那陀",-540,"呾叉始罗","六句义","以「实、德、业、同、异、和合」六句摄一切法，为胜论之纲。","Six categories","Substance, quality, action, generality, particularity and inherence hold all things.")
a("阇弥尼",-450,"弥萨罗","祭仪之法","作《弥曼差经》，以「法」为祭仪所生之果，不立神，唯重「声」与「行」。","The law of ritual","His sutras make ritual itself the source of law, without a god, on the word and the act.")
a("阇弥尼",-430,"弥萨罗","声常","立「声」常住不灭，谓语句所表为「类」，与正理、佛教之说三方相攻。","Eternal word","He held sound eternal and meaning to lie in the class, against Nyaya and the Buddhists.")
a("跋达罗衍那",-350,"华氏城","梵为万因","作《梵书经》，以「梵」为生起、住持、还灭之因，为吠檀多诸派共典。","Brahman as cause","His sutras make Brahman the cause of the world's arising, staying and passing.")
a("跋达罗衍那",-330,"华氏城","「非此非此」","承《奥义书》「非此非此」之遮诠，立「梵」不可正面界定，唯可遮其所非。","Neti neti","Following the Upanishads, he defined Brahman only by negation, not this, not this.")
a("妙闻",-550,"波罗奈","《妙闻集》","集三百余种手术、百余器械，分外科八术，为印度外科之祖。","The compendium","Three hundred operations and a hundred instruments, surgery in eight kinds.")
a("妙闻",-520,"波罗奈","鼻成形与内障","以颊皮补鼻、以针拨内障，其术后传于阿拉伯，再入欧洲。","Rhinoplasty and cataract","He rebuilt noses from the cheek and couched cataracts; the methods reached Arab surgery and Europe.")
a("遮罗迦",150,"布路沙布逻","三病素","整理《遮罗迦集》，立「风、胆、痰」三病素与八要诊法，为内科之典。","Three humours","He set the compendium in order, with wind, bile and phlegm and eight diagnoses.")
a("遮罗迦",180,"布路沙布逻","译入巴格达","其书后译入巴格达，与希腊医学并读，为阿拉伯医家所宗。","Into Baghdad","The book was translated at Baghdad and read beside Galen.")
a("阿摩罗·辛哈",520,"华氏城","《阿摩罗词典》","以诗体分「天、地、人」诸门释词，一千六百颂收万言，为梵语最通行之辞典。","Amarakosha","His versified thesaurus, in sixteen hundred stanzas, arranged words by topic.")
a("阿摩罗·辛哈",540,"华氏城","注家累世","其书注家不绝，自 6 世纪至 19 世纪皆有疏，为梵语教育之入门。","A chain of commentaries","Commentaries ran from the sixth century to the nineteenth, and schoolboys began with it.")
a("迦尔哈纳",1149,"斯利那加","《王河》","以诗体写克什米尔诸王八千年，自神话至其当代，为印度最接近「史」之作。","River of Kings","His verse chronicle runs eight thousand years of Kashmir's kings down to his own day.")
a("迦尔哈纳",1150,"斯利那加","史笔之慎","自谓「取材旧志，不取传闻」，多引前代文书，为印度史学之异例。","Weighing sources","He claims to use old records rather than rumour, an exception in Indian letters.")
a("月称",630,"那烂陀","应成之破","以「归谬」破一切立论而不自立宗，注龙树《中论》，为应成派之祖。","Refutation by consequence","He refuted every thesis without holding one, and his commentary founded the Prasangika.")
a("月称",650,"那烂陀","入藏之典","其注后传入吐蕃，为藏传中观之正源，宗喀巴以下皆宗之。","Into Tibet","His commentary became the standard Madhyamaka of Tibet.")
a("蚁垤",-300,"阿逾陀","《罗摩衍那》","以「输洛迦」体写罗摩流放、楞伽之战与悉多之归，二万四千颂。","The Ramayana","Twenty-four thousand verses on Rama's exile, the war at Lanka and Sita's return.")
a("蚁垤",-280,"阿逾陀","蚁垤之喻","传其苦行时蚁垤覆身，故名「蚁垤」；其诗体以两行一颂，为梵语叙事之范。","The anthill","Ants are said to have built over him in meditation, whence his name and the couplet metre.")
a("摩咥里制吒",130,"秣菟罗","《一百五十赞》","以梵语颂佛之相好与慈悲，文辞为佛教诗之冠，玄奘译其部分入唐。","Hundred and fifty stanzas","His praise of the Buddha's form and mercy is the crown of Buddhist verse, partly translated by Xuanzang.")
a("摩咥里制吒",150,"秣菟罗","「莫能加也」","玄奘称其「文辞华丽，莫能加也」，其赞后为汉藏两地课诵所本。","Beyond amendment","Xuanzang says its diction admits no addition; it entered chanting in China and Tibet.")
a("曼达纳·米湿罗",820,"弥萨罗","七日之辩","与商羯罗辩论七日，约定败者为其弟子；其妻为评判，后亦从商羯罗学。","Seven days","He debated Shankara for seven days on terms that the loser become the other's pupil.")
a("曼达纳·米湿罗",840,"弥萨罗","行为与知识","主「祭仪之行」与「梵之知」并重，与商羯罗「唯知」之说有别，为不二论之别派。","Ritual and knowledge","He held ritual and knowledge both necessary, against Shankara's knowledge alone.")
a("商羯罗",800,"斯林格里","四方之游","自喀拉拉北游，遍与弥曼差、数论、佛教诸师辩论，卒于三十有二。","Walking the four quarters","He went north from Kerala debating Mimamsa, Samkhya and Buddhist masters, and died at thirty-two.")
a("商羯罗",815,"斯林格里","四大摩ठ","于斯林格里、普里、德瓦拉卡、乔希马ठ建四道场，立「十名」僧团，为不二论之基。","Four seats","He founded four seats and ten orders of monks, the frame of Advaita to this day.")
a("瓦遮斯波提·米湿罗",950,"弥萨罗","《有光》","注商羯罗《梵书经疏》，号《有光》，为不二论最精之疏。","Light","His gloss on Shankara's commentary is the finest of the Advaita sub-commentaries.")
a("瓦遮斯波提·米湿罗",970,"弥萨罗","六派之注","遍注正理、胜论、数论、瑜伽、弥曼差诸典，号「一切宗义之师」。","Commentator of all","He glossed Nyaya, Vaisheshika, Samkhya, Yoga and Mimamsa, and was called master of all systems.")
a("僧伽密多",-250,"阿努拉德普勒","携菩提树苗","自摩揭陀携菩提树之枝渡海，植于阿努拉德普勒，其树至今犹存。","The Bodhi sapling","She carried a branch of the Bodhi tree from Magadha and planted it at Anuradhapura.")
a("僧伽密多",-240,"阿努拉德普勒","立比丘尼僧团","为僧伽罗王之女授戒，立比丘尼僧团，南传之比丘尼传承自此始。","The order of nuns","She ordained the king's daughter and founded the order of nuns in Sri Lanka.")

for nm,row in N:
    B.setdefault(nm,[]).append(row)
json.dump(B,open("data/person-bio.json","w",encoding="utf-8"),ensure_ascii=False,separators=(",",":"))
print("add",len(N),"persons",len(B),"bios",sum(len(v) for v in B.values()))
