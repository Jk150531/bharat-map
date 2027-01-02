# 发版前置一致性体检（2027-01-02 02:00）

| 检查项 | 结果 | 实测 |
|---|---|---|
| 版本号 5 处一致（v393） | PASS | build_publish.py=393 version.json=bharat393 sw.js=393 sw.js=393 publish/index.html=393 |
| cdn.json 5 键齐全 + 本地有件 + 全是 aka 短链 | PASS | keys=5 缺键=0 本地缺文件=0 非 aka=0 |
| js 三件容量口径（源/terser/gz） | PASS | 源 728416B | terser 511025B | gz 173365B |
| publish/js/app.js.gz 与 app.js 一致 | PASS | gz 解出 511025B / app.js 511025B，逐字节同 |
| 产物不比源旧（否则需重建） | PASS | 源 01-01 14:51(728416B) vs terser 01-01 16:35(511025B) |
| 自检页 docs≡publish | PASS | 25556B md5=dad67386dc94 / 同 |
| 短链到期体检（min_left>=2） | PASS | links=36 warn=0 expired=0 min_left=6 |

RESULT PASS PASS=7 FAIL=0 WARN=0

## 负例（必做，用来证明这脚本不是恒绿）

把 `version.json` 的 build 改成 `bharat394`（只动一处），其余不动：

```
| 版本号 5 处一致（v393） | FAIL | build_publish.py=393 version.json=bharat394 sw.js=393 sw.js=393 publish/index.html=393 ｜ 不一致: version.json build |
RESULT FAIL PASS=5 FAIL=1 WARN=0        # rc=3
```
改回 `bharat393` 后 `pos_rc=0`。即：**四处版号只要漏一处就红，并且直接点名漏的是哪一处**。

## 本轮修掉的两处自身判据 bug（都是假红）

1. `build_publish.py` 抓到的是 `v393`、拿 `393` 去比 → 首跑硬报「BUILDNO 不一致」。改成归一成纯数字比。
2. `cdn.json` 里的 `data/boot.json` **在源码树里本来就没有**，它是 `build_publish.py` 第 213 行写出来的 `publish/data/boot.json`。原来只查 `data/boot.json` → 天天假红。改成先查 `publish/<key>` 再查 `<key>`，任一命中算有。

## 顺带纠正一条我自己记错的口径

`publish/js/app.js` = **511,025B（terser 产物）**，`publish/js/app.js.gz` = **173,365B**；我此前台账把 173,365 记成 `publish/js/app.js` 的大小，反了。
判据已加进体检：`gzip.decompress(app.js.gz) == app.js`（本轮逐字节同），以及「源 728,416B / terser 511,025B / gz 173,365B」三件并列自证。
