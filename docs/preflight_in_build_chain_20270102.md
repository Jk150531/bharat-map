# preflight 接进 build 链 + 快照闸两重判据（2027-01-02 04:35）

## 结论

上一轮把「发版前要有回滚快照」加进了 `preflight_release.py` 第 8 项，但 **build 链根本不跑 preflight**：`refresh_run.sh build` 的第 1/5 步只调 `refresh_drill.py`。独立命令不进链，等于发版日没人跑——和 01-02 早就吃过的那次「drill 漏了 selfcheck_copy/app.js.gz/源不比产物旧」是同一个坑。

本轮补两件，都是闸自己的错，不是外壳的错：

1. `refresh_run.sh build` 加 **1b/5 步**跑 preflight（`--no-expiry`，跳过 36 条短链联网体检），失败 `exit 4`，**在升版号之前**。
2. 快照闸判据被自己写错两次，两次都是**假绿/假红**，改成两重比对。

## 为什么必须卡在 1b（升版号之前）

快照闸比的是「当前 BUILDNO vs 快照 BUILDNO」。一过 2/5 升版号，当前版就成了新版，v393 快照必然对不上——闸只能在升版号之前生效。

```
== refresh_run build  cur=v393 -> new=v394
-- 1/5  前置体检 refresh_drill.py        SUM checks=13 pass=13 fail=0
-- 1b/5 发版件齐备体检 preflight_release.py   ← 本轮新加
-- 2/5  三处升版号 ...
```

## 闸的两个假判（实测量到的，不是猜的）

### 假红：拿 HEAD 相同做判据

第一版判据是「BUILDNO 同 + HEAD 同 + app.js sha 同」。把 refresh_run.sh 接进链后 HEAD 从 `c5fd373` 走到 `d2b4b3a`（只改了工具脚本，可发布物一字节没动），闸立刻判红：

```
| 发版前回滚快照 | FAIL | 找不到 build=v393 head=d2b4b3a 且 app.js=b6eb4e846b85… 的快照 |
```

发版日随手一个文档/工具提交就能把整条链卡死。**改法**：判据只看「BUILDNO 同 + `publish/js/app.js`、`publish/data/boot.json`、`publish/index.html` 三件 sha 同」，HEAD 只打印、不做判据。

### 假绿：只比清单，不比快照里的实际文件

第二版比的是「清单里记的 sha == 当前树 sha」。实测给快照里的 `publish/js/app.js` **追加 1 字节**（清单原样不动），闸照样 PASS——因为它从头到尾没读过快照里的那个文件。这一条最坑：快照被截断、被覆盖、被误改，闸全是绿的。

**改法**：两重同时成立才算命中——`清单记的 sha == 当前树 sha == 快照里实际文件重算的 sha`。

## 四态实测（`SNAP_ROOT` 指到不同目录即可，不用动真快照）

| 状态 | 结果 |
|---|---|
| 真快照 `20270102_041811_v393_pre-v394` | `PASS` 三件字节全同 |
| 该快照复制一份、app.js 追加 1 字节 | `FAIL` 最近一份 build=v393 快照 s1 关键件与本轮不同 |
| 再复制一份、index.html 追加 1 空格 | `FAIL` 同上 |
| `SNAP_ROOT` 指向空目录 / 不存在目录 | `FAIL` 没有任何 build=v393 的快照 / 快照根不存在 |

链上：

```
bash tools/refresh_run.sh build --build v394 --dry-run                    → rc=0  SUM build=v394 清单=6件+fast后置
SNAP_ROOT=/tmp/esA bash tools/refresh_run.sh build --build v394           → rc=4  BUILDNO 仍 v393（未升版号）
SNAP_ROOT=/tmp/esC bash tools/refresh_run.sh build --build v394           → rc=4  BUILDNO 仍 v393
```

两次负例跑完 `git status` 为空、`BUILDNO = "v393"`，证明闸是在任何写盘动作之前停的。

## 刷链日顺序（再改一次，以此为准）

```
改版号 5 处 → commit → snapshot --label v394_pre-v395
→ refresh_run.sh build --build v394      # 1/5 drill + 1b/5 preflight 自动跑
→ …
```

`snapshot` 必须在 `build` 之前、且工作树干净（drill 的 `git_clean` 会拦脏树）。
`--skip-precheck` 会同时跳过 drill 和 preflight，只在演练时用。
