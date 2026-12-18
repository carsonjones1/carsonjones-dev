// The projects with a case study, newest first, each with how long it takes to read.
import { getCollection } from 'astro:content';
import { timeline } from './timeline.js';
import { readTime } from './read-time.js';

export async function caseStudies() {
  const written = await getCollection('work');
  return timeline
    .filter((entry) => entry.study)
    .map((entry) => {
      const body = written.find((item) => item.id === entry.id)?.body;
      return { ...entry, minutes: readTime(body) };
    });
}
