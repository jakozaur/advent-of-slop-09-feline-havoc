import './style.css';
import { Simulation, shots } from './simulation';

const icons: Record<string, string> = {
  ornament: '<circle cx="12" cy="14" r="7"/><path d="M9 7V4h6v3m-4-3c-1-4 4-4 3-1M7 14c2-3 5 3 10 0"/>',
  fish: '<path d="M3 12c4-7 11-7 15-1l4-4v10l-4-4c-4 6-11 6-15-1Z"/><circle cx="8" cy="11" r=".8"/>',
  clock: '<circle cx="12" cy="12" r="8.5"/><path d="M12 6v6l4 2"/>',
  play: '<path fill="currentColor" stroke="none" d="M6 3.8c0-.7.8-1.1 1.4-.7l13 8.2a.9.9 0 0 1 0 1.5l-13 8.1c-.6.4-1.4 0-1.4-.7Z"/>',
  mic: '<rect x="9" y="2" width="6" height="13" rx="3"/><path d="M5 10v2a7 7 0 0 0 14 0v-2m-7 9v3m-4 0h8"/>',
  camera: '<rect x="2" y="6" width="13.5" height="12" rx="2.5"/><path d="m15.5 10 6-3v10l-6-3"/>',
  help: '<circle cx="12" cy="12" r="9"/><path d="M9.3 8.5c.6-3.1 6-2.8 5.6.7-.2 1.8-2.9 2.2-2.9 4.3m0 3v.1"/>',
  replay: '<path d="M3 10a9 9 0 1 1 .8 7M3 4v6h6"/>',
};
function icon(name: string) {
  return (
    '<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">' +
    icons[name] +
    '</svg>'
  );
}
document
  .querySelectorAll<HTMLElement>('[data-icon]')
  .forEach((el) => (el.innerHTML = icon(el.dataset.icon!)));
function el<E extends HTMLElement>(id: string) {
  return document.getElementById(id) as E;
}
const view = el('view'),
  action = el<HTMLButtonElement>('action'),
  mic = el<HTMLButtonElement>('mic'),
  autoCuts = el<HTMLInputElement>('auto-cuts'),
  shoo = el<HTMLButtonElement>('shoo'),
  catchButton = el<HTMLButtonElement>('catch'),
  overlay = el('round-overlay'),
  play = el<HTMLButtonElement>('play'),
  result = el('result'),
  replay = el<HTMLButtonElement>('replay'),
  guide = el<HTMLDialogElement>('guide');
const caption = el('caption'),
  state = el('state'),
  count = el('ornaments'),
  supply = el('treats'),
  timer = el('timer');
function setText(node: Element, text: string) {
  if (node.textContent !== text) node.textContent = text;
}
let game: Simulation | undefined;
try {
  game = new Simulation(view);
  game.setAutoCuts(autoCuts.checked);
} catch (error) {
  console.error(error);
  view.innerHTML =
    '<p class="fallback">The 3D room needs WebGL 2. Enable hardware acceleration or try a WebGL-capable browser.</p>';
  action.disabled = mic.disabled = autoCuts.disabled = el<HTMLButtonElement>('camera').disabled = true;
  overlay.hidden = true;
  setText(state, '3D unavailable');
}
let finished = false,
  notice = '',
  noticeLeft = 0;
function announce(text: string, seconds = 2) {
  notice = text;
  noticeLeft = seconds;
  setText(caption, text);
}
let stream: MediaStream | undefined,
  ctx: AudioContext | undefined,
  analyser: AnalyserNode | undefined,
  samples: Uint8Array<ArrayBuffer> | undefined;
let voiceUntil = 0,
  requestId = 0;
function releaseMic() {
  requestId++;
  stream?.getTracks().forEach((t) => t.stop());
  stream = undefined;
  if (ctx) void ctx.close().catch(() => {});
  ctx = undefined;
  analyser = undefined;
  samples = undefined;
  voiceUntil = 0;
  mic.setAttribute('aria-pressed', 'false');
  setText(mic.querySelector('span')!, 'Enable mic');
  mic.disabled = !game;
}
async function toggleMic() {
  if (stream) {
    releaseMic();
    return;
  }
  if (!navigator.mediaDevices?.getUserMedia) {
    announce('Microphone unavailable. You can still shoo and toss treats.', 5);
    return;
  }
  const id = ++requestId;
  mic.disabled = true;
  try {
    const audio = new AudioContext();
    ctx = audio;
    await audio.resume();
    const input = await navigator.mediaDevices.getUserMedia({
      audio: { echoCancellation: true, noiseSuppression: true },
    });
    if (id !== requestId) {
      input.getTracks().forEach((t) => t.stop());
      return;
    }
    stream = input;
    analyser = audio.createAnalyser();
    analyser.fftSize = 1024;
    audio.createMediaStreamSource(input).connect(analyser);
    samples = new Uint8Array(analyser.fftSize);
    input.getAudioTracks()[0]?.addEventListener('ended', releaseMic, { once: true });
    mic.setAttribute('aria-pressed', 'true');
    setText(mic.querySelector('span')!, 'Mic on');
    announce('Mic on. Speak to slow the cat.', 3);
  } catch {
    if (id === requestId) {
      releaseMic();
      announce('Mic unavailable. You can still shoo and toss treats.', 5);
    }
  } finally {
    if (id === requestId) mic.disabled = false;
  }
}
function voice(now: number) {
  if (!analyser || !samples) return false;
  analyser.getByteTimeDomainData(samples);
  let energy = 0;
  for (const sample of samples) {
    const v = (sample - 128) / 128;
    energy += v * v;
  }
  if (Math.sqrt(energy / samples.length) > 0.036) voiceUntil = now + 190;
  return now < voiceUntil;
}
function cameraHud() {
  if (!game) return;
  setText(el('cam-id'), 'CAM 0' + (game.shot + 1));
  setText(el('cam-name'), shots[game.shot]!);
}
function changeShot() {
  if (game) {
    game.cycleCamera();
    cameraHud();
    announce(shots[game.shot] + ' camera', 1.5);
  }
}
function startWatch() {
  if (!game || guide.open || game.running) return;
  game.start();
  finished = false;
  overlay.hidden = true;
  action.disabled = false;
  action.focus({ preventScroll: true });
  announce('Shoo a crouching cat (S). Catch a falling ornament (F).', 4.2);
}
function showResult(saved: number) {
  const won = saved >= 7;
  play.hidden = true;
  result.hidden = false;
  result.dataset.outcome = won ? 'win' : 'loss';
  setText(el('outcome'), won ? 'You saved the tree!' : 'The cat wins!');
  setText(el('score'), saved + ' / 12 ornaments saved');
  setText(el('damage'), 12 - saved + ' shattered · 7 needed to win');
  const marks = Array.from({ length: 12 }, (_, i) => {
    const mark = document.createElement('i');
    mark.innerHTML = icon('ornament');
    if (i >= saved) mark.className = 'broken';
    return mark;
  });
  el('score-marks').replaceChildren(...marks);
  overlay.hidden = false;
  replay.setAttribute('aria-describedby', 'outcome score damage');
  replay.focus({ preventScroll: true });
}
play.addEventListener('click', startWatch);
replay.addEventListener('click', startWatch);
action.addEventListener('click', () => game?.treat());
// Keep a moving catch target under the pointer until the tap completes.
catchButton.addEventListener('pointerdown', (e) => catchButton.setPointerCapture(e.pointerId));
catchButton.addEventListener('click', () => game?.catchOrnament());
mic.addEventListener('click', toggleMic);
el('camera').addEventListener('click', changeShot);
autoCuts.addEventListener('change', () => game?.setAutoCuts(autoCuts.checked));
shoo.addEventListener('click', () => game?.shoo());
el('help').addEventListener('click', () => guide.showModal());
el('close').addEventListener('click', () => guide.close());
guide.addEventListener('click', (e) => {
  if (e.target === guide) {
    const r = guide.getBoundingClientRect();
    if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom)
      guide.close();
  }
});
document.addEventListener('keydown', (e) => {
  if (
    guide.open ||
    e.repeat ||
    e.altKey ||
    e.ctrlKey ||
    e.metaKey ||
    e.composedPath().some((n) => n instanceof HTMLElement && n.tagName === 'ADVENT-BADGE')
  )
    return;
  if (
    e.code === 'Space' &&
    game?.running &&
    !(e.target instanceof HTMLInputElement) &&
    !(e.target instanceof HTMLButtonElement && e.target !== action)
  ) {
    e.preventDefault();
    game.treat();
  }
  if (e.code === 'KeyC') changeShot();
  if (e.code === 'KeyS') game?.shoo();
  if (e.code === 'KeyF') game?.catchOrnament();
});
window.addEventListener('pagehide', releaseMic);
let last = performance.now();
document.addEventListener('visibilitychange', () => (last = performance.now()));
guide.addEventListener('close', () => (last = performance.now()));
function frame(now: number) {
  requestAnimationFrame(frame);
  const dt = Math.max(0, Math.min(60, (now - last) / 1000));
  last = now;
  if (!game || document.hidden || guide.open) return;
  const wasRunning = game.running,
    slow = voice(now);
  game.update(dt, slow);
  if (wasRunning && !game.running) {
    finished = true;
    releaseMic();
    action.disabled = true;
    showResult(game.intact);
  }
  if (game.event) {
    announce(game.event, 2);
    game.event = '';
  }
  noticeLeft -= dt;
  const remaining = Math.ceil(game.left);
  setText(
    timer,
    Math.floor(remaining / 60)
      .toString()
      .padStart(2, '0') +
      ':' +
      (remaining % 60).toString().padStart(2, '0'),
  );
  setText(supply, String(game.treats).padStart(2, '0'));
  const intact = String(game.intact).padStart(2, '0');
  if (count.firstChild && count.firstChild.nodeValue !== intact) count.firstChild.nodeValue = intact;
  cameraHud();
  const target = game.catchMarker();
  catchButton.hidden = !target;
  if (target) {
    catchButton.style.left = Math.max(9, Math.min(91, target.x)) + '%';
    catchButton.style.top = Math.max(18, Math.min(96, target.y)) + '%';
  }
  shoo.hidden = !game.warning;
  if (game.warning) {
    const p = game.marker();
    shoo.style.left = Math.max(9, Math.min(91, p.x)) + '%';
    shoo.style.top = Math.max(23, Math.min(94, p.y)) + '%';
  }
  setText(
    state,
    finished
      ? 'Watch complete'
      : !game.running
        ? 'Standby'
        : game.eating
          ? 'Snack break'
          : slow
            ? 'Voice slow'
            : game.warning
              ? 'Ready to pounce'
              : 'On watch',
  );
  if (game.running) action.disabled = game.left <= 0 || game.eating || game.treats === 0;
  setText(caption, noticeLeft > 0 && !finished ? notice : '');
}
requestAnimationFrame(frame);
