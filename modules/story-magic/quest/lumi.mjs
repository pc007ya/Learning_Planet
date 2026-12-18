// The parent supplies localized choices/audio and grades submissions.
export function mountLumi(host, {choices, onSelect, onConfirm}) {
  const NS = 'http://www.w3.org/2000/svg';
  const svgNode = (name, attrs = {}) => {
    const node = document.createElementNS(NS, name);
    for (const [k,v] of Object.entries(attrs)) node.setAttribute(k, v);
    return node;
  };
  const html = (tag, klass, content) => {
    const el = document.createElement(tag);
    el.className = klass;
    if (content) el.textContent = content;
    return el;
  };
  const section = html('section', 'lumi-game');
  section.setAttribute('aria-label', '瑜瑜和 Lumi 的岔路');
  const landscape = svgNode('svg', {viewBox:'0 0 560 190', 'aria-hidden':'true', focusable:'false', class:'lumi-game__map'});
  landscape.innerHTML = `
    <rect width="560" height="190" fill="#152947"/>
    <circle cx="283" cy="38" r="24" fill="#f9deaa"/>
    <circle cx="292" cy="32" r="22" fill="#152947"/>
    <path fill="#353864" d="M0 125 83 70l28 20 60-57 88 80 104-60 48 43 72-61 77 88v67H0z"/>
    <path fill="#263c58" d="M0 112Q91 68 190 110T357 112T560 95v95H0z"/>
    <path fill="#2a4c58" d="M0 144q94-31 184-6t173 0q79-32 203-3v55H0z"/>
    <path fill="#253c52" d="m18 129 25-60 24 60H55l16 20H16l15-20zm489-10 23-59 25 59h-11l14 23h-56l15-23z"/>
    <path fill="none" stroke="#faedbf" stroke-width="2" stroke-linecap="round" d="M72 35v9m-4.5-4.5h9m344-13v10m-5-5h10m38 25v8m-4-4h8m-313-36v6m-3-3h6m176 50v6m-3-3h6"/>
    <g class="lumi-game__paths"></g>
    <g class="lumi-game__team" style="--lumi-team-x:280px;--lumi-team-y:160px">
      <ellipse cx="0" cy="14" rx="35" ry="6" fill="#112242" opacity=".65"/>
      <g transform="translate(-20 -6)">
        <path d="M-9 13v7m12-7v7" stroke="#ffe6b4" stroke-width="5" stroke-linecap="round"/>
        <path d="M-12 -16Q-17-4-13 6H10Q15-9 8-17z" fill="#553c63"/>
        <path d="M-6-1h8l6 15h-20z" fill="#a89cdd"/>
        <circle cx="-2" cy="-10" r="8" fill="#f1c8a6"/>
        <path d="M-10-11q0-13 16-7l3 9-6-2-4-5z" fill="#593b57"/>
        <path d="m-8-17 1 2 3 0-2 2 1 2-3-1-2 1v-2l-1-2 2 0z" fill="#ffe699"/>
      </g>
      <g transform="translate(13 -1)">
        <path d="M-10 5l-2 12m22-11v11" stroke="#e5e7ff" stroke-width="5" stroke-linecap="round"/>
        <path d="M-14 0q-9-12-13 9 8-6 14-4M6-9Q0-23 14-23l6 16z" fill="#b39af6"/>
        <ellipse rx="17" ry="10" fill="#ecedff"/>
        <path d="M5 1 9-16q4-7 12-4l4 7-5 5-4-1-4 13z" fill="#f9f7ff"/>
        <path d="m10-18-1-9 7 6m4 1 5-10 1 12" fill="#ffe29e"/>
        <circle cx="19" cy="-15" r="1.4" fill="#372850"/>
      </g>
    </g>`;
  const paths = landscape.querySelector('.lumi-game__paths');
  const team = landscape.querySelector('.lumi-game__team');
  const controls = html('div', 'lumi-game__choices');
  controls.setAttribute('role', 'group');
  controls.setAttribute('aria-label', '選擇填入的字或句子');
  const status = html('p', 'lumi-game__sr');
  status.setAttribute('aria-live', 'polite');
  const confirm = html('button', 'lumi-game__confirm', '走這條路 · 送出');
  confirm.type = 'button';
  confirm.disabled = true;
  let selected = -1;
  let submitted = false;
  const lanes = choices.map((choice, idx) => {
    const end = choices.length === 1 ? 280 : 68 + 424 * idx / (choices.length - 1);
    const route = svgNode('path', {d:`M280 184Q280 119 ${(280+end)/2} 111T${end} 74`, fill:'none', class:'lumi-game__path'});
    const stone = svgNode('circle', {cx:end, cy:67, r:16, class:'lumi-game__sign'});
    const numeral = svgNode('text', {x:end,y:73,'text-anchor':'middle',class:'lumi-game__num'});
    numeral.textContent = idx+1;
    paths.append(route, stone, numeral);
    const button = html('button','lumi-game__choice');
    button.type = 'button';
    button.setAttribute('aria-pressed','false');
    const badge = html('span','lumi-game__badge',String(idx+1));
    badge.setAttribute('aria-hidden','true');
    const label = html('span','lumi-game__choice-text',choice.text);
    label.lang = 'en';
    button.append(badge, label);
    controls.append(button);
    button.addEventListener('click', () => {
      selected = idx;
      submitted = false;
      confirm.disabled = false;
      section.classList.remove('lumi-game--submitted');
      for (const [i, lane] of lanes.entries()) {
        const current = idx === i;
        lane.button.setAttribute('aria-pressed', String(current));
        lane.route.classList.toggle('is-active', current);
        lane.stone.classList.toggle('is-active', current);
      }
      team.style.setProperty('--lumi-team-x','280px');
      team.style.setProperty('--lumi-team-y','160px');
      status.textContent = `已選第 ${idx+1} 條路；按走這條路送出。`;
      onSelect(choice.id);
    });
    return {end, button, route, stone};
  });
  confirm.addEventListener('click', () => {
    if (selected < 0 || submitted) return;
    submitted = true;
    confirm.disabled = true;
    section.classList.add('lumi-game--submitted');
    team.style.setProperty('--lumi-team-x', `${lanes[selected].end}px`);
    team.style.setProperty('--lumi-team-y', '86px');
    onConfirm();
  });
  section.append(landscape, controls, confirm, status);
  host.append(section);
  return () => section.remove();
}
