// Unlock at midnight Moscow time (UTC+3) using the device clock.
const CALENDAR_START = Object.freeze({year: 2026, month: 12, day: 29});
const msMskOffset = 3*60*60*1000;
const monthNames = ["января","февраля","марта","апреля","мая","июня","июля","августа","сентября","октября","ноября","декабря"];
// IDs 27–31 are stable internal identifiers, not displayed calendar dates.
const firstSlot = 27;
const lastSlot = 31;
const dateFor = slot => new Date(Date.UTC(CALENDAR_START.year,CALENDAR_START.month-1,CALENDAR_START.day+slot-firstSlot));
const dateNumber = slot => dateFor(slot).getUTCDate();
const dateMonth = slot => monthNames[dateFor(slot).getUTCMonth()];
const dateLabel = slot => dateNumber(slot)+" "+dateMonth(slot);
const periodStart = dateFor(firstSlot);
const periodEnd = dateFor(lastSlot);
const sameMonth = periodStart.getUTCFullYear()===periodEnd.getUTCFullYear() && periodStart.getUTCMonth()===periodEnd.getUTCMonth();
const calendarPeriodLabel = sameMonth ? dateNumber(firstSlot)+"–"+dateLabel(lastSlot) : dateLabel(firstSlot)+" – "+dateLabel(lastSlot);
const calendarYearLabel = periodStart.getUTCFullYear()===periodEnd.getUTCFullYear() ? String(periodStart.getUTCFullYear()) : periodStart.getUTCFullYear()+"–"+periodEnd.getUTCFullYear();
const calendarNow = () => Date.now();
