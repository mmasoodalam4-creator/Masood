import React, { useMemo, useState } from 'react';
import { View, Text, ScrollView, TouchableOpacity, StyleSheet, Dimensions } from 'react-native';
import { BarChart, LineChart } from 'react-native-chart-kit';
import { subMonths, format, startOfMonth, endOfMonth, parseISO } from 'date-fns';
import { useTheme } from '../context/ThemeContext';
import { useFinance } from '../context/FinanceContext';
import { formatAmount } from '../constants/currencies';
import { getCategoryById } from '../constants/categories';
import Card from '../components/Card';

const { width } = Dimensions.get('window');
const W = width - 32;

const VIEWS = ['6 Months', '12 Months'];

export default function InsightsScreen() {
  const { theme, settings } = useTheme();
  const { transactions, expenseCategories, incomeCategories } = useFinance();
  const [view, setView] = useState('6 Months');
  const months = view === '12 Months' ? 12 : 6;

  const monthly = useMemo(() => {
    const data = [];
    for (let i = months - 1; i >= 0; i--) {
      const d   = subMonths(new Date(), i);
      const s   = startOfMonth(d).toISOString().split('T')[0];
      const e   = endOfMonth(d).toISOString().split('T')[0];
      let inc = 0, exp = 0;
      transactions.forEach(t => {
        if (t.date >= s && t.date <= e) {
          if (t.type === 'income')  inc += t.amount;
          else                      exp += t.amount;
        }
      });
      data.push({ label: format(d, months === 6 ? 'MMM' : 'MMM yy'), inc, exp, net: inc - exp });
    }
    return data;
  }, [transactions, months]);

  const catBreakdown = useMemo(() => {
    const map = {};
    transactions.filter(t => t.type === 'expense').forEach(t => { map[t.category] = (map[t.category] || 0) + t.amount; });
    const total = Object.values(map).reduce((s, v) => s + v, 0);
    return Object.entries(map).sort((a, b) => b[1] - a[1])
      .map(([id, amt]) => ({ id, amt, pct: total > 0 ? (amt / total * 100) : 0, cat: getCategoryById(id, expenseCategories) }));
  }, [transactions, expenseCategories]);

  const incBreakdown = useMemo(() => {
    const map = {};
    transactions.filter(t => t.type === 'income').forEach(t => { map[t.category] = (map[t.category] || 0) + t.amount; });
    const total = Object.values(map).reduce((s, v) => s + v, 0);
    return Object.entries(map).sort((a, b) => b[1] - a[1])
      .map(([id, amt]) => ({ id, amt, pct: total > 0 ? (amt / total * 100) : 0, cat: getCategoryById(id, incomeCategories) }));
  }, [transactions, incomeCategories]);

  const topExpenses = [...transactions].filter(t => t.type === 'expense').sort((a, b) => b.amount - a.amount).slice(0, 5);

  const chartCfg = {
    backgroundGradientFrom: theme.card, backgroundGradientTo: theme.card, decimalPlaces: 0,
    color:       (o = 1) => theme.accent.primary + Math.round(o * 255).toString(16).padStart(2, '0'),
    labelColor:  () => theme.textMuted,
    propsForBackgroundLines: { stroke: theme.separator },
    barPercentage: 0.5,
  };

  return (
    <ScrollView style={[s.screen, { backgroundColor: theme.bg }]} contentContainerStyle={{ padding: 16, paddingBottom: 30 }} showsVerticalScrollIndicator={false}>

      {/* View toggle */}
      <View style={[s.toggle, { backgroundColor: theme.inputBg, borderColor: theme.inputBorder }]}>
        {VIEWS.map(v => (
          <TouchableOpacity key={v} onPress={() => setView(v)}
            style={[s.toggleBtn, view === v && { backgroundColor: theme.accent.primary }]}>
            <Text style={[s.toggleTxt, { color: view === v ? '#fff' : theme.textSecondary }]}>{v}</Text>
          </TouchableOpacity>
        ))}
      </View>

      {/* Income vs Expenses bar chart */}
      <Card>
        <Text style={[s.title, { color: theme.text }]}>Income vs Expenses</Text>
        <BarChart
          data={{ labels: monthly.map(m => m.label), datasets: [{ data: monthly.map(m => m.inc), color: () => theme.income }, { data: monthly.map(m => m.exp), color: () => theme.expense }] }}
          width={W - 32} height={200} chartConfig={chartCfg} fromZero withInnerLines={false}
          style={{ marginLeft: -16, marginTop: 8 }} />
      </Card>

      {/* Net savings line */}
      <Card>
        <Text style={[s.title, { color: theme.text }]}>Net Savings Trend</Text>
        <LineChart
          data={{ labels: monthly.map(m => m.label), datasets: [{ data: monthly.map(m => m.net) }] }}
          width={W - 32} height={180} chartConfig={chartCfg} bezier withInnerLines={false}
          style={{ marginLeft: -16, marginTop: 8 }} />
      </Card>

      {/* Expense breakdown */}
      <Card>
        <Text style={[s.title, { color: theme.text }]}>Expense Breakdown</Text>
        {catBreakdown.length === 0
          ? <Text style={[s.empty, { color: theme.textMuted }]}>No expense data yet</Text>
          : catBreakdown.map(({ id, amt, pct, cat }) => (
              <View key={id} style={s.barRow}>
                <Text style={s.barIco}>{cat.icon}</Text>
                <View style={s.barMid}>
                  <View style={s.barTop}>
                    <Text style={[s.barName, { color: theme.text }]}>{cat.name}</Text>
                    <Text style={[s.barAmt, { color: theme.expense }]}>{formatAmount(amt, settings.currency)}</Text>
                  </View>
                  <View style={[s.track, { backgroundColor: theme.separator }]}>
                    <View style={[s.fill, { width: `${pct}%`, backgroundColor: cat.color }]} />
                  </View>
                  <Text style={[s.pct, { color: theme.textMuted }]}>{pct.toFixed(1)}% of total</Text>
                </View>
              </View>
            ))
        }
      </Card>

      {/* Income breakdown */}
      <Card>
        <Text style={[s.title, { color: theme.text }]}>Income Sources</Text>
        {incBreakdown.length === 0
          ? <Text style={[s.empty, { color: theme.textMuted }]}>No income data yet</Text>
          : incBreakdown.map(({ id, amt, pct, cat }) => (
              <View key={id} style={s.barRow}>
                <Text style={s.barIco}>{cat.icon}</Text>
                <View style={s.barMid}>
                  <View style={s.barTop}>
                    <Text style={[s.barName, { color: theme.text }]}>{cat.name}</Text>
                    <Text style={[s.barAmt, { color: theme.income }]}>{formatAmount(amt, settings.currency)}</Text>
                  </View>
                  <View style={[s.track, { backgroundColor: theme.separator }]}>
                    <View style={[s.fill, { width: `${pct}%`, backgroundColor: cat.color }]} />
                  </View>
                </View>
              </View>
            ))
        }
      </Card>

      {/* Top 5 expenses */}
      <Card>
        <Text style={[s.title, { color: theme.text }]}>5 Largest Expenses (All Time)</Text>
        {topExpenses.length === 0
          ? <Text style={[s.empty, { color: theme.textMuted }]}>No expenses yet</Text>
          : topExpenses.map((tx, i) => {
              const cat = getCategoryById(tx.category, expenseCategories);
              return (
                <View key={tx.id} style={[s.topRow, { borderBottomColor: theme.separator }]}>
                  <Text style={[s.rank, { color: theme.textMuted }]}>{i + 1}</Text>
                  <Text style={s.topIco}>{cat.icon}</Text>
                  <View style={s.topMid}>
                    <Text style={[s.topDesc, { color: theme.text }]} numberOfLines={1}>{tx.description}</Text>
                    <Text style={[s.topSub, { color: theme.textMuted }]}>{cat.name} · {tx.date}</Text>
                  </View>
                  <Text style={[s.topAmt, { color: theme.expense }]}>{formatAmount(tx.amount, settings.currency)}</Text>
                </View>
              );
            })
        }
      </Card>
    </ScrollView>
  );
}

const s = StyleSheet.create({
  screen:    { flex: 1 },
  toggle:    { flexDirection: 'row', borderRadius: 12, borderWidth: 1, marginBottom: 14, overflow: 'hidden' },
  toggleBtn: { flex: 1, paddingVertical: 10, alignItems: 'center', borderRadius: 10 },
  toggleTxt: { fontSize: 14, fontWeight: '600' },
  title:     { fontSize: 15, fontWeight: '700', marginBottom: 10 },
  empty:     { textAlign: 'center', paddingVertical: 20, fontSize: 14 },
  barRow:    { flexDirection: 'row', alignItems: 'flex-start', marginTop: 12 },
  barIco:    { fontSize: 22, marginRight: 10 },
  barMid:    { flex: 1 },
  barTop:    { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 4 },
  barName:   { fontSize: 13, fontWeight: '600' },
  barAmt:    { fontSize: 13, fontWeight: '700' },
  track:     { height: 6, borderRadius: 3, overflow: 'hidden', marginBottom: 2 },
  fill:      { height: 6, borderRadius: 3 },
  pct:       { fontSize: 11 },
  topRow:    { flexDirection: 'row', alignItems: 'center', paddingVertical: 10, borderBottomWidth: 1 },
  rank:      { fontSize: 13, fontWeight: '700', width: 20 },
  topIco:    { fontSize: 20, marginRight: 10 },
  topMid:    { flex: 1 },
  topDesc:   { fontSize: 14, fontWeight: '600' },
  topSub:    { fontSize: 11, marginTop: 2 },
  topAmt:    { fontSize: 14, fontWeight: '800' },
});
