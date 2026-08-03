import React, { useState, useMemo } from 'react';
import { View, Text, TextInput, TouchableOpacity, SectionList, StyleSheet, Alert } from 'react-native';
import { useTheme } from '../context/ThemeContext';
import { useFinance } from '../context/FinanceContext';
import { formatAmount } from '../constants/currencies';
import { formatDate, groupByDate } from '../utils/formatters';
import TransactionItem from '../components/TransactionItem';
import EmptyState from '../components/EmptyState';

const FILTERS = ['All', 'Expense', 'Income'];

export default function TransactionsScreen({ navigation }) {
  const { theme, settings } = useTheme();
  const { transactions, monthlyExpenses, monthlyIncome, deleteTransaction } = useFinance();
  const [query, setQuery]   = useState('');
  const [filter, setFilter] = useState('All');

  const filtered = useMemo(() => {
    let list = [...transactions];
    if (filter === 'Expense') list = list.filter(t => t.type === 'expense');
    if (filter === 'Income')  list = list.filter(t => t.type === 'income');
    if (query.trim()) {
      const q = query.toLowerCase();
      list = list.filter(t => t.description.toLowerCase().includes(q) || (t.note || '').toLowerCase().includes(q));
    }
    return list;
  }, [transactions, filter, query]);

  const sections = useMemo(() =>
    groupByDate(filtered).map(({ date, items }) => ({ title: formatDate(date), data: items })),
    [filtered]);

  function confirmDelete(id) {
    Alert.alert('Delete Transaction', 'Are you sure?', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Delete', style: 'destructive', onPress: () => deleteTransaction(id) },
    ]);
  }

  return (
    <View style={[s.screen, { backgroundColor: theme.bg }]}>
      {/* Summary bar */}
      <View style={[s.summary, { backgroundColor: theme.card, borderBottomColor: theme.separator }]}>
        <View style={s.sumItem}><Text style={[s.sumLbl, { color: theme.textMuted }]}>This Month</Text><Text style={[s.sumAmt, { color: theme.text }]}>Income</Text><Text style={[s.sumVal, { color: theme.income }]}>{formatAmount(monthlyIncome, settings.currency)}</Text></View>
        <View style={[s.divider, { backgroundColor: theme.separator }]} />
        <View style={s.sumItem}><Text style={[s.sumLbl, { color: theme.textMuted }]}>This Month</Text><Text style={[s.sumAmt, { color: theme.text }]}>Expenses</Text><Text style={[s.sumVal, { color: theme.expense }]}>{formatAmount(monthlyExpenses, settings.currency)}</Text></View>
      </View>

      {/* Search + filter */}
      <View style={[s.toolbar, { backgroundColor: theme.card, borderBottomColor: theme.separator }]}>
        <TextInput
          style={[s.search, { backgroundColor: theme.inputBg, borderColor: theme.inputBorder, color: theme.text }]}
          value={query} onChangeText={setQuery} placeholder="🔍  Search transactions…" placeholderTextColor={theme.textMuted}
        />
        <View style={s.pills}>
          {FILTERS.map(f => (
            <TouchableOpacity key={f} onPress={() => setFilter(f)}
              style={[s.pill, { backgroundColor: filter === f ? theme.accent.primary : theme.inputBg, borderColor: filter === f ? theme.accent.primary : theme.inputBorder }]}>
              <Text style={[s.pillTxt, { color: filter === f ? '#fff' : theme.textSecondary }]}>{f}</Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>

      <SectionList
        sections={sections}
        keyExtractor={item => item.id}
        contentContainerStyle={{ paddingHorizontal: 16, paddingBottom: 24 }}
        showsVerticalScrollIndicator={false}
        renderSectionHeader={({ section: { title } }) => (
          <View style={[s.sectionHdr, { backgroundColor: theme.bg }]}>
            <Text style={[s.sectionTitle, { color: theme.textSecondary }]}>{title}</Text>
          </View>
        )}
        renderItem={({ item }) => (
          <View style={[s.itemWrap, { backgroundColor: theme.card, borderColor: theme.cardBorder }]}>
            <TransactionItem
              transaction={item}
              showDate={false}
              onPress={() => navigation.navigate('TransactionDetail', { tx: item })}
              onLongPress={() => confirmDelete(item.id)}
            />
          </View>
        )}
        ListEmptyComponent={
          <EmptyState emoji="🔍" title="No transactions found" subtitle="Add income or expenses, or adjust your filters." />
        }
        ListHeaderComponent={
          <TouchableOpacity style={[s.importBtn, { borderColor: theme.accent.primary }]}
            onPress={() => navigation.navigate('SMSImport')}>
            <Text style={[s.importTxt, { color: theme.accent.primary }]}>📲  Import from Bank SMS</Text>
          </TouchableOpacity>
        }
        stickySectionHeadersEnabled
      />

      <TouchableOpacity style={[s.fab, { backgroundColor: theme.accent.primary }]}
        onPress={() => navigation.navigate('AddTransaction', { type: 'expense' })}>
        <Text style={s.fabTxt}>+</Text>
      </TouchableOpacity>
    </View>
  );
}

const s = StyleSheet.create({
  screen:       { flex: 1 },
  summary:      { flexDirection: 'row', padding: 16, borderBottomWidth: 1 },
  sumItem:      { flex: 1, alignItems: 'center' },
  sumLbl:       { fontSize: 11, marginBottom: 2 },
  sumAmt:       { fontSize: 13, fontWeight: '600' },
  sumVal:       { fontSize: 16, fontWeight: '800', marginTop: 2 },
  divider:      { width: 1, marginHorizontal: 16 },
  toolbar:      { padding: 12, gap: 10, borderBottomWidth: 1 },
  search:       { borderRadius: 12, borderWidth: 1, paddingHorizontal: 14, paddingVertical: 10, fontSize: 14 },
  pills:        { flexDirection: 'row', gap: 8 },
  pill:         { paddingHorizontal: 14, paddingVertical: 6, borderRadius: 20, borderWidth: 1 },
  pillTxt:      { fontSize: 13, fontWeight: '600' },
  sectionHdr:   { paddingTop: 16, paddingBottom: 6 },
  sectionTitle: { fontSize: 12, fontWeight: '700', textTransform: 'uppercase', letterSpacing: 0.5 },
  itemWrap:     { borderRadius: 12, borderWidth: 1, paddingHorizontal: 12, marginBottom: 6 },
  importBtn:    { borderWidth: 1.5, borderRadius: 12, paddingVertical: 12, alignItems: 'center', marginVertical: 12, borderStyle: 'dashed' },
  importTxt:    { fontSize: 14, fontWeight: '600' },
  fab:          { position: 'absolute', bottom: 24, right: 20, width: 56, height: 56, borderRadius: 28, alignItems: 'center', justifyContent: 'center', elevation: 6, shadowOffset: { width: 0, height: 3 }, shadowOpacity: 0.3, shadowRadius: 6 },
  fabTxt:       { color: '#fff', fontSize: 28, lineHeight: 32 },
});
