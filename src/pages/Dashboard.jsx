import { useState, useMemo } from 'react';
import {
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, PieChart, Pie, Cell, Legend,
} from 'recharts';
import StatCard from '../components/StatCard';
import TransactionItem from '../components/TransactionItem';
import { EXPENSE_CATEGORIES } from '../constants';
import { format, subMonths, startOfMonth, endOfMonth, parseISO, isWithinInterval } from 'date-fns';

function monthKey(date) {
  return format(date, 'MMM yy');
}

export default function Dashboard({ finance }) {
  const { transactions, totalIncome, totalExpenses, balance, updateTransaction, deleteTransaction } = finance;

  const last6Months = useMemo(() => {
    const months = [];
    for (let i = 5; i >= 0; i--) {
      const d = subMonths(new Date(), i);
      months.push({
        label: monthKey(d),
        start: startOfMonth(d),
        end: endOfMonth(d),
        income: 0,
        expense: 0,
      });
    }
    transactions.forEach((t) => {
      const date = parseISO(t.date);
      months.forEach((m) => {
        if (isWithinInterval(date, { start: m.start, end: m.end })) {
          if (t.type === 'income') m.income += t.amount;
          else m.expense += t.amount;
        }
      });
    });
    return months.map(({ label, income, expense }) => ({ label, income, expense }));
  }, [transactions]);

  const expenseByCategory = useMemo(() => {
    const map = {};
    transactions.filter((t) => t.type === 'expense').forEach((t) => {
      map[t.category] = (map[t.category] || 0) + t.amount;
    });
    return EXPENSE_CATEGORIES.filter((c) => map[c.value]).map((c) => ({
      name: c.label,
      value: map[c.value],
      color: c.color,
    }));
  }, [transactions]);

  const recent = transactions.slice(0, 5);

  const savingsRate = totalIncome > 0
    ? (((totalIncome - totalExpenses) / totalIncome) * 100).toFixed(1)
    : '0.0';

  return (
    <div className="space-y-6">
      {/* Stat Cards */}
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
        <StatCard
          title="Total Balance"
          amount={balance}
          icon="💳"
          colorClass={balance >= 0 ? 'text-slate-800' : 'text-red-500'}
          subtitle="Net balance"
        />
        <StatCard
          title="Total Income"
          amount={totalIncome}
          icon="📈"
          colorClass="text-emerald-600"
          subtitle="All time"
        />
        <StatCard
          title="Total Expenses"
          amount={totalExpenses}
          icon="📉"
          colorClass="text-red-500"
          subtitle="All time"
        />
        <div className="bg-white rounded-2xl p-5 shadow-sm border border-slate-100">
          <div className="flex items-center justify-between mb-3">
            <span className="text-sm font-medium text-slate-500">Savings Rate</span>
            <span className="text-2xl">🎯</span>
          </div>
          <div className={`text-2xl font-bold ${parseFloat(savingsRate) >= 20 ? 'text-emerald-600' : parseFloat(savingsRate) >= 0 ? 'text-amber-500' : 'text-red-500'}`}>
            {savingsRate}%
          </div>
          <p className="text-xs text-slate-400 mt-1">of income saved</p>
        </div>
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        <div className="lg:col-span-2 bg-white rounded-2xl p-5 shadow-sm border border-slate-100">
          <h3 className="font-semibold text-slate-700 mb-4">Income vs Expenses (6 months)</h3>
          <ResponsiveContainer width="100%" height={220}>
            <AreaChart data={last6Months} margin={{ top: 5, right: 5, bottom: 0, left: 0 }}>
              <defs>
                <linearGradient id="income-grad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#10b981" stopOpacity={0.2} />
                  <stop offset="95%" stopColor="#10b981" stopOpacity={0} />
                </linearGradient>
                <linearGradient id="expense-grad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#ef4444" stopOpacity={0.2} />
                  <stop offset="95%" stopColor="#ef4444" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
              <XAxis dataKey="label" tick={{ fontSize: 11 }} />
              <YAxis tick={{ fontSize: 11 }} tickFormatter={(v) => `$${v}`} width={55} />
              <Tooltip formatter={(v) => `$${v.toFixed(2)}`} />
              <Area type="monotone" dataKey="income" stroke="#10b981" fill="url(#income-grad)" strokeWidth={2} name="Income" />
              <Area type="monotone" dataKey="expense" stroke="#ef4444" fill="url(#expense-grad)" strokeWidth={2} name="Expenses" />
            </AreaChart>
          </ResponsiveContainer>
        </div>

        <div className="bg-white rounded-2xl p-5 shadow-sm border border-slate-100">
          <h3 className="font-semibold text-slate-700 mb-4">Expenses by Category</h3>
          {expenseByCategory.length > 0 ? (
            <ResponsiveContainer width="100%" height={220}>
              <PieChart>
                <Pie
                  data={expenseByCategory}
                  cx="50%"
                  cy="50%"
                  innerRadius={55}
                  outerRadius={80}
                  paddingAngle={3}
                  dataKey="value"
                >
                  {expenseByCategory.map((entry, i) => (
                    <Cell key={i} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip formatter={(v) => `$${v.toFixed(2)}`} />
                <Legend iconSize={10} wrapperStyle={{ fontSize: 11 }} />
              </PieChart>
            </ResponsiveContainer>
          ) : (
            <div className="h-[220px] flex items-center justify-center text-slate-400 text-sm">
              No expense data yet
            </div>
          )}
        </div>
      </div>

      {/* Recent Transactions */}
      <div className="bg-white rounded-2xl p-5 shadow-sm border border-slate-100">
        <h3 className="font-semibold text-slate-700 mb-3">Recent Transactions</h3>
        {recent.length === 0 ? (
          <p className="text-sm text-slate-400 py-4 text-center">No transactions yet. Start by adding income or expenses.</p>
        ) : (
          <div>
            {recent.map((t) => (
              <TransactionItem
                key={t.id}
                transaction={t}
                onUpdate={updateTransaction}
                onDelete={deleteTransaction}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
