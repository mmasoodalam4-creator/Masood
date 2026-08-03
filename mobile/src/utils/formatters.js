import { format, isToday, isYesterday } from 'date-fns';

export function formatDate(dateStr) {
  const d = new Date(dateStr + 'T00:00:00');
  if (isToday(d)) return 'Today';
  if (isYesterday(d)) return 'Yesterday';
  return format(d, 'MMM d, yyyy');
}

export function formatDateShort(dateStr) {
  return format(new Date(dateStr + 'T00:00:00'), 'MMM d');
}

export function formatMonthYear(dateStr) {
  return format(new Date(dateStr + 'T00:00:00'), 'MMMM yyyy');
}

export function groupByDate(transactions) {
  const groups = {};
  for (const t of transactions) {
    if (!groups[t.date]) groups[t.date] = [];
    groups[t.date].push(t);
  }
  return Object.entries(groups)
    .sort(([a], [b]) => new Date(b) - new Date(a))
    .map(([date, items]) => ({ date, items }));
}

export function currentMonthRange() {
  const now = new Date();
  const start = new Date(now.getFullYear(), now.getMonth(), 1).toISOString().split('T')[0];
  const end   = new Date(now.getFullYear(), now.getMonth() + 1, 0).toISOString().split('T')[0];
  return { start, end };
}

export function isInRange(dateStr, start, end) {
  return dateStr >= start && dateStr <= end;
}

export function uid() {
  return Date.now().toString(36) + Math.random().toString(36).slice(2);
}
