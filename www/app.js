{
/* ================= DATA ================= */
const ROLES = {
  sheikh:   { name: 'شيخ المافيا', team: 'm', desc: 'زعيم المافيا. إنت بتحسم مين بينقتل كل ليلة، وإذا سأل عنك المحقق بتطلع مواطن.' },
  silencer: { name: 'مافيا تسكيت', team: 'm', desc: 'من المافيا. كل ليلة بتختار لاعب تسكّته، وما بيحقله يحكي بالنهار.' },
  mafia:    { name: 'مافيا', team: 'm', desc: 'من المافيا. كل ليلة بتتفقوا على ضحية. خبّي حالك منيح بالنهار!' },
  mayor:    { name: 'العمدة', team: 'c', desc: 'صوتك بالتصويت بيحسب صوتين. ساعد المواطنين يكشفوا المافيا.' },
  medic:    { name: 'الإسعاف', team: 'c', desc: 'كل ليلة بتختار لاعب تنقذه من القتل.' },
  goodboy:  { name: 'الولد الصالح', team: 'c', desc: 'مواطن صالح. إذا طلعت من اللعبة، بتختار لاعب يطلع معك.' },
  sniper:   { name: 'قناص الصالحين', team: 'c', desc: 'مرة وحدة باللعبة فيك تقنص لاعب بتشك إنه مافيا. فكّر منيح قبل ما تطلق!' },
  detective:{ name: 'المحقق', team: 'c', desc: 'كل ليلة بتأشّر على لاعب، والراوي بيقلّك إذا هو مافيا أو لأ.' },
  citizen:  { name: 'مواطن', team: 'c', desc: 'مواطن عادي. ناقش، راقب، وصوّت صح لتكشفوا المافيا.' }
};
const MAFIA_ORDER = ['sheikh', 'silencer', 'mafia'];
const NS = 'mafia-lb-app/v1';
const BROKERS = [
  { url: 'wss://broker.emqx.io:8084/mqtt', from: 1000, to: 4999 },
  { url: 'wss://broker.hivemq.com:8884/mqtt', from: 5000, to: 7999 },
  { url: 'wss://test.mosquitto.org:8081/mqtt', from: 8000, to: 9999 }
];
const LOCAL = /local/.test(location.search);   // test mode: tabs on one device
const NORETAIN = /noretain/.test(location.search); // test mode: broker keeps nothing
const APP_VERSION = '1.2';

/* ================= HELPERS ================= */
const $ = id => document.getElementById(id);
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const ST = () => (/local/.test(location.search) ? sessionStorage : localStorage);
const store = {
  get(k) { try { return JSON.parse(ST().getItem(k)); } catch (e) { return null; } },
  set(k, v) { try { ST().setItem(k, JSON.stringify(v)); } catch (e) {} },
  del(k) { try { ST().removeItem(k); } catch (e) {} }
};
function rid(n) { const a = new Uint32Array(n); crypto.getRandomValues(a); return Array.from(a, x => (x % 36).toString(36)).join(''); }
function rint(max) { const a = new Uint32Array(1); crypto.getRandomValues(a); return a[0] % max; }
function shuffle(arr) { for (let i = arr.length - 1; i > 0; i--) { const j = rint(i + 1); [arr[i], arr[j]] = [arr[j], arr[i]]; } return arr; }
const sleep = ms => new Promise(r => setTimeout(r, ms));
function buzz(p) { try { navigator.vibrate && navigator.vibrate(p); } catch (e) {} }
function toAr(n) { return String(n).replace(/\d/g, d => '٠١٢٣٤٥٦٧٨٩'[d]); }

let me = store.get('mafia_me');
if (!me) { me = { id: rid(10), name: '' }; store.set('mafia_me', me); }

/* ================= NETWORK ================= */
function brokerIndexFor(code) { const n = +code; return BROKERS.findIndex(b => n >= b.from && n <= b.to); }

function makeNet(idx) {
  const handlers = {};
  const net = { idx, client: null, onConnect: null };
  const setDot = s => { $('net').className = 'net ' + s; };

  if (LOCAL) {
    const bc = new BroadcastChannel('mafia-local');
    bc.onmessage = e => { const h = handlers[e.data.t]; if (h) h(e.data.p); };
    net.connect = async () => { setDot('on'); setTimeout(() => net.onConnect && net.onConnect(), 0); };
    net.pub = (t, obj, retain) => {
      const p = obj == null ? '' : JSON.stringify(obj);
      if (retain && !NORETAIN) { if (p) localStorage.setItem('ret:' + t, p); else localStorage.removeItem('ret:' + t); }
      bc.postMessage({ t, p });
    };
    net.sub = (t, fn) => {
      handlers[t] = raw => { if (!raw) return; try { fn(JSON.parse(raw)); } catch (e) {} };
      setTimeout(() => { const r = localStorage.getItem('ret:' + t); if (r && handlers[t]) handlers[t](r); }, 10);
    };
    net.end = () => { bc.close(); setDot(''); };
    return net;
  }

  net.connect = () => new Promise((resolve, reject) => {
    setDot('wait');
    const c = mqtt.connect(BROKERS[idx].url, {
      clientId: 'mf_' + rid(12), clean: true, keepalive: 30, reconnectPeriod: 2500, connectTimeout: 8000
    });
    net.client = c;
    let first = true;
    const t = setTimeout(() => { if (first) { first = false; c.end(true); setDot(''); reject(new Error('timeout')); } }, 9000);
    c.on('connect', () => {
      setDot('on');
      if (first) { first = false; clearTimeout(t); resolve(); }
      net.onConnect && net.onConnect();
    });
    c.on('offline', () => setDot('wait'));
    c.on('reconnect', () => setDot('wait'));
    c.on('message', (topic, buf) => {
      const h = handlers[topic]; if (!h) return;
      const s = buf.toString(); if (!s) return;
      try { h(JSON.parse(s)); } catch (e) {}
    });
  });
  net.pub = (t, obj, retain) => {
    if (!net.client) return;
    net.client.publish(t, obj == null ? '' : JSON.stringify(obj), { qos: 1, retain: !!retain });
  };
  net.sub = (t, fn) => { handlers[t] = fn; net.client && net.client.subscribe(t, { qos: 1 }); };
  net.end = () => { try { net.client && net.client.end(true); } catch (e) {} setDot(''); };
  return net;
}

let net = null;
function closeNet() { if (net) { net.end(); net = null; } }

/* ================= UI NAV ================= */
const BACKABLE = { 's-create': 1, 's-join': 1 };
function show(id) {
  document.querySelectorAll('.screen').forEach(s => s.classList.toggle('show', s.id === id));
  $('backBtn').classList.toggle('hidden', !BACKABLE[id]);
  window.scrollTo(0, 0);
}
function msg(el, text, ok) { $(el).textContent = text || ''; $(el).classList.toggle('ok', !!ok); }
function ask(text) {
  return new Promise(res => {
    $('sheetText').textContent = text; $('sheet').classList.remove('hidden');
    const done = v => { $('sheet').classList.add('hidden'); $('sheetYes').onclick = $('sheetNo').onclick = null; res(v); };
    $('sheetYes').onclick = () => done(true); $('sheetNo').onclick = () => done(false);
  });
}

/* ================= CREATE SCREEN ================= */
const cfg = { total: 8, mafia: 2 };
function cfgRoles() {
  const good = $('oGood').checked, det = $('oDet').checked, snip = $('oSnip').checked;
  const roles = MAFIA_ORDER.slice(0, cfg.mafia);
  const cit = ['mayor', 'medic'];
  if (good) cit.push('goodboy');
  if (det) cit.push('detective');
  if (snip) cit.push('sniper');
  const citN = cfg.total - cfg.mafia;
  while (cit.length < citN) cit.push('citizen');
  return { roles: roles.concat(cit), citN, special: (good ? 1 : 0) + (det ? 1 : 0) + (snip ? 1 : 0) + 2 };
}
function renderCreate() {
  cfg.total = Math.max(4, Math.min(20, cfg.total));
  cfg.mafia = Math.max(1, Math.min(3, cfg.mafia));
  $('vTotal').textContent = toAr(cfg.total);
  $('vMafia').textContent = toAr(cfg.mafia);
  const r = cfgRoles();
  $('vCit').textContent = toAr(r.citN);
  let err = '';
  if (r.citN < r.special) err = 'عدد المواطنين ما بيكفي للشخصيات الخاصة';
  else if (cfg.mafia >= r.citN) err = 'لازم المافيا يكونوا أقل من المواطنين';
  msg('createMsg', err);
  $('doCreate').disabled = !!err;
  const counts = {};
  (err ? [] : r.roles).forEach(k => counts[k] = (counts[k] || 0) + 1);
  $('rolePreview').innerHTML = Object.keys(counts).map(k =>
    '<span class="chip ' + ROLES[k].team + '">' + ROLES[k].name + (counts[k] > 1 ? ' ×' + toAr(counts[k]) : '') + '</span>').join('');
}
document.querySelectorAll('[data-step]').forEach(b => b.addEventListener('click', () => {
  const [k, d] = b.dataset.step.split(':'); cfg[k] += +d; renderCreate();
}));
['oGood', 'oDet', 'oSnip', 'oNarr'].forEach(id => $(id).addEventListener('change', renderCreate));

/* ================= HOST ================= */
let H = null; // host state
const base = code => NS + '/' + code;
function saveHost() { if (H) store.set('mafia_host', H); }

async function connectHost(preferIdx) {
  const order = preferIdx != null ? [preferIdx] : [0, 1, 2];
  for (const i of order) {
    const n = makeNet(i);
    try { await n.connect(); return n; } catch (e) { /* try next */ }
  }
  return null;
}
function peekMeta(n, code) {
  return new Promise(res => {
    let done = false;
    n.sub(base(code) + '/meta', m => { if (!done) { done = true; res(m); } });
    setTimeout(() => { if (!done) { done = true; res(null); } }, LOCAL ? 150 : 1500);
  });
}

async function createGame() {
  const name = $('nameIn').value.trim();
  if (!name) { show('s-home'); msg('homeMsg', 'اكتب اسمك أولاً'); return; }
  me.name = name; store.set('mafia_me', me);
  $('doCreate').disabled = true; msg('createMsg', 'عم نجهّز اللعبة…', true);
  closeNet();
  net = await connectHost();
  if (!net) { msg('createMsg', 'ما في اتصال بالإنترنت. تأكد من الواي فاي أو الداتا وجرّب مرة تانية.'); $('doCreate').disabled = false; return; }
  const b = BROKERS[net.idx];
  let code = null;
  for (let tries = 0; tries < 6 && !code; tries++) {
    const c = String(b.from + rint(b.to - b.from + 1));
    const m = await peekMeta(net, c);
    if (!m || m.state === 'ended' || Date.now() - (m.ts || 0) > 12 * 3600e3) code = c;
  }
  if (!code) { msg('createMsg', 'صار خطأ، جرّب مرة تانية'); $('doCreate').disabled = false; return; }
  H = {
    code, idx: net.idx, total: cfg.total, mafia: cfg.mafia,
    good: $('oGood').checked, det: $('oDet').checked, snip: $('oSnip').checked, narr: $('oNarr').checked,
    host: me.name, players: [], state: 'lobby', round: 0, roles: {}
  };
  if (!H.narr) H.players.push({ id: me.id, name: me.name });
  startHosting();
  pubMeta(); pubLobby(); saveHost();
  msg('createMsg', '');
  show('s-lobby'); renderLobby();
}

let beat = null;
function startHosting() {
  net.onConnect = () => { pubMeta(); pubLobby(); };
  clearInterval(beat);
  // heartbeat: keeps everyone in sync even if the relay server drops a message
  beat = setInterval(() => { if (H && net && H.state !== 'ended') { pubMeta(); pubLobby(); } }, 4000);
  net.sub(base(H.code) + '/join', onJoin);
  net.sub(base(H.code) + '/leave', onLeave);
}
function pubMeta() { net.pub(base(H.code) + '/meta', { v: 1, state: H.state, host: H.host, total: H.total, ts: Date.now() }, true); }
function pubLobby() {
  net.pub(base(H.code) + '/lobby', {
    players: H.players.map(p => ({ id: p.id, name: p.name })), total: H.total, state: H.state, round: H.round, host: H.host, ts: Date.now()
  }, true);
}
function onJoin(m) {
  if (!m || typeof m.id !== 'string') return;
  const name = String(m.name || 'لاعب').slice(0, 16);
  const p = H.players.find(x => x.id === m.id);
  if (p) { p.name = name; }
  else if (H.state === 'lobby' && H.players.length < H.total) { H.players.push({ id: m.id, name }); buzz(30); }
  else { net.pub(base(H.code) + '/reply/' + m.id, { err: H.state === 'lobby' ? 'full' : 'started' }); return; }
  net.pub(base(H.code) + '/reply/' + m.id, { ok: true, state: H.state, ts: Date.now() });
  if (H.state === 'dealt') sendRole(m.id);
  pubLobby(); saveHost(); renderLobby();
}
function onLeave(m) {
  if (!m || H.state !== 'lobby') return;
  H.players = H.players.filter(p => p.id !== m.id || p.id === me.id);
  pubLobby(); saveHost(); renderLobby();
}
function renderLobby() {
  $('lobbyCode').textContent = H.code;
  $('lobbyCount').textContent = toAr(H.players.length);
  $('lobbyTotal').textContent = toAr(H.total);
  $('lobbyList').innerHTML = H.players.map(p =>
    '<li class="' + (p.id === me.id ? 'me' : '') + '"><span>' + esc(p.name) + (p.id === me.id ? ' (إنت)' : '') + '</span>' +
    (p.id === me.id ? '' : '<button data-kick="' + esc(p.id) + '" aria-label="إزالة">×</button>') + '</li>').join('');
  const full = H.players.length === H.total;
  $('dealBtn').disabled = !full;
  msg('lobbyMsg', full ? 'كل اللاعبين جاهزين!' : 'بانتظار ' + toAr(H.total - H.players.length) + ' لاعب…', full);
}
$('lobbyList').addEventListener('click', async e => {
  const id = e.target.dataset && e.target.dataset.kick; if (!id) return;
  const p = H.players.find(x => x.id === id);
  if (!p || !(await ask('بدك تشيل ' + p.name + ' من اللعبة؟'))) return;
  H.players = H.players.filter(x => x.id !== id);
  pubLobby(); saveHost(); renderLobby();
});

function deal() {
  const roles = shuffle(cfgRolesFor(H));
  H.roles = {};
  H.players.forEach((p, i) => H.roles[p.id] = roles[i]);
  H.state = 'dealt'; H.round++;
  const mafiaList = H.players.filter(p => ROLES[H.roles[p.id]].team === 'm').map(p => ({ id: p.id, name: p.name, role: H.roles[p.id] }));
  H.players.forEach(p => sendRole(p.id));
  pubMeta(); pubLobby(); saveHost();
  hostView();
}
function sendRole(id) {
  const role = H.roles[id]; if (!role) return;
  const mates = ROLES[role].team === 'm'
    ? H.players.filter(p => p.id !== id && ROLES[H.roles[p.id]].team === 'm').map(p => ({ name: p.name, role: H.roles[p.id] })) : [];
  net.pub(base(H.code) + '/role/' + id, { round: H.round, role, mates }, true);
}
function cfgRolesFor(h) {
  const r = MAFIA_ORDER.slice(0, h.mafia).concat(['mayor', 'medic']);
  if (h.good) r.push('goodboy');
  if (h.det) r.push('detective');
  if (h.snip) r.push('sniper');
  while (r.length < h.total) r.push('citizen');
  return r;
}
function hostView() {
  if (H.state === 'lobby') { show('s-lobby'); renderLobby(); return; }
  if (H.narr) {
    $('narrRound').textContent = 'رمز اللعبة ' + H.code + ' · الجولة ' + toAr(H.round);
    const sorted = H.players.slice().sort((a, b) => ROLES[H.roles[a.id]].team === 'm' ? -1 : ROLES[H.roles[b.id]].team === 'm' ? 1 : 0);
    $('narrList').innerHTML = sorted.map(p => {
      const r = ROLES[H.roles[p.id]];
      return '<li class="' + r.team + '"><b>' + esc(p.name) + '</b><span>' + r.name + '</span></li>';
    }).join('');
    show('s-narr');
  } else {
    const role = H.roles[me.id];
    const mates = ROLES[role].team === 'm' ? H.players.filter(p => p.id !== me.id && ROLES[H.roles[p.id]].team === 'm').map(p => ({ name: p.name, role: H.roles[p.id] })) : [];
    showCard(role, mates, H.round, true);
  }
}
async function redeal() {
  if (!(await ask('توزيع بطاقات جديدة لنفس اللاعبين؟'))) return;
  deal();
}
async function endGame() {
  if (!(await ask('أكيد بدك تنهي اللعبة؟'))) return;
  if (H && net) {
    H.state = 'ended';
    pubMeta(); pubLobby();
    H.players.forEach(p => net.pub(base(H.code) + '/role/' + p.id, null, true));
    await sleep(400);
  }
  clearInterval(beat);
  H = null; store.del('mafia_host'); closeNet();
  goHome('');
}
$('doCreate').addEventListener('click', createGame);
$('dealBtn').addEventListener('click', deal);
$('redealBtn').addEventListener('click', redeal);
$('redealBtn2').addEventListener('click', redeal);
['endBtn1', 'endBtn2', 'endBtn3'].forEach(id => $(id).addEventListener('click', endGame));

/* ================= PLAYER ================= */
let P = null; // player session
async function joinGame(code, silent) {
  const name = $('nameIn').value.trim() || me.name;
  if (!name) { show('s-home'); msg('homeMsg', 'اكتب اسمك أولاً'); return; }
  me.name = name; store.set('mafia_me', me);
  if (!/^\d{4}$/.test(code) || brokerIndexFor(code) < 0) { msg('joinMsg', 'الرمز لازم يكون ٤ أرقام'); return; }
  $('doJoin').disabled = true; msg('joinMsg', 'عم نتصل…', true);
  closeNet();
  net = makeNet(brokerIndexFor(code));
  try { await net.connect(); } catch (e) {
    net = null; $('doJoin').disabled = false;
    msg('joinMsg', 'ما في اتصال بالإنترنت. تأكد من الواي فاي أو الداتا.'); if (silent) show('s-join'); return;
  }
  const b = base(code);
  const sess = P = { code, wasIn: false, round: 0, found: false };
  const found = () => {
    if (P !== sess || sess.found) return;
    sess.found = true;
    store.set('mafia_player', { code });
    $('doJoin').disabled = false; msg('joinMsg', '');
    $('waitCode').textContent = code;
    if (!$('s-card').classList.contains('show')) show('s-wait');
  };
  net.sub(b + '/meta', m => {
    if (P !== sess) return;
    if (m.state === 'ended') { if (sess.found && (m.ts || 0) >= (sess.metaTs || 0)) kicked('المضيف أنهى اللعبة'); return; }
    sess.metaTs = m.ts || 0; found();
  });
  net.sub(b + '/lobby', l => { if (P !== sess) return; if (l && l.state !== 'ended') found(); onLobby(l); });
  net.sub(b + '/role/' + me.id, r => { if (P !== sess) return; found(); onRole(r); });
  net.sub(b + '/reply/' + me.id, m => {
    if (P !== sess) return;
    if (m.ok) found();
    else if (m.err === 'full') kicked('اللعبة ممتلئة');
    else if (m.err === 'started') kicked('اللعبة بلّشت من دونك');
  });
  const hello = () => net && P === sess && net.pub(b + '/join', { id: me.id, name: me.name });
  net.onConnect = hello;
  msg('joinMsg', 'عم ندوّر على اللعبة…', true);
  // keep asking the host until it answers (up to ~15 s)
  const t0 = Date.now();
  while (P === sess && !sess.found && Date.now() - t0 < (LOCAL ? 3000 : 15000)) {
    hello();
    await sleep(LOCAL ? 300 : 1500);
  }
  if (P === sess && !sess.found) {
    P = null; closeNet(); $('doJoin').disabled = false; store.del('mafia_player');
    show('s-join'); msg('joinMsg', 'ما لقينا اللعبة. تأكد من الرمز، وإنو المضيف فاتح التطبيق.');
  }
}
function onLobby(l) {
  if (!P || !l || !Array.isArray(l.players)) return;
  if ((l.ts || 0) < (P.lastTs || 0)) return;   // ignore stale messages
  P.lastTs = l.ts || 0;
  const inList = l.players.some(p => p.id === me.id);
  if (inList) P.wasIn = true;
  else if (P.wasIn && l.state === 'lobby') { kicked('المضيف شالك من اللعبة'); return; }
  if (l.state === 'ended') { kicked('المضيف أنهى اللعبة'); return; }
  $('waitCount').textContent = toAr(l.players.length) + ' / ' + toAr(l.total) + ' لاعب';
  $('waitList').innerHTML = l.players.map(p => '<li class="' + (p.id === me.id ? 'me' : '') + '"><span>' + esc(p.name) + '</span></li>').join('');
  if (l.state === 'lobby' && $('s-card').classList.contains('show')) show('s-wait');
}
function onRole(r) {
  if (!P || !r || !ROLES[r.role] || r.round < (P.round || 0)) return;
  P.round = r.round;
  showCard(r.role, Array.isArray(r.mates) ? r.mates : [], r.round, false);
}
function kicked(text) {
  P = null; store.del('mafia_player'); closeNet(); goHome(text);
}
async function leaveGame() {
  if (!(await ask('بدك تطلع من اللعبة؟'))) return;
  if (net && P) { net.pub(base(P.code) + '/leave', { id: me.id }); await sleep(300); }
  P = null; store.del('mafia_player'); closeNet(); goHome('');
}
$('doJoin').addEventListener('click', () => joinGame($('codeIn').value.trim()));
$('codeIn').addEventListener('input', e => { e.target.value = e.target.value.replace(/\D/g, '').slice(0, 4); });
$('leaveBtn').addEventListener('click', leaveGame);
$('leaveBtn2').addEventListener('click', leaveGame);

/* ================= CARD ================= */
let lastShown = '';
function showCard(roleKey, mates, round, isHost) {
  const r = ROLES[roleKey];
  const key = roleKey + '|' + round;
  const front = $('cardFront');
  front.className = 'face front ' + r.team;
  front.innerHTML = ART.frame(r.team === 'm' ? '#c9343b' : '#d4a441') +
    '<div class="team">' + (r.team === 'm' ? 'فريق المافيا' : 'فريق المواطنين') + '</div>' +
    '<div class="art">' + ART[roleKey] + '</div>' +
    '<div class="rname">' + r.name + '</div>' +
    '<div class="rdesc">' + r.desc + '</div>' +
    (mates.length ? '<div class="mates">جماعتك: ' + mates.map(m => esc(m.name) + ' (' + (ROLES[m.role] ? ROLES[m.role].name : '') + ')').join('، ') + '</div>' : '');
  $('cardBack').innerHTML = ART.back;
  $('roundLbl').textContent = 'الجولة ' + toAr(round);
  $('hostPlayCtl').classList.toggle('hidden', !isHost);
  $('leaveBtn2').classList.toggle('hidden', !!isHost);
  if (key !== lastShown) { $('card').classList.remove('flip'); buzz([60, 40, 60]); lastShown = key; }
  show('s-card');
}
{
  const wrap = $('cardWrap'), card = $('card');
  const on = e => { e.preventDefault(); card.classList.add('flip'); };
  const off = () => card.classList.remove('flip');
  wrap.addEventListener('pointerdown', on);
  ['pointerup', 'pointercancel', 'pointerleave'].forEach(t => wrap.addEventListener(t, off));
  wrap.addEventListener('contextmenu', e => e.preventDefault());
  document.addEventListener('visibilitychange', off);
}

/* ================= HOME / RESUME ================= */
function goHome(text) {
  show('s-home');
  msg('homeMsg', text);
  $('nameIn').value = me.name || '';
  const hs = store.get('mafia_host'), ps = store.get('mafia_player');
  const r = $('resumeBtn');
  if (hs && hs.state !== 'ended') { r.textContent = 'متابعة اللعبة اللي أنشأتها (' + hs.code + ')'; r.classList.remove('hidden'); }
  else if (ps) { r.textContent = 'رجوع للعبة (' + ps.code + ')'; r.classList.remove('hidden'); }
  else r.classList.add('hidden');
}
$('resumeBtn').addEventListener('click', async () => {
  const hs = store.get('mafia_host'), ps = store.get('mafia_player');
  if (hs && hs.state !== 'ended') {
    msg('homeMsg', 'عم نتصل…', true);
    closeNet();
    net = await connectHost(hs.idx);
    if (!net) { msg('homeMsg', 'ما في اتصال بالإنترنت'); return; }
    H = hs; startHosting(); pubMeta(); pubLobby(); msg('homeMsg', '');
    hostView();
  } else if (ps) {
    $('codeIn').value = ps.code; joinGame(ps.code, true);
  }
});
$('goCreate').addEventListener('click', () => {
  if (!$('nameIn').value.trim()) { msg('homeMsg', 'اكتب اسمك أولاً'); $('nameIn').focus(); return; }
  msg('homeMsg', ''); renderCreate(); show('s-create');
});
$('goJoin').addEventListener('click', () => {
  if (!$('nameIn').value.trim()) { msg('homeMsg', 'اكتب اسمك أولاً'); $('nameIn').focus(); return; }
  msg('homeMsg', ''); msg('joinMsg', ''); show('s-join'); setTimeout(() => $('codeIn').focus(), 200);
});
$('backBtn').addEventListener('click', () => goHome(''));
$('nameIn').addEventListener('change', () => { me.name = $('nameIn').value.trim(); store.set('mafia_me', me); });

$('heroArt').innerHTML = ART.sheikh;
$('ver').textContent = 'v' + APP_VERSION;
goHome('');
}
