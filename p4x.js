// App Check: paste your reCAPTCHA v3 SITE key between the quotes
window.P4X_KEY = '';
// spam block: more than 5 tries a minute = 1, 2, 4... minute block. Then a captcha.
window.p4xGuard = async action => {
  const key = 'p4x_guard_' + action, now = Date.now();
  let s = {t: [], until: 0, strikes: 0};
  try { s = JSON.parse(localStorage.getItem(key)) || s; } catch (e) {}
  if (now < s.until) { alert('Bahut zyada try! ' + Math.ceil((s.until - now)/1000) + ' second baad karo'); return false; }
  s.t = s.t.filter(x => now - x < 60000).concat(now);
  if (s.t.length > 5) { s.until = now + 60000 * 2 ** Math.min(s.strikes++, 10); s.t = []; }
  localStorage.setItem(key, JSON.stringify(s));
  if (now < s.until) { alert('Spam detect hua, thodi der ke liye block'); return false; }
  const box = document.getElementById('cap');
  if (box) {
    const ok = box.querySelector('input').value.trim().toUpperCase() === box.dataset.code;
    window.p4xCaptcha();
    if (!ok) alert('Captcha galat hai, naya code daalo');
    return ok;
  }
  const a = 2 + Math.floor(Math.random()*8), b = 2 + Math.floor(Math.random()*8);
  const ans = await (window.askText || window.prompt)(`Captcha: ${a} + ${b} = ?`);
  if (ans === null) return false;
  if (Number(ans) !== a + b) { alert('Captcha galat hai'); return false; }
  return true;
};
// diamond emoji -> diamond.png everywhere text is shown
(() => {
  const swap = root => {
    const w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT), list = [];
    if (root.nodeType === 3) list.push(root);
    while (w.nextNode()) list.push(w.currentNode);
    list.forEach(n => {
      if (!n.parentNode || !n.data.includes('💎') || n.parentNode.closest('script,style,textarea,option,title')) return;
      const parts = n.data.split('💎'), f = document.createDocumentFragment();
      parts.forEach((p, i) => { if (i) { const img = new Image(); img.src = 'diamond.png'; img.alt = 'Diamond';
        img.style.cssText = 'display:inline-block;width:1.25em;height:1.25em;object-fit:contain;vertical-align:-.25em;margin:0 1px;border:0;border-radius:0'; f.append(img); } f.append(p); });
      n.replaceWith(f);
    });
  };
  document.addEventListener('DOMContentLoaded', () => {
    swap(document.body);
    new MutationObserver(ms => ms.forEach(m => m.type === 'characterData' ? swap(m.target) : m.addedNodes.forEach(x => (x.nodeType === 1 || x.nodeType === 3) && swap(x))))
      .observe(document.body, {childList: true, subtree: true, characterData: true});
  });
})();

window.p4xCaptcha = () => {
  const box = document.getElementById('cap'); if (!box) return;
  const set = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789', c = box.querySelector('canvas'), g = c.getContext('2d');
  const code = Array.from({length: 5}, () => set[Math.floor(Math.random()*set.length)]).join('');
  box.dataset.code = code; box.querySelector('input').value = ''; g.clearRect(0, 0, 180, 52);
  for (let i = 0; i < 6; i++) { g.strokeStyle = i % 2 ? '#9c27b0aa' : '#00d4ff88'; g.beginPath(); g.moveTo(Math.random()*180, Math.random()*52); g.lineTo(Math.random()*180, Math.random()*52); g.stroke(); }
  g.font = 'bold 28px monospace'; g.textBaseline = 'middle';
  [...code].forEach((ch, i) => { g.save(); g.translate(22 + i*32, 27); g.rotate(Math.random()*.6 - .3); g.fillStyle = i % 2 ? '#fff' : '#00d4ff'; g.fillText(ch, -8, 0); g.restore(); });
};
document.addEventListener('DOMContentLoaded', window.p4xCaptcha);
// any photo -> small WebP (under about 150KB)
window.p4xPhoto = async (file, side) => {
  if (!file.type.startsWith('image/')) throw new Error('Sirf photo upload karo');
  if (file.size > 15 * 1024 * 1024) throw new Error('Photo bahut badi hai (15MB se kam chuno)');
  const img = await createImageBitmap(file), c = document.createElement('canvas');
  let q = .85, url;
  do {
    const r = Math.min(1, side / Math.max(img.width, img.height));
    c.width = Math.round(img.width*r); c.height = Math.round(img.height*r);
    c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
    url = c.toDataURL('image/webp', q);
    if (!url.startsWith('data:image/webp')) url = c.toDataURL('image/jpeg', q);
    q -= .1; if (q < .55) { q = .75; side *= .8; }
  } while (url.length > 200000);
  return url;
};
