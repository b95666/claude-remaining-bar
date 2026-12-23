// Claude 额度条：读 claude.ai 自己的额度接口，在输入框上方显示 5 小时额度和周额度。
// 数据只在本页显示，不发往任何别的地址。
(() => {
  const REFRESH_MS = 3 * 60 * 1000;
  const DONATE_URL = 'https://afdian.com/a/b95666';
  const DONATE_AFTER_MS = 7 * 24 * 60 * 60 * 1000;   // 用满 7 天才出现一次打赏入口，点掉就不再出现，功能不停用
  let bar, pill, donate = null, input = null, anchor = null, lastData = null, lastErr = '';

  // 首次使用时间与“不再提醒”只存在本机浏览器里
  function donateDue() {
    try {
      if (localStorage.getItem('cub-donate-dismissed')) return false;
      let first = Number(localStorage.getItem('cub-first-seen'));
      if (!first) { first = Date.now(); localStorage.setItem('cub-first-seen', String(first)); }
      return Date.now() - first >= DONATE_AFTER_MS;
    } catch { return false; }
  }
  function dismissDonate() {
    try { localStorage.setItem('cub-donate-dismissed', '1'); } catch {}
    donate?.remove(); donate = null;
  }

  const pct = (o) => {
    if (!o) return null;
    let v = o.utilization ?? o.used_percentage ?? o.percent ?? null;
    if (v == null) return null;
    v = Number(v);
    if (v > 0 && v <= 1 && !Number.isInteger(v)) v *= 100;   // 万一返回的是 0～1
    return Math.max(0, Math.min(100, Math.round(v)));
  };
  const toDate = (r) => {
    if (r == null) return null;
    if (typeof r === 'number') return new Date(r < 1e12 ? r * 1000 : r);
    const d = new Date(r); return isNaN(d) ? null : d;
  };
  const left = (d) => {
    if (!d) return '';
    let m = Math.max(0, Math.round((d - Date.now()) / 60000));
    const h = Math.floor(m / 60); m %= 60;
    return h >= 24 ? `${Math.floor(h / 24)}天${h % 24}时` : (h ? `${h}时${m}分` : `${m}分`);
  };
  const eastern = (d) => d ? d.toLocaleString('zh-CN', {timeZone: 'America/New_York', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', hour12: false}) + ' 美东' : '';
  // 平时各用各的颜色（5小时青绿、周紫），到 70% 变橙，到 90% 变红
  const tone = (p, own) => p >= 90 ? 'cub-red' : p >= 70 ? 'cub-amber' : own;
  const svg = (d) => `<svg class="cub-ico" viewBox="0 0 16 16" aria-hidden="true">${d}</svg>`;
  const CLOCK = svg('<circle cx="8" cy="8" r="6"/><path d="M8 4.6V8l2.3 1.5"/>');
  const CALENDAR = svg('<rect x="2" y="3.2" width="12" height="10.8" rx="2.4"/><path d="M2 6.8h12M5.4 1.8v2.6M10.6 1.8v2.6"/>');

  async function getJSON(url) {
    const r = await fetch(url, {credentials: 'include', headers: {accept: 'application/json'}});
    if (!r.ok) throw new Error(`${r.status}`);
    return r.json();
  }
  async function orgId() {
    const m = document.cookie.match(/(?:^|;\s*)lastActiveOrg=([^;]+)/);
    if (m) return decodeURIComponent(m[1]);
    const list = await getJSON('/api/organizations');
    const arr = Array.isArray(list) ? list : (list.organizations || []);
    const pick = arr.find(o => (o.capabilities || []).some(c => /claude_(pro|max)/.test(c))) || arr[0];
    if (!pick) throw new Error('没找到组织');
    return pick.uuid || pick.id;
  }
  async function refresh() {
    try {
      const id = await orgId();
      lastData = await getJSON(`/api/organizations/${id}/usage`);
      lastErr = '';
    } catch (e) {
      lastErr = '额度读取失败（' + (e.message || e) + '），点我重试';
    }
    render();
  }

  function item(name, o, own, icon, showClock) {
    const p = pct(o); if (p == null) return null;
    const d = toDate(o.resets_at ?? o.reset_at ?? o.resetsAt);
    const l = left(d), c = showClock ? eastern(d) : '';
    return {
      p,
      text: `${name} ${p}%` + (l ? `，${l}后重置` : '') + (c ? `（${c}）` : ''),
      html: `<span class="cub-item ${tone(p, own)}">${icon}<b>${name}</b><span class="cub-track"><span class="cub-fill"></span></span><span class="cub-num">${p}%</span>`
        + (l ? `<span class="cub-sub cub-left">${l}<span class="cub-word">后重置</span></span>` : '') + (c ? `<span class="cub-sub cub-clock">${c}</span>` : '') + '</span>',
    };
  }
  function render() {
    if (!bar) {
      document.getElementById('cub-bar')?.remove();
      bar = document.createElement('div'); bar.id = 'cub-bar';
      pill = document.createElement('div'); pill.className = 'cub-pill';
      pill.onclick = refresh;
      pill.onmousedown = (e) => e.preventDefault();          // 点额度条时光标留在输入框里
      bar.appendChild(pill);
    }
    pill.classList.toggle('cub-err', !!lastErr);
    const items = lastData ? [item('5小时', lastData.five_hour, 'cub-teal', CLOCK, false), item('本周', lastData.seven_day, 'cub-violet', CALENDAR, true)].filter(Boolean) : [];
    if (items.length) {
      pill.innerHTML = items.map(i => i.html).join('');
      pill.querySelectorAll('.cub-fill').forEach((f, i) => { f.style.width = items[i].p + '%'; });
    } else {
      pill.innerHTML = `<span class="cub-item ${lastErr ? 'cub-red' : 'cub-teal'}">${CLOCK}<span class="cub-msg"></span></span>`;
      pill.querySelector('.cub-msg').textContent = lastErr || (lastData ? '没读到额度数据，点我重试' : '额度读取中…');
    }
    pill.title = [...items.map(i => i.text), lastErr || '点击立即刷新'].join('\n');
    if (donateDue() && !donate) {
      donate = document.createElement('span'); donate.className = 'cub-donate';
      const link = document.createElement('a');
      link.href = DONATE_URL; link.target = '_blank'; link.rel = 'noopener noreferrer';
      link.textContent = '☕ 请作者喝杯咖啡';
      link.title = '额度条免费开源，打赏完全自愿';
      link.onclick = dismissDonate;
      const close = document.createElement('button');
      close.type = 'button'; close.textContent = '×'; close.title = '不再提醒';
      close.onclick = dismissDonate;
      donate.append(link, close);
      bar.appendChild(donate);
    }
    mount();
  }

  // ---- 位置：额度条插在输入框外框的正上方，是页面里正常的一行，跟着输入框一起排版。
  // 不悬浮、不设层级，所以不会漂，也不会挡住弹出的菜单。
  const INPUTS = ['[data-testid="chat-input"]', '[data-testid="code-prompt-input"]',
    'div.ProseMirror[contenteditable="true"]', '[contenteditable="true"][role="textbox"]', 'fieldset textarea', 'form textarea'];
  const rect = (el) => el.getBoundingClientRect();

  function findInput() {
    for (const sel of INPUTS) {
      const els = [...document.querySelectorAll(sel)].filter(el => rect(el).width > 120);
      if (els.length) return els.sort((a, b) => rect(b).bottom - rect(a).bottom)[0];   // 有多个时取最靠下的
    }
    return null;
  }
  // 输入框的外框：圆角、有边框或阴影或底色，里面有按钮
  function findBox(input) {
    const known = input.closest('.rounded-composer');
    if (known) return known;
    let holder = null;
    for (let el = input.parentElement, i = 0; el && el !== document.body && i < 12; el = el.parentElement, i++) {
      if (!el.querySelector('button')) continue;
      holder = holder || el;
      const cs = getComputedStyle(el);
      if (parseFloat(cs.borderTopLeftRadius) < 6) continue;
      if (parseFloat(cs.borderTopWidth) > 0 || cs.boxShadow !== 'none' || !/^(transparent|rgba\(.*, 0\))$/.test(cs.backgroundColor)) return el;
    }
    return input.closest('fieldset, form') || holder;
  }
  // 放对了没有：紧贴在外框上方，宽度也差不多
  function placedWell(box) {
    const b = rect(bar), r = rect(box);
    return b.height > 0 && b.bottom <= r.top + 2 && r.top - b.bottom < 48 && b.width > r.width * 0.6;
  }
  function mount() {
    if (!bar) return;
    if (input?.isConnected && bar.nextElementSibling === anchor && anchor.contains(input)) return;   // 还在原位
    input = findInput();
    const box = input && findBox(input);
    if (!box) { input = anchor = null; bar.remove(); return; }          // 这个页面没有输入框，不显示
    // 外框的上一级可能是横排的，那样会插到旁边去；逐级往外试，直到正好在外框上方
    for (let el = box, i = 0; el && el !== document.body && i < 5 && rect(el).height < innerHeight * 0.7; el = el.parentElement, i++) {
      if (getComputedStyle(el).position === 'fixed') break;
      el.before(bar);
      if (placedWell(box)) { anchor = el; return; }
    }
    anchor = box; box.before(bar);
  }
  // 页面一有变动就在下一次画面刷新前核对，被 claude.ai 重画掉时马上补回
  let queued = false;
  const queue = () => {
    if (queued) return;
    queued = true;
    requestAnimationFrame(() => { queued = false; mount(); });
  };

  render();
  refresh();
  setInterval(refresh, REFRESH_MS);
  setInterval(render, 30 * 1000);                            // 倒计时每半分钟更新一次，不重新取数
  new MutationObserver(queue).observe(document.body, {childList: true, subtree: true});
  addEventListener('resize', () => { anchor = null; queue(); });
  document.addEventListener('visibilitychange', () => { if (!document.hidden) refresh(); });
})();
