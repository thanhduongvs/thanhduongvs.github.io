(function () {
  var root = document.documentElement;

  // ================= Chế độ sáng / tối =================
  function currentTheme() {
    return root.getAttribute('data-theme') === 'dark' ? 'dark' : 'light';
  }
  function storedTheme() {
    try { return localStorage.getItem('theme'); } catch (e) { return null; }
  }
  function applyTheme(t, save) {
    root.setAttribute('data-theme', t);
    var meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute('content', t === 'dark' ? '#0b1219' : '#1b2735');
    if (save) { try { localStorage.setItem('theme', t); } catch (e) {} }
    syncCommentsTheme(t);
  }
  var themeBtn = document.querySelector('.theme-toggle');
  if (themeBtn) {
    themeBtn.addEventListener('click', function () {
      applyTheme(currentTheme() === 'dark' ? 'light' : 'dark', true);
    });
  }
  // Nếu người đọc chưa tự chọn thì đi theo cài đặt của hệ điều hành
  if (window.matchMedia) {
    var mq = window.matchMedia('(prefers-color-scheme: dark)');
    var onChange = function (e) {
      var s = storedTheme();
      if (s !== 'dark' && s !== 'light') applyTheme(e.matches ? 'dark' : 'light', false);
    };
    if (mq.addEventListener) mq.addEventListener('change', onChange);
    else if (mq.addListener) mq.addListener(onChange);
  }

  // ================= Bình luận =================
  var box = document.getElementById('binh-luan');
  var provider = box ? box.getAttribute('data-provider') : null;

  function giscusTheme(t) {
    return t === 'dark' ? box.getAttribute('data-dark-theme') : box.getAttribute('data-light-theme');
  }
  function syncCommentsTheme(t) {
    if (!box) return;
    if (provider === 'giscus') {
      var frame = box.querySelector('iframe.giscus-frame');
      if (frame && frame.contentWindow) {
        frame.contentWindow.postMessage({ giscus: { setConfig: { theme: giscusTheme(t) } } }, 'https://giscus.app');
      }
    } else if (provider === 'disqus' && window.DISQUS) {
      // Disqus tự chọn màu theo màu chữ của trang, nên nạp lại sau khi CSS đổi xong
      setTimeout(function () { window.DISQUS.reset({ reload: true }); }, 350);
    }
  }
  function loadComments() {
    var frame = box.querySelector('.comments-frame');
    var loading = box.querySelector('.comments-loading');
    if (provider === 'giscus') {
      var s = document.createElement('script');
      s.src = 'https://giscus.app/client.js';
      var attrs = {
        'data-repo': box.getAttribute('data-repo'),
        'data-repo-id': box.getAttribute('data-repo-id'),
        'data-category': box.getAttribute('data-category'),
        'data-category-id': box.getAttribute('data-category-id'),
        'data-mapping': 'pathname',
        'data-strict': '0',
        'data-reactions-enabled': box.getAttribute('data-reactions') || '1',
        'data-emit-metadata': '0',
        'data-input-position': 'top',
        'data-theme': giscusTheme(currentTheme()),
        'data-lang': 'vi',
        'data-loading': 'lazy'
      };
      Object.keys(attrs).forEach(function (k) { s.setAttribute(k, attrs[k]); });
      s.crossOrigin = 'anonymous';
      s.async = true;
      frame.appendChild(s);
      // Ẩn chữ "Đang tải" khi khung giscus xuất hiện
      var obs = new MutationObserver(function () {
        if (frame.querySelector('iframe') && loading) { loading.remove(); obs.disconnect(); }
      });
      obs.observe(frame, { childList: true, subtree: true });
    } else if (provider === 'disqus') {
      var url = box.getAttribute('data-url');
      var id = box.getAttribute('data-identifier');
      window.disqus_config = function () {
        this.page.url = url;
        this.page.identifier = id;
        this.language = 'vi';
        this.callbacks.onReady = [function () { if (loading) loading.remove(); }];
      };
      var d = document.createElement('script');
      d.src = 'https://' + box.getAttribute('data-shortname') + '.disqus.com/embed.js';
      d.setAttribute('data-timestamp', String(+new Date()));
      (document.head || document.body).appendChild(d);
    }
  }
  if (box) {
    // Chỉ nạp khi người đọc cuộn gần tới phần bình luận (hoặc mở link #binh-luan)
    var started = false;
    var start = function () { if (!started) { started = true; loadComments(); } };
    if (/#(binh-luan|disqus_thread)/.test(location.hash) || !('IntersectionObserver' in window)) {
      start();
    } else {
      var io = new IntersectionObserver(function (entries) {
        if (entries[0].isIntersecting) { io.disconnect(); start(); }
      }, { rootMargin: '600px 0px' });
      io.observe(box);
    }
  }

  // ================= Lượt xem (GoatCounter) =================
  if (window.GOATCOUNTER_SITE && window.fetch) {
    var getCount = function (path) {
      var ask = function (p) {
        return fetch(window.GOATCOUNTER_SITE + '/counter/' + encodeURIComponent(p) + '.json')
          .then(function (r) { return r.ok ? r.json() : null; });
      };
      return ask(path).then(function (d) {
        // thử thêm dạng không có dấu "/" ở cuối
        if (!d && path.length > 1 && path.slice(-1) === '/') return ask(path.slice(0, -1));
        return d;
      }).then(function (d) {
        if (d && d.count) return String(d.count);
        return path === 'TOTAL' ? null : '0';           // bài chưa có lượt nào → 0; tổng không lấy được → ẩn
      }).catch(function () { return null; });           // lỗi mạng / bị chặn → ẩn
    };
    document.querySelectorAll('.pageviews[data-path], .site-views[data-path]').forEach(function (el) {
      getCount(el.getAttribute('data-path')).then(function (c) {
        if (c === null) return;
        el.querySelector('.pv-num').textContent = c;
        el.hidden = false;
      });
    });
  }

  // ================= Menu trên điện thoại =================
  var toggle = document.querySelector('.nav-toggle');
  var nav = document.getElementById('menu-chinh');
  if (toggle && nav) {
    toggle.addEventListener('click', function () {
      var open = nav.classList.toggle('open');
      toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
  }

  // Menu thả xuống trên màn cảm ứng rộng (máy tính bảng): chạm lần đầu để mở, chạm lần hai để vào trang
  var subLinks = document.querySelectorAll('.nav > li.has-sub > a');
  var noHover = window.matchMedia && window.matchMedia('(hover: none)').matches;
  var closeSubs = function (except) {
    document.querySelectorAll('.nav > li.has-sub.open').forEach(function (li) { if (li !== except) li.classList.remove('open'); });
  };
  subLinks.forEach(function (a) {
    a.addEventListener('click', function (e) {
      if (!noHover || window.innerWidth <= 760) return;
      var li = a.parentNode;
      if (!li.classList.contains('open')) { e.preventDefault(); closeSubs(li); li.classList.add('open'); }
    });
  });
  document.addEventListener('click', function (e) {
    if (!e.target.closest || !e.target.closest('.nav')) closeSubs(null);
  });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') { closeSubs(null); if (document.activeElement && document.activeElement.closest && document.activeElement.closest('.sub-nav')) document.activeElement.blur(); }
  });

  // Nút lên đầu trang
  var top = document.querySelector('.to-top');
  if (top) {
    window.addEventListener('scroll', function () {
      top.classList.toggle('show', window.scrollY > 600);
    }, { passive: true });
  }

  // Nút "Sao chép" cho khối code
  var LANG_NAMES = {
    c: 'C', cpp: 'C++', 'c++': 'C++', h: 'C', asm: 'ASM', nasm: 'ASM',
    sh: 'Shell', bash: 'Shell', shell: 'Shell', console: 'Terminal', shell_session: 'Terminal',
    yaml: 'YAML', yml: 'YAML', json: 'JSON', toml: 'TOML', ini: 'INI', conf: 'Config',
    cmake: 'CMake', make: 'Makefile', makefile: 'Makefile', python: 'Python', py: 'Python',
    dts: 'Devicetree', devicetree: 'Devicetree', kconfig: 'Kconfig', overlay: 'Devicetree',
    bitbake: 'BitBake', bb: 'BitBake', diff: 'Diff', patch: 'Diff', rust: 'Rust', ld: 'Linker'
  };
  document.querySelectorAll('div.highlighter-rouge').forEach(function (block) {
    var m = block.className.match(/language-([\w+-]+)/);
    if (m && m[1] !== 'plaintext' && m[1] !== 'text') {
      var tag = document.createElement('span');
      tag.className = 'code-lang';
      tag.textContent = LANG_NAMES[m[1].toLowerCase()] || m[1];
      block.appendChild(tag);
    }
    var btn = document.createElement('button');
    btn.className = 'copy-btn';
    btn.type = 'button';
    btn.textContent = 'Sao chép';
    btn.addEventListener('click', function () {
      var code = block.querySelector('pre');
      if (!code || !navigator.clipboard) return;
      navigator.clipboard.writeText(code.innerText).then(function () {
        btn.textContent = 'Đã chép';
        btn.classList.add('done');
        setTimeout(function () { btn.textContent = 'Sao chép'; btn.classList.remove('done'); }, 1500);
      });
    });
    block.appendChild(btn);
  });

  // Liên kết neo (#) cho tiêu đề trong bài
  document.querySelectorAll('.post-content h2[id], .post-content h3[id]').forEach(function (h) {
    var a = document.createElement('a');
    a.className = 'anchor';
    a.href = '#' + h.id;
    a.textContent = '#';
    a.setAttribute('aria-label', 'Liên kết tới mục này');
    h.appendChild(a);
  });

  // Game nhúng trong bài (_includes/game-embed.html): chỉ tải game khi người đọc bấm "Chơi"
  document.querySelectorAll('.game-embed').forEach(function (box) {
    var frame = box.querySelector('.game-frame');
    var play = box.querySelector('.game-play');
    var fsBtn = box.querySelector('.game-fs');
    if (!frame || !play) return;
    var canFs = !!(frame.requestFullscreen || frame.webkitRequestFullscreen);
    play.addEventListener('click', function () {
      var ifr = document.createElement('iframe');
      ifr.src = box.getAttribute('data-src');
      ifr.title = box.getAttribute('data-title') || 'Game';
      ifr.setAttribute('allow', 'fullscreen; autoplay; gamepad');
      ifr.setAttribute('allowfullscreen', '');
      frame.textContent = '';
      frame.appendChild(ifr);
      box.classList.add('playing');
      ifr.addEventListener('load', function () { try { ifr.focus(); } catch (e) {} });
      if (fsBtn && canFs) fsBtn.hidden = false;
    });
    if (fsBtn) {
      fsBtn.addEventListener('click', function () {
        var req = frame.requestFullscreen || frame.webkitRequestFullscreen;
        if (req) req.call(frame);
        var ifr = frame.querySelector('iframe');
        if (ifr) ifr.focus();
      });
    }
  });

  // Tìm kiếm (chỉ chạy ở trang /tim-kiem/)
  var input = document.getElementById('search-input');
  if (!input || !window.SEARCH_INDEX_URL) return;
  var list = document.getElementById('search-results');
  var status = document.getElementById('search-status');
  var index = null;

  // Bỏ dấu tiếng Việt để gõ "mach nguon" vẫn ra "mạch nguồn"
  function norm(s) {
    return (s || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/đ/g, 'd');
  }
  function esc(s) {
    return s.replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; });
  }
  function snippet(text, q) {
    var i = norm(text).indexOf(q);
    if (i < 0) return esc(text.slice(0, 180)) + '…';
    var start = Math.max(0, i - 70);
    var end = Math.min(text.length, i + q.length + 110);
    return (start > 0 ? '…' : '') + esc(text.slice(start, i)) + '<mark>' + esc(text.slice(i, i + q.length)) + '</mark>' + esc(text.slice(i + q.length, end)) + (end < text.length ? '…' : '');
  }
  function run() {
    var raw = input.value.trim();
    var q = norm(raw);
    var url = new URL(window.location);
    if (raw) url.searchParams.set('q', raw); else url.searchParams.delete('q');
    history.replaceState(null, '', url);
    list.innerHTML = '';
    if (!q) { status.textContent = ''; return; }
    var words = q.split(/\s+/);
    var hits = index.filter(function (p) {
      var hay = norm(p.title + ' ' + p.content + ' ' + (p.tags || []).join(' ') + ' ' + (p.categories || []).join(' '));
      return words.every(function (w) { return hay.indexOf(w) >= 0; });
    });
    status.textContent = hits.length ? 'Tìm thấy ' + hits.length + ' bài' : 'Không có bài nào khớp “' + raw + '”.';
    hits.forEach(function (p) {
      var li = document.createElement('li');
      li.innerHTML = '<a href="' + p.url + '">' + esc(p.title) + '</a> <small style="color:#66727f">' + p.date + '</small><p>' + snippet(p.content, words[0]) + '</p>';
      list.appendChild(li);
    });
  }
  fetch(window.SEARCH_INDEX_URL).then(function (r) { return r.json(); }).then(function (data) {
    index = data;
    var q = new URLSearchParams(window.location.search).get('q');
    if (q) input.value = q;
    run();
    input.addEventListener('input', run);
  }).catch(function () { status.textContent = 'Không tải được chỉ mục tìm kiếm.'; });
})();
