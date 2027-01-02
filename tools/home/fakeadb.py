import os, sys
state = os.environ.get("FAKE_STATE", "device")
model = os.environ.get("FAKE_MODEL", "21051182C")
dev = os.environ.get("FAKE_DEVICE", "nabu")
a = sys.argv[1:]
if "devices" in a:
    print("List of devices attached")
    if state != "none":
        print("FAKE5555            %s product:%s model:%s device:%s" % (state, dev, model, dev))
    sys.exit(0)
if "mdns" in a:
    print("List of discovered mdns services"); sys.exit(0)
if "connect" in a:
    print("connected to %s" % a[a.index("connect") + 1]); sys.exit(0)
if "shell" in a:
    tail = a[a.index("shell") + 1:]
    tail = " ".join(tail)
    if tail == "getprop ro.product.model": print(model)
    elif tail == "getprop ro.product.device": print(dev)
    elif tail == "getprop ro.build.version.release": print("12")
    elif tail == "getprop ro.build.version.sdk": print("31")
    elif tail == "wm size": print("Physical size: 1600x2560")
    elif tail == "wm density": print("Physical density: 320")
    sys.exit(0)
sys.exit(0)
