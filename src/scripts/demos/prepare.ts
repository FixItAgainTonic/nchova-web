// Preparing a meeting, in three acts. The evening before: the assistant finds tomorrow's meeting through nchova's MCP
// server, rereads the notes of the ones before it and leaves a brief on it (the fish swims while each tool runs). Then
// the Meetings window on "Coming up": the brief is in the meeting's Context, a PDF dragged from the desktop and a note
// join it. The next morning, in the call, the pill's chat answers from the transcript and from what was prepared.

import { film, type Run } from './run';

interface Data {
  clock: string;
  clockCall: string;
  ask: string;
  calls: [string, string, string][];
  done: string;
  note: string;
  bubbles: [string, string, string?][];
  question: string;
  answer: string;
}

const escape = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;');
const rich = (s: string) => escape(s).replace(/\*([^*]+)\*/g, '<em>$1</em>');

const el = (tag: string, cls: string, text?: string) => {
  const e = document.createElement(tag);
  e.className = cls;
  if (text) e.textContent = text;
  return e;
};

for (const root of document.querySelectorAll<HTMLElement>('[data-prepare]')) setup(root);

function setup(root: HTMLElement) {
  const data: Data = JSON.parse(root.querySelector('[data-script]')!.textContent!);
  const $ = <T extends HTMLElement>(s: string) => root.querySelector<T>(s)!;
  const stage = $('.stage__in'), clock = $('[data-clock]'), cursor = $('[data-cursor]');
  const ai = $('[data-ai]'), log = $('[data-log]'), input = $('[data-input]'), ph = $('[data-ph]'), send = $('[data-send]');
  const mw = $('[data-mw]'), file = $('[data-file]'), ghost = $('[data-ghost]'), ctx = $('[data-ctx]');
  const brief = $('[data-brief]'), roadmap = $('[data-roadmap]');
  const note = $('[data-note]'), notePh = $('[data-noteph]'), noteText = $('[data-notetext]');
  const card = $('[data-card]'), pill = $('[data-pill]'), elapsed = $('[data-elapsed]'), live = $('[data-live]');
  const chatTab = $('[data-chat-tab]'), msgs = $('[data-msgs]'), askPh = $('[data-askph]'), q = $('[data-q]');
  const tiles = [...root.querySelectorAll<HTMLElement>('[data-tile]')];

  /** The middle of `target`, as percentages of the stage. */
  const at = (target: HTMLElement) => {
    const s = stage.getBoundingClientRect(), r = target.getBoundingClientRect();
    return [`${((r.left + r.width / 2 - s.left) / s.width) * 100}%`, `${((r.top + r.height / 2 - s.top) / s.height) * 100}%`];
  };
  const point = async (run: Run, target: HTMLElement, ms = 700, carry = false) => {
    const [left, top] = at(target);
    cursor.style.left = left;
    cursor.style.top = top;
    if (carry) {
      ghost.style.left = left;
      ghost.style.top = top;
    }
    cursor.classList.add('show');
    await run.wait(ms);
  };
  const click = async (run: Run, target: HTMLElement) => {
    cursor.classList.add('press');
    target.classList.add('pressed');
    await run.wait(160);
    cursor.classList.remove('press');
    target.classList.remove('pressed');
  };
  const scroll = (box: HTMLElement, run: Run) => box.scrollTo({ top: box.scrollHeight, behavior: run.fast ? 'auto' : 'smooth' });

  let started = 0, timer = 0;
  const tick = () => {
    const s = Math.floor((Date.now() - started) / 1000);
    elapsed.textContent = `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
  };
  const face = (which: 'live' | 'chat') => {
    root.querySelectorAll<HTMLElement>('[data-face]').forEach((f) => f.classList.toggle('on', f.dataset.face === which));
    card.dataset.face = which;
  };

  // Act 1: the assistant prepares the meeting.
  async function prepare(run: Run) {
    ph.classList.add('hide');
    await run.type(input, data.ask, 38);
    await run.wait(350);
    send.classList.add('pressed');
    await run.wait(180);
    send.classList.remove('pressed');
    input.textContent = '';
    ph.classList.remove('hide');
    const you = el('div', 'msg msg--you');
    you.append(el('p', '', data.ask));
    log.append(you);
    await run.wait(450);

    for (const [tool, args, result] of data.calls) {
      const box = el('div', 'tool');
      const head = el('p', 'tool__head');
      const fish = document.createElement('n-fish');
      fish.setAttribute('fit', '');
      fish.setAttribute('period', '0.9');
      head.append(fish, el('span', 'tool__from', 'nchova'), el('b', '', tool));
      const res = el('p', 'tool__res');
      box.append(head, el('code', 'tool__args', args), res);
      log.append(box);
      scroll(log, run);
      res.append(el('i', 'tool__spin'));
      await run.wait(900);
      fish.setAttribute('still', '');
      res.textContent = `→ ${result}`;
      box.classList.add('done');
      await run.wait(300);
    }

    const msg = el('div', 'msg msg--ai');
    const p = el('p', '');
    msg.append(p);
    log.append(msg);
    await run.type(p, data.done.replace(/\*/g, ''), 85);
    p.innerHTML = rich(data.done);
    scroll(log, run);
  }

  // Act 2: you look it over and add what you have.
  async function review(run: Run) {
    ai.classList.add('back');
    mw.classList.add('show');
    await run.wait(700);
    brief.classList.add('fresh');
    await run.wait(1100);

    await point(run, file, 900);
    cursor.classList.add('press');
    const [left, top] = at(file);
    ghost.style.transition = 'none';
    ghost.style.left = left;
    ghost.style.top = top;
    void ghost.offsetWidth;
    ghost.style.transition = '';
    ghost.classList.add('show');
    await run.wait(250);
    await point(run, ctx, 900, true);
    ctx.classList.add('over');
    await run.wait(350);
    cursor.classList.remove('press');
    ghost.classList.remove('show');
    ctx.classList.remove('over');
    roadmap.classList.add('in');
    await run.wait(800);

    await point(run, note, 700);
    await click(run, note);
    note.classList.add('focus');
    notePh.classList.add('hide');
    await run.type(noteText, data.note, 20);
    await run.wait(500);
    note.classList.remove('focus');
    cursor.classList.remove('show');
    await run.wait(900);
  }

  // Act 3: the next morning, in the call.
  async function call(run: Run) {
    mw.classList.remove('show');
    mw.classList.add('away');
    ai.classList.add('away');
    root.classList.add('incall');
    clock.textContent = data.clockCall;
    await run.wait(700);
    pill.classList.add('show');
    started = Date.now();
    timer = window.setInterval(tick, 1000);
    await run.wait(700);
    await point(run, pill, 800);
    await click(run, pill);
    card.classList.add('show');
    cursor.classList.remove('show');
    await run.wait(600);

    for (const [who, line, label] of data.bubbles) {
      const tile = tiles.find((t) => t.dataset.tile === (who || 'me'));
      tiles.forEach((t) => t.classList.toggle('talking', t === tile));
      await run.wait(850);
      const b = el('div', `bubble ${who ? 'bubble--them' : 'bubble--me'}`);
      if (who) b.append(el('span', 'bubble__who', label ?? who));
      b.append(el('p', '', line));
      const s = Math.max(0, Math.floor((Date.now() - started) / 1000) - 1);
      b.append(el('span', 'bubble__at', `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`));
      live.append(b);
      scroll(live, run);
    }

    tiles.forEach((t) => t.classList.remove('talking'));
    await run.wait(900);
    await point(run, chatTab, 700);
    await click(run, chatTab);
    face('chat');
    cursor.classList.remove('show');
    await run.wait(600);

    askPh.classList.add('hide');
    await run.type(q, data.question, 30);
    await run.wait(400);
    q.textContent = '';
    askPh.classList.remove('hide');
    const mine = el('div', 'bubble bubble--me');
    mine.append(el('p', '', data.question));
    msgs.append(mine);
    await run.wait(500);
    const answer = el('div', 'bubble bubble--them');
    const text = el('p', '');
    text.append(el('i', 'pr__dots'));
    answer.append(text);
    msgs.append(answer);
    scroll(msgs, run);
    await run.wait(1100);
    text.textContent = '';
    await run.type(text, data.answer, 70);
    scroll(msgs, run);
    clearInterval(timer);
  }

  film(root, {
    reset() {
      root.classList.remove('incall');
      clock.textContent = data.clock;
      ai.classList.remove('back', 'away');
      mw.classList.remove('show', 'away');
      log.textContent = '';
      input.textContent = '';
      ph.classList.remove('hide');
      brief.classList.remove('fresh');
      roadmap.classList.remove('in');
      ghost.classList.remove('show');
      ctx.classList.remove('over');
      note.classList.remove('focus');
      notePh.classList.remove('hide');
      noteText.textContent = '';
      for (const e of [card, pill, cursor]) e.classList.remove('show');
      live.textContent = '';
      msgs.textContent = '';
      q.textContent = '';
      askPh.classList.remove('hide');
      face('live');
      tiles.forEach((t) => t.classList.remove('talking'));
      elapsed.textContent = '0:00';
      clearInterval(timer);
      cursor.style.left = '70%';
      cursor.style.top = '60%';
    },
    async play(run) {
      await prepare(run);
      await run.wait(1500);
      await review(run);
      await call(run);
    },
    rest: 4500,
  });
}
