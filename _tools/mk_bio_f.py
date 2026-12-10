# -*- coding: utf-8 -*-
import json,os
root="/home/user/Doubao/chats/38459493251114242/bharat-site/data/"
p=root+"person-bio.json"; B=json.load(open(p,encoding="utf-8"))
def b(n,y,hz,tz,site,lon,lat,hze,tze):
    B.setdefault(n,[]).append({"y":y,"hz":hz,"tz":tz,"site":site,"lon":lon,"lat":lat,"hz_en":hze,"tz_en":tze})

# —— 印度河：无名者与匠人 ——
b("无名印章刻工",-2600,"刻第一枚方印","以冻石为材，刻兽、刻树、刻未解之符号，同一印章可盖于陶罐与泥封，为印度河商业之凭信。","摩亨佐达罗",68.14,27.32,
  "The first seal cut","Steatite squares carry animals, trees and signs that serve as signatures of trade.")
b("无名印章刻工",-2450,"印上的兽与符号","牛、独角兽、象、犀并见，符号四百余，至今未读；工匠之名不传，其手迹遍布两河与波斯湾。","哈拉帕",72.63,30.63,
  "Signs still unread","Some four hundred signs, and the seals travel as far as Mesopotamia while the cutter stays unnamed.")
b("梅赫尔格尔农人",-3300,"种下第一垄麦","俾路支山麓的村落已种大麦小麦、养牛养羊，陶轮与棉线并出，为次大陆农业之始。","梅赫尔格尔",67.62,29.38,
  "The first furrow","Barley, wheat, cattle and cotton at the foot of the Bolan, the beginning of farming here.")
b("梅赫尔格尔农人",-3000,"迁向大河平原","雨量渐减，村落东迁印度河平原，泥土房让位于砖城，村落之年让位于城市之年。","梅赫尔格尔",67.62,29.38,
  "Down to the plains","As the rains fail the villages move east to the great river and the age of cities opens.")
b("「祭司王」像的无名主人",-2500,"凝坐于石","冻石小像，肩披三叶纹袍，眼如半阖，或为祭司、或为神，出土于摩亨佐达罗之井旁。","摩亨佐达罗",68.14,27.32,
  "The seated figure","A steatite bust in a trefoil cloak, priest or god, found beside a well.")
b("「祭司王」像的无名主人",-2500,"城中的仪式","像所戴之环、所披之纹与祭坛、浴池相邻，暗示城中已有专司仪式之人，而王名不存。","摩亨佐达罗",68.14,27.32,
  "Ritual without a name","Diadem, cloak and the great bath suggest officiants, though no king is named.")
print("stage1",len(B),sum(len(v) for v in B.values()))
json.dump(B,open(p,"w",encoding="utf-8"),ensure_ascii=False,separators=(",",":"))
