export const WEEK_DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];

const DAY_INDEX_BY_NAME = new Map([
  ['monday', 0], ['mon', 0],
  ['tuesday', 1], ['tue', 1], ['tues', 1],
  ['wednesday', 2], ['wed', 2],
  ['thursday', 3], ['thu', 3], ['thur', 3], ['thurs', 3],
  ['friday', 4], ['fri', 4],
  ['saturday', 5], ['sat', 5],
  ['sunday', 6], ['sun', 6],
]);
const DAY_NAME_PATTERN = /\b(Monday|Mon|Tuesday|Tues|Tue|Wednesday|Wed|Thursday|Thurs|Thur|Thu|Friday|Fri|Saturday|Sat|Sunday|Sun)\b/gi;

export function getScheduledDayIndexes(schedule = '') {
  const value = String(schedule);
  const matches = [...value.matchAll(DAY_NAME_PATTERN)];
  const scheduledDays = new Set();

  matches.forEach((match, index) => {
    const currentDay = DAY_INDEX_BY_NAME.get(match[0].toLowerCase());
    scheduledDays.add(currentDay);

    const nextMatch = matches[index + 1];
    if (!nextMatch) return;

    const gap = value.slice(match.index + match[0].length, nextMatch.index);
    if (!/^\s*(?:-|to)\s*$/i.test(gap)) return;

    const nextDay = DAY_INDEX_BY_NAME.get(nextMatch[0].toLowerCase());
    let day = currentDay;
    while (day !== nextDay) {
      day = (day + 1) % WEEK_DAYS.length;
      scheduledDays.add(day);
    }
  });

  return scheduledDays;
}
