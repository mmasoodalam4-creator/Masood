import { useState } from 'react';
import { EXPENSE_CATEGORIES } from '../constants';
import Modal from '../components/Modal';
import { startOfMonth, endOfMonth, parseISO, isWithinInterval } from 'date-fns';

function BudgetForm({ onSubmit, onCancel, initial, usedCategories }) {
  const available = EXPENSE_CATEGORIES.filter(
    (c) => !usedCategories.includes(c.value) || (initial && initial.category === c.value)
  );

  const [form, setForm] = useState({
    category: initial?.category || available[0]?.value || '',
    limit: initial?.limit || '',
  });
  const [error, setError] = useState('');

  function handleSubmit(e) {
    e.preventDefault();
    const limit = parseFloat(form.limit);
    if (!limit || limit <= 0) return setError('Enter a valid budget amount.');
    setError('');
    onSubmit({ ...form, limit });
  }

  if (available.length === 0 && !initial) {
    return (
      <div className="text-center py-4 text-slate-500 text-sm">
        Budgets set for all categories. Delete one to add another.
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {error && (
        <div className="text-sm text-red-600 bg-red-50 border border-red-200 rounded-lg px-3 py-2">{error}</div>
      )}
      <div>
        <label className="block text-sm font-medium text-slate-700 mb-1">Category</label>
        <select
          value={form.category}
          onChange={(e) => setForm((p) => ({ ...p, category: e.target.value }))}
          className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-violet-400"
          disabled={!!initial}
        >
          {available.map((c) => (
            <option key={c.value} value={c.value}>{c.emoji} {c.label}</option>
          ))}
        </select>
      </div>
      <div>
        <label className="block text-sm font-medium text-slate-700 mb-1">Monthly Budget ($)</label>
        <input
          type="number"
          min="0"
          step="0.01"
          value={form.limit}
          onChange={(e) => setForm((p) => ({ ...p, limit: e.target.value }))}
          placeholder="0.00"
          className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-violet-400"
        />
      </div>
      <div className="flex gap-2">
        <button type="submit" className="flex-1 bg-violet-600 hover:bg-violet-700 text-white font-medium py-2 rounded-lg text-sm">
          {initial ? 'Update' : 'Add'} Budget
        </button>
        {onCancel && (
          <button type="button" onClick={onCancel} className="flex-1 bg-slate-100 hover:bg-slate-200 text-slate-700 font-medium py-2 rounded-lg text-sm">
            Cancel
          </button>
        )}
      </div>
    </form>
  );
}

function BudgetCard({ budget, spent, onEdit, onDelete }) {
  const cat = EXPENSE_CATEGORIES.find((c) => c.value === budget.category);
  const pct = Math.min((spent / budget.limit) * 100, 100);
  const over = spent > budget.limit;
  const remaining = budget.limit - spent;

  return (
    <div className="bg-white rounded-2xl p-5 shadow-sm border border-slate-100">
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2">
          <span className="text-2xl">{cat?.emoji}</span>
          <span className="font-semibold text-slate-700">{cat?.label}</span>
        </div>
        <div className="flex gap-1">
          <button onClick={onEdit} className="text-slate-400 hover:text-violet-600 text-sm px-1">✏️</button>
          <button onClick={onDelete} className="text-slate-400 hover:text-red-500 text-sm px-1">🗑️</button>
        </div>
      </div>

      <div className="space-y-2">
        <div className="flex justify-between text-sm">
          <span className="text-slate-500">Spent: <span className="font-medium text-slate-700">${spent.toFixed(2)}</span></span>
          <span className="text-slate-500">Budget: <span className="font-medium text-slate-700">${budget.limit.toFixed(2)}</span></span>
        </div>

        <div className="w-full bg-slate-100 rounded-full h-2.5">
          <div
            className={`h-2.5 rounded-full transition-all ${over ? 'bg-red-500' : pct > 80 ? 'bg-amber-400' : 'bg-emerald-500'}`}
            style={{ width: `${pct}%` }}
          />
        </div>

        <div className="flex justify-between text-xs">
          <span className={over ? 'text-red-500 font-medium' : 'text-slate-400'}>
            {over ? `Over by $${(spent - budget.limit).toFixed(2)}` : `$${remaining.toFixed(2)} left`}
          </span>
          <span className={`font-medium ${over ? 'text-red-500' : pct > 80 ? 'text-amber-500' : 'text-emerald-600'}`}>
            {pct.toFixed(0)}%
          </span>
        </div>
      </div>
    </div>
  );
}

export default function Budgets({ finance }) {
  const { budgets, expenses, addBudget, updateBudget, deleteBudget } = finance;
  const [showModal, setShowModal] = useState(false);
  const [editBudget, setEditBudget] = useState(null);

  const now = new Date();
  const monthStart = startOfMonth(now);
  const monthEnd = endOfMonth(now);

  const monthlySpent = {};
  expenses.forEach((t) => {
    const date = parseISO(t.date);
    if (isWithinInterval(date, { start: monthStart, end: monthEnd })) {
      monthlySpent[t.category] = (monthlySpent[t.category] || 0) + t.amount;
    }
  });

  const usedCategories = budgets.map((b) => b.category);
  const totalBudget = budgets.reduce((s, b) => s + b.limit, 0);
  const totalSpent = budgets.reduce((s, b) => s + (monthlySpent[b.category] || 0), 0);

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-bold text-slate-800">Monthly Budgets</h2>
          <p className="text-sm text-slate-500">
            Spent <span className="font-semibold text-slate-700">${totalSpent.toFixed(2)}</span> of <span className="font-semibold text-slate-700">${totalBudget.toFixed(2)}</span> this month
          </p>
        </div>
        <button
          onClick={() => setShowModal(true)}
          className="bg-violet-600 hover:bg-violet-700 text-white font-medium px-4 py-2 rounded-xl text-sm transition-colors"
        >
          + Set Budget
        </button>
      </div>

      {budgets.length === 0 ? (
        <div className="bg-white rounded-2xl p-10 shadow-sm border border-slate-100 text-center">
          <p className="text-4xl mb-3">🎯</p>
          <p className="text-slate-600 font-medium mb-1">No budgets set yet</p>
          <p className="text-sm text-slate-400">Set monthly spending limits for your expense categories.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {budgets.map((b) => (
            <BudgetCard
              key={b.id}
              budget={b}
              spent={monthlySpent[b.category] || 0}
              onEdit={() => setEditBudget(b)}
              onDelete={() => deleteBudget(b.id)}
            />
          ))}
        </div>
      )}

      {showModal && (
        <Modal title="Set Budget" onClose={() => setShowModal(false)}>
          <BudgetForm
            usedCategories={usedCategories}
            onSubmit={(data) => {
              addBudget(data);
              setShowModal(false);
            }}
            onCancel={() => setShowModal(false)}
          />
        </Modal>
      )}

      {editBudget && (
        <Modal title="Edit Budget" onClose={() => setEditBudget(null)}>
          <BudgetForm
            initial={editBudget}
            usedCategories={usedCategories}
            onSubmit={(data) => {
              updateBudget(editBudget.id, data);
              setEditBudget(null);
            }}
            onCancel={() => setEditBudget(null)}
          />
        </Modal>
      )}
    </div>
  );
}
