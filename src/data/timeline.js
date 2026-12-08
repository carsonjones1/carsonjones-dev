// The timeline as the pages should show it. timeline.json comes from Notion and still has
// [bracketed] prompts in it; those are removed here, so a field stays hidden until you fill it in.
import raw from './timeline.json';

const clean = (text = '') => {
  const left = text.replace(/\[[^\]]*\]/g, '').trim();
  return left.length > 1 ? left : ''; // a single stray letter counts as unfilled
};

export const timeline = raw.map((entry) => {
  const details = [
    { label: 'What was missing', text: clean(entry.missing) },
    { label: 'What I built', text: clean(entry.built) },
    { label: "What I'd do differently", text: clean(entry.differently) },
  ].filter((detail) => detail.text);
  return { ...entry, year: clean(entry.year), details };
});
