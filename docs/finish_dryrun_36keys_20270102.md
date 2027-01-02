# finish 段演练 + 「urls 要 36 条不是 7 条」实测 — 2027-01-02

## 一句话结论
`refresh_run.sh finish` 的 1/6 校验要求 **台账全部 36 个 key 都在 urls.tsv 里**（app/boot/relief_m/relief/relief_webp/core/fast + bios 容器 unknown_1QqvrXU68L + 29 个 data/snap/f_*.json 帧键），**不是说明里写的 7 件**。只给首包 6 件 → `rc=2` 直接拒。刷链日做法：未变动的键回填台账现值，只覆盖本轮重传的件。

## 实测
正例：36 条（全用台账现值）`--dry-run`
```
== refresh_run finish  urls=/tmp/urls36.tsv  dry=1  today=2027-01-02
-- 1/6 校验 urls
  URLS OK n=36 keys=[...]       ← 36 键全在，rc=0
SUM finish=dry checks=ok rc=0
```

负例 1（只给 7 件：六件 + core + fast）→ **rc=2**
```
URLS KEY 不齐: miss=['unknown_1QqvrXU68L','data/snap/f_maurya_320.json', … 共 30 条] extra=[]
```

负例 2（app 去掉 `?gz=1`）→ **rc=2**
```
URLS app 必须带 ?gz=1（上传的是 gz 文件）: https://aka.doubaocdn.com/s/aoE0hA964n
```

dry 通道确认：2/6 写 cdn.json、写 fast-bundle.json、重建、`cp sw.js version.json manifest.webmanifest publish/`、`make_fast.py`、deploy、Pages 轮询、台账重写、探测表 JSON 全为 `[dry]` 打印，**不写文件、不联网**；跑完 `git status --porcelain` 为空。

## 新增工具
`tools/urls_from_ledger.py`
```
python3 tools/urls_from_ledger.py > /tmp/urls.tsv                     # 36 条全量回填现值
python3 tools/urls_from_ledger.py --set app=<新短链?gz=1> --set boot=<…>  # 只覆盖本轮新件
python3 tools/urls_from_ledger.py --from-file /tmp/urls.tsv           # 校验键齐（CHECK n=36 miss=0 extra=0 rc=0）
```
自测：全量生成 36 行；`--from-file` 对 36 条 rc=0；`--set app=…TEST…` 命中 1 处替换。

## 刷链日顺序（照抄）
1. `python3 tools/refresh_rollback.sh snapshot --label pre-refresh`（回滚靠它）
2. `refresh_run.sh build --build v394` → 6 件上传 → 记下 6 个短链
3. `python3 tools/urls_from_ledger.py --set app=… --set boot=… --set core=… > /tmp/urls.tsv`（帧未变动就回填现值）
4. `refresh_run.sh finish --urls /tmp/urls.tsv`（干净跑一次可先加 `--dry-run`；真跑 rc=3 属预期，Pages 裸 URL 假红）
5. `make_fast.py` → 上传 `publish/fast.html` → `refresh_run.sh fastpost --url <新 fast 短链>`
6. `deploy_pages.sh` → `verify_live.py` → `cdn_expiry.py` / `link_check.py --fast-url …`
