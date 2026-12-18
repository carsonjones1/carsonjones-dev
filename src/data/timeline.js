// The timeline as the pages should show it. timeline.json comes from Notion and still has
// [bracketed] prompts in it; those are removed here, so a field stays hidden until you fill it in.
import raw from './timeline.json';

// Which entries have a case study, going by the files in src/content/work.
const studies = Object.keys(import.meta.glob('../content/work/*.md')).map((path) => path.split('/').pop().slice(0, -3));

const clean = (text = '') => {
  // [words](address) is a link, so only brackets with no address after them are removed.
  const left = text.replace(/\[[^\]]*\](?!\()/g, '').trim();
  return left.length > 1 ? left : ''; // a single stray letter counts as unfilled
};

// Splits text into plain pieces and links, so pages can make the links clickable.
const withLinks = (text) => {
  const parts = [];
  let end = 0;
  for (const match of text.matchAll(/\[([^\]]+)\]\((https?:\/\/[^\s)]+)\)/g)) {
    parts.push({ text: text.slice(end, match.index) }, { text: match[1], href: match[2] });
    end = match.index + match[0].length;
  }
  parts.push({ text: text.slice(end) });
  return parts;
};

// Newest first, by start date (timeline.json is saved oldest first).
export const timeline = [...raw].reverse().map((entry) => {
  const details = [
    { label: 'What was missing', text: clean(entry.missing) },
    { label: 'What I built', text: clean(entry.built) },
    { label: "What I'd do differently", text: clean(entry.differently) },
  ]
    .filter((detail) => detail.text)
    .map((detail) => ({ ...detail, parts: withLinks(detail.text) }));
  const study = studies.includes(entry.id) ? `/work/${entry.id}/` : '';
  return { ...entry, year: clean(entry.year), details, study };
});
