import { useState } from 'react';
import { getCategoryInfo } from '../constants';
import TransactionForm from './TransactionForm';

export default function TransactionItem({ transaction, onUpdate, onDelete }) {
  const [editing, setEditing] = useState(false);
  const cat = getCategoryInfo(transaction.category, transaction.type);

  const formatted = new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
  }).format(transaction.amount);

  const dateStr = new Date(transaction.date + 'T00:00:00').toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });

  if (editing) {
    return (
      <div className="bg-slate-50 rounded-xl p-4 border border-slate-200">
        <TransactionForm
          type={transaction.type}
          initial={transaction}
          onSubmit={(data) => {
            onUpdate(transaction.id, data);
            setEditing(false);
          }}
          onCancel={() => setEditing(false)}
        />
      </div>
    );
  }

  return (
    <div className="flex items-center gap-3 py-3 border-b border-slate-100 last:border-0">
      <div
        className="w-10 h-10 rounded-full flex items-center justify-center text-lg flex-shrink-0"
        style={{ backgroundColor: cat.color + '22' }}
      >
        {cat.emoji}
      </div>
      <div className="flex-1 min-w-0">
        <p className="text-sm font-medium text-slate-800 truncate">{transaction.description}</p>
        <p className="text-xs text-slate-400">{dateStr} · {cat.label}</p>
        {transaction.note && (
          <p className="text-xs text-slate-400 italic truncate">{transaction.note}</p>
        )}
      </div>
      <div className="flex items-center gap-2 flex-shrink-0">
        <span
          className={`text-sm font-semibold ${
            transaction.type === 'income' ? 'text-emerald-600' : 'text-red-500'
          }`}
        >
          {transaction.type === 'income' ? '+' : '-'}{formatted}
        </span>
        <button
          onClick={() => setEditing(true)}
          className="text-slate-400 hover:text-violet-600 text-xs px-1"
          title="Edit"
        >
          ✏️
        </button>
        <button
          onClick={() => onDelete(transaction.id)}
          className="text-slate-400 hover:text-red-500 text-xs px-1"
          title="Delete"
        >
          🗑️
        </button>
      </div>
    </div>
  );
}
