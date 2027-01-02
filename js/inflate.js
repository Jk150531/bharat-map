/* 纯 JS 的 gzip 解压兜底：夸克/UC 内核、老 WebView 没有 DecompressionStream，
   之前会静默失败让启动层永远不撤。这里用 Dean Edwards 风格的算法做 DEFLATE 解码，
   只在 DecompressionStream 不可用（或抛错）时走这条路。 */
(function () {
  var LB = [3,4,5,6,7,8,9,10,11,13,15,17,19,23,27,31,35,43,51,59,67,83,99,115,131,163,195,227,258],
      LE = [0,0,0,0,0,0,0,0,1,1,1,1,2,2,2,2,3,3,3,3,4,4,4,4,5,5,5,5,0],
      DB = [1,2,3,4,5,7,9,13,17,25,33,49,65,97,129,193,257,385,513,769,1025,1537,2049,3073,4097,6145,8193,12289,16385,24577],
      DE = [0,0,0,0,1,1,2,2,3,3,4,4,5,5,6,6,7,7,8,8,9,9,10,10,11,11,12,12,13,13],
      CL = [16,17,18,0,8,7,9,6,10,5,11,4,12,3,13,2,14,1,15];

  function build(lens) {
    var max = 0, cnt = new Array(16), i, l;
    for (i = 0; i < 16; i++) cnt[i] = 0;
    for (i = 0; i < lens.length; i++) { l = lens[i]; if (l) { cnt[l]++; if (l > max) max = l; } }
    var order = [];
    for (l = 1; l <= max; l++) for (i = 0; i < lens.length; i++) if (lens[i] === l) order.push(i);
    return { max: max, cnt: cnt, order: order };
  }

  function inflateRaw(src) {
    var pos = 0, bitbuf = 0, bitcnt = 0,
        out = new Uint8Array(Math.max(1024, src.length * 4)), olen = 0;

    function need(n) {
      if (olen + n <= out.length) return;
      var nx = new Uint8Array(Math.max(out.length * 2, olen + n + 1024));
      nx.set(out.subarray(0, olen)); out = nx;
    }
    function bits(k) {
      while (bitcnt < k) { bitbuf |= src[pos++] << bitcnt; bitcnt += 8; }
      var v = bitbuf & ((1 << k) - 1); bitbuf >>>= k; bitcnt -= k; return v;
    }
    function decode(h) {
      var code = 0, first = 0, index = 0;
      for (var len = 1; len <= h.max; len++) {
        code |= bits(1);
        var c = h.cnt[len];
        if (code - first < c) return h.order[index + (code - first)];
        index += c; first = (first + c) << 1; code <<= 1;
      }
      throw new Error("bad huffman");
    }

    var FIXL = new Array(288), FIXD = new Array(30), i;
    for (i = 0; i < 144; i++) FIXL[i] = 8;
    for (; i < 256; i++) FIXL[i] = 9;
    for (; i < 280; i++) FIXL[i] = 7;
    for (; i < 288; i++) FIXL[i] = 8;
    for (i = 0; i < 30; i++) FIXD[i] = 5;
    var HFIXL = build(FIXL), HFIXD = build(FIXD);

    var last = 0;
    while (!last) {
      last = bits(1);
      var type = bits(2);
      if (type === 0) {                      // 无压缩块
        bitbuf = 0; bitcnt = 0;
        var ln = src[pos] | (src[pos + 1] << 8); pos += 4;
        need(ln); out.set(src.subarray(pos, pos + ln), olen); olen += ln; pos += ln;
        continue;
      }
      var hl, hd, k, n, sym, len, dist, base, extra;
      if (type === 1) { hl = HFIXL; hd = HFIXD; }
      else if (type === 2) {                 // 动态哈夫曼
        var hlit = bits(5) + 257, hdist = bits(5) + 1, hclen = bits(4) + 4,
            clens = new Array(19), j;
        for (j = 0; j < 19; j++) clens[j] = 0;
        for (j = 0; j < hclen; j++) clens[CL[j]] = bits(3);
        var hcl = build(clens), lens = [];
        while (lens.length < hlit + hdist) {
          sym = decode(hcl);
          if (sym < 16) lens.push(sym);
          else if (sym === 16) { n = bits(2) + 3; k = lens[lens.length - 1]; while (n--) lens.push(k); }
          else if (sym === 17) { n = bits(3) + 3; while (n--) lens.push(0); }
          else { n = bits(7) + 11; while (n--) lens.push(0); }
        }
        hl = build(lens.slice(0, hlit)); hd = build(lens.slice(hlit));
      } else throw new Error("bad block type");

      for (;;) {                              // 解压数据直到块结束符 256
        sym = decode(hl);
        if (sym < 256) { need(1); out[olen++] = sym; }
        else if (sym === 256) break;
        else {
          sym -= 257; len = LB[sym]; extra = LE[sym];
          if (extra) len += bits(extra);
          dist = decode(hd); base = DB[dist]; extra = DE[dist];
          if (extra) base += bits(extra);
          need(len);
          for (var c = 0; c < len; c++) { out[olen] = out[olen - base]; olen++; }
        }
      }
    }
    return out.subarray(0, olen);
  }

  function gunzip(u8) {                     // 跳过 gzip 头，解 raw deflate
    if (u8[0] === 0x1f && u8[1] === 0x8b) {
      var flg = u8[3], p = 10;
      if (flg & 4) { p += 2 + (u8[p] | (u8[p + 1] << 8)); }
      if (flg & 8) { while (u8[p]) p++; p++; }
      if (flg & 16) { while (u8[p]) p++; p++; }
      if (flg & 2) p += 2;
      return inflateRaw(u8.subarray(p));
    }
    if (u8[0] === 0x78) return inflateRaw(u8.subarray(2));  // zlib
    return inflateRaw(u8);
  }

  function toAB(ab) {
    if (ab instanceof Uint8Array) return ab;
    return new Uint8Array(ab);
  }
  // 统一入口：有 DecompressionStream 用它（native，快），没有或抛错就走纯 JS
  window.__UZ = function (buf) {
    var u8 = toAB(buf);
    if (typeof DecompressionStream !== "undefined") {
      try {
        return new Response(new Blob([u8]).stream().pipeThrough(new DecompressionStream("gzip")))
          .arrayBuffer().then(function (ab) { return ab; },
                              function () { return gunzip(u8).slice().buffer; });
      } catch (e) {}
    }
    try { var r = gunzip(u8); return Promise.resolve(r.slice().buffer); }  // slice：subarray 的 .buffer 是整块底衬，直接给出去会带一截零
    catch (e) { return Promise.reject(e); }
  };
  window.__UZT = function (buf) {
    return window.__UZ(buf).then(function (ab) { return new TextDecoder("utf-8").decode(new Uint8Array(ab)); });
  };
  window.__UZRAW = gunzip;
})();
