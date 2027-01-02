# 首包短链 T-6 天体检（2027-01-02 01:1x）

上一步（01-01 22:5x）是 393 dsf=1/2/3 三档回归。本轮推进的是唯一挂在日历上的未闭项：**v393 首包短链 2027-01-08 到期**，现在距今 6 天。

## 结论
- `cdn_expiry.py`：**36 条链接 left=6d / warn=0 / expired=0 / min_left=6** → 全部按 01-01 创建、ttl 7 天走，没有早衰的单条。
- `link_check.py --jobs 8`：**35 条全活，ok=35 bad=0 codes_bad=[]，RESULT PASS**。逐条 `http=200`，文本类（app.js / 29 个帧 json）都过了「首字节像不像 JSON/JS」的判据，没有 503 纯文本假 200。
- `fast-bundle(tar)` 379,994B（gz→1,300,480B）、`fast.html` 211,040B、`js/app.js` 173,365B（gz→511,025B、md5 与本地一致）—— 三件二进制/文本都正常。

## 时间线（照这个走，别再临时找命令）
| 日期 | 动作 |
|---|---|
| 01-02（今天，T-6） | 基线体检完成，无异常 |
| 01-06（T-2） | 再跑一次 `cdn_expiry.py`，确认无单条提前掉到 1d |
| **01-07（T-1，到期前一天）** | `link_check.py` 全量复检 + 起刷链：改版号 → `refresh_run.sh build` → 6 件上传 → `finish` → `make_fast.py` → `fastpost` → `deploy_pages.sh` → `verify_live.py` |
| 01-08 | 旧链到期；新链已在 01-07 铺好 |

判据：`cdn_expiry` 出现 `left<=1` 或 `warn>0` 就当天起刷，不等 T-1。

## 复跑命令
```
cd /home/user/Doubao/chats/38459493251114242/bharat-site
/opt/python3.12/bin/python3 tools/cdn_expiry.py
/opt/python3.12/bin/python3 tools/link_check.py --fast-url "https://jk150531.github.io/bharat-map/fast.html" --jobs 8
```
输出落在 `docs/cdn_health_t6_20270102.log`（本次原始输出）。
