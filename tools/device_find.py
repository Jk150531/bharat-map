#!/usr/bin/env python3
# 真机准入三路发现：adb 直连 / mDNS / 局域网 5555 扫描，找到后按型号判定。
# 用法: python device_find.py [--adb PATH] [--cidr 192.168.1.0/24] [--auto] [--expect 21051182C] [--device nabu] [--out FILE] 5=UNAUTHORIZED(设备在线但 adb 未授权/offline，需平板端点允许)
# 退出码: 0=PASS(找到且型号对) 2=REJECT(找到但型号不对) 3=NO-DEVICE(三路都没有)
import argparse, io, ipaddress, json, os, platform, re, shutil, socket, subprocess, sys, time
from concurrent.futures import ThreadPoolExecutor

def run(cmd, t=25):
    if cmd and cmd[0].lower().endswith((".cmd", ".bat")):
        cmd = ["cmd", "/c"] + cmd
    try:
        p = subprocess.run(cmd, capture_output=True, text=True, timeout=t,
                           encoding="utf-8", errors="replace")
        return p.returncode, ((p.stdout or "") + (p.stderr or ""))
    except Exception as e:
        return -1, "EXC %s" % e

def adb_serials(adb):
    _, out = run([adb, "devices", "-l"], 30)
    ser = []
    for line in out.replace("\r", "").split("\n"):
        line = line.strip()
        if not line or line.startswith("List of devices") or line.startswith("*"):
            continue
        parts = line.split()
        if len(parts) >= 2 and parts[1] in ("device", "offline", "unauthorized"):
            ser.append({"serial": parts[0], "state": parts[1], "line": line})
    return ser

def mdns(adb):
    _, out = run([adb, "mdns", "services"], 30)
    return [l.strip() for l in out.replace("\r", "").split("\n") if l.strip() and not l.startswith("List of")]

def port_open(host, port=5555, timeout=0.45):
    c = socket.socket()
    c.settimeout(timeout)
    try:
        c.connect((host, port))
        return True
    except Exception:
        return False
    finally:
        c.close()

def net_transparent():
    """连通性探针：连 TEST-NET-1/2/3（192.0.2.1 / 198.51.100.1 / 203.0.113.1）的 5555。
    这几个地址按 RFC 5737 不可能有服务，若也「连上」，说明当前网络（NAT/代理/防火墙）
    对任意目标都秒回成功，此时 5555 扫描结果不可信。"""
    probes = ("192.0.2.1", "198.51.100.1", "203.0.113.1")
    bad = [h for h in probes if port_open(h)]
    return bad


def scan(cidr, say=None):
    try:
        net = ipaddress.ip_network(cidr, strict=False)
    except Exception as e:
        (say or print)("ERR bad cidr %s: %s" % (cidr, e))
        return []
    hosts = [str(h) for h in net.hosts()]
    t0 = time.time()
    with ThreadPoolExecutor(max_workers=128) as ex:
        hits = [h for h, ok in zip(hosts, ex.map(port_open, hosts)) if ok]
    (say or print)("SCAN %s hosts=%d open5555=%d %.1fs -> %s" % (cidr, len(hosts), len(hits), time.time() - t0, hits or "[]"))
    return hits

def local_nets(exclude_prefixes=("127.", "169.254.")):
    """从 ipconfig 取本机所有 IPv4 + 掩码，算出网段列表（>1024 台则收窄成自己的 /24）。"""
    _, out = run(["ipconfig"], 20)
    ips, masks = [], []
    for line in out.replace("\r", "").split("\n"):
        m = re.search(r"(\d{1,3}(?:\.\d{1,3}){3})", line)
        if not m:
            continue
        v = m.group(1)
        low = line.lower()
        if "ipv6" in low or v == "255.255.255.255":
            continue
        if "mask" in low or "掩码" in line:
            masks.append(v)
        elif "ipv4" in low or "ip 地址" in line or "IPv4" in line:
            ips.append(v)
    nets = []
    for i, ip in enumerate(ips):
        if any(ip.startswith(p) for p in exclude_prefixes):
            continue
        mask = masks[i] if i < len(masks) else "255.255.255.0"
        try:
            net = ipaddress.ip_network("%s/%s" % (ip, mask), strict=False)
        except Exception:
            net = ipaddress.ip_network("%s/24" % ip, strict=False)
        if net.num_addresses > 1024:  # 太大就只扫自己那一段 /24
            net = ipaddress.ip_network("%s/24" % ip, strict=False)
        if str(net) not in [str(n) for n in nets]:
            nets.append(net)
    return nets

CMDS = [("model", ["getprop", "ro.product.model"]),
        ("device", ["getprop", "ro.product.device"]),
        ("android", ["getprop", "ro.build.version.release"]),
        ("sdk", ["getprop", "ro.build.version.sdk"]),
        ("size", ["wm", "size"]),
        ("density", ["wm", "density"])]

def props(adb, serial):
    d = {"serial": serial}
    for k, tail in CMDS:
        _, out = run([adb, "-s", serial, "shell"] + tail, 25)
        d[k] = " ".join(out.split()).strip()[:80]
    return d

def verdict(d, expect, device):
    ok = (d.get("model") == expect) or (d.get("device") == device)
    return ok

ap = argparse.ArgumentParser()
ap.add_argument("--adb", default=r"D:\Tools\platform-tools\adb.exe")
ap.add_argument("--cidr", default="192.168.1.0/24")

ap.add_argument("--auto", action="store_true", help="枚举本机所有网段的 IPv4 子网逐个扫 5555")
ap.add_argument("--expect", default="21051182C")
ap.add_argument("--device", default="nabu")
ap.add_argument("--out", default="")
a = ap.parse_args()

lines = []
def say(s):
    print(s, flush=True)
    lines.append(s)

say("== %s device_find ==" % time.strftime("%Y-%m-%dT%H:%M:%S"))
say("ADB %s" % a.adb)
if not (os.path.isfile(a.adb) or shutil.which(a.adb)):
    say("RESULT DEP-MISSING adb=%s host=%s hint=换到装了 platform-tools 的那台机（家机 JACKIE-HOME: D:\\Tools\\platform-tools\\adb.exe）" % (a.adb, platform.node() or "?"))
    say("VERDICT DEP-MISSING")
    if a.out:
        io.open(a.out, "w", encoding="utf-8", newline="\n").write("\n".join(lines) + "\n")
    sys.exit(4)
ser = adb_serials(a.adb)
say("DIRECT %s" % json.dumps(ser, ensure_ascii=False))
md = mdns(a.adb)
say("MDNS %s" % (md or "[]"))
targets = [str(n) for n in local_nets()] if a.auto else [a.cidr]
if a.auto:
    say("AUTO nets=%s" % (targets or "[]"))
trans = net_transparent()
if trans:
    say("NET TRANSPARENT probes_open=%s -> 5555 扫描在本网段不可信" % json.dumps(trans))
hits, per_net = [], {}
for c in targets:
    h = scan(c, say)
    per_net[c] = len(h)
    hits += h
hits = list(dict.fromkeys(hits))

cands = [s["serial"] for s in ser if s["state"] == "device"]
for ip in hits:
    rc, out = run([a.adb, "connect", "%s:5555" % ip], 30)
    say("CONNECT %s:5555 rc=%d %s" % (ip, rc, " ".join(out.split())[:80]))
    cands += [s["serial"] for s in adb_serials(a.adb) if s["state"] == "device" and ip in s["serial"]]
cands = list(dict.fromkeys(cands))

pend = [s for s in ser if s["state"] in ("unauthorized", "offline")]
if not cands:
    if pend:
        say("RESULT UNAUTHORIZED serials=%s states=%s hint=%s" % (json.dumps([s["serial"] for s in pend]), json.dumps([s["state"] for s in pend]), "平板端需点允许USB调试再重跑"))
        rc_final = 5
    elif trans:
        say("RESULT BOGUS-SCAN nets=%s per_net=%s open5555=%d mdns=%d transparent=%s hint=本网段对任意地址都回成功，扫描数不可当真；换到与平板同网段的那台机再跑" % (targets, json.dumps(per_net), len(hits), len(md), json.dumps(trans)))
        rc_final = 6
    else:
        say("RESULT NO-DEVICE nets=%s per_net=%s open5555=%d mdns=%d direct=0" % (targets, json.dumps(per_net), len(hits), len(md)))
        rc_final = 3
else:
    best = None
    for s in cands:
        d = props(a.adb, s)
        ok = verdict(d, a.expect, a.device)
        say("PROPS %s" % json.dumps(d, ensure_ascii=False))
        if ok and best is None:
            best = d
    if best:
        say("RESULT PASS serial=%s model=%s device=%s android=%s" % (best["serial"], best["model"], best["device"], best["android"]))
        rc_final = 0
    else:
        say("RESULT REJECT candidates=%d expect=%s/%s" % (len(cands), a.expect, a.device))
        rc_final = 2

if a.out:
    with open(a.out, "w", encoding="utf-8", newline="\n") as f:
        f.write("\n".join(lines) + "\n")
sys.exit(rc_final)