import React, { useState, useMemo } from 'react';
import { View, Text, TextInput, TouchableOpacity, ScrollView, StyleSheet, Alert, Modal } from 'react-native';
import * as Haptics from 'expo-haptics';
import { useTheme } from '../context/ThemeContext';
import { useFinance } from '../context/FinanceContext';
import { formatAmount } from '../constants/currencies';
import { getCategoryById } from '../constants/categories';
import BudgetBar from '../components/BudgetBar';
import EmptyState from '../components/EmptyState';

function BudgetModal({ visible, onClose, onSave, initial, usedCats, categories }) {
  const { theme } = useTheme();
  const avail = categories.filter(c => !usedCats.includes(c.id) || (initial && initial.category === c.id));
  const [cat,   setCat]   = useState(initial?.category || avail[0]?.id || '');
  const [limit, setLimit] = useState(initial?.limit ? String(initial.limit) : '');
  const [err,   setErr]   = useState('');

  function submit() {
    const l = parseFloat(limit);
    if (!l || l <= 0) return setErr('Enter a valid amount.');
    setErr('');
    onSave({ category: cat, limit: l });
  }

  if (!visible) return null;
  return (
    <Modal transparent animationType="slide" visible={visible} onRequestClose={onClose}>
      <View style={[ms.overlay, { backgroundColor: theme.overlay }]}>
        <View style={[ms.sheet, { backgroundColor: theme.card }]}>
          <Text style={[ms.title, { color: theme.text }]}>{initial ? 'Edit Budget' : 'New Budget'}</Text>
          {err ? <Text style={[ms.err, { color: theme.danger }]}>{err}</Text> : null}
          <Text style={[ms.lbl, { color: theme.textSecondary }]}>Category</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginBottom: 14 }}>
            {avail.map(c => {
              const sel = cat === c.id;
              return (
                <TouchableOpacity key={c.id} onPress={() => setCat(c.id)} disabled={!!initial}
                  style={[ms.chip, { borderColor: c.color, backgroundColor: sel ? c.color : 'transparent' }]}>
                  <Text style={ms.chipIco}>{c.icon}</Text>
                  <Text style={[ms.chipLbl, { color: sel ? '#fff' : c.color }]}>{c.name}</Text>
                </TouchableOpacity>
              );
            })}
          </ScrollView>
          <Text style={[ms.lbl, { color: theme.textSecondary }]}>Monthly Limit</Text>
          <TextInput style={[ms.input, { backgroundColor: theme.inputBg, borderColor: theme.inputBorder, color: theme.text }]}
            value={limit} onChangeText={setLimit} keyboardType="decimal-pad" placeholder="0.00" placeholderTextColor={theme.textMuted} />
          <View style={ms.btns}>
            <TouchableOpacity style={[ms.btn, { backgroundColor: theme.accent.primary }]} onPress={submit}>
              <Text style={ms.btnTxt}>{initial ? 'Update' : 'Set Budget'}</Text>
            </TouchableOpacity>
            <TouchableOpacity style={[ms.btn, { backgroundColor: theme.inputBg }]} onPress={onClose}>
              <Text style={[ms.btnTxt, { color: theme.textSecondary }]}>Cancel</Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
  );
}

export default function BudgetsScreen() {
  const { theme, settings } = useTheme();
  const { budgets, monthlyTx, expenseCategories, addBudget, updateBudget, deleteBudget } = useFinance();
  const [modalVisible, setModal] = useState(false);
  const [editing, setEditing]    = useState(null);

  const spent = useMemo(() => {
    const map = {};
    monthlyTx.filter(t => t.type === 'expense').forEach(t => { map[t.category] = (map[t.category] || 0) + t.amount; });
    return map;
  }, [monthlyTx]);

  const totalBudget  = budgets.reduce((s, b) => s + b.limit, 0);
  const totalSpent   = budgets.reduce((s, b) => s + (spent[b.category] || 0), 0);
  const usedCats     = budgets.map(b => b.category);
  const overBudgets  = budgets.filter(b => (spent[b.category] || 0) > b.limit);

  function handleSave(data) {
    if (editing) updateBudget(editing.id, data);
    else         addBudget(data);
    setModal(false); setEditing(null);
  }

  function confirmDelete(id) {
    Alert.alert('Remove Budget', 'Remove this budget?', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Remove', style: 'destructive', onPress: () => deleteBudget(id) },
    ]);
  }

  return (
    <View style={[s.screen, { backgroundColor: theme.bg }]}>
      <ScrollView contentContainerStyle={{ padding: 16, paddingBottom: 30 }} showsVerticalScrollIndicator={false}>

        {/* Overview card */}
        {budgets.length > 0 && (
          <View style={[s.overviewCard, { backgroundColor: theme.card, borderColor: theme.cardBorder }]}>
            <Text style={[s.overviewTitle, { color: theme.text }]}>Monthly Budget Overview</Text>
            <View style={s.overviewRow}>
              <View style={s.overviewItem}>
                <Text style={[s.overviewLbl, { color: theme.textMuted }]}>Total Budget</Text>
                <Text style={[s.overviewAmt, { color: theme.text }]}>{formatAmount(totalBudget, settings.currency)}</Text>
              </View>
              <View style={s.overviewItem}>
                <Text style={[s.overviewLbl, { color: theme.textMuted }]}>Spent</Text>
                <Text style={[s.overviewAmt, { color: totalSpent > totalBudget ? theme.danger : theme.expense }]}>{formatAmount(totalSpent, settings.currency)}</Text>
              </View>
              <View style={s.overviewItem}>
                <Text style={[s.overviewLbl, { color: theme.textMuted }]}>Remaining</Text>
                <Text style={[s.overviewAmt, { color: theme.income }]}>{formatAmount(Math.max(totalBudget - totalSpent, 0), settings.currency)}</Text>
              </View>
            </View>
            {overBudgets.length > 0 && (
              <View style={[s.alert, { backgroundColor: theme.danger + '18', borderColor: theme.danger }]}>
                <Text style={[s.alertTxt, { color: theme.danger }]}>
                  ⚠️  {overBudgets.length} budget{overBudgets.length > 1 ? 's' : ''} exceeded this month
                </Text>
              </View>
            )}
          </View>
        )}

        {budgets.length === 0
          ? <EmptyState emoji="🎯" title="No budgets yet"
              subtitle="Set monthly spending limits per category to stay on track."
              action={
                <TouchableOpacity style={[s.addBtn, { backgroundColor: theme.accent.primary }]} onPress={() => setModal(true)}>
                  <Text style={s.addBtnTxt}>Set Your First Budget</Text>
                </TouchableOpacity>
              } />
          : budgets.map(b => (
              <View key={b.id} style={[s.budgetCard, { backgroundColor: theme.card, borderColor: theme.cardBorder }]}>
                <BudgetBar budget={b} spent={spent[b.category] || 0} />
                <View style={s.budgetActions}>
                  <TouchableOpacity onPress={() => { setEditing(b); setModal(true); }} style={[s.actionBtn, { backgroundColor: theme.inputBg }]}>
                    <Text style={[s.actionTxt, { color: theme.textSecondary }]}>✏️ Edit</Text>
                  </TouchableOpacity>
                  <TouchableOpacity onPress={() => confirmDelete(b.id)} style={[s.actionBtn, { backgroundColor: theme.danger + '18' }]}>
                    <Text style={[s.actionTxt, { color: theme.danger }]}>🗑️ Remove</Text>
                  </TouchableOpacity>
                </View>
              </View>
            ))
        }
      </ScrollView>

      {budgets.length > 0 && (
        <TouchableOpacity style={[s.fab, { backgroundColor: theme.accent.primary }]} onPress={() => { setEditing(null); setModal(true); }}>
          <Text style={s.fabTxt}>+</Text>
        </TouchableOpacity>
      )}

      <BudgetModal
        visible={modalVisible}
        onClose={() => { setModal(false); setEditing(null); }}
        onSave={handleSave}
        initial={editing}
        usedCats={usedCats}
        categories={expenseCategories}
      />
    </View>
  );
}

const s = StyleSheet.create({
  screen:        { flex: 1 },
  overviewCard:  { borderRadius: 16, borderWidth: 1, padding: 16, marginBottom: 16 },
  overviewTitle: { fontSize: 15, fontWeight: '700', marginBottom: 14 },
  overviewRow:   { flexDirection: 'row' },
  overviewItem:  { flex: 1, alignItems: 'center' },
  overviewLbl:   { fontSize: 12, marginBottom: 4 },
  overviewAmt:   { fontSize: 16, fontWeight: '800' },
  alert:         { marginTop: 12, borderRadius: 10, borderWidth: 1, padding: 10 },
  alertTxt:      { fontSize: 13, fontWeight: '600' },
  budgetCard:    { borderRadius: 16, borderWidth: 1, padding: 16, marginBottom: 12 },
  budgetActions: { flexDirection: 'row', gap: 8, marginTop: 4 },
  actionBtn:     { flex: 1, paddingVertical: 8, borderRadius: 10, alignItems: 'center' },
  actionTxt:     { fontSize: 13, fontWeight: '600' },
  addBtn:        { paddingHorizontal: 24, paddingVertical: 12, borderRadius: 14 },
  addBtnTxt:     { color: '#fff', fontSize: 15, fontWeight: '700' },
  fab:           { position: 'absolute', bottom: 24, right: 20, width: 56, height: 56, borderRadius: 28, alignItems: 'center', justifyContent: 'center', elevation: 6, shadowOffset: { width: 0, height: 3 }, shadowOpacity: 0.3, shadowRadius: 6 },
  fabTxt:        { color: '#fff', fontSize: 28, lineHeight: 32 },
});

const ms = StyleSheet.create({
  overlay: { flex: 1, justifyContent: 'flex-end' },
  sheet:   { borderTopLeftRadius: 24, borderTopRightRadius: 24, padding: 24, paddingBottom: 40 },
  title:   { fontSize: 18, fontWeight: '700', marginBottom: 16 },
  lbl:     { fontSize: 13, fontWeight: '600', marginBottom: 6 },
  err:     { fontSize: 13, marginBottom: 8 },
  chip:    { flexDirection: 'row', alignItems: 'center', borderWidth: 1.5, borderRadius: 20, paddingHorizontal: 12, paddingVertical: 6, marginRight: 8, gap: 4 },
  chipIco: { fontSize: 14 },
  chipLbl: { fontSize: 12, fontWeight: '600' },
  input:   { borderRadius: 12, borderWidth: 1, padding: 14, fontSize: 18, fontWeight: '700', marginBottom: 16 },
  btns:    { gap: 10 },
  btn:     { paddingVertical: 14, borderRadius: 14, alignItems: 'center' },
  btnTxt:  { color: '#fff', fontSize: 15, fontWeight: '700' },
});
