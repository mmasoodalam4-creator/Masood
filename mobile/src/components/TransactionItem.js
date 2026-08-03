import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { useTheme } from '../context/ThemeContext';
import { useFinance } from '../context/FinanceContext';
import { formatDate } from '../utils/formatters';
import { formatAmount } from '../constants/currencies';
import { getCategoryById } from '../constants/categories';

export default function TransactionItem({ transaction: tx, onPress, onLongPress, showDate = true }) {
  const { theme, settings } = useTheme();
  const { expenseCategories, incomeCategories } = useFinance();
  const cats = tx.type === 'income' ? incomeCategories : expenseCategories;
  const cat  = getCategoryById(tx.category, cats);
  const amtColor = tx.type === 'income' ? theme.income : theme.expense;
  const sign     = tx.type === 'income' ? '+' : '-';

  return (
    <TouchableOpacity onPress={onPress} onLongPress={onLongPress} activeOpacity={0.7}
      style={[styles.row, { borderBottomColor: theme.separator }]}>
      <View style={[styles.icon, { backgroundColor: cat.color + '22' }]}>
        <Text style={styles.iconTxt}>{cat.icon}</Text>
      </View>
      <View style={styles.mid}>
        <Text style={[styles.desc, { color: theme.text }]} numberOfLines={1}>{tx.description}</Text>
        <View style={styles.meta}>
          <Text style={[styles.sub, { color: theme.textMuted }]}>{cat.name}</Text>
          {showDate && <Text style={[styles.sub, { color: theme.textMuted }]}> · {formatDate(tx.date)}</Text>}
          {tx.source === 'sms' && (
            <Text style={[styles.smsTag, { backgroundColor: theme.accent.light, color: theme.accent.primary }]}> SMS</Text>
          )}
        </View>
      </View>
      <Text style={[styles.amt, { color: amtColor }]}>{sign}{formatAmount(tx.amount, settings.currency)}</Text>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  row:    { flexDirection: 'row', alignItems: 'center', paddingVertical: 12, borderBottomWidth: 1 },
  icon:   { width: 44, height: 44, borderRadius: 22, alignItems: 'center', justifyContent: 'center', marginRight: 12 },
  iconTxt:{ fontSize: 20 },
  mid:    { flex: 1 },
  desc:   { fontSize: 14, fontWeight: '600', marginBottom: 2 },
  meta:   { flexDirection: 'row', alignItems: 'center', flexWrap: 'wrap' },
  sub:    { fontSize: 12 },
  smsTag: { fontSize: 10, fontWeight: '700', paddingHorizontal: 5, paddingVertical: 1, borderRadius: 4, marginLeft: 4, overflow: 'hidden' },
  amt:    { fontSize: 15, fontWeight: '700', marginLeft: 8 },
});
