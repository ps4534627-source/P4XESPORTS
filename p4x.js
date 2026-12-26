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
