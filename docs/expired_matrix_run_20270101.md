# 到期矩阵「一条命令复跑」+ site 注入器 503 重试（2027-01-01 22:2x）

## 为什么做这件事
6 格矩阵（index/fast/selfcheck × 平板 1280×800 dsf2 / 桌面 1920×1080 dsf1+桌面UA）在 v393 是逐格手敲跑出来的，6 条命令口径各不相同（页面、视口、dsf、UA、用哪个注入器），数字散在 6 份 log 里。升一次版就得重爬一遍，还容易把「宽屏 + 手机 UA」当桌面档。现在收敛成一条命令 + 一张表。

## 新增
`tools/expired_matrix_run.py`（单文件，纯标准库）
- `--base`（默认线上）、`--only fast:desktop`（单格）、`--out`、`--timeout 600`
- 逐格独立子进程 + 超时，一格红不拖累其它格
- 每格产一份 `docs/expired_matrix_<cell>_<date>.log`，汇总写 `docs/expired_matrix_run_<build>.md`
- 退出码：6 格全 PASS → 0；任一格 FAIL/TIMEOUT → 3

## 首跑抓到两个真问题
1. **site 注入器缺 503 重试**（真 bug，已修）。首跑 `index:desktop` 第二档、`fast:tablet` 第一档都判 FAIL，log 里是
   `http=503 ... t_ready=T-OVER svg=0x0 build='' → FAIL`。**这不是页面退化，是 GitHub Pages 边缘 503 + 空文档**。
   `tools/inject_expired.py` 上轮只加了 `&cb=` 穿透，没加「非 200 重试」，而 selfcheck 版已有。
   修法：goto 包成「换 cb（毫秒 + 尝试序号）最多 3 次，只有 `http==200` 才继续等就绪」，结果与打印行都带 `tries=`。
   修后同一命令 `RESULT PASS cells=6/6`，而且 `fast:desktop normal tries=3`、`404 tries=2` —— **两次都是 503 被重试救回来的**，这条修不是保险，是当次见效。
2. **矩阵脚本自己两处口径错**（已修）：
   - `--base` 没传给 selfcheck 格（走注入器内置默认 URL），导致**负例（假 base）照样绿**。带上 `--url base+selfcheck.html` 后，`--base .../nope` → `FAIL 红:base_accept,aka_accept,aka_res_same,aka_intercept_alive,no_pageerror`。
   - 失败归因打印取错元组下标，把 mode 名当 http 值打印（出现 `HTTP:404`/`HTTP:normal` 这种鬼话），已改成 `mode=http`。

## 判据（写进脚本注释）
- site 格：`RESULT PASS` + 每档 `http==200`（非 200 是边缘 503，不是页面退化）
- selfcheck 格：`SUMMARY.pass==true`；失败时 detail 列出为 false 的 checks 名
- 必须 `env -u FONTCONFIG_FILE`（否则 selfcheck 的 POS 档被污染）；桌面格必须 `--ua desktop`

## 本次结果（v393，2027-01-01 22:2x，base=线上）
| cell | verdict | detail |
|---|---|---|
| index:tablet | PASS | normal 3.71s / 404 4.22s |
| index:desktop | PASS | normal 4.70s / 404 51.57s |
| fast:tablet | PASS | normal 2.43s / 404 8.78s |
| fast:desktop | PASS | normal 13.81s / 404 11.71s（tries=3,2） |
| selfcheck:tablet | PASS | normal 1.37s / aka404 1.80s |
| selfcheck:desktop | PASS | normal 1.34s / aka404 9.93s |

**RESULT PASS cells=6/6**（`docs/expired_matrix_run_bharat393.md` 为机器生成版）

## 负例
- 假 base：`selfcheck:tablet → FAIL`（修 `--url` 前是 PASS，反证了参数没生效）
- `tries` 字段自身可证：`fast:desktop` 两档分别 3/2 次才拿到 200

## 下次升版怎么做
```
cd /home/user/Doubao/chats/38459493251114242/bharat-site
env -u FONTCONFIG_FILE /opt/python3.12/bin/python3 tools/expired_matrix_run.py
```
全 6 格 PASS 再谈发版；红格看 `docs/expired_matrix_<cell>_<date>.log` 的 `RUN` 行（先看 `http`，再看 `t_ready`）。
