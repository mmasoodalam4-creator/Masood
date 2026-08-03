import React, { useMemo } from 'react';
import { View, Text, ScrollView, TouchableOpacity, StyleSheet, Dimensions } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { LineChart } from 'react-native-chart-kit';
import { subDays, format } from 'date-fns';
import { useTheme } from '../context/ThemeContext';
import { useFinance } from '../context/FinanceContext';
import { formatAmount } from '../constants/currencies';
import { getCategoryById } from '../constants/categories';
import TransactionItem from '../components/TransactionItem';
import Card from '../components/Card';

const { width } = Dimensions.get('window');

export default function HomeScreen({ navigation }) {
  const { theme, settings } = useTheme();
  const finance = useFinance();
  const { transactions, netWorth, monthlyIncome, monthlyExpenses, expenseCategories, monthlyTx } = finance;

  const savingsRate = monthlyIncome > 0
    ? ((monthlyIncome - monthlyExpenses) / monthlyIncome * 100).toFixed(1) : '0.0';

  const last7 = useMemo(() => {
    const days = [];
    for (let i = 6; i >= 0; i--) {
      const d = subDays(new Date(), i);
      const key = format(d, 'yyyy-MM-dd');
      const amt = transactions.filter(t => t.type === 'expense' && t.date === key).reduce((s, t) => s + t.amount, 0);
      days.push({ label: format(d, 'EEE'), amt });
    }
    return days;
  }, [transactions]);

  const topCats = useMemo(() => {
    const map = {};
    monthlyTx.filter(t => t.type === 'expense').forEach(t => { map[t.category] = (map[t.category] || 0) + t.amount; });
    return Object.entries(map).sort((a, b) => b[1] - a[1]).slice(0, 4)
      .map(([id, amt]) => ({ id, amt, cat: getCategoryById(id, expenseCategories) }));
  }, [monthlyTx, expenseCategories]);

  const chartData = {
    labels: last7.map(d => d.label),
    datasets: [{ data: last7.map(d => Math.max(d.amt, 0.01)) }],
  };
  const chartCfg = {
    backgroundGradientFrom: theme.card, backgroundGradientTo: theme.card, decimalPlaces: 0,
    color: (o = 1) => theme.accent.primary + Math.round(o * 255).toString(16).padStart(2, '0'),
    labelColor: () => theme.textMuted,
    propsForDots: { r: '4', strokeWidth: '2', stroke: theme.accent.primary },
    propsForBackgroundLines: { stroke: theme.separator },
  };

  const QUICK = [
    { label: 'Add\nExpense', emoji: '💸', fn: () => navigation.navigate('AddTransaction', { type: 'expense' }) },
    { label: 'Add\nIncome',  emoji: '💰', fn: () => navigation.navigate('AddTransaction', { type: 'income'  }) },
    { label: 'Import\nSMS',  emoji: '📲', fn: () => navigation.navigate('SMSImport') },
    { label: 'Budgets',      emoji: '🎯', fn: () => navigation.navigate('BudgetsTab') },
  ];

  return (
    <ScrollView style={[s.screen, { backgroundColor: theme.bg }]} contentContainerStyle={{ paddingBottom: 30 }} showsVerticalScrollIndicator={false}>
      <LinearGradient colors={[theme.gradientStart, theme.gradientEnd]} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={s.hero}>
        <Text style={s.heroLbl}>Net Worth</Text>
        <Text style={s.heroAmt}>{formatAmount(netWorth, settings.currency)}</Text>
        <Text style={s.heroSub}>Savings rate: {savingsRate}% this month</Text>
        <View style={s.pills}>
          {[['Income', monthlyIncome], ['Expenses', monthlyExpenses], ['Saved', monthlyIncome - monthlyExpenses]].map(([lbl, val]) => (
            <View key={lbl} style={s.pill}>
              <Text style={s.pillLbl}>{lbl}</Text>
              <Text style={s.pillAmt}>{formatAmount(val, settings.currency)}</Text>
            </View>
          ))}
        </View>
      </LinearGradient>

      <View style={s.body}>
        {/* Quick actions */}
        <View style={s.quickRow}>
          {QUICK.map(q => (
            <TouchableOpacity key={q.label} style={[s.quickBtn, { backgroundColor: theme.card, borderColor: theme.cardBorder }]} onPress={q.fn} activeOpacity={0.7}>
              <Text style={s.quickEmoji}>{q.emoji}</Text>
              <Text style={[s.quickLbl, { color: theme.textSecondary }]}>{q.label}</Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* 7-day chart */}
        <Card>
          <Text style={[s.secTitle, { color: theme.text }]}>7-Day Spending</Text>
          <LineChart data={chartData} width={width - 64} height={140} chartConfig={chartCfg} bezier withInnerLines={false} style={{ marginLeft: -16, marginTop: 8 }} />
        </Card>

        {/* Top categories */}
        {topCats.length > 0 && (
          <Card>
            <Text style={[s.secTitle, { color: theme.text }]}>Top Spending This Month</Text>
            {topCats.map(({ id, amt, cat }) => {
              const pct = monthlyExpenses > 0 ? (amt / monthlyExpenses) * 100 : 0;
              return (
                <View key={id} style={s.catRow}>
                  <Text style={s.catIco}>{cat.icon}</Text>
                  <View style={s.catMid}>
                    <View style={s.catTop}>
                      <Text style={[s.catName, { color: theme.text }]}>{cat.name}</Text>
                      <Text style={[s.catAmt, { color: theme.expense }]}>{formatAmount(amt, settings.currency)}</Text>
                    </View>
                    <View style={[s.catTrack, { backgroundColor: theme.separator }]}>
                      <View style={[s.catFill, { width: `${pct}%`, backgroundColor: cat.color }]} />
                    </View>
                  </View>
                </View>
              );
            })}
          </Card>
        )}

        {/* Recent */}
        <Card padding={0}>
          <View style={[s.secHdr, { borderBottomColor: theme.separator }]}>
            <Text style={[s.secTitle, { color: theme.text }]}>Recent Transactions</Text>
            <TouchableOpacity onPress={() => navigation.navigate('TransactionsTab')}>
              <Text style={[s.seeAll, { color: theme.accent.primary }]}>See all →</Text>
            </TouchableOpacity>
          </View>
          {transactions.length === 0
            ? <Text style={[s.empty, { color: theme.textMuted }]}>No transactions yet</Text>
            : <View style={{ paddingHorizontal: 16 }}>
                {transactions.slice(0, 5).map(tx => (
                  <TransactionItem key={tx.id} transaction={tx} onPress={() => navigation.navigate('TransactionDetail', { tx })} />
                ))}
              </View>
          }
        </Card>
      </View>
    </ScrollView>
  );
}

const s = StyleSheet.create({
  screen:     { flex: 1 },
  hero:       { paddingTop: 60, paddingBottom: 28, paddingHorizontal: 24, borderBottomLeftRadius: 28, borderBottomRightRadius: 28 },
  heroLbl:    { color: 'rgba(255,255,255,0.75)', fontSize: 13, fontWeight: '500', marginBottom: 4 },
  heroAmt:    { color: '#fff', fontSize: 36, fontWeight: '800', letterSpacing: -1 },
  heroSub:    { color: 'rgba(255,255,255,0.65)', fontSize: 13, marginTop: 4, marginBottom: 20 },
  pills:      { flexDirection: 'row' },
  pill:       { flex: 1, alignItems: 'center' },
  pillLbl:    { color: 'rgba(255,255,255,0.7)', fontSize: 11, fontWeight: '500', marginBottom: 2 },
  pillAmt:    { color: '#fff', fontSize: 13, fontWeight: '700' },
  body:       { padding: 16, gap: 14 },
  quickRow:   { flexDirection: 'row', gap: 8 },
  quickBtn:   { flex: 1, alignItems: 'center', paddingVertical: 12, borderRadius: 14, borderWidth: 1 },
  quickEmoji: { fontSize: 22, marginBottom: 4 },
  quickLbl:   { fontSize: 11, fontWeight: '500', textAlign: 'center' },
  secTitle:   { fontSize: 15, fontWeight: '700', marginBottom: 10 },
  secHdr:     { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 16, paddingVertical: 14, borderBottomWidth: 1 },
  seeAll:     { fontSize: 13, fontWeight: '600' },
  empty:      { textAlign: 'center', paddingVertical: 24, fontSize: 14 },
  catRow:     { flexDirection: 'row', alignItems: 'center', marginTop: 10 },
  catIco:     { fontSize: 22, marginRight: 10 },
  catMid:     { flex: 1 },
  catTop:     { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 4 },
  catName:    { fontSize: 13, fontWeight: '600' },
  catAmt:     { fontSize: 13, fontWeight: '700' },
  catTrack:   { height: 5, borderRadius: 3, overflow: 'hidden' },
  catFill:    { height: 5, borderRadius: 3 },
});
