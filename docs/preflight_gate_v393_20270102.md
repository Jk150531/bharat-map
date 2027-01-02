# 发版前置一致性体检（2027-01-02 04:18）

| 检查项 | 结果 | 实测 |
|---|---|---|
| 版本号 5 处一致（v393） | PASS | build_publish.py=393 version.json=bharat393 sw.js=393 sw.js=393 publish/index.html=393 |
| cdn.json 5 键齐全 + 本地有件 + 全是 aka 短链 | PASS | keys=5 缺键=0 本地缺文件=0 非 aka=0 |
| js 三件容量口径（源/terser/gz） | PASS | 源 728416B | terser 511025B | gz 173365B |
| publish/js/app.js.gz 与 app.js 一致 | PASS | gz 解出 511025B / app.js 511025B，逐字节同 |
| 产物不比源旧（否则需重建） | PASS | 源 01-01 14:51(728416B) vs terser 01-01 16:35(511025B) |
| 自检页 docs≡publish | PASS | 25556B md5=dad67386dc94 / 同 |
| 发版前回滚快照（同版同 HEAD） | PASS | 20270102_041811_v393_pre-v394（1 份命中，app.js=b6eb4e846b85） |
| 短链到期体检（min_left>=2） | PASS | links=36 warn=0 expired=0 min_left=6 |

RESULT PASS PASS=8 FAIL=0 WARN=0
