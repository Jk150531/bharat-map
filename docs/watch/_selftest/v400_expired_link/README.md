# v400 自证：短链过期必须报警（v399 会把它静默成 NO-EGRESS）

命令：`bash tools/alive_watch.sh --rounds 1 --fast-url https://aka.doubaocdn.com/s/zzzzDEAD9 --log /tmp/aw_v400b.log`

结果：出网探针走独立端点(Pages version.json)拿到状态码 → 判定有网；health=PASS(0)，link=FAIL(1)，`SUM total=35 ok=34 bad=1 codes_bad=[404]`，exit 1，ALERT 落盘（本目录三个文件即当轮证据）。

对比 v399：探针用 aka 短链本身，短链 404 时 probe 非 2xx → 走 NO-EGRESS 分支 exit 6，**不写 ALERT**，等于把最该告警的场景静默掉。

判据：探针只认 `http_code=000` 为无网；200/404/503 都算有出口。
