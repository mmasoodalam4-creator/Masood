export const DEFAULT_EXPENSE_CATEGORIES = [
  { id: 'food',          name: 'Food & Dining',   icon: '🍔', color: '#F97316' },
  { id: 'groceries',     name: 'Groceries',        icon: '🛒', color: '#84CC16' },
  { id: 'transport',     name: 'Transport',         icon: '🚗', color: '#3B82F6' },
  { id: 'housing',       name: 'Housing & Rent',    icon: '🏠', color: '#8B5CF6' },
  { id: 'utilities',     name: 'Utilities',         icon: '💡', color: '#06B6D4' },
  { id: 'health',        name: 'Health',            icon: '🏥', color: '#EF4444' },
  { id: 'entertainment', name: 'Entertainment',     icon: '🎬', color: '#EC4899' },
  { id: 'shopping',      name: 'Shopping',          icon: '🛍️', color: '#F59E0B' },
  { id: 'education',     name: 'Education',         icon: '📚', color: '#10B981' },
  { id: 'travel',        name: 'Travel',            icon: '✈️', color: '#6366F1' },
  { id: 'subscriptions', name: 'Subscriptions',     icon: '📱', color: '#7C3AED' },
  { id: 'insurance',     name: 'Insurance',         icon: '🛡️', color: '#64748B' },
  { id: 'personal',      name: 'Personal Care',     icon: '💆', color: '#D946EF' },
  { id: 'gifts',         name: 'Gifts',             icon: '🎁', color: '#FB7185' },
  { id: 'pets',          name: 'Pets',              icon: '🐾', color: '#A78BFA' },
  { id: 'other_expense', name: 'Other',             icon: '📦', color: '#94A3B8' },
];

export const DEFAULT_INCOME_CATEGORIES = [
  { id: 'salary',       name: 'Salary',      icon: '💼', color: '#10B981' },
  { id: 'freelance',    name: 'Freelance',   icon: '💻', color: '#3B82F6' },
  { id: 'business',     name: 'Business',    icon: '🏢', color: '#8B5CF6' },
  { id: 'investment',   name: 'Investments', icon: '📈', color: '#F59E0B' },
  { id: 'rental',       name: 'Rental',      icon: '🏘️', color: '#06B6D4' },
  { id: 'bonus',        name: 'Bonus',       icon: '🎁', color: '#EC4899' },
  { id: 'refund',       name: 'Refund',      icon: '↩️', color: '#84CC16' },
  { id: 'other_income', name: 'Other',       icon: '💵', color: '#94A3B8' },
];

export const CATEGORY_ICONS = [
  '🍔','🍕','☕','🍜','🛒','🚗','🚌','✈️','🏠','💡','💧','🏥','💊','🎬','🎮',
  '📚','🛍️','👗','💄','💰','📱','💻','🎵','⚽','🏋️','🌴','🐾','🎁','🛡️',
  '💼','📈','🏢','🏘️','💵','💳','🎓','🔧','🌱','♻️','📦','⭐','🔑','🏦','🎪',
];

export const CATEGORY_COLORS = [
  '#F97316','#EF4444','#EC4899','#D946EF','#8B5CF6','#6366F1','#3B82F6',
  '#06B6D4','#14B8A6','#10B981','#84CC16','#F59E0B','#64748B','#94A3B8',
  '#7C3AED','#2563EB','#059669','#DC2626','#A78BFA','#FB7185',
];

export function getCategoryById(id, categories) {
  return (Array.isArray(categories) && categories.find(c => c.id === id))
    || { name: 'Other', icon: '📦', color: '#94A3B8' };
}

export const SMS_CATEGORY_HINTS = {
  food:          ['restaurant','cafe','pizza','burger','kfc','mcdonalds','subway','starbucks','dunkin','zomato','swiggy','doordash','ubereats','grubhub','dominos','diner'],
  groceries:     ['grocery','supermarket','walmart','target','costco','kroger','whole foods','trader joe','safeway','aldi','lidl','blinkit','zepto'],
  transport:     ['uber','lyft','taxi','fuel','petrol','gas station','parking','metro','bus','train','ola','rapido','irctc','toll'],
  shopping:      ['amazon','flipkart','myntra','ebay','shopify','h&m','zara','nike','apple store','best buy','noon','ajio'],
  health:        ['pharmacy','hospital','clinic','medical','cvs','walgreens','doctor','dental','optician','apollo','medplus'],
  entertainment: ['netflix','spotify','prime','hulu','disney','youtube','cinema','theatre','gaming','steam','xbox'],
  utilities:     ['electricity','water bill','gas bill','internet','airtel','jio','vodafone','att','verizon','t-mobile','du telecom','etisalat'],
  travel:        ['hotel','airbnb','booking.com','makemytrip','indigo','spicejet','emirates','united airlines','marriott'],
  subscriptions: ['subscription','monthly plan','annual plan','premium','pro plan','membership'],
};
