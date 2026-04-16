import { useMemo, useState } from 'react';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  LineChart, Line, Legend,
} from 'recharts';
import { EXPENSE_CATEGORIES, INCOME_CATEGORIES, getCategoryInfo } from '../constants';
import { format, subMonths, startOfMonth, endOfMonth, parseISO, isWithinInterval, getYear, getMonth } from 'date-fns';

const MONTHS = 12;

export default function Reports({ finance }) {
  const { transactions, expenses, incomes } = finance;
  const [view, setView] = useState('monthly');

  const monthly = useMemo(() => {
    const data = [];
    for (let i = MONTHS - 1; i >= 0; i--) {
      const d = subMonths(new Date(), i);
      data.push({
        label: format(d, 'MMM yy'),
        start: startOfMonth(d),
        end: endOfMonth(d),
        income: 0,
        expense: 0,
      });
    }
    transactions.forEach((t) => {
      const date = parseISO(t.date);
      data.forEach((m) => {
        if (isWithinInterval(date, { start: m.start, end: m.end })) {
          if (t.type === 'income') m.income += t.amount;
          else m.expense += t.amount;
        }
      });
    });
    return data.map(({ label, income, expense }) => ({
      label,
      income: parseFloat(income.toFixed(2)),
      expense: parseFloat(expense.toFixed(2)),
      net: parseFloat((income - expense).toFixed(2)),
    }));
  }, [transactions]);

  const categoryBreakdown = useMemo(() => {
    const map = {};
    expenses.forEach((t) => {
      map[t.category] = (map[t.category] || 0) + t.amount;
    });
    return EXPENSE_CATEGORIES.filter((c) => map[c.value]).map((c) => ({
      name: c.label,
      amount: parseFloat(map[c.value].toFixed(2)),
      color: c.color,
      emoji: c.emoji,
    })).sort((a, b) => b.amount - a.amount);
  }, [expenses]);

  const incomeByCategory = useMemo(() => {
    const map = {};
    incomes.forEach((t) => {
      map[t.category] = (map[t.category] || 0) + t.amount;
    });
    return INCOME_CATEGORIES.filter((c) => map[c.value]).map((c) => ({
      name: c.label,
      amount: parseFloat(map[c.value].toFixed(2)),
      color: c.color,
      emoji: c.emoji,
    })).sort((a, b) => b.amount - a.amount);
  }, [incomes]);

  const topExpenses = [...expenses]
    .sort((a, b) => b.amount - a.amount)
    .slice(0, 5);

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-bold text-slate-800">Reports & Analytics</h2>
        <p className="text-sm text-slate-500">Understand your financial patterns</p>
      </div>

      {/* Monthly bar chart */}
      <div className="bg-white rounded-2xl p-5 shadow-sm border border-slate-100">
        <div className="flex items-center justify-between mb-4">
          <h3 className="font-semibold text-slate-700">12-Month Overview</h3>
          <div className="flex rounded-lg border border-slate-200 overflow-hidden text-xs">
            {['monthly', 'net'].map((v) => (
              <button
                key={v}
                onClick={() => setView(v)}
                className={`px-3 py-1.5 capitalize ${view === v ? 'bg-violet-600 text-white' : 'bg-white text-slate-600 hover:bg-slate-50'}`}
              >
                {v === 'monthly' ? 'Income/Expense' : 'Net Savings'}
              </button>
            ))}
          </div>
        </div>
        <ResponsiveContainer width="100%" height={250}>
          {view === 'monthly' ? (
            <BarChart data={monthly} margin={{ top: 5, right: 5, bottom: 0, left: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
              <XAxis dataKey="label" tick={{ fontSize: 11 }} />
              <YAxis tick={{ fontSize: 11 }} tickFormatter={(v) => `$${v}`} width={60} />
              <Tooltip formatter={(v) => `$${v}`} />
              <Legend iconSize={10} wrapperStyle={{ fontSize: 11 }} />
              <Bar dataKey="income" fill="#10b981" name="Income" radius={[3, 3, 0, 0]} />
              <Bar dataKey="expense" fill="#ef4444" name="Expenses" radius={[3, 3, 0, 0]} />
            </BarChart>
          ) : (
            <LineChart data={monthly} margin={{ top: 5, right: 5, bottom: 0, left: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
              <XAxis dataKey="label" tick={{ fontSize: 11 }} />
              <YAxis tick={{ fontSize: 11 }} tickFormatter={(v) => `$${v}`} width={60} />
              <Tooltip formatter={(v) => `$${v}`} />
              <Line type="monotone" dataKey="net" stroke="#6366f1" strokeWidth={2} name="Net Savings" dot={{ r: 3 }} />
            </LineChart>
          )}
        </ResponsiveContainer>
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        {/* Expense categories */}
        <div className="bg-white rounded-2xl p-5 shadow-sm border border-slate-100">
          <h3 className="font-semibold text-slate-700 mb-4">Expenses by Category</h3>
          {categoryBreakdown.length === 0 ? (
            <p className="text-sm text-slate-400 text-center py-6">No data</p>
          ) : (
            <div className="space-y-3">
              {categoryBreakdown.map((c) => {
                const pct = expenses.length > 0
                  ? ((c.amount / expenses.reduce((s, t) => s + t.amount, 0)) * 100).toFixed(0)
                  : 0;
                return (
                  <div key={c.name}>
                    <div className="flex justify-between text-sm mb-1">
                      <span>{c.emoji} {c.name}</span>
                      <span className="font-medium">${c.amount.toFixed(2)} <span className="text-slate-400">({pct}%)</span></span>
                    </div>
                    <div className="w-full bg-slate-100 rounded-full h-2">
                      <div className="h-2 rounded-full" style={{ width: `${pct}%`, backgroundColor: c.color }} />
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Income by category */}
        <div className="bg-white rounded-2xl p-5 shadow-sm border border-slate-100">
          <h3 className="font-semibold text-slate-700 mb-4">Income by Source</h3>
          {incomeByCategory.length === 0 ? (
            <p className="text-sm text-slate-400 text-center py-6">No data</p>
          ) : (
            <div className="space-y-3">
              {incomeByCategory.map((c) => {
                const pct = incomes.length > 0
                  ? ((c.amount / incomes.reduce((s, t) => s + t.amount, 0)) * 100).toFixed(0)
                  : 0;
                return (
                  <div key={c.name}>
                    <div className="flex justify-between text-sm mb-1">
                      <span>{c.emoji} {c.name}</span>
                      <span className="font-medium">${c.amount.toFixed(2)} <span className="text-slate-400">({pct}%)</span></span>
                    </div>
                    <div className="w-full bg-slate-100 rounded-full h-2">
                      <div className="h-2 rounded-full" style={{ width: `${pct}%`, backgroundColor: c.color }} />
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* Top Expenses */}
      <div className="bg-white rounded-2xl p-5 shadow-sm border border-slate-100">
        <h3 className="font-semibold text-slate-700 mb-4">Top 5 Largest Expenses</h3>
        {topExpenses.length === 0 ? (
          <p className="text-sm text-slate-400 text-center py-4">No expenses yet</p>
        ) : (
          <div className="space-y-3">
            {topExpenses.map((t, i) => {
              const cat = getCategoryInfo(t.category, 'expense');
              return (
                <div key={t.id} className="flex items-center gap-3">
                  <span className="text-slate-400 text-sm w-5">{i + 1}.</span>
                  <span className="text-xl">{cat.emoji}</span>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-slate-700 truncate">{t.description}</p>
                    <p className="text-xs text-slate-400">{cat.label} · {t.date}</p>
                  </div>
                  <span className="text-red-500 font-semibold text-sm">${t.amount.toFixed(2)}</span>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
