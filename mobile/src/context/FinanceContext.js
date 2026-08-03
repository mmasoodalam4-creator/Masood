import React, { createContext, useContext, useState, useEffect, useCallback, useMemo } from 'react';
import { loadData, saveData } from '../utils/storage';
import { DEFAULT_EXPENSE_CATEGORIES, DEFAULT_INCOME_CATEGORIES } from '../constants/categories';
import { currentMonthRange, isInRange, uid } from '../utils/formatters';

const Ctx = createContext(null);

const DEFAULT_ACCOUNTS = [
  { id: 'acc_1', name: 'Checking',   type: 'checking', icon: '🏦', color: '#3B82F6', balance: 0, includeInNet: true },
  { id: 'acc_2', name: 'Savings',    type: 'savings',  icon: '💰', color: '#10B981', balance: 0, includeInNet: true },
  { id: 'acc_3', name: 'Cash',       type: 'cash',     icon: '💵', color: '#F59E0B', balance: 0, includeInNet: true },
];

const INIT = {
  transactions: [],
  accounts: DEFAULT_ACCOUNTS,
  budgets: [],
  goals: [],
  expenseCategories: DEFAULT_EXPENSE_CATEGORIES,
  incomeCategories: DEFAULT_INCOME_CATEGORIES,
};

export function FinanceProvider({ children }) {
  const [data, setData] = useState(INIT);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    loadData().then(saved => {
      if (saved) setData(p => ({
        ...INIT, ...saved,
        expenseCategories: saved.expenseCategories?.length ? saved.expenseCategories : INIT.expenseCategories,
        incomeCategories:  saved.incomeCategories?.length  ? saved.incomeCategories  : INIT.incomeCategories,
        accounts:          saved.accounts?.length           ? saved.accounts           : INIT.accounts,
      }));
      setReady(true);
    });
  }, []);

  useEffect(() => { if (ready) saveData(data); }, [data, ready]);

  // Transactions
  const addTransaction = useCallback(tx => {
    const t = { ...tx, id: uid(), createdAt: new Date().toISOString() };
    setData(p => ({ ...p, transactions: [t, ...p.transactions] }));
    return t;
  }, []);

  const updateTransaction = useCallback((id, updates) =>
    setData(p => ({ ...p, transactions: p.transactions.map(t => t.id === id ? { ...t, ...updates } : t) })), []);

  const deleteTransaction = useCallback(id =>
    setData(p => ({ ...p, transactions: p.transactions.filter(t => t.id !== id) })), []);

  const importTransactions = useCallback(list => {
    const items = list.map(tx => ({ ...tx, id: uid(), createdAt: new Date().toISOString(), source: 'sms' }));
    setData(p => ({ ...p, transactions: [...items, ...p.transactions] }));
    return items.length;
  }, []);

  // Accounts
  const addAccount    = useCallback(a => setData(p => ({ ...p, accounts: [...p.accounts, { ...a, id: uid() }] })), []);
  const updateAccount = useCallback((id, u) => setData(p => ({ ...p, accounts: p.accounts.map(a => a.id === id ? { ...a, ...u } : a) })), []);
  const deleteAccount = useCallback(id => setData(p => ({ ...p, accounts: p.accounts.filter(a => a.id !== id) })), []);

  // Budgets
  const addBudget    = useCallback(b => setData(p => ({ ...p, budgets: [...p.budgets, { ...b, id: uid() }] })), []);
  const updateBudget = useCallback((id, u) => setData(p => ({ ...p, budgets: p.budgets.map(b => b.id === id ? { ...b, ...u } : b) })), []);
  const deleteBudget = useCallback(id => setData(p => ({ ...p, budgets: p.budgets.filter(b => b.id !== id) })), []);

  // Goals
  const addGoal    = useCallback(g => setData(p => ({ ...p, goals: [...p.goals, { ...g, id: uid(), createdAt: new Date().toISOString() }] })), []);
  const updateGoal = useCallback((id, u) => setData(p => ({ ...p, goals: p.goals.map(g => g.id === id ? { ...g, ...u } : g) })), []);
  const deleteGoal = useCallback(id => setData(p => ({ ...p, goals: p.goals.filter(g => g.id !== id) })), []);

  // Categories
  const addCategory    = useCallback((cat, type) => { const key = type === 'income' ? 'incomeCategories' : 'expenseCategories'; setData(p => ({ ...p, [key]: [...p[key], { ...cat, id: uid() }] })); }, []);
  const updateCategory = useCallback((id, type, u) => { const key = type === 'income' ? 'incomeCategories' : 'expenseCategories'; setData(p => ({ ...p, [key]: p[key].map(c => c.id === id ? { ...c, ...u } : c) })); }, []);
  const deleteCategory = useCallback((id, type) => { const key = type === 'income' ? 'incomeCategories' : 'expenseCategories'; setData(p => ({ ...p, [key]: p[key].filter(c => c.id !== id) })); }, []);

  const { start: monthStart, end: monthEnd } = currentMonthRange();

  const monthlyTx = useMemo(() =>
    data.transactions.filter(t => isInRange(t.date, monthStart, monthEnd)),
    [data.transactions, monthStart, monthEnd]);

  const monthlyExpenses = useMemo(() =>
    monthlyTx.filter(t => t.type === 'expense').reduce((s, t) => s + t.amount, 0), [monthlyTx]);

  const monthlyIncome = useMemo(() =>
    monthlyTx.filter(t => t.type === 'income').reduce((s, t) => s + t.amount, 0), [monthlyTx]);

  const netWorth = useMemo(() =>
    data.accounts.filter(a => a.includeInNet).reduce((s, a) => s + (a.balance || 0), 0),
    [data.accounts]);

  const value = {
    ...data,
    ready, monthStart, monthEnd,
    monthlyTx, monthlyExpenses, monthlyIncome, netWorth,
    addTransaction, updateTransaction, deleteTransaction, importTransactions,
    addAccount, updateAccount, deleteAccount,
    addBudget, updateBudget, deleteBudget,
    addGoal, updateGoal, deleteGoal,
    addCategory, updateCategory, deleteCategory,
  };

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export const useFinance = () => useContext(Ctx);
