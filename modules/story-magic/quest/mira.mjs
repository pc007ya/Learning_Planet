// Mira listens and flies. The surrounding quiz supplies audio and scoring.
export function mountMira(host, { choices, onSelect, onConfirm, onReplay, selectedId, artUrl } = {}) {
  const doc = host.ownerDocument;
  const win = doc.defaultView;
  const root = doc.createElement('section');
  root.className = 'mira-flight';
  root.setAttribute('aria-label', 'Mira 的聽音穿圈');
  const make = (tag, cls, value) => {
    const e = doc.createElement(tag);
    e.className = cls;
    if (value !== undefined) e.textContent = value;
    return e;
  };
  const createButton = (cls, title) => {
    const e = make('button', cls, title);
    e.type = 'button';
    return e;
  };
  const prompt = make('div','mira-flight-tip','先聽題目，選單字試聽，再帶 Mira 穿圈送出。');
  const sky = make('div','mira-flight-sky');
  if (artUrl) {
    const backdrop = make('img','mira-flight-backdrop');
    backdrop.alt = '';
    backdrop.src = artUrl;
    sky.append(backdrop);
  }
  const rider = make('div','mira-flight-rider');
  rider.setAttribute('aria-hidden','true');
  rider.innerHTML = '<svg viewBox="0 0 96 58" xmlns="http://www.w3.org/2000/svg"><path d="M9 49l76-9" stroke="#e4aa64" stroke-width="4" stroke-linecap="round"/><path d="M18 46L3 41l2 14 16-5z" fill="#efbb66"/><path d="M39 24l-8 19 16 2 12-15" fill="#a755a8"/><path d="M49 24c-7-3-15-1-25 5 9 0 16 2 18 6" fill="#f07b98"/><circle cx="52" cy="22" r="8" fill="#ffd2ae"/><path d="M36 17l28 4 7-4-13-4-6-12-9 13z" fill="#60336d" stroke="#e89dc5" stroke-width="1.4"/><path d="M53 32l14 4 9-2" stroke="#ffd2ae" stroke-width="3" stroke-linecap="round"/><path d="M48 44l11 6 7-1" stroke="#533078" stroke-width="4" stroke-linecap="round"/></svg>';
  sky.append(rider);
  const tracks = make('div','mira-flight-tracks');
  const buttons = [];
  const controls = make('div','mira-flight-controls');
  const status = make('p','mira-flight-status','還沒選單字');
  status.setAttribute('role','status');
  const up = createButton('mira-flight-steer','↑');
  up.setAttribute('aria-label','往上飛並試聽');
  const down = createButton('mira-flight-steer','↓');
  down.setAttribute('aria-label','往下飛並試聽');
  const commit = createButton('mira-flight-commit','穿越並送出');
  const entries = Array.isArray(choices) ? choices : [];
  let active = entries.findIndex(({id}) => id === selectedId);
  let flying = false;
  let accepted = false;
  let timer = 0;
  const reduced = win.matchMedia('(prefers-reduced-motion: reduce)');
  function update() {
    root.style.setProperty('--mira-y', entries.length ? (((active < 0 ? (entries.length - 1)/2 : active) + .5) / entries.length * 100) + '%' : '50%');
    for (const [i,b] of buttons.entries()) {
      b.setAttribute('aria-pressed', String(active === i));
      b.disabled = flying || accepted;
    }
    commit.disabled = active < 0 || flying || accepted;
    up.disabled = flying || accepted || entries.length === 0 || active === 0;
    down.disabled = flying || accepted || entries.length === 0 || active === entries.length - 1;
    status.textContent = accepted ? '已穿過：' + entries[active].text : flying ? 'Mira 飛過圈圈了！' : active < 0 ? '還沒選單字' : '已選：' + entries[active].text;
  }
  function select(i) {
    if (flying || accepted || !entries[i]) return;
    active = i;
    update();
    onSelect?.(entries[i].id);
  }
  function steer(delta) {
    if (!entries.length) return;
    const next = active < 0 ? (delta < 0 ? 0 : entries.length - 1) : active + delta;
    if (entries[next]) select(next);
  }
  function send() {
    if (active < 0 || flying || accepted) return;
    flying = true;
    root.dataset.flying = 'true';
    update();
    const finish = () => {
      if (!root.isConnected) return;
      accepted = onConfirm?.(entries[active].id) === true;
      flying = false;
      delete root.dataset.flying;
      update();
    };
    if (reduced.matches) finish();
    else timer = win.setTimeout(finish, 510);
  }
  entries.forEach(({text},i) => {
    const lane = make('div','mira-flight-lane');
    const b = createButton('mira-flight-ring', text);
    b.dataset.tone = String(i % 4);
    b.addEventListener('click',() => select(i));
    buttons.push(b);
    lane.append(b);
    tracks.append(lane);
  });
  sky.append(tracks);
  up.addEventListener('click',() => steer(-1));
  down.addEventListener('click',() => steer(1));
  commit.addEventListener('click',send);
  controls.append(up,down);
  if (typeof onReplay === 'function') {
    const replay = createButton('mira-flight-replay','重聽題目');
    replay.addEventListener('click',onReplay);
    controls.append(replay);
  }
  controls.append(commit);
  root.addEventListener('keydown',e => {
    if(accepted || e.altKey || e.ctrlKey || e.metaKey || e.shiftKey) return;
    if (e.key === 'ArrowUp' || e.key === 'ArrowDown') {
      e.preventDefault();
      steer(e.key === 'ArrowUp' ? -1 : 1);
    }
  });
  root.append(prompt,sky,controls,status);
  update();
  host.replaceChildren(root);
  return () => {win.clearTimeout(timer); root.remove();};
}
