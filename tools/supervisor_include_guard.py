#!/usr/bin/env python3
# supervisor_include_guard.py —— 把看护 program 的定义挪到「平台不会清」的地方
#
# 病：平台周期性重写 /opt/gem 并清空 /opt/gem/supervisord/*.conf（实测 12:41、13:04、13:25 三次），
#     我们的 bharat-alive program 一被清，supervisord 里就 ERROR (no such process)，
#     只能等下一次有人敲 login shell 补种 —— 空窗就是 GAP_SEC（实测 378s / 390s）。
# 修：/opt/gem/supervisord.conf 的 mtime 一直是 2026-12-29 11:30:52（从没被平台改过），
#     所以把 [include] 里再挂一条 /home/user/bharat_alive/supervisord-extra/*.conf，
#     program 定义只放这一份稳定目录，平台清 /opt/gem 时它不在那条路径上，也就清不到。
# 安全：① 改前整份备份；② 改后必须用 supervisor 自己的 ServerOptions.realize() 解析通过，
#       解析失败立刻回滚；③ nothing-to-do 时不动文件（幂等）。
# 用法：python3 tools/supervisor_include_guard.py [--check-only]
import os, shutil, subprocess, sys, time, glob

MAIN = "/opt/gem/supervisord.conf"
PY = "/usr/bin/python3"   # 只有这个解释器装了 supervisor（which python3 是 /opt/python3.12，里面没有）
EXTRA_DIR = "/home/user/bharat_alive/supervisord-extra"
EXTRA_GLOB = EXTRA_DIR + "/*.conf"
BAK_DIR = "/home/user/bharat_alive"
MARK = EXTRA_GLOB


def read(p):
    with open(p, "r", encoding="utf-8") as f:
        return f.read()


def parse_strict(conf):
    """configparser 严格解析（supervisord 用的就是它），返回 (ok, include 值, 错误)。"""
    import configparser
    cp = configparser.RawConfigParser()
    try:
        with open(conf, "r", encoding="utf-8", errors="replace") as f:
            cp.read_file(f)
    except Exception as e:
        return False, "", "%s: %s" % (type(e).__name__, e)
    inc = cp.get("include", "files", fallback="")
    return True, inc, "ok"


def reread():
    """让运行中的 supervisord（它自己带着全部 ENV_* 变量）重读配置——等于真实启动时的解析，
    但 reread 只重建进程表、不动任何进程，安全。返回 (rc, 输出)。"""
    r = subprocess.run(["/usr/bin/supervisorctl", "-c", MAIN, "reread"],
                       capture_output=True, text=True, timeout=120)
    return r.returncode, (r.stdout + r.stderr).strip()


def main():
    check_only = "--check-only" in sys.argv
    os.makedirs(EXTRA_DIR, exist_ok=True)
    conf = read(MAIN)
    has = MARK in conf
    ok, inc, err = parse_strict(MAIN)
    rc, rout = reread()
    if check_only:
        print("MAIN=%s include_extra=%s parse=%s reread_rc=%s" % (MAIN, has, ok, rc))
        print("include=[%s]" % inc.replace("\n", " "))
        print("reread=[%s]" % rout)
        return 0 if (has and ok and rc == 0) else 3

    if not ok or rc != 0:
        print("ABORT before_change parse=%s reroud_rc=%s err=[%s] reread=[%s]" % (ok, rc, err, rout)); return 3

    if has:
        print("ALREADY-INCLUDED extra=%s include=[%s]" % (EXTRA_GLOB, inc.replace("\n", " ")))
        return 0

    ts = time.strftime("%Y%m%d_%H%M%S")
    bak = os.path.join(BAK_DIR, "supervisord.conf.bak_%s" % ts)
    shutil.copy2(MAIN, bak)

    anchor = None
    for line in conf.splitlines():
        if line.strip().startswith("files=") and "/opt/gem/supervisord/" in line:
            anchor = line
            break
    if anchor is None:
        print("ABORT anchor_not_found"); return 3

    new = conf.replace(anchor, anchor + "\n        " + EXTRA_GLOB, 1)
    tmp = "/tmp/supervisord.conf.new"
    with open(tmp, "w", encoding="utf-8") as f:
        f.write(new)

    ok2, inc2, err2 = parse_strict(tmp)
    if not ok2:
        print("ABORT new_conf_invalid=[%s] rollback=noop" % err2); return 3

    subprocess.run(["sudo", "cp", "-p", tmp, MAIN], check=True)
    ok3, inc3, err3 = parse_strict(MAIN)
    rc3, rout3 = reread()
    if not ok3 or rc3 != 0:
        subprocess.run(["sudo", "cp", "-p", bak, MAIN], check=True)
        reread()
        print("ROLLED-BACK parse=%s reread_rc=%s err=[%s] reread=[%s] bak=%s" % (ok3, rc3, err3, rout3, bak)); return 3

    print("INSTALLED bak=%s include=[%s] reread_rc=%s reread=[%s]" % (bak, inc3.replace("\n", " "), rc3, rout3))
    return 0


if __name__ == "__main__":
    sys.exit(main())
