# deploy_pages.sh：自检页以 docs 为准 + 干跑出口（2027-01-02）

## 病根
`docs/selfcheck.html` 是真源，`publish/selfcheck.html` 只是手工 `cp` 的副本。整个发版链（release_start → build → finish → fastpost → release_close → deploy_pages）里
**没有任何一步会检查这两份是否已经分叉**：
- 只改 `docs/` 忘了 `cp` → Pages 上发的是上一版自检页，平板打开的验收页与本地判据不匹配；
- `preflight_release.py` 第 6 项「自检页 docs≡publish」只能事后发现，且是在发版闸口把它们变红，而不是在部署时自动纠正。

## 改法（deploy_pages.sh，2,269B → 3,507B / md5 `84a4dc00eae1`）
1. 第 2 步铺 Pages 前先判自检页来源，**以 docs 为准**：
   - `docs` 与 `publish` 字节相同 → `src=publish`（常态，零 WARN）；
   - `docs` 与 `publish` 不同 → `src=docs`，打印 `WARN selfcheck docs≠publish（docs=… publish=…），已按 docs 部署；请在 ROOT 执行 cp docs/selfcheck.html publish/selfcheck.html 并提交`；
   - `publish` 缺件 → `src=docs` + `WARN selfcheck publish 缺件，按 docs 部署`。
   两种异常都**不阻断发布**，但发出去的永远是最新那份自检页。
2. 刻意**不改 ROOT 树**（不在脚本里回写 `publish/selfcheck.html`）：发布链其余闸口（`preflight` / `refresh_drill` / `push_mirror` / `release_close`）全部以 `git status --porcelain` 为空为前提，脚本自己制造脏树会把下一轮闸口全变红。
3. 第 4b 步加干跑出口：`DRYRUN=1 bash deploy_pages.sh "<msg>"` 只做 clone/reset/铺文件，到 `git add` 之前退出并打印 `SUM deploy dryrun=1 work=…`；正常路径末行补 `SUM deploy dryrun=0 msg=…`，与 `release_close.sh` 的 `SUM` 口径对齐。

## 三态实测（2027-01-02 08:2x，`DRYRUN=1`，未推任何东西）
| 态 | 构造 | 实测输出 |
|---|---|---|
| T1 常态 | docs 与 publish 同字节 | `SYNC selfcheck src=publish md5=dad67386dc94 size=25556` / `SUM deploy dryrun=1`，无 WARN |
| T2 负例·docs 领先 | `docs/selfcheck.html` 追加 `<!-- negcase-marker -->` | `WARN … docs=b3b92d20c27e publish=dad67386dc94` + `SYNC selfcheck src=docs md5=b3b92d20c27e size=25581`；核对 `docs md5 == work selfcheck md5 == b3b92d20c27e`（证明真的按 docs 铺） |
| T3 负例·publish 缺件 | `mv publish/selfcheck.html` 暂移 | `WARN selfcheck publish 缺件，按 docs 部署` + `SYNC … src=docs md5=dad67386dc94` |

复原后 `git status --porcelain` 只剩本次 `M deploy_pages.sh`；`bash tools/release_close.sh --dry-run` 在脏树上按预期 `SUM release_close rc=4 dirty=1`，提交后再跑应 `rc=0 dry=1`。

## 判据
- 只看 `SYNC selfcheck src=` 与 WARN 行：`src=publish` 是常态；出现 `src=docs` 就必须回 ROOT `cp` 一次（否则下一轮 `preflight` 第 6 项红）。
- 干跑判据：`SUM deploy dryrun=1`，且 `WORK` 里 `selfcheck.html` 的 md5 等于 `SYNC` 行打印的 md5。
