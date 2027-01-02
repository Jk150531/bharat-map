# 发版前置闸扩容：refresh_drill 从 10 项 → 13 项（2027-01-02）

## 为什么
`tools/preflight_release.py`（v415 新建）证明了三类「静态会红、线上看不出错」的坑：
自检页 docs≠publish、app.js.gz 与 app.js 不同步、源码比产物新。但它是**单独命令**，
`refresh_run.sh build` 的第 1/5 步只认 `refresh_drill.py`，等于这三道闸在真刷链时**根本不跑**。
本轮不新增第二条命令，直接把三项搬进 drill，让 `build` 一启动就被拦。

## 改了什么
`tools/refresh_drill.py`（commit 8884a79，补 `time` 导入）在 `version` 之后新增：

| 检查名 | 判据 | 为什么必须卡 |
| --- | --- | --- |
| `selfcheck_copy` | `md5(docs/selfcheck.html) == md5(publish/selfcheck.html)` | `deploy_pages.sh` 只铺 `publish/*`；只改 docs 等于没发，自检页会留旧版 |
| `apps_gz` | `gunzip(publish/js/app.js.gz) == publish/js/app.js` 逐字节 | gz 未重打时线上首包解出旧代码，表现是「改了没生效」，最难查 |
| `src_fresh` | `mtime(js/app.js) <= mtime(publish/js/app.js)+1s` | 源改了没重建，构建链直接拿旧产物发版 |

保留原 10 项（files / ledger / expiry / cdnjson / version / probe_table / git_clean / revs / alive_dir / links / pipeline 计数口径不变）。
`SUM checks` 由 10 → 13。

## 实测（2027-01-02 02:2x，vm）

### 干净态：13/13 PASS，rc=0
```
DRILL selfcheck_copy PASS docs=25556B/dad67386dc94 publish=25556B/dad67386dc94
DRILL apps_gz PASS app.js=511025B gz=173365B 逐字节同
DRILL src_fresh PASS src=728416B/01-01 14:51 pub=511025B/01-01 16:35
DRILL git_clean PASS dirty=0
SUM checks=13 pass=13 fail=0 min_left=6
```

### 负例：给 publish/selfcheck.html 追加 1 个空格（25,556 → 25,557B）
```
DRILL selfcheck_copy FAIL docs=25556B/dad67386dc94 publish=25557B/45027f2465b7
SUM checks=13 pass=11 fail=2 min_left=6      # 另 1 项是 git_clean（改了树）
```
同一状态下跑 `bash tools/refresh_run.sh build --dry-run`：
```
-- 1/5 前置体检 refresh_drill.py
...
PRECHECK FAIL → 先修体检项再刷新
build_rc=4
BUILDNO = "v393"
{"build":"bharat393","date":"2027-01-01"}
```
**门是真拦**：rc=4（用法 2 / 校验 3 / 预检 4 的约定内），`BUILDNO` 与 `version.json` 一字未动，
没有出现「体检红但版号已经先升了」的半升版状态。恢复文件后 md5 回 `dad67386dc94`，复跑 13/13 PASS。

## 用法（v394 刷链当天照抄）
```
bash tools/refresh_run.sh build --build v394      # 第 1/5 步自动跑新 13 项，红则 exit 4 不升版
/opt/python3.12/bin/python3 tools/refresh_drill.py   # 想单独体检时
```
`--skip-precheck` 仍可绕过（应急用），但绕过即失去这三道闸，回执里要写明原因。

## 口径更正
`preflight_release.py` 仍是**独立全量体检**（7 项，含容量并列、cdn 5 键全 aka、min_left>=2），
与 drill 的 13 项**有重叠但不互相替代**：drill 卡「刷链能不能启动」，preflight 卡「发版件齐不齐」。
两条都跑一遍再发是推荐姿势，不是重复劳动。
