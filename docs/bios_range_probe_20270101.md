# bios 容器 Range 分片实测（2027-01-01）

对象：`https://aka.doubaocdn.com/s/1QqvrXU68L`（台账键 `unknown_1QqvrXU68L`，fast.html 内 `BI=`）

## 结论

1. aka 短链**支持 Range**：`curl -r 0-1023`、`-r 1828864-1830912`、`-r 512-979` 均回 `206 Partial Content` + `content-range: bytes a-b/114257920` + `accept-ranges: bytes`，302 后跟随正常。
2. 该包**不是**「114MB 一次性下载」：`make_fast.py` 的 PATCH 用 `{headers:{Range:"bytes="+start+"-"+(start+len-1)}}` 按 `IX` 索引取单片，每片 400~483KB。
3. 114,257,920B = **256 条人物小传**的合集（tar 头 + 内容），索引覆盖到 114,253,263B，合计 114,053,858B，平均 445,523B/片，最大 `data/bio-96.json` 483,578B。
4. 全 256 片逐片实测：**256/256 OK**（206、字节数等于索引长度、首字节为 `{`/`[`）。

## 判据（复现用）

```bash
python3 - <<'PY'
# 取 IX：从 publish/fast.html 里平衡括号解析 IX={...}; 再逐片 curl -r o-o+n-1
PY
curl -sL -r 0-1023 -o /dev/null -w 'code=%{http_code} dl=%{size_download}\n' https://aka.doubaocdn.com/s/1QqvrXU68L
# 期望 code=206 dl=1024；若回 200 且 dl=114257920 才是「整包下载」的真缺陷
```

## 口径纠正（重要）

前两轮把它记为「114MB 大件、禁入首包引用、需决定是否摘台账」——**这个判读是错的**。它确实是玩家/人物小传数据包，但站点 256 条 bio 全在这个包里，客户端只按索引取单片，PWA 首包（app/boot/core/底图）里没有任何一条指向它的整包下载。正确处理是：留在台账，注明「按 Range 单片取」，**不摘除**、不重传成 256 个碎片。

## 明细（key / offset / len / code / dl / 判定）

| key | offset | len | code | dl | 判定 |
| --- | --- | --- | --- | --- | --- |
| `data/bio-0.json` | 512 | 468092 | 206 | 468092 | OK |
| `data/bio-1.json` | 469504 | 472118 | 206 | 472118 | OK |
| `data/bio-10.json` | 4465152 | 417769 | 206 | 417769 | OK |
| `data/bio-100.json` | 44599808 | 456589 | 206 | 456589 | OK |
| `data/bio-101.json` | 45057024 | 430163 | 206 | 430163 | OK |
| `data/bio-102.json` | 45488128 | 441376 | 206 | 441376 | OK |
| `data/bio-103.json` | 45930496 | 447782 | 206 | 447782 | OK |
| `data/bio-104.json` | 46379008 | 436024 | 206 | 436024 | OK |
| …（共 256 行，全量见 `docs/bios_range_probe_20270101.log`） |  |  |  |  |  |

**BAD 行数：0**
