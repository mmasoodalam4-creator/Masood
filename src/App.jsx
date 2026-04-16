import { useState } from 'react';
import { useFinance } from './hooks/useFinance';
import Dashboard from './pages/Dashboard';
import Expenses from './pages/Expenses';
import Income from './pages/Income';
import Budgets from './pages/Budgets';
import Reports from './pages/Reports';
import './index.css';

const NAV = [
  { id: 'dashboard', label: 'Dashboard', emoji: '🏠' },
  { id: 'expenses', label: 'Expenses', emoji: '💸' },
  { id: 'income', label: 'Income', emoji: '💰' },
  { id: 'budgets', label: 'Budgets', emoji: '🎯' },
  { id: 'reports', label: 'Reports', emoji: '📊' },
];

export default function App() {
  const finance = useFinance();
  const [active, setActive] = useState('dashboard');

  const pages = {
    dashboard: <Dashboard finance={finance} />,
    expenses: <Expenses finance={finance} />,
    income: <Income finance={finance} />,
    budgets: <Budgets finance={finance} />,
    reports: <Reports finance={finance} />,
  };

  const formatted = (n) =>
    new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(n);

  return (
    <div className="min-h-screen bg-slate-100 flex flex-col">
      {/* Top Header */}
      <header className="bg-white border-b border-slate-200 sticky top-0 z-40">
        <div className="max-w-6xl mx-auto px-4 py-3 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="text-2xl">💳</span>
            <div>
              <h1 className="text-base font-bold text-slate-800 leading-tight">FinanceTracker</h1>
              <p className="text-xs text-slate-400">Personal Finance</p>
            </div>
          </div>
          <div className="hidden sm:flex items-center gap-6 text-sm">
            <div className="text-center">
              <div className="text-xs text-slate-400">Balance</div>
              <div className={`font-bold ${finance.balance >= 0 ? 'text-slate-800' : 'text-red-500'}`}>
                {formatted(finance.balance)}
              </div>
            </div>
            <div className="text-center">
              <div className="text-xs text-slate-400">Income</div>
              <div className="font-bold text-emerald-600">{formatted(finance.totalIncome)}</div>
            </div>
            <div className="text-center">
              <div className="text-xs text-slate-400">Expenses</div>
              <div className="font-bold text-red-500">{formatted(finance.totalExpenses)}</div>
            </div>
          </div>
        </div>
      </header>

      <div className="max-w-6xl mx-auto w-full flex flex-1 px-4 py-4 gap-4">
        {/* Sidebar Nav (desktop) */}
        <nav className="hidden sm:flex flex-col gap-1 w-44 flex-shrink-0 pt-1">
          {NAV.map((item) => (
            <button
              key={item.id}
              onClick={() => setActive(item.id)}
              className={`flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-sm font-medium transition-colors text-left ${
                active === item.id
                  ? 'bg-violet-600 text-white shadow-sm'
                  : 'text-slate-600 hover:bg-white hover:shadow-sm'
              }`}
            >
              <span>{item.emoji}</span>
              {item.label}
            </button>
          ))}
        </nav>

        {/* Main Content */}
        <main className="flex-1 min-w-0 pb-20 sm:pb-0">
          {pages[active]}
        </main>
      </div>

      {/* Bottom Nav (mobile) */}
      <nav className="sm:hidden fixed bottom-0 left-0 right-0 bg-white border-t border-slate-200 z-40">
        <div className="flex">
          {NAV.map((item) => (
            <button
              key={item.id}
              onClick={() => setActive(item.id)}
              className={`flex-1 flex flex-col items-center gap-0.5 py-2 text-xs font-medium transition-colors ${
                active === item.id ? 'text-violet-600' : 'text-slate-400'
              }`}
            >
              <span className="text-lg">{item.emoji}</span>
              <span>{item.label}</span>
            </button>
          ))}
        </div>
      </nav>
    </div>
  );
}
