import { SMS_CATEGORY_HINTS } from '../constants/categories';

const AMOUNT_PATTERNS = [
  /(?:rs\.?|inr|₹)\s*([0-9,]+(?:\.[0-9]{1,2})?)/i,
  /(?:\$|usd)\s*([0-9,]+(?:\.[0-9]{1,2})?)/i,
  /(?:£|gbp)\s*([0-9,]+(?:\.[0-9]{1,2})?)/i,
  /(?:€|eur)\s*([0-9,]+(?:\.[0-9]{1,2})?)/i,
  /(?:aed|sar|pkr|egp|ngn|zar|try|myr|thb|php|idr|cad|aud|sgd)\s*([0-9,]+(?:\.[0-9]{1,2})?)/i,
  /([0-9,]+(?:\.[0-9]{1,2})?)\s*(?:rs\.?|inr|usd|gbp|eur|aed|sar)/i,
  /(?:amount|amt|debited|credited|paid|spend|spent|charged)[\s:]+(?:[a-z$£€₹₨]*\s*)?([0-9,]+(?:\.[0-9]{1,2})?)/i,
  /([0-9,]+\.[0-9]{2})/,
];

const BALANCE_PATTERNS = [
  /(?:avl\.?\s*bal\.?|available\s+balance|bal\.?|balance)\s*(?:is\s*)?(?:[a-z$£€₹₨]*\s*)?([0-9,]+(?:\.[0-9]{1,2})?)/i,
  /(?:total\s+balance|a\/c\s+bal|account\s+balance)\s*[:\-]?\s*(?:[a-z$£€₹₨]*\s*)?([0-9,]+(?:\.[0-9]{1,2})?)/i,
];

const MERCHANT_PATTERNS = [
  /(?:at|to|merchant|payee|paid\s+to|sent\s+to)\s+([A-Z][A-Za-z0-9 &'./-]{2,35})/,
  /(?:purchase\s+at|spent\s+at|payment\s+to)\s+([A-Z][A-Za-z0-9 &'./-]{2,35})/i,
];

const DATE_PATTERNS = [
  /(\d{1,2}[-\/]\d{1,2}[-\/]\d{2,4})/,
  /(\d{1,2}\s+(?:jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)\s+\d{2,4})/i,
];

const REF_PATTERN = /(?:ref\.?\s*(?:no\.?)?|txn\.?\s*(?:id|no)?|utr|rrn)\s*[:\-]?\s*([A-Z0-9]{6,20})/i;

function cleanNum(s) { return parseFloat(s.replace(/,/g, '')); }

function detectType(msg) {
  const lo = msg.toLowerCase();
  const creditWords = ['credited','credit','received','deposited','refund','cashback','salary','transfer received'];
  const debitWords  = ['debited','debit','charged','paid','spent','withdrawn','purchase','payment done','sent'];
  for (const w of creditWords) if (lo.includes(w)) return 'income';
  for (const w of debitWords)  if (lo.includes(w)) return 'expense';
  if (/\bto\b/.test(lo)) return 'expense';
  return 'expense';
}

function guessCategory(msg) {
  const lo = msg.toLowerCase();
  for (const [catId, kws] of Object.entries(SMS_CATEGORY_HINTS))
    for (const kw of kws) if (lo.includes(kw)) return catId;
  return null;
}

function extractMerchant(msg) {
  for (const pat of MERCHANT_PATTERNS) {
    const m = msg.match(pat);
    if (m) return m[1].trim();
  }
  const caps = msg.match(/\b[A-Z][A-Z0-9]{2,}\b/g);
  if (caps) {
    const skip = ['INR','USD','EUR','GBP','AED','SAR','PKR','OTP','ATM','UPI','NEFT','RTGS','IMPS','SMS','REF','UTR','RRN','HDFC','ICICI','SBI','AXIS','CITI'];
    const filtered = caps.filter(w => !skip.includes(w));
    if (filtered.length) return filtered[0];
  }
  return null;
}

function extractDate(msg) {
  for (const pat of DATE_PATTERNS) {
    const m = msg.match(pat);
    if (m) { try { const d = new Date(m[1]); if (!isNaN(d)) return d.toISOString().split('T')[0]; } catch {} }
  }
  return new Date().toISOString().split('T')[0];
}

export function parseBankSMS(message) {
  if (!message || message.trim().length < 10) return null;
  let amount = null;
  for (const pat of AMOUNT_PATTERNS) {
    const m = message.match(pat);
    if (m) { const v = cleanNum(m[1]); if (v > 0 && v < 100_000_000) { amount = v; break; } }
  }
  if (!amount) return null;

  let balance = null;
  for (const pat of BALANCE_PATTERNS) {
    const m = message.match(pat);
    if (m) { const v = cleanNum(m[1]); if (v >= 0) { balance = v; break; } }
  }

  const type     = detectType(message);
  const merchant = extractMerchant(message);
  const category = guessCategory(message) || (type === 'income' ? 'other_income' : 'other_expense');
  const date     = extractDate(message);
  const refMatch = message.match(REF_PATTERN);

  return {
    amount, type, category,
    description: merchant || (type === 'income' ? 'Bank Credit' : 'Bank Debit'),
    date,
    note:    refMatch ? `Ref: ${refMatch[1]}` : '',
    balance,
    rawMessage: message,
    confidence: merchant ? 'high' : 'medium',
  };
}

export function parseBulkSMS(text) {
  const msgs = text.split(/\n{2,}|---+|={3,}/);
  return msgs
    .map(m => parseBankSMS(m.trim()))
    .filter(Boolean);
}

export const SAMPLE_SMS = [
  'Dear Customer, INR 1,500.00 has been debited from A/C XXXX1234 on 15-Apr-2026 for UPI payment to AMAZON. Avl Bal: INR 45,230.50',
  'Your A/c XX9876 is credited with USD 3,500.00 on 16-Apr-2026. Available Balance: USD 12,450.00. Salary Credit.',
  'Alert: Rs.850.00 spent on Swiggy via HDFC Card XX4321 on 16-Apr-26. Total Avl Limit: Rs.45,000',
  'AED 250.00 debited from your account for CARREFOUR on 17-Apr-2026. Balance: AED 8,340.00',
];
