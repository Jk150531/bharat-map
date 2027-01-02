# 发版起跑顺序定死：tools/release_start.sh（2027-01-02 05:50）

## 结论

我上一轮留的文档顺序是错的：写的是「改版号 5 处 → commit → snapshot → build」，但 `refresh_run.sh build` 的 **2/5 步自己就会升版号**，而 1b/5 的快照闸比的是「当前 BUILDNO vs 快照 BUILDNO」。按那份文档手改版号，闸就会拿 v394 去找 v394 的快照，直接判红，发版日第一步就卡死。

正确顺序只有一条：**工作树干净 → 当前版 vN 的快照就位 → build（内部升版号）**。已做成 `tools/release_start.sh`，人不用记。

## 脚本四步

```
bash tools/release_start.sh --build v394 [--dry-run]

1/4  git status --porcelain 必须为 0，否则 rc=4 并列出脏文件
2/4  preflight 的「发版前回滚快照」行 PASS → 跳过（不重复堆同版快照）
     不 PASS → bash refresh_rollback.sh snapshot --label v393_pre-v394
3/4  bash tools/refresh_run.sh build --build v394（1/5 drill + 1b/5 preflight 自动跑）
4/4  打印后续顺序，只在 rc=0 时打
```

## 三条分支实测

| 分支 | 输出 |
|---|---|
| 正常 dry（快照已在） | `-- 2/4 快照就位，跳过：…20270102_041811_v393_pre-v394…PASS`；`[dry] BUILDNO "v393" -> "v394"`；`SUM release_start cur=v393 new=v394 dry=1 rc=0` |
| 工作树脏 | `FAIL 工作树脏 1 项，先 commit 再起跑： M docs/cdn_ledger.tsv`；`SUM release_start rc=4 dirty=1` |
| 无可用快照 | `-- 2/4 当前版没有可用快照，现在打 v393_pre-v394` → `SUM snap files=13 dir=/tmp/rsE/…` → 再进 build |

第三条分支是**真跑**（不是 dry），所以完整走完了 bump：`BUILDNO v393→v394`、`sw.js CACHE bharat-v394-1`、`MIRC bharat-v394-mir`、`version.json bharat393→bharat394`。

**跑完当场回滚了**：这一步只为验证「无快照时能自动补齐并继续」，不是要发版。`git checkout -- .` 回到 v393，核过三件：

- `BUILDNO = "v393"`、`version.json {"build":"bharat393","date":"2027-01-01"}`、`sw.js CACHE = "bharat-v393-1"`
- `cdn.json` 5 键原值未动（`js/app.js` 仍是 `aoE0hA964n?gz=1`）
- 线上 `version.json?cb=` 仍 `{"build":"bharat393","date":"2027-01-01"}`

全程没有上传任何文件、没有动 Pages，站点不受影响。

## 发版日就这一条命令起步

```
bash tools/release_start.sh --build v394
```

后面的 6 件上传 → `urls_from_ledger.py`（36 条）→ `finish`（rc=3 预期）→ `make_fast` → 上传 fast → `fastpost` → `deploy_pages.sh` → `verify_live.py`，脚本 4/4 会打印出来。
