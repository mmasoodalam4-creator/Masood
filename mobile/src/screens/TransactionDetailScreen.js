import React from 'react';
import { View, Text, TouchableOpacity, ScrollView, StyleSheet, Alert } from 'react-native';
import { useTheme } from '../context/ThemeContext';
import { useFinance } from '../context/FinanceContext';
import { formatAmount } from '../constants/currencies';
import { getCategoryById } from '../constants/categories';
import { formatDate } from '../utils/formatters';

export default function TransactionDetailScreen({ navigation, route }) {
  const { tx } = route.params;
  const { theme, settings } = useTheme();
  const { expenseCategories, incomeCategories, deleteTransaction } = useFinance();
  const cats = tx.type === 'income' ? incomeCategories : expenseCategories;
  const cat  = getCategoryById(tx.category, cats);
  const amtColor = tx.type === 'income' ? theme.income : theme.expense;

  function handleDelete() {
    Alert.alert('Delete Transaction', 'This cannot be undone.', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Delete', style: 'destructive', onPress: () => { deleteTransaction(tx.id); navigation.goBack(); } },
    ]);
  }

  const Row = ({ label, value, color }) => (
    <View style={[s.row, { borderBottomColor: theme.separator }]}>
      <Text style={[s.rowLbl, { color: theme.textMuted }]}>{label}</Text>
      <Text style={[s.rowVal, { color: color || theme.text }]}>{value}</Text>
    </View>
  );

  return (
    <ScrollView style={[s.screen, { backgroundColor: theme.bg }]} contentContainerStyle={{ paddingBottom: 40 }}>
      {/* Header */}
      <View style={[s.hero, { backgroundColor: cat.color + '18', borderBottomColor: theme.separator }]}>
        <Text style={s.heroIco}>{cat.icon}</Text>
        <Text style={[s.heroDesc, { color: theme.text }]}>{tx.description}</Text>
        <Text style={[s.heroAmt, { color: amtColor }]}>
          {tx.type === 'income' ? '+' : '-'}{formatAmount(tx.amount, settings.currency)}
        </Text>
        <View style={[s.typeBadge, { backgroundColor: tx.type === 'income' ? theme.income + '22' : theme.expense + '22' }]}>
          <Text style={[s.typeText, { color: tx.type === 'income' ? theme.income : theme.expense }]}>
            {tx.type === 'income' ? 'Income' : 'Expense'}
          </Text>
        </View>
      </View>

      <View style={[s.card, { backgroundColor: theme.card, borderColor: theme.cardBorder }]}>
        <Row label="Category" value={`${cat.icon}  ${cat.name}`} />
        <Row label="Date"     value={formatDate(tx.date)} />
        {tx.note   && <Row label="Note"   value={tx.note} />}
        {tx.source && <Row label="Source" value={tx.source === 'sms' ? '📲 Imported from SMS' : 'Manual'} />}
        {tx.accountId && <Row label="Account" value={tx.accountId} />}
        <Row label="Added"    value={new Date(tx.createdAt).toLocaleDateString()} />
      </View>

      <View style={s.actions}>
        <TouchableOpacity style={[s.editBtn, { backgroundColor: theme.accent.primary }]}
          onPress={() => navigation.navigate('AddTransaction', { tx })}>
          <Text style={s.editTxt}>✏️  Edit Transaction</Text>
        </TouchableOpacity>
        <TouchableOpacity style={[s.delBtn, { borderColor: theme.danger }]} onPress={handleDelete}>
          <Text style={[s.delTxt, { color: theme.danger }]}>🗑️  Delete</Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
}

const s = StyleSheet.create({
  screen:    { flex: 1 },
  hero:      { alignItems: 'center', paddingTop: 32, paddingBottom: 24, paddingHorizontal: 20, borderBottomWidth: 1 },
  heroIco:   { fontSize: 52, marginBottom: 10 },
  heroDesc:  { fontSize: 20, fontWeight: '700', textAlign: 'center', marginBottom: 8 },
  heroAmt:   { fontSize: 32, fontWeight: '800', letterSpacing: -1, marginBottom: 10 },
  typeBadge: { paddingHorizontal: 14, paddingVertical: 4, borderRadius: 20 },
  typeText:  { fontSize: 13, fontWeight: '700', textTransform: 'capitalize' },
  card:      { margin: 16, borderRadius: 16, borderWidth: 1, overflow: 'hidden' },
  row:       { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 16, paddingVertical: 14, borderBottomWidth: 1 },
  rowLbl:    { fontSize: 14 },
  rowVal:    { fontSize: 14, fontWeight: '600', maxWidth: '60%', textAlign: 'right' },
  actions:   { paddingHorizontal: 16, gap: 10 },
  editBtn:   { paddingVertical: 14, borderRadius: 14, alignItems: 'center' },
  editTxt:   { color: '#fff', fontSize: 15, fontWeight: '700' },
  delBtn:    { paddingVertical: 13, borderRadius: 14, alignItems: 'center', borderWidth: 1.5 },
  delTxt:    { fontSize: 15, fontWeight: '700' },
});
