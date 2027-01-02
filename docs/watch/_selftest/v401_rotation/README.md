# v401 自证：告警三件轮转（keep-alerts=1，3 轮全 FAIL）

命令：`bash tools/alive_watch.sh --rounds 3 --interval 1 --keep-alerts 1 --fast-url https://aka.doubaocdn.com/s/zzzzDEAD9 --log /tmp/aw_v401.log`

结果（real 2m26.658s）：
- 每轮 `health=PASS(0) link=FAIL(1) retry=2 SUM total=35 ok=34 bad=1 codes_bad=[404]`，整体 rc=1（末轮 FAIL，符合预期）。
- 第 2、3 轮各触发一次 `ROTATE archived=3(1 alerts) keep=1`：最旧那组 ALERT+health+link 打进 `archive/alert_<ts>_<pid>.tar.gz`，tar 清单条数校验 3==3 后原件才删。
- `ALERT_ROLLUP.tsv` 两行，逐行=原批戳、归档档名、原 ALERT 首行（ts/round/health_rc/link_rc/retry）——证据可回溯到归档里。
- 归档后 `docs/watch/` 根只剩最新一组：`ALERT_20270101_042543.txt` + 同戳 health/link 两个日志。
- 每份 tar 内含 3 条目：`./ALERT_<stamp>.txt ./health_<stamp>.log ./link_<stamp>.log`。

判据：cnt<=keep 不动作；cnt>keep 才归档 `cnt-keep` 组；tar 条数不等时**保留原件并报错**，不删。
