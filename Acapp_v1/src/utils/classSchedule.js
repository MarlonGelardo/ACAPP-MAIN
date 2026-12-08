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

export function getScheduleForDay(schedule = '', dayIndex) {
  const value = String(schedule).trim();
  const matches = [...value.matchAll(DAY_NAME_PATTERN)];
  if (!matches.length) return `${WEEK_DAYS[dayIndex] || ''} ${value}`.trim();

  const target = matches.findIndex(match => DAY_INDEX_BY_NAME.get(match[0].toLowerCase()) === dayIndex);
  if (target < 0) return '';

  const current = matches[target];
  const next = matches[target + 1];
  const start = current.index;
  const end = next ? next.index : value.length;
  let segment = value.slice(start, end).trim().replace(/[\s/,;·|–—-]+$/, '').trim();

  // Schedules that list several days once and then give one shared time
  // (for example, "Mon / Thu · 1:00–3:00 PM") use the trailing time for each day.
  if (!/\d/.test(segment)) {
    const lastDay = matches[matches.length - 1];
    const sharedTime = value.slice(lastDay.index + lastDay[0].length).replace(/^\s*[/,;·|–—-]*\s*/, '').trim();
    if (/\d/.test(sharedTime)) segment = `${current[0]} ${sharedTime}`;
  }

  const timeMatches = [...segment.matchAll(/(\d{1,2})(?::(\d{2}))?\s*(AM|PM)?/gi)];
  if (timeMatches.length >= 2) {
    const startTime = {
      hour: Number(timeMatches[0][1]),
      minute: Number(timeMatches[0][2] || 0),
      period: timeMatches[0][3]?.toUpperCase() || '',
    };
    const endTime = {
      hour: Number(timeMatches[1][1]),
      minute: Number(timeMatches[1][2] || 0),
      period: timeMatches[1][3]?.toUpperCase() || '',
    };

    if (!startTime.period && endTime.period && startTime.hour <= 12) startTime.period = endTime.period;
    if (!endTime.period && startTime.period && endTime.hour <= 12) endTime.period = startTime.period;

    const formatTime = time => {
      let hour = time.hour;
      let period = time.period;
      if (!period) {
        period = hour >= 12 ? 'PM' : 'AM';
        hour %= 12;
      } else {
        hour %= 12;
      }
      if (hour === 0) hour = 12;
      return `${String(hour).padStart(2, '0')}:${String(time.minute).padStart(2, '0')} ${period}`;
    };

    return `${WEEK_DAYS[dayIndex]} ${formatTime(startTime)} - ${formatTime(endTime)}`;
  }

  const timeOnly = segment.replace(DAY_NAME_PATTERN, '').replace(/^[\s·,/-]+/, '').trim();
  return `${WEEK_DAYS[dayIndex]}${timeOnly ? ` ${timeOnly}` : ''}`;
}

export function getRoomForDay(room = '', schedule = '', dayIndex) {
  const value = String(room).trim();
  if (!value.includes('/')) return value;

  const rooms = value.split('/').map(item => item.trim()).filter(Boolean);
  const days = [...getScheduledDayIndexes(schedule)];
  if (rooms.length !== days.length) return value;

  const roomIndex = days.indexOf(dayIndex);
  return roomIndex >= 0 ? rooms[roomIndex] : value;
}
