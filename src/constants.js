export const EXPENSE_CATEGORIES = [
  { value: 'food', label: 'Food & Dining', color: '#f97316', emoji: '🍔' },
  { value: 'transport', label: 'Transport', color: '#3b82f6', emoji: '🚗' },
  { value: 'housing', label: 'Housing & Rent', color: '#8b5cf6', emoji: '🏠' },
  { value: 'utilities', label: 'Utilities', color: '#06b6d4', emoji: '💡' },
  { value: 'health', label: 'Health & Medical', color: '#ef4444', emoji: '🏥' },
  { value: 'entertainment', label: 'Entertainment', color: '#ec4899', emoji: '🎬' },
  { value: 'shopping', label: 'Shopping', color: '#f59e0b', emoji: '🛍️' },
  { value: 'education', label: 'Education', color: '#10b981', emoji: '📚' },
  { value: 'travel', label: 'Travel', color: '#6366f1', emoji: '✈️' },
  { value: 'savings', label: 'Savings & Investments', color: '#14b8a6', emoji: '💰' },
  { value: 'personal', label: 'Personal Care', color: '#d946ef', emoji: '💆' },
  { value: 'other', label: 'Other', color: '#94a3b8', emoji: '📦' },
];

export const INCOME_CATEGORIES = [
  { value: 'salary', label: 'Salary', color: '#10b981', emoji: '💼' },
  { value: 'freelance', label: 'Freelance', color: '#3b82f6', emoji: '💻' },
  { value: 'business', label: 'Business', color: '#8b5cf6', emoji: '🏢' },
  { value: 'investment', label: 'Investment', color: '#f59e0b', emoji: '📈' },
  { value: 'rental', label: 'Rental Income', color: '#06b6d4', emoji: '🏘️' },
  { value: 'bonus', label: 'Bonus', color: '#ec4899', emoji: '🎁' },
  { value: 'other', label: 'Other', color: '#94a3b8', emoji: '💵' },
];

export function getCategoryInfo(value, type = 'expense') {
  const list = type === 'expense' ? EXPENSE_CATEGORIES : INCOME_CATEGORIES;
  return list.find((c) => c.value === value) || list[list.length - 1];
}
