#!/usr/bin/env python3
"""真机准入闸：只有目标型号（默认小米平板5 = nabu / 21051182C）才允许跑真机验收。

背景（261231 实测踩坑）：家机 192.168.1.6 其实是本机网卡地址，之前一直当成「手机地址」去 connect，
必然报 10061；单位机 192.168.0.110:5555 上挂着的是 Hi3798MV100 机顶盒（Android 4.4.2 / 1280x720），
不是 nabu 平板。两类都会把「真机没验」写成「真机路过」，所以在跑任何真机回归前先过这道闸。

用法：
  python device_gate.py                      # 用 PATH 里的 adb，期望 21051182C
  python device_gate.py --adb D:\\Tools\\platform-tools\\adb.exe
  python device_gate.py --expect RMX5062     # 换机型
  python device_gate.py --serial 192.168.0.110:5555

退出码：0 = 至少一台目标机型在位（PASS）；2 = 无目标机型（REJECT，禁止继续真机验收）。
"""
import argparse
import shutil
import subprocess
import sys

DEFAULT_EXPECT = "21051182C"  # 小米平板5 (nabu)
DEFAULT_DEVICE = "nabu"


def run(adb, args, timeout=20):
    try:
        p = subprocess.run([adb] + args, capture_output=True, text=True, timeout=timeout)
        return (p.stdout or "") + (p.stderr or "")
    except Exception as e:  # noqa: BLE001
        return f"__ERR__{e}"


def devices(adb):
    out = run(adb, ["devices"])
    rows = []
    for line in out.splitlines():
        line = line.strip()
        if not line or line.startswith("List of") or line.startswith("*"):
            continue
        parts = line.split()
        if len(parts) >= 2:
            rows.append((parts[0], parts[1]))
    return rows


def props(adb, serial):
    keys = [
        "ro.product.model",
        "ro.product.device",
        "ro.product.manufacturer",
        "ro.build.version.release",
        "ro.build.version.sdk",
        "ro.serialno",
    ]
    out = run(adb, ["-s", serial, "shell", "getprop " + " ; getprop ".join(keys)])
    vals = [v.strip() for v in out.replace("\r", "").splitlines() if v.strip() and "__ERR__" not in v]
    d = {}
    for k, v in zip(keys, vals):
        d[k] = v
    return d


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--adb", default=None)
    ap.add_argument("--expect", default=DEFAULT_EXPECT)
    ap.add_argument("--device", default=DEFAULT_DEVICE)
    ap.add_argument("--serial", default=None)
    a = ap.parse_args()

    adb = a.adb or shutil.which("adb")
    if not adb:
        print("ADB_MISSING  -> REJECT（找不到 adb，先指 --adb）")
        return 2
    print(f"adb={adb}")

    rows = devices(adb)
    if not rows:
        print("DEVICES=0    -> REJECT（没有设备在位）")
        return 2

    hit = []
    for serial, state in rows:
        if a.serial and serial != a.serial:
            continue
        d = props(adb, serial) if state == "device" else {}
        model = d.get("ro.product.model", "?")
        dev = d.get("ro.product.device", "?")
        rel = d.get("ro.build.version.release", "?")
        ok = (model == a.expect) or (dev == a.device)
        print(
            f"{serial}\tstate={state}\tmodel={model}\tdevice={dev}\tandroid={rel}\t"
            + ("MATCH" if ok else "MISMATCH")
        )
        if ok:
            hit.append(serial)

    if hit:
        print(f"RESULT PASS target={a.expect}/{a.device} serial={','.join(hit)}")
        return 0
    print(f"RESULT REJECT 期望 {a.expect}/{a.device}，在位设备里没有；真机验收不得据此判通过")
    return 2


if __name__ == "__main__":
    sys.exit(main())
