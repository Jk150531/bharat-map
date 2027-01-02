# v393 回滚快照 + 发版前快照闸（2027-01-02 04:18）

## 结论

发 v394 之前一直**没有当前版的回退点**：`/home/user/bharat_snap` 里只有三份快照，最近一份是 `20270101_112827_post-v391`（BUILDNO=v391）。也就是 **v392、v393 两次发版全程裸奔**——真出事只能退到 v391，中间两个版本的 cdn.json / sw.js / index 都对不上。

本轮补齐两件：

1. 补打 v393 快照，并**验它能精确复原**（不是只验文件在）。
2. 把「必须有同版同 HEAD 的快照」做进 `preflight_release.py` 第 8 项，让它以后不可能再裸奔。

## 1. 快照 + 复原实测

```
$ bash tools/refresh_rollback.sh snapshot --label v393_pre-v394
SNAP dir=/home/user/bharat_snap/20270102_041811_v393_pre-v394 files=13 build=v393 head=c5fd373

$ bash tools/refresh_rollback.sh verify --dir <SNAP>
SUM rollback mode=verify ok=13 bad=0

$ bash tools/refresh_rollback.sh roundtrip --dir <SNAP>
RTRIP restore PASS ok=13 bad=0
RTRIP build PASS rc=0
RTRIP bytes_app.js   PASS snap=b6eb4e84 new=b6eb4e84
RTRIP bytes_boot.json PASS snap=859daacd new=859daacd
RTRIP bytes_index.html PASS snap=82e05893 new=82e05893
RTRIP gunzip_app.js.gz PASS snap=b6eb4e84 new=b6eb4e84
RTRIP gunzip_boot.json.gz PASS snap=859daacd new=859daacd
SUM rtrip checks=7 pass=7 fail=0
```

13 件 = `cdn.json fast-bundle.json version.json sw.js build_publish.py docs/cdn_ledger.tsv tools/home/link_probe_urls.json publish/{index.html,fast.html,js/app.js,js/app.js.gz,data/boot.json,data/boot.json.gz}`，清单 `MANIFEST.tsv` 另加 `HEAD c5fd373` / `BUILDNO v393` 两行。

roundtrip 的意义：在 `/tmp` 的仓库副本里用真快照 restore 再 `build_publish.py`，产出的 app.js / boot.json / index.html **与快照字节全等**。说明回滚 + 重建能还原当时的产物，不是"文件齐了但重建出来变了样"。gz 两件不可比 md5（gzip 头写输入 mtime，每次重建都变），只能 `zcat | sha256` 比，脚本已按这个做。

## 2. preflight 第 8 项：发版前回滚快照

判据三条同时成立：快照 `BUILDNO` == 当前 `build_publish.py` 的 BUILDNO、`HEAD` == 当前 `git rev-parse --short`、快照里 `publish/js/app.js` 的 sha256 == 当前工作树那份。只看"有快照目录"会假绿（v391 那份就是），必须三对齐。

正例：

```
| 发版前回滚快照（同版同 HEAD） | PASS | 20270102_041811_v393_pre-v394（1 份命中，app.js=b6eb4e846b85） |
RESULT PASS PASS=7 FAIL=0 WARN=0     # --no-expiry
```

负例（`SNAP_ROOT=/tmp/emptysnap` 指向空目录）：

```
| 发版前回滚快照（同版同 HEAD） | FAIL | 找不到 build=v393 head=c5fd373 且 app.js=b6eb4e846b85… 的快照；最近一份=(无)。先跑 bash tools/refresh_rollback.sh snapshot --label … |
RESULT FAIL PASS=6 FAIL=1 WARN=0   rc=3
```

失败信息里直接给补数命令，不用去翻脚本。

## 刷链日顺序（更新）

```
改版号 5 处 → commit → bash tools/refresh_rollback.sh snapshot --label v394_pre-v395
→ python3 tools/preflight_release.py        # 8 项，第 8 项就是刚打的那份
→ bash tools/refresh_run.sh build --build v394 → …
```

注意顺序：**快照必须在改版号之后、上传之前打**。若先改版号再打，快照里 BUILDNO=v394 且 app.js 还是旧的，第 8 项会因为 app.js sha 对不上而 FAIL——这正是它该干的事（防止拿一份内容错位的快照当退路）。

## 边界（脚本自己写死的）

aka 已上传的新短链收不回来，旧链 7 天内仍可用。回滚只保证「本地树 + 台账 + Pages」三方一致，不等于把远端物件删掉；`restore --deploy` 才重建并重铺 Pages，且 `bad>0` 时拒绝部署。
