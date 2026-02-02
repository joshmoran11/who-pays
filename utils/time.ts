
/**
 * Global Time Utilities for Who Pays (UTC Focused)
 */

export const getNowUtc = () => new Date();

export const getIsoDateUtc = (date: Date = getNowUtc()) => date.toISOString();

export const getUtcDayString = (date: Date = getNowUtc()) => {
  return date.toISOString().split('T')[0]; // YYYY-MM-DD
};

export const formatShortDate = (isoString: string) => {
  const date = new Date(isoString);
  return date.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    timeZone: 'UTC'
  }).toUpperCase();
};

export const formatLongDateUtc = (isoString: string) => {
  const date = new Date(isoString);
  const options: Intl.DateTimeFormatOptions = {
    month: 'long',
    day: 'numeric',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    timeZone: 'UTC',
    timeZoneName: 'short'
  };
  return date.toLocaleTimeString('en-US', options);
};

export const getNextMonthFirstUtc = () => {
  const now = getNowUtc();
  const nextMonth = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth() + 1, 1, 0, 0, 0));
  return nextMonth.toISOString();
};

export const getCountdown = (targetIso: string) => {
  const now = getNowUtc().getTime();
  const target = new Date(targetIso).getTime();
  const diff = Math.max(0, target - now);

  const d = Math.floor(diff / (1000 * 60 * 60 * 24));
  const h = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
  const m = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
  const s = Math.floor((diff % (1000 * 60)) / 1000);

  return { d, h, m, s, totalMs: diff };
};

export const isConsecutiveDay = (lastDay: string, currentDay: string) => {
  const last = new Date(lastDay).getTime();
  const current = new Date(currentDay).getTime();
  const oneDayMs = 24 * 60 * 60 * 1000;
  return (current - last) === oneDayMs;
};
