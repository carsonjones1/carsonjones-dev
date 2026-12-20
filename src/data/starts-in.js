// Something that hasn't begun yet reads "Starts in January 2027" in place of its date range.
// Used when the site is built and again in the visitor's browser, so it changes over on the
// day without the site needing to be published again.
const MONTHS = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
];

// start is 'YYYY-MM-DD' from Notion (or empty); dates is the usual wording.
export function shownDates(dates, start, today = new Date()) {
  if (!start) return dates;
  const [year, month, day] = start.slice(0, 10).split('-').map(Number);
  const begins = new Date(year, month - 1, day);
  return begins > today ? `Starts in ${MONTHS[month - 1]} ${year}` : dates;
}
