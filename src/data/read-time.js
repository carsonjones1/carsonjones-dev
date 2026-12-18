// Minutes to read a case study, worked out from its text.
const WORDS_PER_MINUTE = 220; // a relaxed pace for on-screen reading
const SECONDS_PER_IMAGE = 12; // long enough to look over a screenshot or diagram

export function readTime(markdown = '') {
  const images = markdown.match(/!\[[^\]]*\]\([^)]*\)|<img\b[^>]*>/gi)?.length ?? 0;
  const text = markdown
    .replace(/!\[[^\]]*\]\([^)]*\)/g, ' ') // pictures, counted above
    .replace(/\[([^\]]*)\]\([^)]*\)/g, '$1') // links: the words count, the address doesn't
    .replace(/<[^>]+>/g, ' '); // HTML tags
  // Only pieces with a letter or number are words, so list dashes and # marks don't count.
  const words = text.split(/\s+/).filter((word) => /[\p{L}\p{N}]/u.test(word)).length;
  return Math.max(1, Math.round(words / WORDS_PER_MINUTE + (images * SECONDS_PER_IMAGE) / 60));
}
