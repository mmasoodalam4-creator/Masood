export const CURRENCIES = [
  { code: 'USD', symbol: '$',   name: 'US Dollar',          flag: '🇺🇸' },
  { code: 'EUR', symbol: '€',   name: 'Euro',               flag: '🇪🇺' },
  { code: 'GBP', symbol: '£',   name: 'British Pound',      flag: '🇬🇧' },
  { code: 'INR', symbol: '₹',   name: 'Indian Rupee',       flag: '🇮🇳' },
  { code: 'PKR', symbol: '₨',   name: 'Pakistani Rupee',    flag: '🇵🇰' },
  { code: 'AED', symbol: 'د.إ', name: 'UAE Dirham',         flag: '🇦🇪' },
  { code: 'SAR', symbol: '﷼',   name: 'Saudi Riyal',        flag: '🇸🇦' },
  { code: 'CAD', symbol: 'C$',  name: 'Canadian Dollar',    flag: '🇨🇦' },
  { code: 'AUD', symbol: 'A$',  name: 'Australian Dollar',  flag: '🇦🇺' },
  { code: 'SGD', symbol: 'S$',  name: 'Singapore Dollar',   flag: '🇸🇬' },
  { code: 'JPY', symbol: '¥',   name: 'Japanese Yen',       flag: '🇯🇵' },
  { code: 'CNY', symbol: '¥',   name: 'Chinese Yuan',       flag: '🇨🇳' },
  { code: 'KRW', symbol: '₩',   name: 'South Korean Won',   flag: '🇰🇷' },
  { code: 'BRL', symbol: 'R$',  name: 'Brazilian Real',     flag: '🇧🇷' },
  { code: 'MXN', symbol: 'MX$', name: 'Mexican Peso',       flag: '🇲🇽' },
  { code: 'ZAR', symbol: 'R',   name: 'South African Rand', flag: '🇿🇦' },
  { code: 'NGN', symbol: '₦',   name: 'Nigerian Naira',     flag: '🇳🇬' },
  { code: 'EGP', symbol: 'E£',  name: 'Egyptian Pound',     flag: '🇪🇬' },
  { code: 'TRY', symbol: '₺',   name: 'Turkish Lira',       flag: '🇹🇷' },
  { code: 'IDR', symbol: 'Rp',  name: 'Indonesian Rupiah',  flag: '🇮🇩' },
  { code: 'MYR', symbol: 'RM',  name: 'Malaysian Ringgit',  flag: '🇲🇾' },
  { code: 'THB', symbol: '฿',   name: 'Thai Baht',          flag: '🇹🇭' },
  { code: 'PHP', symbol: '₱',   name: 'Philippine Peso',    flag: '🇵🇭' },
  { code: 'CHF', symbol: 'CHF', name: 'Swiss Franc',        flag: '🇨🇭' },
  { code: 'SEK', symbol: 'kr',  name: 'Swedish Krona',      flag: '🇸🇪' },
  { code: 'NZD', symbol: 'NZ$', name: 'New Zealand Dollar', flag: '🇳🇿' },
  { code: 'HKD', symbol: 'HK$', name: 'Hong Kong Dollar',   flag: '🇭🇰' },
  { code: 'NOK', symbol: 'kr',  name: 'Norwegian Krone',    flag: '🇳🇴' },
  { code: 'DKK', symbol: 'kr',  name: 'Danish Krone',       flag: '🇩🇰' },
  { code: 'PLN', symbol: 'zł',  name: 'Polish Zloty',       flag: '🇵🇱' },
];

export function getCurrencySymbol(code) {
  return CURRENCIES.find(c => c.code === code)?.symbol || code;
}

export function formatAmount(amount, currencyCode = 'USD') {
  const c = CURRENCIES.find(c => c.code === currencyCode) || CURRENCIES[0];
  const abs = Math.abs(amount).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  return `${c.symbol}${abs}`;
}
