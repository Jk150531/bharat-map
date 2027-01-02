# release_close：发布收口三段一条命令（2027-01-02）

`bash tools/release_close.sh [--dry-run] [--label vN] [--msg "..."] [--skip-deploy]`

顺序固定、判据固定、任一段失败即停：

| 段 | 动作 | 判据 |
|---|---|---|
| 0 前置 | `git status --porcelain` | 非 0 → `rc=4`（脏树上收口，快照/镜像都代表不了线上） |
| 1/3 | `bash deploy_pages.sh "$MSG"` | 退出码 0；日志留 `/tmp/close_deploy.log` |
| 2/3 | `python3 tools/verify_live.py` | 末行 `SUM vlive checks=9 pass=9 fail=0` |
| 3/3 | `bash tools/refresh_run.sh postsnap` | `SUM postsnap rc=0`（已存在则 `skip=1`，幂等） |

末行：`SUM release_close build=vN rc=0 deploy=done|skip dry=0`

**为什么收成一条**：v394 真跑时 deploy→verify→拍 `vN_post` 三步靠人按顺序敲，
漏最后一步次日 preflight 就红。三段互不依赖内容，只依赖顺序，就该由脚本保证顺序。

**分段失败时别跳段**：deploy 挂了不要硬跑 verify（会拿旧页面判死），
verify 挂了不要拍快照（快照会记下未上线的那版）。
