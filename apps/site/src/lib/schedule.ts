import type { MeetingSchedule } from '@handmake/core';

import { uiStrings } from './i18n';

// 2024-01-01 was a Monday: a fixed reference to get localized weekday names.
const weekdayIndex = {
  monday: 1,
  tuesday: 2,
  wednesday: 3,
  thursday: 4,
  friday: 5,
  saturday: 6,
  sunday: 7,
} as const;

/**
 * "Jeden Dienstag und Donnerstag, 14:00 Uhr" / "Щотижня, вівторок і четвер, о 14:00".
 * Days are listed Monday first, whatever order the config gives (T84).
 */
export function formatMeeting(schedule: MeetingSchedule, lang: string): string {
  const ui = uiStrings(lang);
  const names = [...schedule.weekdays]
    .sort((a, b) => weekdayIndex[a] - weekdayIndex[b])
    .map((weekday) =>
      new Intl.DateTimeFormat(lang, { weekday: 'long', timeZone: 'UTC' }).format(
        new Date(Date.UTC(2024, 0, weekdayIndex[weekday])),
      ),
    );
  const days = new Intl.ListFormat(lang, { type: 'conjunction' }).format(names);
  return `${ui.every(days)}, ${ui.oClock(schedule.time)}`;
}
