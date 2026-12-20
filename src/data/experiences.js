// Your experiences. experiences.json is written by `python sync_notion.py` from the Experiences
// database in Notion, so edit them there.
import data from './experiences.json';

// The order of the sections on the page, and the heading each Notion "Section" is shown under.
const headings = {
  Education: 'Education',
  'Work experience': 'Professional experience',
  Leadership: 'Leadership and extracurricular experience',
};
const order = Object.keys(headings);
const position = (title) => (order.includes(title) ? order.indexOf(title) : order.length);

export const sections = [...data]
  .sort((a, b) => position(a.title) - position(b.title))
  .map((section) => ({ ...section, title: headings[section.title] ?? section.title }));
export const experiences = sections.flatMap((section) => section.items);
