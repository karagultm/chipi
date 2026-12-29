// The focus timer page. Nothing is stored or sent.
const root = document.getElementById('timer');
const text = root.dataset;
const clock = root.querySelector('.clock');
const state = root.querySelector('.timer-state');
const bar = root.querySelector('.track i');
const toggle = root.querySelector('[data-do=toggle]');
const lengths = [...root.querySelectorAll('[name=minutes]')];
const pageTitle = document.title;
const BREAK = 5;

let onBreak = false;
let endsAt = null; // running while set
let left = 0; // milliseconds
let ticker;
let audio;

const minutes = () => (onBreak ? BREAK : Number(lengths.find((l) => l.checked).value));
const full = () => minutes() * 60000;

function show() {
  const seconds = Math.ceil(left / 1000);
  const time = [Math.floor(seconds / 60), seconds % 60]
    .map((n) => String(n).padStart(2, '0'))
    .join(':');
  const started = endsAt !== null || left < full();
  clock.textContent = time;
  bar.style.transform = `scaleX(${1 - left / full()})`;
  toggle.textContent = endsAt ? text.pause : started ? text.resume : text.start;
  document.title = started ? `${time} · ${onBreak ? text.break : text.focus}` : pageTitle;
  root.classList.toggle('running', endsAt !== null);
  const pose = onBreak ? 'break' : started ? 'focus' : 'ready';
  for (const img of root.querySelectorAll('[data-pose]')) img.hidden = img.dataset.pose !== pose;
}

function say(line) {
  if (state.textContent !== line) state.textContent = line;
}

function chime() {
  if (!audio || !root.querySelector('[data-opt=sound]').checked) return;
  [660, 880, 990].forEach((pitch, i) => {
    const at = audio.currentTime + i * 0.22;
    const tone = audio.createOscillator();
    const volume = audio.createGain();
    tone.frequency.value = pitch;
    volume.gain.setValueAtTime(0.0001, at);
    volume.gain.exponentialRampToValueAtTime(0.3, at + 0.02);
    volume.gain.exponentialRampToValueAtTime(0.0001, at + 0.9);
    tone.connect(volume).connect(audio.destination);
    tone.start(at);
    tone.stop(at + 1);
  });
}

function stop() {
  clearInterval(ticker);
  endsAt = null;
}

function tick() {
  left = Math.max(0, endsAt - Date.now());
  if (left === 0) {
    stop();
    say(onBreak ? text.rest : text.over);
    onBreak = !onBreak;
    left = full();
    chime();
  }
  show();
}

toggle.addEventListener('click', () => {
  if (endsAt) {
    left = Math.max(0, endsAt - Date.now());
    stop();
  } else {
    // Browsers only allow sound that was set up by a click.
    audio ??= new AudioContext();
    audio.resume();
    endsAt = Date.now() + left;
    ticker = setInterval(tick, 250);
    say(onBreak ? text.break : text.focus);
  }
  show();
});

function reset() {
  stop();
  onBreak = false;
  left = full();
  say(text.ready);
  show();
}

root.querySelector('[data-do=reset]').addEventListener('click', reset);
for (const l of lengths) l.addEventListener('change', reset);
root.querySelector('[data-opt=black]').addEventListener('change', (e) => {
  document.body.classList.toggle('black', e.target.checked);
});
document.addEventListener('visibilitychange', () => {
  if (endsAt && !document.hidden) tick();
});

reset();
