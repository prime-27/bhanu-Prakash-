/* Space Quiz for bhanuastro.in/quiz/.
   A plain-JavaScript version of the quiz on beyondthesky.in/quiz, in this site's night palette.
   Each round picks random questions from a level and shuffles the answers.
   Best scores are kept only on the visitor's own device (no names or emails are collected).
   Keys: 1 to 4 pick an answer, Enter goes to the next question. */
import { LEVELS } from './questions.js';

// this site's colours for the six levels (brand/tokens.json)
const COLORS = { easy: '#8fd3ff', medium: '#a8c7ff', hard: '#ffc27a', expert: '#ffb885', msc: '#e0508a', phd: '#f1eee6' };
const ROUND_SIZES = [10, 20, 0]; // 0 = every question in the level
const BEST_KEY = 'bp-quiz-best';

const root = document.getElementById('quiz');
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const shuffle = (arr) => {
  const a = arr.slice();
  for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
  return a;
};
const readBest = () => { try { return JSON.parse(localStorage.getItem(BEST_KEY) || '{}'); } catch { return {}; } };
const writeBest = (b) => { try { localStorage.setItem(BEST_KEY, JSON.stringify(b)); } catch { /* private mode */ } };
const colorOf = (lv) => COLORS[lv.id] || lv.color;
const top = () => { const y = root.getBoundingClientRect().top + scrollY - 90; if (scrollY > y) scrollTo({ top: y, behavior: 'smooth' }); };

function verdict(pct) {
  if (pct === 100) return ['Perfect score!', 'You know the universe inside out.'];
  if (pct >= 80) return ['Brilliant!', 'A true sky expert. Ready for the next level?'];
  if (pct >= 60) return ['Great work!', 'You know your way around the cosmos.'];
  if (pct >= 40) return ['Good effort!', 'Read the explanations below and try again.'];
  return ['Keep exploring!', 'Every astronomer starts somewhere. Have another go.'];
}

const S = { stage: 'pick', levelIdx: 0, size: 10, round: [], i: 0, chosen: null, answers: [], streak: 0, best: readBest() };
const score = () => S.answers.filter((a, k) => S.round[k] && a === S.round[k].correct).length;

function start(idx = S.levelIdx, n = S.size) {
  const lv = LEVELS[idx];
  S.round = shuffle(lv.questions).slice(0, n || lv.questions.length).map((x) => {
    const options = shuffle(x.a.map((text, k) => ({ text, right: k === 0 })));
    return { q: x.q, e: x.e, options: options.map((o) => o.text), correct: options.findIndex((o) => o.right) };
  });
  Object.assign(S, { levelIdx: idx, size: n, i: 0, chosen: null, answers: [], streak: 0, stage: 'play' });
  render(); top();
}

function choose(k) {
  const cur = S.round[S.i];
  if (S.chosen !== null || !cur || k < 0 || k >= cur.options.length) return;
  S.chosen = k; S.answers.push(k); S.streak = k === cur.correct ? S.streak + 1 : 0;
  render();
  root.querySelector('.next')?.focus({ preventScroll: true });
}

function next() {
  if (S.chosen === null) return;
  if (S.i + 1 < S.round.length) { S.i += 1; S.chosen = null; render(); root.querySelector('.opt')?.focus({ preventScroll: true }); return; }
  const lv = LEVELS[S.levelIdx];
  const pct = Math.round((score() / S.round.length) * 100);
  if (S.best[lv.id] == null || pct > S.best[lv.id]) { S.best = { ...S.best, [lv.id]: pct }; writeBest(S.best); }
  S.stage = 'done'; render(); top();
}

/* ---------- views ---------- */
function pickView() {
  const level = LEVELS[S.levelIdx];
  return `<section class="pick" aria-label="Choose a level">
    <div class="levels">${LEVELS.map((lv, k) => {
      const c = colorOf(lv); const on = k === S.levelIdx; const b = S.best[lv.id];
      return `<button type="button" class="level${on ? ' on' : ''}" data-level="${k}" aria-pressed="${on}" style="--c:${c}">
        <span class="lv-top"><span class="eyebrow">Level ${k + 1} · ${esc(lv.tag)}</span>
          <span class="pips" aria-hidden="true">${LEVELS.map((_, d) => `<i${d <= k ? ' class="lit"' : ''}></i>`).join('')}</span></span>
        <b class="lv-name">${esc(lv.name)}</b>
        <span class="lv-desc">${esc(lv.desc)}</span>
        <span class="lv-foot"><span>${lv.questions.length} questions</span><span${b != null ? ' class="has"' : ''}>${b != null ? `Best ${b}%` : 'Not played yet'}</span></span>
      </button>`;
    }).join('')}</div>
    <div class="sizes"><span class="lbl">Questions per round</span>${ROUND_SIZES.map((n) =>
      `<button type="button" class="chip" data-size="${n}" aria-pressed="${S.size === n}">${n || `All ${level.questions.length}`}</button>`).join('')}</div>
    <button type="button" class="btn amber go" data-start>Start ${esc(level.name)} quiz →</button>
  </section>`;
}

function playView() {
  const lv = LEVELS[S.levelIdx]; const c = colorOf(lv); const cur = S.round[S.i];
  const answered = S.chosen !== null; const right = S.chosen === cur.correct;
  const done = (S.i + (answered ? 1 : 0)) / S.round.length * 100;
  return `<section class="play" aria-label="${esc(lv.name)} quiz" style="--c:${c}">
    <div class="meta"><span><span style="color:${c}">${esc(lv.name)}</span> · Question ${S.i + 1} of ${S.round.length}</span>
      <span>${S.streak >= 3 ? `<span class="streak">🔥 ${S.streak} in a row</span>` : ''}Score <b>${score()}</b></span></div>
    <div class="track"><i style="width:${done}%"></i></div>
    <div class="card">
      <h2 class="q">${esc(cur.q)}</h2>
      <div class="opts" role="group" aria-label="Answers">${cur.options.map((o, k) => {
        let cls = 'opt'; let mark = k + 1;
        if (answered && k === cur.correct) { cls += ' right'; mark = '✓'; }
        else if (answered && k === S.chosen) { cls += ' wrong'; mark = '✕'; }
        else if (answered) cls += ' faded';
        return `<button type="button" class="${cls}" data-opt="${k}"${answered ? ' disabled' : ''}><span class="key">${mark}</span><span>${esc(o)}</span></button>`;
      }).join('')}</div>
      ${answered ? `<div class="explain ${right ? 'ok' : 'no'}">
        <p class="verdict">${right ? 'Correct!' : `Not quite. The answer is: ${esc(cur.options[cur.correct])}`}</p>
        <p>${esc(cur.e)}</p>
        <button type="button" class="btn next" data-next>${S.i + 1 < S.round.length ? 'Next question →' : 'See my score →'}</button>
      </div>` : ''}
    </div>
    <div class="meta foot"><span class="tip">Tip: press 1 to 4 to answer, Enter for the next question</span>
      <button type="button" class="textbtn" data-quit>Quit to levels</button></div>
  </section>`;
}

function doneView() {
  const lv = LEVELS[S.levelIdx]; const c = colorOf(lv); const s = score();
  const pct = Math.round((s / S.round.length) * 100); const [title, line] = verdict(pct);
  const b = S.best[lv.id]; const nxt = S.levelIdx + 1 < LEVELS.length ? S.levelIdx + 1 : null;
  const missed = S.round.map((r, k) => ({ ...r, picked: S.answers[k] })).filter((r) => r.picked !== r.correct);
  return `<section class="done" aria-label="Your result" style="--c:${c}">
    <div class="card result">
      <p class="eyebrow">${esc(lv.name)} level</p>
      <p class="big">${s}<span>/${S.round.length}</span></p>
      <p class="pct">${pct}%${b === pct ? ' · your best' : b != null ? ` · best ${b}%` : ''}</p>
      <h2>${title}</h2><p class="sub">${line}</p>
      <div class="btns">
        <button type="button" class="btn ghost" data-again>↻ Play again</button>
        ${nxt !== null && pct >= 60 ? `<button type="button" class="btn amber" data-nextlevel="${nxt}">Try ${esc(LEVELS[nxt].name)} →</button>` : ''}
        <button type="button" class="textbtn" data-quit>Choose a level</button>
      </div>
    </div>
    ${missed.length ? `<div class="review"><p class="eyebrow">Review: ${missed.length} to learn from</p><ul>${missed.map((m) => `<li>
      <p class="rq">${esc(m.q)}</p>
      <p class="ra"><span class="bad">Your answer: ${esc(m.options[m.picked])}</span><span class="sep">·</span><span class="good">Correct: ${esc(m.options[m.correct])}</span></p>
      <p class="re">${esc(m.e)}</p></li>`).join('')}</ul></div>` : ''}
  </section>`;
}

function render() {
  root.innerHTML = S.stage === 'play' ? playView() : S.stage === 'done' ? doneView() : pickView();
}

root.addEventListener('click', (e) => {
  const t = e.target.closest('button'); if (!t) return;
  const d = t.dataset;
  if (d.level != null) { S.levelIdx = +d.level; render(); root.querySelector(`[data-level="${d.level}"]`)?.focus(); }
  else if (d.size != null) { S.size = +d.size; render(); root.querySelector(`[data-size="${d.size}"]`)?.focus(); }
  else if (d.start != null) start();
  else if (d.opt != null) choose(+d.opt);
  else if (d.next != null) next();
  else if (d.quit != null) { S.stage = 'pick'; render(); top(); }
  else if (d.again != null) start(S.levelIdx, S.size);
  else if (d.nextlevel != null) start(+d.nextlevel, S.size);
});

addEventListener('keydown', (e) => {
  if (S.stage !== 'play' || e.ctrlKey || e.metaKey || e.altKey) return;
  const n = Number(e.key);
  if (n >= 1 && n <= 4) choose(n - 1);
  else if (e.key === 'Enter' && S.chosen !== null) { e.preventDefault(); next(); }
});

render();
