import { useState, useMemo } from 'react';
import TransactionItem from '../components/TransactionItem';
import TransactionForm from '../components/TransactionForm';
import Modal from '../components/Modal';
import { INCOME_CATEGORIES } from '../constants';

export default function Income({ finance }) {
  const { incomes, addTransaction, updateTransaction, deleteTransaction } = finance;
  const [showModal, setShowModal] = useState(false);
  const [search, setSearch] = useState('');
  const [filterCat, setFilterCat] = useState('all');
  const [sortBy, setSortBy] = useState('date-desc');

  const filtered = useMemo(() => {
    let list = [...incomes];
    if (search) {
      const q = search.toLowerCase();
      list = list.filter(
        (t) =>
          t.description.toLowerCase().includes(q) ||
          (t.note || '').toLowerCase().includes(q)
      );
    }
    if (filterCat !== 'all') list = list.filter((t) => t.category === filterCat);
    list.sort((a, b) => {
      if (sortBy === 'date-desc') return new Date(b.date) - new Date(a.date);
      if (sortBy === 'date-asc') return new Date(a.date) - new Date(b.date);
      if (sortBy === 'amount-desc') return b.amount - a.amount;
      if (sortBy === 'amount-asc') return a.amount - b.amount;
      return 0;
    });
    return list;
  }, [incomes, search, filterCat, sortBy]);

  const total = filtered.reduce((s, t) => s + t.amount, 0);

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-bold text-slate-800">Income</h2>
          <p className="text-sm text-slate-500">{filtered.length} transactions · Total: <span className="text-emerald-600 font-semibold">${total.toFixed(2)}</span></p>
        </div>
        <button
          onClick={() => setShowModal(true)}
          className="bg-emerald-500 hover:bg-emerald-600 text-white font-medium px-4 py-2 rounded-xl text-sm transition-colors"
        >
          + Add Income
        </button>
      </div>

      {/* Filters */}
      <div className="bg-white rounded-2xl p-4 shadow-sm border border-slate-100 space-y-3">
        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search income..."
          className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-300"
        />
        <div className="flex gap-2 flex-wrap">
          <select
            value={filterCat}
            onChange={(e) => setFilterCat(e.target.value)}
            className="border border-slate-200 rounded-lg px-3 py-1.5 text-sm bg-white focus:outline-none"
          >
            <option value="all">All Categories</option>
            {INCOME_CATEGORIES.map((c) => (
              <option key={c.value} value={c.value}>{c.emoji} {c.label}</option>
            ))}
          </select>
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
            className="border border-slate-200 rounded-lg px-3 py-1.5 text-sm bg-white focus:outline-none"
          >
            <option value="date-desc">Newest First</option>
            <option value="date-asc">Oldest First</option>
            <option value="amount-desc">Highest Amount</option>
            <option value="amount-asc">Lowest Amount</option>
          </select>
        </div>
      </div>

      {/* List */}
      <div className="bg-white rounded-2xl px-5 shadow-sm border border-slate-100">
        {filtered.length === 0 ? (
          <p className="text-sm text-slate-400 py-8 text-center">No income recorded yet.</p>
        ) : (
          filtered.map((t) => (
            <TransactionItem
              key={t.id}
              transaction={t}
              onUpdate={updateTransaction}
              onDelete={deleteTransaction}
            />
          ))
        )}
      </div>

      {showModal && (
        <Modal title="Add Income" onClose={() => setShowModal(false)}>
          <TransactionForm
            type="income"
            onSubmit={(data) => {
              addTransaction(data);
              setShowModal(false);
            }}
            onCancel={() => setShowModal(false)}
          />
        </Modal>
      )}
    </div>
  );
}
