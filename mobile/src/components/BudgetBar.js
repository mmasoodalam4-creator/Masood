import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { useTheme } from '../context/ThemeContext';
import { useFinance } from '../context/FinanceContext';
import { formatAmount } from '../constants/currencies';
import { getCategoryById } from '../constants/categories';

export default function BudgetBar({ budget, spent }) {
  const { theme, settings } = useTheme();
  const { expenseCategories } = useFinance();
  const cat  = getCategoryById(budget.category, expenseCategories);
  const pct  = Math.min((spent / budget.limit) * 100, 100);
  const over = spent > budget.limit;
  const barColor = over ? theme.danger : pct > 80 ? theme.warning : theme.success;

  return (
    <View style={styles.wrap}>
      <View style={styles.top}>
        <View style={styles.left}><Text style={styles.ico}>{cat.icon}</Text><Text style={[styles.name, { color: theme.text }]}>{cat.name}</Text></View>
        <Text style={[styles.amts, { color: theme.textSecondary }]}>
          <Text style={{ color: over ? theme.danger : theme.text, fontWeight: '700' }}>{formatAmount(spent, settings.currency)}</Text>
          {' / '}{formatAmount(budget.limit, settings.currency)}
        </Text>
      </View>
      <View style={[styles.track, { backgroundColor: theme.separator }]}>
        <View style={[styles.fill, { width: `${pct}%`, backgroundColor: barColor }]} />
      </View>
      <View style={styles.foot}>
        <Text style={[styles.hint, { color: over ? theme.danger : theme.textMuted }]}>
          {over ? `Over by ${formatAmount(Math.abs(budget.limit - spent), settings.currency)}` : `${formatAmount(budget.limit - spent, settings.currency)} left`}
        </Text>
        <Text style={[styles.pct, { color: barColor }]}>{pct.toFixed(0)}%</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap:  { marginBottom: 18 },
  top:   { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 },
  left:  { flexDirection: 'row', alignItems: 'center', gap: 6 },
  ico:   { fontSize: 18 },
  name:  { fontSize: 14, fontWeight: '600' },
  amts:  { fontSize: 13 },
  track: { height: 8, borderRadius: 4, overflow: 'hidden' },
  fill:  { height: 8, borderRadius: 4 },
  foot:  { flexDirection: 'row', justifyContent: 'space-between', marginTop: 4 },
  hint:  { fontSize: 11 },
  pct:   { fontSize: 11, fontWeight: '700' },
});
