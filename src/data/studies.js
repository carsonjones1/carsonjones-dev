// The projects with a case study, newest first, each with how long it takes to read.
import { getCollection } from 'astro:content';
import { timeline } from './timeline.js';

export async function caseStudies() {
  const written = await getCollection('work');
  return timeline
    .filter((entry) => entry.study)
    .map((entry) => {
      const words = written.find((item) => item.id === entry.id)?.body?.split(/\s+/).filter(Boolean).length ?? 0;
      // "Read time" from Notion wins; otherwise about 220 words a minute.
      const minutes = entry.readTime || Math.max(1, Math.round(words / 220));
      return { ...entry, minutes };
    });
}
