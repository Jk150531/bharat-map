# `bash -c` 不触发任何 shell 钩子 —— 四通道实测与结论

2027-01-01 收口遗留项「`bash -c` 不触发任何一层 shell 钩子」。本轮只做测量 + 给出可用通道，不猜。

## 方法
临时往 `/etc/bash.bashrc` 追加 `export __BRC_PROBE=hit`（`cp` 备份 + `trap` 保证还原，测完已校验恢复），
临时放一个 `/etc/profile.d/zz_probe_tmp.sh`，然后用 `env -i PATH=/usr/bin:/bin HOME=/root` 跑四种形态：

| 调用形态 | `/etc/bash.bashrc` | `/etc/profile.d/*.sh` |
|---|---|---|
| `bash -c`（非 login、非交互） | 不读 | 不读 |
| `bash -lc`（login） | 不读 | **读** |
| `bash -ic`（交互） | **读** | 不读 |
| `sh -c` | 不读 | 不读 |

Agent 工具自己这条命令的形态也查了：`shell=/bin/bash login=no interactive=no`，父进程是 `mcp_vm_server`，
`BASH_ENV=unset` —— 也就是说工具调用恰好落在唯一一条什么都不读的格子里，`-lc`/`-ic` 那两条都救不到。

## 结论
1. 本机不存在「让 `bash -c` 自动带钩子」的被动通道，靠改 `/etc/bash.bashrc` 或 profile.d 一律无效（上表两列为「不读」）。
2. 唯一仍有效的自动通道是 `BASH_ENV`：实测 `env -i BASH_ENV=/tmp/be.sh bash -c` → `HOOK=1`。但它要求 harness 在起 bash 前导出该变量，本机 `BASH_ENV=unset`，不在我们手里。
3. 因此定规：**脚本自己 source**，入口固定为 `tools/env_hook.sh`。

## 落地
- `tools/env_hook.sh`（854B / sha12 `2a47b4686a4e`）：幂等（二次 source 仍 `HOOK=1`）、不覆盖已有 TZ、设 `TZ=Asia/Shanghai` 与 `LANG/LC_ALL=C.UTF-8`、`PYTHONIOENCODING=utf-8`、`umask 022`，无输出。
- 实测三档：
  - 未 source：`TZ=unset HOOK=unset`
  - `bash -c '. tools/env_hook.sh; echo TZ=$TZ HOOK=$BHARAT_ENV_HOOK'` → `TZ=Asia/Shanghai HOOK=1 date=+0800`
  - 二次 source → `HOOK=1 ok`（幂等）
- 遗留项状态从「未做且无解」改为「已测量、已知无被动通道、给出显式通道并自证」。
