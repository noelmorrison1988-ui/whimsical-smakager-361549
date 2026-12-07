const PENDING = new Map();
const REVEAL_DELAY = 150;
let timer = null;
let surface, labelNode, announce;
function mount() {
  if (surface?.isConnected) return true;
  if (typeof document === 'undefined' || !document.body) return false;
  surface = document.createElement('div');
  surface.className = 'edge-terminal-load';
  surface.hidden = true;
  surface.innerHTML = '<div class="edge-terminal-shell" aria-hidden="true"><div class="edge-terminal-heading"><span>EDGE SYSTEMS</span><span>REQUEST CHANNEL // 01</span></div><div class="edge-terminal-screen"><div class="edge-terminal-plot"></div><div class="edge-terminal-kicker">SYSTEM ACTIVITY</div><div class="edge-terminal-label"></div><div class="edge-terminal-meta"><span>› Waiting for response</span><span class="edge-terminal-signal">● REQUEST PENDING</span></div><div class="edge-terminal-bar"></div></div><div class="edge-terminal-footer">EXECUTION TERMINAL <span>NM / EDGE</span></div></div>';
  labelNode = surface.querySelector('.edge-terminal-label');
  announce = document.createElement('span');
  announce.className = 'edge-terminal-a11y';
  announce.setAttribute('role', 'status');
  announce.setAttribute('aria-live', 'polite');
  announce.setAttribute('aria-atomic', 'true');
  document.body.append(surface, announce);
  return true;
}
function update() {
  const pending = Array.from(PENDING.values());
  if (!pending.length) {
    if (timer !== null) clearTimeout(timer);
    timer = null;
    if(surface){surface.hidden=true;document.body?.classList.remove('edge-request-pending');}
    if (announce) announce.textContent = '';
    return;
  }
  if (!mount()) return;
  if (surface.hidden) {
    if (timer === null) timer = setTimeout(() => {
      timer = null;
      if(PENDING.size){surface.hidden=false;document.body?.classList.add('edge-request-pending');update();}
    }, REVEAL_DELAY);
    return;
  }
  const message = pending.at(-1);
  labelNode.textContent = message;
  if (announce.textContent !== message) announce.textContent = message;
}
export function beginTerminalLoading(label = 'Processing request') {
  const id = Symbol();
  PENDING.set(id, String(label).trim() || 'Processing request');
  update();
  return () => { if (PENDING.delete(id)) update(); };
}
