// The homepage's opening: the headline flips into place letter by letter, like a
// split-flap board, then the letters close up and the rest of the page fades in.
//
// It only runs when the tiny script in Base.astro's <head> has put `intro-pending` on <html>:
// homepage, first visit or back after 30+ minutes away, no #link, and the visitor hasn't asked for less motion.
// A click, tap, key press or scroll skips straight to the end.

// Characters each letter flips through before landing on the real one.
// Letters and numbers only, no punctuation. Mostly letters: capitals and lowercase,
// so narrow slots still have plenty to show besides the (narrow) digits.
const CHARACTERS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
const NUMBER_SHARE = 0.15; // about 1 flip in 7 shows a number

// Timing, in milliseconds.
const FIRST_LANDS = 650; // when the first letter settles
const LANDING_GAP = 120; // each later letter settles this long after the one before it
const FLIP_EVERY = 70; // how often an unsettled tile flips to a new letter
const HOLD = 350; // pause on the finished word before the letters close up
const MELT = 650; // the letters slide together into normal spacing
const REVEAL = 1400; // the rest of the page fades in (longest delay + fade)

const root = document.documentElement;
const heading = document.querySelector('.intro h1');

if (root.classList.contains('intro-pending') && heading) {
  play(heading).catch(() => reveal());
}

async function play(h1) {
  // Letter widths are measured, so wait for the real font (but never long).
  await Promise.race([document.fonts.ready, wait(1500)]);

  const text = h1.textContent.trim();
  const em = parseFloat(getComputedStyle(h1).fontSize);

  // Where each letter sits in the real headline, kerning included. The letters close up to
  // exactly these spots at the end, so swapping the plain text back in moves nothing.
  const final = measureFinal(h1, text);

  // Screen readers get the plain sentence; the flipping letters are decoration.
  const spoken = document.createElement('span');
  spoken.className = 'visually-hidden';
  spoken.textContent = text;

  const board = document.createElement('span');
  board.className = 'flapboard';
  board.setAttribute('aria-hidden', 'true');

  const tiles = [];
  text.split(' ').forEach((word, w) => {
    if (w > 0) board.append(' ');
    const wordEl = document.createElement('span');
    wordEl.className = 'flap-word';
    for (const char of word) {
      const tile = document.createElement('span');
      tile.className = 'flap';
      const glyph = document.createElement('span');
      glyph.className = 'flap-glyph';
      glyph.textContent = char;
      tile.append(glyph);
      wordEl.append(tile);
      tiles.push({ el: tile, glyph, char });
    }
    board.append(wordEl);
  });

  h1.replaceChildren(spoken, board);

  // How wide each character really is in the headline font.
  const widthOf = measurer(board);

  // While flipping, every letter gets at least a uniform slot width, like a real board.
  // At the end each one shrinks back to its letter's own width.
  const tileWidth = 0.62 * em;
  tiles.forEach((tile, i) => {
    tile.natural = final.spacing[i];
    tile.target = final.spots[i];
    tile.width = Math.max(tile.natural, tileWidth);
    tile.el.style.width = `${tile.width}px`;
    // Only flip through characters that fit the slot, so letters never overlap.
    tile.choices = [...CHARACTERS].filter((c) => widthOf(c) <= tile.width * 1.05);
    if (tile.choices.length === 0) tile.choices = [tile.char];
  });

  // Every slot starts blank; only now does the headline become visible (see global.css).
  for (const tile of tiles) tile.glyph.textContent = ' ';
  h1.classList.add('is-flipping');

  let skipped = false;
  const skip = () => (skipped = true);
  const skipEvents = ['pointerdown', 'keydown', 'wheel', 'touchstart'];
  skipEvents.forEach((type) => addEventListener(type, skip, { passive: true, once: true }));

  const start = performance.now();
  tiles.forEach((tile, i) => {
    tile.landAt = FIRST_LANDS + i * LANDING_GAP;
    tile.nextFlip = 150 + i * 50; // blank for a beat, then a left-to-right ripple starts it up
    tile.landed = false;
  });

  await new Promise((done) => {
    function frame(now) {
      const t = now - start;
      let waiting = 0;
      for (const tile of tiles) {
        if (tile.landed) continue;
        if (skipped || t >= tile.landAt) {
          tile.glyph.textContent = tile.char;
          tile.landed = true;
          if (!skipped) flip(tile.glyph);
          continue;
        }
        waiting++;
        if (t >= tile.nextFlip) {
          // Digits are narrow, so they'd crowd out letters in slim slots; keep them occasional.
          const digits = tile.choices.filter((c) => /\d/.test(c));
          const letters = tile.choices.filter((c) => !/\d/.test(c));
          const useDigit = letters.length === 0 || (digits.length > 0 && Math.random() < NUMBER_SHARE);
          tile.glyph.textContent = pick(useDigit ? digits : letters, tile.glyph.textContent);
          flip(tile.glyph);
          tile.nextFlip = t + FLIP_EVERY + Math.random() * 40;
        }
      }
      if (waiting > 0) requestAnimationFrame(frame);
      else done();
    }
    requestAnimationFrame(frame);
  });

  if (!skipped) await wait(HOLD);

  // The letters close up into the normal headline. First, with animation switched off, try
  // the closed-up layout and measure how far each letter still is from its spot in the real
  // headline (kerning leaves small gaps). Then go back and animate to the corrected spots,
  // so swapping in the plain text at the end moves nothing.
  board.classList.add('measuring');
  for (const tile of tiles) {
    tile.el.style.width = `${tile.natural}px`;
    tile.glyph.style.translate = '0px 0px';
  }
  const origin = h1.getBoundingClientRect();
  for (const tile of tiles) {
    const at = tile.glyph.getBoundingClientRect();
    tile.dx = tile.target.left - (at.left - origin.left);
    tile.dy = tile.target.top - (at.top - origin.top);
  }
  for (const tile of tiles) tile.el.style.width = `${tile.width}px`;
  board.getBoundingClientRect(); // lock in the wide layout before animation comes back on
  board.classList.remove('measuring');

  board.classList.add('settled');
  for (const tile of tiles) {
    tile.el.style.width = `${tile.natural}px`;
    tile.glyph.style.translate = `${tile.dx}px ${tile.dy}px`;
  }
  await wait(skipped ? 0 : MELT);

  skipEvents.forEach((type) => removeEventListener(type, skip));
  h1.textContent = text;
  reveal();
  h1.classList.remove('is-flipping');
}

// Fades in everything the head script hid.
function reveal() {
  root.classList.add('intro-reveal');
  root.classList.remove('intro-pending');
  setTimeout(() => root.classList.remove('intro-reveal'), REVEAL);
}

// For each non-space character of `text` as laid out in `el`:
// - spacing: the distance from its left edge to the next letter's left edge in the same word
//   (which includes kerning), or its own width for the last letter of a word;
// - spots: where it sits, relative to the top-left corner of `el`.
function measureFinal(el, text) {
  const node = [...el.childNodes].find((n) => n.nodeType === Node.TEXT_NODE && n.textContent.includes(text));
  const range = document.createRange();
  const box = (i) => {
    range.setStart(node, i);
    range.setEnd(node, i + 1);
    return range.getBoundingClientRect();
  };
  const start = node.textContent.indexOf(text);
  const origin = el.getBoundingClientRect();
  const spacing = [];
  const spots = [];
  for (let i = 0; i < text.length; i++) {
    if (text[i] === ' ') continue;
    const here = box(start + i);
    const next = i + 1 < text.length && text[i + 1] !== ' ' ? box(start + i + 1) : null;
    // Same line: measure to the next letter. Otherwise (end of word or a line wrap): own width.
    spacing.push(next && Math.abs(next.top - here.top) < 1 ? next.left - here.left : here.width);
    spots.push({ left: here.left - origin.left, top: here.top - origin.top });
  }
  return { spacing, spots };
}

// One quick turn of the flap.
function flip(glyph) {
  glyph.animate(
    [
      { transform: 'rotateX(-85deg)', opacity: 0.4 },
      { transform: 'rotateX(0deg)', opacity: 1 },
    ],
    { duration: 90, easing: 'cubic-bezier(.3,.7,.4,1)' },
  );
}

// A random choice, never the same letter twice in a row (it would look like it got stuck).
function pick(choices, current) {
  if (choices.length === 1) return choices[0];
  let c;
  do c = choices[Math.floor(Math.random() * choices.length)];
  while (c === current);
  return c;
}

// Returns a function giving a character's width, using a hidden probe in the headline's font.
function measurer(parent) {
  const probe = document.createElement('span');
  probe.style.cssText = 'position:absolute;visibility:hidden;white-space:pre';
  parent.append(probe);
  const cache = new Map();
  return (char) => {
    if (!cache.has(char)) {
      probe.textContent = char;
      cache.set(char, probe.getBoundingClientRect().width);
    }
    return cache.get(char);
  };
}

function wait(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}
