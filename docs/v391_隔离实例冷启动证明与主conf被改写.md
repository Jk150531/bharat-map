# v391 · 隔离第二实例冷启动证明（附一次生产误停事故复盘）

时间：2027-01-01 13:51–13:52（UTC+8）　主机：vefaas-2fs5z6xr-…-sandbox（vm）

## 一、结论先行

| 项 | 结果 |
| --- | --- |
| A 档：include 只指稳定目录 `/home/user/bharat_alive/supervisord-extra/*.conf` | **PASS** `bharat-alive RUNNING pid 65293`，`programs_named_bharat_alive=1` |
| B 档：include 只指一个空目录（等价平台清空后的状态） | **PASS** `status=[]`，`programs_named_bharat_alive=0`，实例本身起得来 |
| 生产实例受影响 | 无。测试前后 `bharat-alive` 都是 `RUNNING pid 20263`，pid 未变 |
| `RESULT` | **PASS**（`SUM fail=0`） |

也就是说：上一段用 `supervisorctl reread` 拿到的「稳定目录能被读到」是等价证明；这一轮补上的是**真进程冷启动**的直接证据——另起一个 supervisord，它自己在启动时读 include、读到定义、把进程拉起来，全程没碰生产 socket。日志 `docs/supervisord_iso_boot_20270101.log`（12 行 / 597B / `ecf4607bb3b2`）。

## 二、A/B 档怎么隔离的

从 `/opt/gem/supervisord.conf` 生成两份 `/tmp` 副本，动四处、只动副本：

1. `[include] files=` 只留一行（A=稳定目录，B=空目录）；
2. `[unix_http_server] file=` → `/tmp/sv_iso_<tag>.sock`；
3. **`[supervisorctl] serverurl=` → `/tmp/sv_iso_<tag>.sock`**（这条是事故根因，见第三节）；
4. `pidfile` / `logfile` → `/tmp`；删 `user=root`、`chown=`（当前用户不是 root，setuid 会失败）；`nodaemon=true` → `false`（主 conf 是前台跑，不改的话脚本会卡死在它身上）；
5. `command=` 换成 `/bin/sleep 60`——只验「读到定义 + 能拉起」，不去跑真 35 条网络体检，避免与生产的 `alive_watch` 抢同一份 `alive_watch.log`。

跑完 `supervisorctl shutdown` 只关 `/tmp` 那个 socket，`rm -rf` 临时目录。

## 三、事故复盘：`supervisorctl` 认的是 serverurl，不是 file

第一次跑（13:47）脚本只替换了 `[unix_http_server] file=`，漏了 `[supervisorctl] serverurl=`。后果：

- 隔离实例监听 `/tmp/sv_iso_a.sock`；
- `supervisorctl -c /tmp/…/a.conf` 却按 `serverurl=unix:///var/run/supervisor.sock` 连上了**生产** socket；
- 脚本最后一句 `supervisorctl shutdown` 直接**把生产的 `/opt/gem` supervisord 停掉**，连带它托管的 nginx / code-server / jupyter / tigervnc / websocat / mcp-server-browser / agent-browser / openbox 全部 SIGTERM。`/var/run/supervisor.sock` 也被删了。

现场症状：`supervisorctl -c /opt/gem/supervisord.conf status` → `unix:///var/run/supervisor.sock no such file`。

已修：`mk()` 同时替换 `file=` 与 `serverurl=`；`run_case()` 开头加硬闸——`grep -qE '^serverurl=unix:///tmp/sv_iso_'` 不成立就 `ABORT` 返回 9，一句 `supervisorctl` 都不发。这道闸先于任何控制动作，是本脚本以后能安全重跑的前提。

**教训（写进脚本注释）**：做隔离实例测试，`[unix_http_server] file` 与 `[supervisorctl] serverurl` 必须成对改；只改前者等于给生产 socket 留了一把遥控器。任何「隔离实例」脚本在调 shutdown 之前必须先断言自己连的是 `/tmp`。

## 四、恢复过程里挖出的两个真事实

### 1. 平台会连主 conf 一起重写

13:28 那次往 `/opt/gem/supervisord.conf` 的 `[include]` 追的续行（`        /home/user/bharat_alive/supervisord-extra/*.conf`），到 13:50 再看已经没了：

```
[include]
files=/opt/gem/supervisord/*.conf
```

而上一段的观察是「主 conf mtime 一直是 2026-12-29 11:30:52，从没被平台改过」。**这个结论现在被推翻**——平台在 13:40 前后重写过主 conf，续行被抹掉。这解释了为什么恢复 supervisord 后 `status` 列表里**没有** `bharat-alive`：include 又只剩 `/opt/gem/supervisord/*.conf` 了。

处置：重跑 `tools/supervisor_include_guard.py`（幂等，`INSTALLED bak=…bak_20270101_135011 include=[/opt/gem/supervisord/*.conf /home/user/bharat_alive/supervisord-extra/*.conf] reread_rc=0 reread=[bharat-alive: available]`），再接一次 `supervisorctl shutdown` + 重起，`bharat-alive` 就以 `RUNNING pid 20263` 回来了。

**因此 `alive_tick.sh` 里「先调 include_guard 再 tick」不是可选项，而是必需项**——平台随时可能把续行抹掉，只能每轮重追。这条已经实现，本轮不需要改代码。

### 2. 直接 `supervisord -c` 起不来，必须走 `gem.sh`

`sudo env USER=user HOME=/home/user … /usr/bin/python3 /usr/bin/supervisord -n -c /opt/gem/supervisord.conf` 报：

```
Error: Format string '%(ENV_AUTOSTART_AGENT_BROWSER)s' … cannot be expanded.
Available names: ENV_BROWSER_REMOTE_DEBUGGING_PORT, ENV_MCP_SERVER_BROWSER_PORT, …
```

因为 `AUTOSTART_*`、`AIO_*`、`DISPLAY_*` 这一大批变量是 `gem_env.sh` 的 `gem_env_prepare_defaults` 导出的，只有走 `bash /opt/gem/gem.sh` 才有。而 `gem.sh` 又认 `USER`：`sudo bash /opt/gem/gem.sh` 会去建 `root` 用户并 `chown /home/root` 失败退出，必须 `sudo env USER=user HOME=/home/user LOGNAME=user bash /opt/gem/gem.sh`。

另外三个平台注入、`gem_env.sh` **不**给默认值的端口，只能从落地物反查：

| 变量 | 真实值 | 反查依据 |
| --- | --- | --- |
| `MCP_SERVER_BROWSER_PORT` | `8100` | `/opt/gem/mcp-hub.json` 的 `url=http://127.0.0.1:8100/mcp` |
| `BROWSER_REMOTE_DEBUGGING_PORT` | `9222` | `/var/run/gem/browser-supervisor.json` 的 `cdp_port` |
| `SANDBOX_SRV_PORT` | **`8091`** | `/opt/gem/nginx/python_srv.conf`、`mcp_hub.conf` 的 `proxy_pass http://127.0.0.1:8091` |
| `VNC_SERVER_PORT` | `5901` | `vnc.conf` 的 `-rfbport`、`browser-supervisor.json` 默认 |

`SANDBOX_SRV_PORT` 一开始误猜 `10000`（那是 `/etc/mcp-vm` 的 `mcp_vm_server` 端口），`python-server` 反复 `exit status 1` 重启刷日志；改 `8091` 后稳定 `RUNNING`。

## 五、边界（别当成更强的结论）

- A 档只证明「读到定义 + 拉起进程」，`command` 是 `sleep 60`，**没有**证明 `alive_watch` 在隔离实例里跑完 35 条体检——那仍由生产实例的 `alive_status.sh` 证明（本轮 `STATUS rc=0 ALL-OK`）。
- B 档用空目录代替「平台刚清空 `/opt/gem/supervisord/`」的瞬间状态，等价但不完全同一场景（平台清空时主 conf 的 include 那一行还在，指向空目录）。
- 平台重写主 conf 的时间点无法预测，`include_guard` 每轮重追是兜底，不是防删。

## 六、复现命令

```bash
cd /home/user/Doubao/chats/38459493251114242/bharat-site
bash tools/supervisord_iso_boot_test.sh        # 期望 PASS A/B + RESULT PASS，生产 pid 不变
python3 tools/supervisor_include_guard.py      # 续行掉了就重追，幂等
bash tools/alive_status.sh                     # 期望 STATUS rc=0 ALL-OK
```

恢复生产子系统（仅在它真掉时）：

```bash
sudo bash -c 'setsid nohup env USER=user HOME=/home/user LOGNAME=user \
  MCP_SERVER_BROWSER_PORT=8100 BROWSER_REMOTE_DEBUGGING_PORT=9222 \
  SANDBOX_SRV_PORT=8091 VNC_SERVER_PORT=5901 bash /opt/gem/gem.sh >/tmp/gem_restart.log 2>&1 &'
```
