// Your experiences. experiences.json is written by `python sync_notion.py` from the Experiences
// database in Notion, so edit them there.
import sections from './experiences.json';

export { sections };
export const experiences = sections.flatMap((section) => section.items);
