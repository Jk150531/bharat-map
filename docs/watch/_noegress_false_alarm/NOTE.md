# 这两组「告警」是假告警：探测端当时没有外网，不是站点宕机

- 来源：03:42–03:45 用 tmux/后台方式起 alive_watch.sh 的两轮（round1 ts=03:42:50、round2 ts=03:44:18）。
- 判据：health 三入口全部 `http=000`、`curl` 拿不到任何字节（index 0B、app.js.gz 缺失），link 35 条全部 `http=0 bytes=0`。
- 反证：同一台机同一时刻，前台跑 `bash tools/alive_watch.sh --rounds 1` 得 `03:47:38 ROUND 1 health=PASS(0) link=PASS(0) SUM total=35 ok=35 bad=0`——站点本身是全绿的，000 是探测端无出口。
- 修法（v399）：`tools/alive_watch.sh` 每轮先探一次 aka，拿不到 2xx/3xx 就写 `NO-EGRESS` 行并 exit 6，**不写 ALERT、不落 health/link 日志**。自证：`HTTPS_PROXY=http://127.0.0.1:9` 强制无网 → `RESULT NO-EGRESS probe=000` + `rc=6` + ALERT 数量不变（2→2）；正常环境 → `rc=0 / ok=35`。
- 这批文件保留作证据，不再当作故障记录。
