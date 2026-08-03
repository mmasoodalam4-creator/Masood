import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, ScrollView, StyleSheet, Alert, KeyboardAvoidingView, Platform } from 'react-native';
import * as Haptics from 'expo-haptics';
import { useTheme } from '../context/ThemeContext';
import { useFinance } from '../context/FinanceContext';
import { getCurrencySymbol } from '../constants/currencies';

export default function AddTransactionScreen({ navigation, route }) {
  const { type: initType = 'expense', tx: editTx } = route.params || {};
  const { theme, settings } = useTheme();
  const finance = useFinance();

  const [type, setType]         = useState(editTx?.type || initType);
  const [amount, setAmount]     = useState(editTx ? String(editTx.amount) : '');
  const [desc, setDesc]         = useState(editTx?.description || '');
  const [category, setCategory] = useState(editTx?.category || null);
  const [date, setDate]         = useState(editTx?.date || new Date().toISOString().split('T')[0]);
  const [note, setNote]         = useState(editTx?.note || '');
  const [accountId, setAccId]   = useState(editTx?.accountId || finance.accounts[0]?.id || null);

  const cats = type === 'income' ? finance.incomeCategories : finance.expenseCategories;

  function save() {
    const amt = parseFloat(amount.replace(/,/g, ''));
    if (!amt || amt <= 0) return Alert.alert('Invalid Amount', 'Enter a valid positive amount.');
    if (!desc.trim())     return Alert.alert('Missing Description', 'Please add a description.');
    const cat = category || cats[0]?.id;
    const data = { type, amount: amt, description: desc.trim(), category: cat, date, note, accountId };
    if (editTx) finance.updateTransaction(editTx.id, data);
    else        finance.addTransaction(data);
    if (settings.haptics) Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    navigation.goBack();
  }

  const inp = [s.input, { backgroundColor: theme.inputBg, borderColor: theme.inputBorder, color: theme.text }];
  const lbl = [s.label, { color: theme.textSecondary }];
  const accentBtn = { backgroundColor: type === 'income' ? theme.income : theme.expense };

  return (
    <KeyboardAvoidingView style={{ flex: 1, backgroundColor: theme.bg }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ScrollView contentContainerStyle={s.wrap} keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>

        {/* Type toggle */}
        <View style={[s.toggle, { backgroundColor: theme.inputBg, borderColor: theme.inputBorder }]}>
          {['expense', 'income'].map(t => (
            <TouchableOpacity key={t} style={[s.toggleBtn, type === t && { backgroundColor: t === 'income' ? theme.income : theme.expense }]}
              onPress={() => { setType(t); setCategory(null); }}>
              <Text style={[s.toggleTxt, { color: type === t ? '#fff' : theme.textSecondary }]}>
                {t === 'income' ? '💰 Income' : '💸 Expense'}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* Amount */}
        <Text style={lbl}>Amount</Text>
        <View style={[inp, s.amtRow]}>
          <Text style={[s.sym, { color: theme.textMuted }]}>{getCurrencySymbol(settings.currency)}</Text>
          <TextInput style={[s.amtInput, { color: theme.text }]} value={amount} onChangeText={setAmount}
            keyboardType="decimal-pad" placeholder="0.00" placeholderTextColor={theme.textMuted} autoFocus={!editTx} />
        </View>

        {/* Description */}
        <Text style={lbl}>Description</Text>
        <TextInput style={inp} value={desc} onChangeText={setDesc}
          placeholder={type === 'income' ? 'e.g. Monthly Salary' : 'e.g. Grocery Shopping'} placeholderTextColor={theme.textMuted} />

        {/* Category */}
        <Text style={lbl}>Category</Text>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginBottom: 8 }}>
          {cats.map(c => {
            const sel = (category || cats[0]?.id) === c.id;
            return (
              <TouchableOpacity key={c.id} onPress={() => setCategory(c.id)}
                style={[s.chip, { borderColor: c.color, backgroundColor: sel ? c.color : 'transparent' }]}>
                <Text style={s.chipIco}>{c.icon}</Text>
                <Text style={[s.chipLbl, { color: sel ? '#fff' : c.color }]}>{c.name}</Text>
              </TouchableOpacity>
            );
          })}
        </ScrollView>

        {/* Date */}
        <Text style={lbl}>Date (YYYY-MM-DD)</Text>
        <TextInput style={inp} value={date} onChangeText={setDate} placeholder="2026-08-03" placeholderTextColor={theme.textMuted} keyboardType="numbers-and-punctuation" />

        {/* Account */}
        {finance.accounts.length > 0 && <>
          <Text style={lbl}>Account</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginBottom: 8 }}>
            {finance.accounts.map(a => {
              const sel = (accountId || finance.accounts[0]?.id) === a.id;
              return (
                <TouchableOpacity key={a.id} onPress={() => setAccId(a.id)}
                  style={[s.chip, { borderColor: a.color, backgroundColor: sel ? a.color : 'transparent' }]}>
                  <Text style={s.chipIco}>{a.icon}</Text>
                  <Text style={[s.chipLbl, { color: sel ? '#fff' : a.color }]}>{a.name}</Text>
                </TouchableOpacity>
              );
            })}
          </ScrollView>
        </>}

        {/* Note */}
        <Text style={lbl}>Note (optional)</Text>
        <TextInput style={[inp, { height: 72, textAlignVertical: 'top' }]} value={note} onChangeText={setNote}
          placeholder="Add a note…" placeholderTextColor={theme.textMuted} multiline />

        <TouchableOpacity style={[s.saveBtn, accentBtn]} onPress={save}>
          <Text style={s.saveTxt}>{editTx ? 'Update' : 'Add'} {type === 'income' ? 'Income' : 'Expense'}</Text>
        </TouchableOpacity>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const s = StyleSheet.create({
  wrap:      { padding: 20, paddingBottom: 40, gap: 6 },
  toggle:    { flexDirection: 'row', borderRadius: 12, borderWidth: 1, marginBottom: 12, overflow: 'hidden' },
  toggleBtn: { flex: 1, paddingVertical: 10, alignItems: 'center', borderRadius: 10 },
  toggleTxt: { fontSize: 14, fontWeight: '700' },
  label:     { fontSize: 13, fontWeight: '600', marginTop: 10, marginBottom: 4 },
  input:     { borderRadius: 12, borderWidth: 1, padding: 14, fontSize: 15 },
  amtRow:    { flexDirection: 'row', alignItems: 'center', gap: 4 },
  sym:       { fontSize: 20, fontWeight: '700', paddingLeft: 4 },
  amtInput:  { flex: 1, fontSize: 26, fontWeight: '800', paddingVertical: 4 },
  chip:      { flexDirection: 'row', alignItems: 'center', borderWidth: 1.5, borderRadius: 20, paddingHorizontal: 12, paddingVertical: 6, marginRight: 8, gap: 4 },
  chipIco:   { fontSize: 14 },
  chipLbl:   { fontSize: 12, fontWeight: '600' },
  saveBtn:   { marginTop: 24, paddingVertical: 16, borderRadius: 16, alignItems: 'center' },
  saveTxt:   { color: '#fff', fontSize: 16, fontWeight: '800' },
});
