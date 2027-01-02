#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""vlive_retry_test.py —— 给 verify_live 的 5xx 重试做正反两档自证（不自证就不算修）。

为什么要有这个：Pages/aka 会偶发 502/503（`upstream connect error` 纯文本），
单次命中就判 FAIL 会把「CDN 抖一下」写成「线上坏了」；而加了重试又可能把真坏吞掉。
所以两档都要跑：
  A 稳定 503（3 次都 5xx）→ 必须仍然 FAIL，且 detail 里能看到 tries=3
  B 首次 503、第二次恢复 → 必须 PASS，且 detail 里 tries=2（证的正是重试救了它）
站点内容全部来自本机 publish/，不碰外网，可离线复现。
用法：python3 tools/vlive_retry_test.py
"""
import http.server
import os
import socket
import subprocess
import sys
import threading

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
PUB = os.path.join(ROOT, 'publish')


def free_port():
    s = socket.socket()
    s.bind(('127.0.0.1', 0))
    p = s.getsockname()[1]
    s.close()
    return p


def make_handler(mode, state):
    class H(http.server.BaseHTTPRequestHandler):
        def log_message(self, *a):
            pass

        def _send(self, code, body=b'', ctype='text/plain'):
            self.send_response(code)
            self.send_header('Content-Type', ctype)
            self.send_header('Content-Length', str(len(body)))
            self.end_headers()
            if body:
                self.wfile.write(body)

        def do_GET(self):
            path = self.path.split('?')[0]
            if path.endswith('/sw.js'):
                if mode == 'always503':
                    return self._send(503, b'upstream connect error or disconnect/reset before headers')
                if mode == 'flaky' and state['n'] == 0:
                    state['n'] += 1
                    return self._send(503, b'upstream connect error or disconnect/reset before headers')
                state['n'] += 1
                with open(os.path.join(PUB, 'sw.js'), 'rb') as f:
                    return self._send(200, f.read(), 'application/javascript')
            # 其它路径一律 200 空体：本测试只关心 sw.js 那一项
            return self._send(200, b'', 'text/plain')

    return H


def run(port, tag):
    env = dict(os.environ)
    p = subprocess.run([sys.executable, os.path.join(ROOT, 'tools', 'verify_live.py'),
                        '--site', 'http://127.0.0.1:%d/' % port],
                       capture_output=True, text=True, cwd=ROOT, env=env)
    line = [l for l in p.stdout.splitlines() if l.startswith('VLIVE sw_cache')]
    return p.returncode, (line[0] if line else 'VLIVE sw_cache <无输出>')


def serve(mode):
    port = free_port()
    state = {'n': 0}
    srv = http.server.ThreadingHTTPServer(('127.0.0.1', port), make_handler(mode, state))
    t = threading.Thread(target=srv.serve_forever, daemon=True)
    t.start()
    return srv, port, state


def main():
    bad = 0

    srv, port, _ = serve('always503')
    rc, line = run(port, 'always503')
    srv.shutdown()
    ok = ('FAIL' in line) and ('tries=3' in line)
    print('A 稳定503 rc=%d %s -> %s' % (rc, line, 'PASS' if ok else 'FAIL'))
    bad += 0 if ok else 1

    srv, port, state = serve('flaky')
    rc, line = run(port, 'flaky')
    srv.shutdown()
    ok2 = ('PASS' in line) and ('tries=2' in line)
    print('B 一次503后恢复 rc=%d %s -> %s' % (rc, line, 'PASS' if ok2 else 'FAIL'))
    bad += 0 if ok2 else 1

    print('SUM retry_test cases=2 pass=%d fail=%d' % (2 - bad, bad))
    return 0 if bad == 0 else 1


if __name__ == '__main__':
    sys.exit(main())
