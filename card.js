import { initializeApp, getApps, getApp } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js";
import { getAuth } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js";
import { getFirestore, doc, getDoc, updateDoc, getDocs, collection, query, where, writeBatch, arrayUnion, arrayRemove } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";
const app = getApps().length ? getApp() : initializeApp({apiKey:"AIzaSyDGLVLgX33dA3caK7wScbgN4BgE2NCjZx8",authDomain:"ffm-p4xesportscommunity.firebaseapp.com",projectId:"ffm-p4xesportscommunity",appId:"1:796835743313:web:e4356f63c3d1d51b605a70"});
const auth = getAuth(app), db = getFirestore(app);
const esc = v => String(v ?? '').replace(/[&<>"']/g, c => '&#'+c.charCodeAt(0)+';');
const get = async (c, i) => (await getDoc(doc(db, c, i))).data();
const me = () => auth.currentUser?.uid;
const B = 'style="flex:1;min-width:90px;padding:10px;border-radius:10px;border:1px solid #00d4ff;background:#0d1117;color:#fff;font-weight:900;cursor:pointer"';
const chip = t => `<span style="padding:3px 9px;border-radius:10px;border:1px solid #ff1744;background:#ff174433;font-size:12px;font-weight:700">${esc(t)}</span>`;
const pic = (src, icon, size = 72) => src ? `<img src="${esc(src)}" style="width:${size}px;height:${size}px;border-radius:14px;object-fit:cover;border:2px solid #00d4ff">` : `<div style="font-size:${size/2}px">${icon}</div>`;
const tags = u => [u.equippedLeaderboardTitle && `${u.equippedLeaderboardTitle.icon || ''} ${u.equippedLeaderboardTitle.name}`, ...(u.equippedTitles || []).map(t => '👑 ' + t.displayName), ...(u.unlockedTitles || []).filter(t => !(u.equippedTitles || []).some(e => e.id === t.id)).map(t => '🏅 ' + t.displayName)].filter(Boolean).map(chip).join(' ');
async function teamOf(uid, u) { if (!u.teamId) return null; const t = await get('teams', u.teamId); return t?.memberUids?.includes(uid) ? {...t, id: u.teamId} : null; }
async function friendButton(uid) {
  if (!me() || me() === uid) return '';
  const m = await get('users', me()) || {};
  if (m.friends?.includes(uid)) return `<button ${B} disabled>✓ FRIENDS</button>`;
  if (m.sentRequests?.includes(uid)) return `<button ${B} disabled>REQUEST SENT</button>`;
  const incoming = m.friendRequests?.includes(uid);
  return `<button ${B} data-friend="${esc(uid)}" data-accept="${incoming ? 1 : ''}">${incoming ? 'ACCEPT FRIEND' : '+ ADD FRIEND'}</button>`;
}
function sheet(html) {
  let o = document.getElementById('p4xSheet');
  if (!o) { o = document.createElement('div'); o.id = 'p4xSheet'; document.body.appendChild(o);
    o.style.cssText = 'position:fixed;inset:0;z-index:100000;background:#000b;display:flex;align-items:center;justify-content:center;padding:16px;font-family:Rajdhani,sans-serif'; }
  o.innerHTML = `<div style="position:relative;width:100%;max-width:330px;max-height:86vh;overflow-y:auto;background:#161b22;color:#fff;border:2px solid #00d4ff;border-radius:18px;padding:18px;text-align:center;box-shadow:0 0 45px #00d4ff66"><button data-x style="position:absolute;top:8px;right:10px;background:none;border:0;color:#ff4757;font-size:22px">✕</button>${html}</div>`;
}
window.p4xCard = async uid => {
  sheet('Loading...');
  try {
    const u = await get('users', uid); if (!u) return sheet('Player nahi mila');
    const t = await teamOf(uid, u), likes = u.likedBy || [];
    const stat = (l, v) => `<div style="background:#0d1117;border-radius:8px;padding:6px"><b style="color:#00d4ff">${Number(v)||0}</b><br><small>${l}</small></div>`;
    sheet(`${pic(u.photoURL, '👤')}<h3 style="color:#00d4ff">${esc(u.name || 'Player')}</h3>
      ${t ? `<div data-team="${esc(t.id)}" style="color:#00ff88;font-weight:700;cursor:pointer">👥 ${esc(t.teamName)} ›</div>` : ''}
      <div style="color:#aaa;font-size:13px">${[u.username, u.ffuid && 'UID: ' + u.ffuid, u.college, [u.district, u.state].filter(Boolean).join(', '), 'Level ' + (u.level || 1)].filter(Boolean).map(esc).join('<br>')}</div>
      <div style="display:flex;flex-wrap:wrap;gap:5px;justify-content:center;margin:8px 0">${tags(u)}</div>
      <div style="display:grid;grid-template-columns:1fr 1fr;gap:6px">${stat('KILLS', u.kills)}${stat('MATCHES', u.matches)}${stat('WINS', u.wins)}${stat('💎', u.diamonds)}</div>
      <div style="display:flex;flex-wrap:wrap;gap:8px;margin-top:12px">${me() && me() !== uid ? `<button ${B} data-like="${esc(uid)}">${likes.includes(me()) ? '✓ LIKED' : '❤️ LIKE'} ${likes.length}</button>` : ''}${await friendButton(uid)}<button ${B} data-visit="${esc(uid)}">VIEW PROFILE</button></div>`);
  } catch (e) { console.error(e); sheet('Load nahi hua, dobara try karo'); }
};
window.p4xTeam = async id => {
  sheet('Loading...');
  try {
    const t = await get('teams', id); if (!t) return sheet('Team nahi mili');
    const list = (await getDocs(query(collection(db, 'teamMembers'), where('teamId', '==', id)))).docs.map(d => d.data()).sort((a, b) => a.position - b.position);
    const users = await Promise.all(list.map(m => get('users', m.uid)));
    const mine = me() ? await get('users', me()) || {} : {};
    const label = mine.teamId ? 'ALREADY IN A TEAM' : t.joinRequests?.includes(me()) ? 'REQUESTED' : list.length >= 5 ? 'TEAM FULL' : '';
    sheet(`${t.teamCover ? `<img src="${esc(t.teamCover)}" style="width:100%;height:100px;object-fit:cover;border-radius:12px">` : ''}${pic(t.teamLogo, '👥')}<h3>${esc(t.teamName)}</h3><div style="color:#888">@${esc(t.teamUsername)}</div>
      <div style="margin:6px 0">${chip(t.verificationStatus ? '🛡️ VERIFIED TEAM' : 'NON-VERIFIED TEAM')} ${chip(list.length + '/5')}</div>
      ${list.map((m, i) => { const u = users[i] || {}; return `<div data-user-card="${esc(m.uid)}" style="display:flex;gap:10px;align-items:center;text-align:left;background:#0d1117;border-radius:10px;padding:7px;margin-top:6px;cursor:pointer">${pic(u.photoURL, '👤', 38)}<div><b>${esc(u.name || 'Player')}</b><br><small style="color:#00ff88">${esc(m.uid === t.ownerUid ? 'IGL 👑' : m.role || 'Default')}${u.ffuid ? ' • UID ' + esc(u.ffuid) : ''}</small></div></div>`; }).join('')}
      <div style="display:flex;margin-top:12px"><button ${B} data-join="${esc(id)}" ${label || !me() ? 'disabled' : ''}>${label || 'JOIN REQUEST'}</button></div>`);
  } catch (e) { console.error(e); sheet('Load nahi hua, dobara try karo'); }
};
window.p4xExtra = async (uid, u) => {
  const box = document.getElementById('extra'); if (!box) return;
  const t = await teamOf(uid, u), btn = await friendButton(uid);
  box.innerHTML = `${t ? `<div data-team="${esc(t.id)}" style="color:#00ff88;font-weight:700;cursor:pointer">👥 ${esc(t.teamName)} ›</div>` : ''}<div style="display:flex;flex-wrap:wrap;gap:5px;justify-content:center;margin:8px 0">${tags(u)}</div><div style="display:flex">${btn}</div>`;
};
if (window.p4xLast) window.p4xExtra(...window.p4xLast);
window.openQuickCard = window.p4xCard;
document.addEventListener('click', async ev => {
  const el = ev.target.closest('a[href^="view-profile.html?uid="],[data-team],[data-user-card],[data-x],[data-like],[data-friend],[data-join],[data-visit],#p4xSheet');
  if (!el) return;
  const d = el.dataset, inside = ev.target.closest('#p4xSheet');
  if (el.tagName === 'A') { ev.preventDefault(); ev.stopPropagation(); return window.p4xCard(new URL(el.href).searchParams.get('uid')); }
  if (inside) ev.stopPropagation();
  if (el.id === 'p4xSheet') { if (ev.target === el) el.remove(); return; }
  if ('x' in d) return document.getElementById('p4xSheet').remove();
  if (d.team) { ev.stopPropagation(); return window.p4xTeam(d.team); }
  if (d.userCard) return window.p4xCard(d.userCard);
  if (d.visit) return location.href = 'view-profile.html?uid=' + encodeURIComponent(d.visit);
  el.disabled = true;
  try {
    if (d.like) { const u = await get('users', d.like); await updateDoc(doc(db, 'users', d.like), {likedBy: (u.likedBy || []).includes(me()) ? arrayRemove(me()) : arrayUnion(me())}); window.p4xCard(d.like); }
    else if (d.join) { await updateDoc(doc(db, 'teams', d.join), {joinRequests: arrayUnion(me())}); el.textContent = 'REQUESTED'; }
    else if (d.friend) {
      const b = writeBatch(db), mine = doc(db, 'users', me()), other = doc(db, 'users', d.friend);
      if (d.accept) { b.update(mine, {friends: arrayUnion(d.friend), friendRequests: arrayRemove(d.friend)}); b.update(other, {friends: arrayUnion(me()), sentRequests: arrayRemove(me())}); }
      else { b.update(mine, {sentRequests: arrayUnion(d.friend)}); b.update(other, {friendRequests: arrayUnion(me())}); }
      await b.commit(); el.textContent = d.accept ? '✓ FRIENDS' : 'REQUEST SENT';
    }
  } catch (e) { el.disabled = false; alert('Failed: ' + e.message); }
}, true);
