# postsnap：上线后回滚点改为命令自动拍（2027-01-02）

## 病根（v394 真跑暴露的）
发版闭环实际是 `snapshot vN_pre` → 发版 → `deploy` → `verify`，
**没有最后一步 `snapshot vN_post`**。次日跑 `build --dry-run`，
preflight 第 7 项当场红：`没有任何 build=v394 的快照`——
因为 `v393_pre-v394` 记的是 v393，而闸找的是「当前版」。人记就会漏。

## 做法
`tools/refresh_run.sh postsnap [--dry-run]`

1. 取 `cur_build` → N；`ROOT_S=${SNAP_ROOT:-/home/user/bharat_snap}`
2. **脏树闸**：`git status --porcelain` 非 0 → `rc=4`（脏树拍出来的快照不代表线上那份字节）
3. 幂等：`ls -d $ROOT_S/*_v${N}_post` 已存在 → 打印 `skip=1`、`rc=0`，重复跑无害
4. 无则 `bash tools/refresh_rollback.sh snapshot --label v${N}_post`
5. `ROOT_S` 为默认根时顺手复跑 `preflight_release.py --no-expiry` 并打印第 7 项；覆盖根则跳过（反映射会找不到）
6. 末行 `SUM postsnap rc=0 skip=0|1 dir=…`

## 挂进主链
`fastpost` 末行前：`rc_hard=0` 时自动调 `postsnap`（失败降级 `rc_hard=3`）。
fastpost 是 `deploy` 前最后一个动内容的步骤，此刻树内字节即上线字节；
`deploy_pages.sh` 只把 `publish/*` 铺到 gh-pages，不改树，所以在此拍快照与「上线后拍」等价。

## 四态实测（2027-01-02）
```
① v394 已有 post 快照        SUM postsnap rc=0 skip=1 dir=/home/user/bharat_snap/20270102_063300_v394_post
② SNAP_ROOT=/tmp/st_post 空  新建 → SUM postsnap rc=0 skip=0 dir=/tmp/st_post/…
③ 脏树（touch docs/.tmpdirty）FAIL 工作树脏 → SUM postsnap rc=4   ← 关键负例
④ 同根连跑第二次             skip=1（幂等）
```
坑：`case` 的 `*)` 兜底在文件末尾，分支**必须插在 `*)` 之前**，插在 `*)` 与 `esac` 之间会永久不可达（实测表现＝打印整段 usage 头注释并 `rc=2`，很像「模式没实现」）。
