# 短链刷新计划（2027-01-01 17:02:49 生成，按 as_of=2027-01-07 计）

起因：以下 36 条链剩余 <= 2 天，最紧的 1 天。不刷则到期后首包 404、站点白屏。


## 一、要重传的件（顺序即执行顺序）

| # | ledger key | 仓库文件 | 现短链 | 剩 | 备注 |
| --- | --- | --- | --- | --- | --- |
| 1 | `app` | `js/app.js` | https://aka.doubaocdn.com/s/aoE0hA964n?gz=1 | +1d | v389 首包(app gz) |
| 2 | `boot` | `data/boot.json` | https://aka.doubaocdn.com/s/n5OyhDKfU3?gz=1 | +1d | v389 boot |
| 3 | `relief_m` | `assets/relief-m.jpg` | https://aka.doubaocdn.com/s/rc3VUyP7Yt | +1d | 底图中 |
| 4 | `relief` | `assets/relief.jpg` | https://aka.doubaocdn.com/s/F6YNUX2NmU | +1d | 底图大 |
| 5 | `relief_webp` | `assets/relief-m.webp` | https://aka.doubaocdn.com/s/VO26Y9oTpO | +1d | webp |
| 6 | `core` | `(dist tar)` | https://aka.doubaocdn.com/s/ahKmK7D5Pt | +1d | 核心包 |
| 7 | `fast` | `publish/fast.html` | https://aka.doubaocdn.com/s/DEy5cT7ahY | +1d | 秒开入口 |
| 8 | `data/snap/f_chola_1050.json` | `data/snap/f_chola_1050.json` | https://aka.doubaocdn.com/s/bdsqgYo8aj | +1d | fast.html 内嵌链（补登） |
| 9 | `data/snap/f_chola_1150.json` | `data/snap/f_chola_1150.json` | https://aka.doubaocdn.com/s/UZHHLtszVI | +1d | fast.html 内嵌链（补登） |
| 10 | `data/snap/f_delhi_1300.json` | `data/snap/f_delhi_1300.json` | https://aka.doubaocdn.com/s/USL2bdOz0b | +1d | fast.html 内嵌链（补登） |
| 11 | `data/snap/f_delhi_1400.json` | `data/snap/f_delhi_1400.json` | https://aka.doubaocdn.com/s/VOwP2lVosU | +1d | fast.html 内嵌链（补登） |
| 12 | `data/snap/f_gupta_400.json` | `data/snap/f_gupta_400.json` | https://aka.doubaocdn.com/s/zgKlnoPJ2q | +1d | fast.html 内嵌链（补登） |
| 13 | `data/snap/f_gupta_500.json` | `data/snap/f_gupta_500.json` | https://aka.doubaocdn.com/s/Jv8XnpQcRj | +1d | fast.html 内嵌链（补登） |
| 14 | `data/snap/f_harappa_1900.json` | `data/snap/f_harappa_1900.json` | https://aka.doubaocdn.com/s/70qy7iDWmj | +1d | fast.html 内嵌链（补登） |
| 15 | `data/snap/f_harappa_2600.json` | `data/snap/f_harappa_2600.json` | https://aka.doubaocdn.com/s/fBsVgXlJlt | +1d | fast.html 内嵌链（补登） |
| 16 | `data/snap/f_harsha_640.json` | `data/snap/f_harsha_640.json` | https://aka.doubaocdn.com/s/z37MVeCO4L | +1d | fast.html 内嵌链（补登） |
| 17 | `data/snap/f_harsha_730.json` | `data/snap/f_harsha_730.json` | https://aka.doubaocdn.com/s/C2BfMACTkF | +1d | fast.html 内嵌链（补登） |
| 18 | `data/snap/f_kushan_150.json` | `data/snap/f_kushan_150.json` | https://aka.doubaocdn.com/s/XwSrY8ZK09 | +1d | fast.html 内嵌链（补登） |
| 19 | `data/snap/f_kushan_300.json` | `data/snap/f_kushan_300.json` | https://aka.doubaocdn.com/s/o9mhsV6UgL | +1d | fast.html 内嵌链（补登） |
| 20 | `data/snap/f_maha_400.json` | `data/snap/f_maha_400.json` | https://aka.doubaocdn.com/s/eknmjmf1F7 | +1d | fast.html 内嵌链（补登） |
| 21 | `data/snap/f_maha_600.json` | `data/snap/f_maha_600.json` | https://aka.doubaocdn.com/s/a9VgZyhMWm | +1d | fast.html 内嵌链（补登） |
| 22 | `data/snap/f_maratha_1760.json` | `data/snap/f_maratha_1760.json` | https://aka.doubaocdn.com/s/w3CL8X6eOp | +1d | fast.html 内嵌链（补登） |
| 23 | `data/snap/f_maratha_1800.json` | `data/snap/f_maratha_1800.json` | https://aka.doubaocdn.com/s/4tXBPzjPHF | +1d | fast.html 内嵌链（补登） |
| 24 | `data/snap/f_maurya_250.json` | `data/snap/f_maurya_250.json` | https://aka.doubaocdn.com/s/eeeNnVeFw9 | +1d | fast.html 内嵌链（补登） |
| 25 | `data/snap/f_maurya_320.json` | `data/snap/f_maurya_320.json` | https://aka.doubaocdn.com/s/4gczrPaPbt | +1d | fast.html 内嵌链（补登） |
| 26 | `data/snap/f_mughal_1600.json` | `data/snap/f_mughal_1600.json` | https://aka.doubaocdn.com/s/U0BVoCcTIV | +1d | fast.html 内嵌链（补登） |
| 27 | `data/snap/f_mughal_1700.json` | `data/snap/f_mughal_1700.json` | https://aka.doubaocdn.com/s/mNGOnP6zz9 | +1d | fast.html 内嵌链（补登） |
| 28 | `data/snap/f_raj_1880.json` | `data/snap/f_raj_1880.json` | https://aka.doubaocdn.com/s/qCsv3JtSUF | +1d | fast.html 内嵌链（补登） |
| 29 | `data/snap/f_raj_1947.json` | `data/snap/f_raj_1947.json` | https://aka.doubaocdn.com/s/CZUX27lGwJ | +1d | fast.html 内嵌链（补登） |
| 30 | `data/snap/f_shunga_-150.json` | `data/snap/f_shunga_-150.json` | https://aka.doubaocdn.com/s/AnIotsUaq9 | +1d | fast.html 内嵌链（补登） |
| 31 | `data/snap/f_shunga_100.json` | `data/snap/f_shunga_100.json` | https://aka.doubaocdn.com/s/AbQNrYpq9q | +1d | fast.html 内嵌链（补登） |
| 32 | `data/snap/f_tri_800.json` | `data/snap/f_tri_800.json` | https://aka.doubaocdn.com/s/dUnHxnFcEV | +1d | fast.html 内嵌链（补登） |
| 33 | `data/snap/f_tri_950.json` | `data/snap/f_tri_950.json` | https://aka.doubaocdn.com/s/VsJurWm2Ur | +1d | fast.html 内嵌链（补登） |
| 34 | `data/snap/f_vedic_1200.json` | `data/snap/f_vedic_1200.json` | https://aka.doubaocdn.com/s/FFWu7Uozew | +1d | fast.html 内嵌链（补登） |
| 35 | `data/snap/f_vedic_900.json` | `data/snap/f_vedic_900.json` | https://aka.doubaocdn.com/s/V40nNm8XzV | +1d | fast.html 内嵌链（补登） |
| 36 | `unknown_1QqvrXU68L` | `publish/fast.html` | https://aka.doubaocdn.com/s/1QqvrXU68L | +1d | fast.html 内嵌链（补登） |

同一份文件重传即拿新短链、ttl 重置 7 天；**不需要改内容就不必升版号**，但 `cdn.json` 换了 url 就必须重跑 `build_publish.py` 让 publish 侧同步。


## 二、照抄命令（顺序固定，别调换）

```bash
cd /home/user/Doubao/chats/38459493251114242/bharat-site
# 0) 改版号三处（只换 url 不换内容也要升，缓存才肯换）
#    build_publish.py 第5行 BUILDNO / version.json / sw.js 的 CACHE+MIRC
  v393 -> v394
git add -A && git commit -m "刷链 v394"
bash tools/refresh_run.sh build --build v394
# 1) 上传上面那 6 件（FileBatchUpload），逐件 curl -sL 回取比 md5
curl -sL '<新短链>?cb=$RANDOM$RANDOM' | md5sum     # aka 对 HEAD 一律 404，只能 GET
# 2) 写 urls.tsv（台账全部 36 键：本次新上传的用新链覆盖，其余键沿用台账现 URL）后：
bash tools/refresh_run.sh finish --urls urls.tsv --mirror
#    ↑ 必然 rc=3：Pages 轮询裸 URL 90s 全 miss 是 CDN 缓存假红，别回滚
curl -sL 'https://jk150531.github.io/bharat-map/js/app.js?cb=$RANDOM$RANDOM' | md5sum
# 3) 秒开页必须在 make_fast 之后传
cp sw.js version.json manifest.webmanifest publish/ && python3 make_fast.py
#    上传 publish/fast.html -> 拿新秒开短链
bash tools/refresh_run.sh fastpost --url <新 fast 短链> --mirror
python3 tools/verify_live.py            # 9 项全 PASS
python3 tools/cdn_expiry.py --quiet     # min_left 应回到 7
```


## 三、验收判据（任一不过就不算完成）

1. `cdn_expiry` 的 `SUM` 里 `min_left` 回到 6~7，`warn=0 expired=0`，rc=0；
2. 每条新短链 `curl -sL` 回取的字节数与 md5 跟本地文件逐字节一致（`HEAD` 一律 404 不算失败）；
3. `verify_live.py` 9 项 PASS（含 `tries=` 回显）；
4. `docs/cdn_ledger.tsv` 里本次重传的行的 `created` 换成当天、`ttl=7`（只是沿填 urls.tsv 而未重传的行保持原 created）；
5. `alive_status.sh` 回到 `STATUS rc=0 ALL-OK`。


## 四、没刷成功时的退路

- 上传半途失败：`cdn.json` 与台账都没动，线上仍是旧链，站点继续可用，直接重来即可；
- `finish` rc=3 但带 `?cb=` 能取到新内容：**不要回滚**，那是缓存假红；
- 真要回滚：`bash tools/refresh_rollback.sh roundtrip --dir <快照>`，快照在 `/home/user/bharat_snap/`。
