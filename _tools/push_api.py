#!/usr/bin/env python3
"""把 bharat-site 推到 GitHub Pages（走 REST API，绕开 git 443 被墙）。

用法：
    GITHUB_TOKEN=ghp_xxx python3 _tools/push_api.py [owner/repo]

默认 owner 取令牌所属用户，repo 默认 bharat-site。
"""
import base64, json, os, sys, urllib.request, urllib.error

API = "https://api.github.com"
REPO = sys.argv[1] if len(sys.argv) > 1 else ""
TOKEN = os.environ.get("GITHUB_TOKEN", "").strip()
BRANCH = "main"
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SKIP = {".git", "_tools", ".DS_Store", "__pycache__"}


def call(path, method="GET", body=None):
    req = urllib.request.Request(API + path, method=method,
                                 data=json.dumps(body).encode() if body is not None else None)
    req.add_header("Authorization", "Bearer " + TOKEN)
    req.add_header("Accept", "application/vnd.github+json")
    req.add_header("Content-Type", "application/json")
    try:
        with urllib.request.urlopen(req, timeout=60) as r:
            return json.loads(r.read() or b"{}")
    except urllib.error.HTTPError as e:
        detail = e.read().decode()[:400]
        if e.code == 404:
            return None
        raise SystemExit(f"HTTP {e.code} {path}: {detail}")


def walk():
    for base, dirs, files in os.walk(ROOT):
        dirs[:] = [d for d in dirs if d not in SKIP]
        for f in files:
            if f in SKIP or f.endswith(".pyc"):
                continue
            p = os.path.join(base, f)
            yield os.path.relpath(p, ROOT).replace(os.sep, "/"), p


def main():
    if not TOKEN:
        raise SystemExit("需要环境变量 GITHUB_TOKEN")
    me = call("/user")
    owner = REPO.split("/")[0] if "/" in REPO else me["login"]
    repo = REPO.split("/")[1] if "/" in REPO else (REPO or "bharat-site")

    info = call(f"/repos/{owner}/{repo}")
    if info is None:
        print(f"创建仓库 {owner}/{repo} …")
        info = call("/user/repos", "POST", {"name": repo, "private": False,
                                            "description": "五天竺図譜 · Five Indias Atlas"})
    else:
        print(f"仓库已存在 {owner}/{repo}")

    ref = call(f"/repos/{owner}/{repo}/git/ref/heads/{BRANCH}")
    parent = ref["object"]["sha"] if ref else None
    base_tree = None
    if parent:
        base_tree = call(f"/repos/{owner}/{repo}/git/commits/{parent}")["tree"]["sha"]

    blobs = []
    for rel, path in walk():
        with open(path, "rb") as fh:
            data = base64.b64encode(fh.read()).decode()
        blob = call(f"/repos/{owner}/{repo}/git/blobs", "POST", {"content": data, "encoding": "base64"})
        blobs.append({"path": rel, "mode": "100644", "type": "blob", "sha": blob["sha"]})
        print("  blob", rel)

    tree_body = {"tree": blobs}
    if base_tree:
        tree_body["base_tree"] = base_tree
    tree = call(f"/repos/{owner}/{repo}/git/trees", "POST", tree_body)
    commit = call(f"/repos/{owner}/{repo}/git/commits", "POST", {
        "message": "更新五天竺図譜", "tree": tree["sha"],
        "parents": [parent] if parent else []})
    if parent:
        call(f"/repos/{owner}/{repo}/git/refs/heads/{BRANCH}", "PATCH",
             {"sha": commit["sha"], "force": False})
    else:
        call(f"/repos/{owner}/{repo}/git/refs", "POST",
             {"ref": f"refs/heads/{BRANCH}", "sha": commit["sha"]})

    pages = call(f"/repos/{owner}/{repo}/pages")
    if not pages:
        call(f"/repos/{owner}/{repo}/pages", "POST",
             {"source": {"branch": BRANCH, "path": "/"}})
    print(f"完成：https://{owner}.github.io/{repo}/  （Pages 生效约 40–50 秒）")


if __name__ == "__main__":
    main()
