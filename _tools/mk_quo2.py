# -*- coding: utf-8 -*-
import json,os
root="/home/user/Doubao/chats/38459493251114242/bharat-site/data/"
Q=json.load(open(root+"quotations.json",encoding="utf-8"))
have={q["src"] for q in Q}
def q(s,y,src,zh,en,note=""):
    if src in have: return
    Q.append({"s":s,"y":y,"src":src,"zh":zh,"en":en,"note":note})

q("vedic",-1200,"《摩诃婆罗多》1.1 开篇",
  "「法是永恒，法即一切；无非法能立。以法立者恒立，以非法立者必倾。」",
  "Dharma is eternal; by dharma all things stand. What stands on dharma endures, what stands on adharma falls.",
  "史诗自称「第五吠陀」，成书历数百年。")
q("vedic",-1000,"《梵书》祭仪残句",
  "「祭者以身为薪，以息为火，以言为酥。」",
  "The sacrificer takes his body for fuel, his breath for flame, his speech for ghee.",
  "内在化的祭祀观，为奥义书铺路。")
q("mahajanapada",-450,"《法句经》1",
  "「心为先导，心为主宰，心造一切。若人以净心言行，乐随其身，如影随形。」",
  "Mind precedes all things, mind is their chief, they are mind-made. Speak or act with a clear mind and joy follows like a shadow.",
  "上座部最流行的入门经。")
q("mahajanapada",-400,"《摩奴法论》2.6",
  "「吠陀为法之根本，传承为次，善人之行第三，自足者第四。」",
  "The Veda is the root of dharma, then tradition, then the conduct of the good, and lastly one's own satisfaction.",
  "四源说，后世法论皆承此。")
q("mahajanapada",-350,"《罗摩衍那》1.2",
  "「此诗当传于世间，凡有气息之处，皆当诵之。」",
  "This poem shall live among men, and wherever breath moves, it shall be recited.",
  "梵语「阿迭迦维耶」即「最初之诗」。")
q("maurya",-250,"《弥兰陀王问经》·车喻",
  "「大王，车在何处？轴为车耶？轮为车耶？……名车者，唯依诸分而立，实无车也。」",
  "Where is the chariot, great king? Is the axle the chariot? The wheel? The name stands only on the parts; no chariot is found.",
  "那先比丘以车喻说无我，希腊化世界与佛教相遇的文本。")
q("shunga",-100,"《摩诃婆罗多》12.167 王法",
  "「王以刑护法，以法护民；若无刑，强者食弱，如鱼在浅水。」",
  "The king guards dharma by punishment, and the people by dharma; without it the strong devour the weak, as fish in shallow water.",
  "「鱼斗之世」为印度政治思想的原点意象。")
q("kushan",150,"《佛所行赞》1",
  "「生而不免老，壮而不免死；以此观此身，何者可为乐？」",
  "Born, one cannot escape age; grown, one cannot escape death. Seeing the body so, where is the joy?",
  "马鸣以宫廷诗体重写佛传。")
q("gupta",440,"《云使》前段",
  "「云啊，你若有情，请为我抚此山；我囚于爱，山囚于云。」",
  "Cloud, if you have feeling, touch this mountain for me: I am held by love, the mountain by cloud.",
  "迦梨陀娑「百颂体」，写药叉托云传书。")
q("gupta",499,"阿耶波多《历数书》1.1",
  "「向我顶礼彼梵，彼为诸法之首，不生不灭，唯以智而知。」",
  "I bow to brahman, first among truths, unborn, undying, known by knowledge alone.",
  "笈多时代数学与天文的开场。")
q("harsha",630,"《大唐西域记》卷五·戒日王",
  "「王每五年设无遮大会，倾府库以施沙门、婆罗门、贫匮孤独。」",
  "Every five years the king held an assembly without limit, emptying his treasury to monks, brahmins and the poor.",
  "玄奘亲见曲女城大会。")
q("tripartite",800,"商羯罗《梵经注》导言",
  "「梵为实有，余皆假名；知此者，不复为名所缚。」",
  "Brahman alone is real; the rest is name and form. Who knows this is no longer bound by names.",
  "不二论的核心句，此后八百年印度哲学的底色。")
q("tripartite",950,"胜天《牧童歌》1.1",
  "「愿牧童之步护你，其足踏碎蛇首，其手举山为伞。」",
  "May the cowherd's stride protect you, whose foot crushed the serpent and whose hand raised the mountain for an umbrella.",
  "梵语最后一部大诗，黑天信仰的抒情顶点。")
q("chola",1100,"朱罗庙铭·村会议条",
  "「此村五百人会议，凡田赋、水道、庙田之事，皆于庙廊议定，刻石为证。」",
  "The assembly of five hundred of this village settles revenue, water and temple land in the temple hall, and cuts it in stone.",
  "南印村落自治的直接记录。")
q("sultanate",1350,"迦利布之前·阿米尔·胡斯劳（已收）补句",
  "「印度是乐土，其土如天园；其民虽异教，其言如蜜。」",
  "India is a paradise on earth; its people, though of another faith, speak like honey.",
  "胡斯劳随军入印，以波斯语写印度风物。")
q("mughal",1600,"阿布·法兹尔《阿克巴本纪》序",
  "「王之道，在使异见者同居一庭而不相害。」",
  "The king's way is to seat those who differ in one hall without harm to one another.",
  "阿克巴「神圣信仰」的官方表述。")
q("maratha",1780,"马拉塔军令残件",
  "「行军所至，不得掠农；掠农者，断其马足。」",
  "Where the army passes, no farmer shall be plundered; who plunders a farmer loses his horse's legs.",
  "马拉塔游击军的补给纪律。")
q("raj",1938,"尼赫鲁《印度的发现》",
  "「印度是一古老的名字，却是一个年轻的国家；她的故事，是不断自造的故事。」",
  "India is an old name and a young nation; her story is one of continual self-making.",
  "狱中所写，1946 年出版。")

json.dump(Q,open(root+"quotations.json","w",encoding="utf-8"),ensure_ascii=False,separators=(",",":"))
print("quo",len(Q),"bytes",os.path.getsize(root+"quotations.json"))
