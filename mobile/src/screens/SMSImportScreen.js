import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, ScrollView, StyleSheet, Alert, Platform } from 'react-native';
import * as Haptics from 'expo-haptics';
import { useTheme } from '../context/ThemeContext';
import { useFinance } from '../context/FinanceContext';
import { parseBulkSMS, parseBankSMS, SAMPLE_SMS } from '../utils/smsParser';
import { formatAmount } from '../constants/currencies';
import { getCategoryById } from '../constants/categories';

export default function SMSImportScreen({ navigation }) {
  const { theme, settings } = useTheme();
  const { importTransactions, expenseCategories, incomeCategories } = useFinance();
  const [text, setText] = useState('');
  const [parsed, setParsed] = useState([]);
  const [selected, setSelected] = useState(new Set());
  const [step, setStep] = useState('input'); // input | review | done

  function handleParse() {
    if (!text.trim()) return Alert.alert('Empty', 'Paste one or more bank SMS messages first.');
    const results = parseBulkSMS(text);
    if (results.length === 0)
      return Alert.alert('Not Recognised', 'Could not find any valid bank transactions in the text. Make sure you paste the SMS text directly.');
    setParsed(results);
    setSelected(new Set(results.map((_, i) => i)));
    setStep('review');
  }

  function handleImport() {
    const toImport = parsed.filter((_, i) => selected.has(i));
    if (toImport.length === 0) return Alert.alert('None Selected', 'Select at least one transaction to import.');
    const count = importTransactions(toImport);
    if (settings.haptics) Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    setStep('done');
  }

  function toggleSelect(i) {
    setSelected(prev => {
      const next = new Set(prev);
      next.has(i) ? next.delete(i) : next.add(i);
      return next;
    });
  }

  if (step === 'done') {
    return (
      <View style={[s.screen, { backgroundColor: theme.bg, justifyContent: 'center', alignItems: 'center', padding: 32 }]}>
        <Text style={s.doneEmoji}>✅</Text>
        <Text style={[s.doneTitle, { color: theme.text }]}>Imported Successfully</Text>
        <Text style={[s.doneSub, { color: theme.textMuted }]}>{selected.size} transaction{selected.size !== 1 ? 's' : ''} added to your account.</Text>
        <TouchableOpacity style={[s.doneBtn, { backgroundColor: theme.accent.primary }]} onPress={() => navigation.goBack()}>
          <Text style={s.doneBtnTxt}>Go Back</Text>
        </TouchableOpacity>
      </View>
    );
  }

  if (step === 'review') {
    return (
      <View style={[s.screen, { backgroundColor: theme.bg }]}>
        <View style={[s.reviewHdr, { backgroundColor: theme.card, borderBottomColor: theme.separator }]}>
          <Text style={[s.reviewTitle, { color: theme.text }]}>{parsed.length} transaction{parsed.length !== 1 ? 's' : ''} found</Text>
          <Text style={[s.reviewSub, { color: theme.textMuted }]}>{selected.size} selected — tap to toggle</Text>
          <View style={s.reviewBtns}>
            <TouchableOpacity onPress={() => setSelected(new Set(parsed.map((_, i) => i)))} style={[s.smallBtn, { borderColor: theme.accent.primary }]}>
              <Text style={[s.smallBtnTxt, { color: theme.accent.primary }]}>Select All</Text>
            </TouchableOpacity>
            <TouchableOpacity onPress={() => setSelected(new Set())} style={[s.smallBtn, { borderColor: theme.inputBorder }]}>
              <Text style={[s.smallBtnTxt, { color: theme.textSecondary }]}>Deselect All</Text>
            </TouchableOpacity>
          </View>
        </View>

        <ScrollView contentContainerStyle={{ padding: 16, paddingBottom: 100 }}>
          {parsed.map((tx, i) => {
            const cats = tx.type === 'income' ? incomeCategories : expenseCategories;
            const cat  = getCategoryById(tx.category, cats);
            const sel  = selected.has(i);
            return (
              <TouchableOpacity key={i} onPress={() => toggleSelect(i)} activeOpacity={0.8}
                style={[s.parseCard, { backgroundColor: theme.card, borderColor: sel ? theme.accent.primary : theme.cardBorder }]}>
                <View style={[s.checkBox, { backgroundColor: sel ? theme.accent.primary : 'transparent', borderColor: sel ? theme.accent.primary : theme.inputBorder }]}>
                  {sel && <Text style={s.checkMark}>✓</Text>}
                </View>
                <Text style={[s.parseIco, { backgroundColor: cat.color + '22' }]}> {cat.icon} </Text>
                <View style={s.parseMid}>
                  <Text style={[s.parseDesc, { color: theme.text }]}>{tx.description}</Text>
                  <Text style={[s.parseMeta, { color: theme.textMuted }]}>{cat.name} · {tx.date}</Text>
                  {tx.note ? <Text style={[s.parseMeta, { color: theme.textMuted }]}>{tx.note}</Text> : null}
                </View>
                <View style={s.parseRight}>
                  <Text style={[s.parseAmt, { color: tx.type === 'income' ? theme.income : theme.expense }]}>
                    {tx.type === 'income' ? '+' : '-'}{formatAmount(tx.amount, settings.currency)}
                  </Text>
                  <Text style={[s.confBadge, { backgroundColor: tx.confidence === 'high' ? theme.income + '22' : theme.warning + '22', color: tx.confidence === 'high' ? theme.income : theme.warning }]}>
                    {tx.confidence}
                  </Text>
                </View>
              </TouchableOpacity>
            );
          })}
        </ScrollView>

        <View style={[s.bottomBar, { backgroundColor: theme.card, borderTopColor: theme.separator }]}>
          <TouchableOpacity style={[s.backBtn, { borderColor: theme.inputBorder }]} onPress={() => setStep('input')}>
            <Text style={[s.backBtnTxt, { color: theme.textSecondary }]}>← Back</Text>
          </TouchableOpacity>
          <TouchableOpacity style={[s.importBtn, { backgroundColor: theme.accent.primary }]} onPress={handleImport}>
            <Text style={s.importBtnTxt}>Import {selected.size} Transaction{selected.size !== 1 ? 's' : ''}</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  }

  // Input step
  return (
    <ScrollView style={[s.screen, { backgroundColor: theme.bg }]} contentContainerStyle={{ padding: 20, paddingBottom: 40 }} keyboardShouldPersistTaps="handled">
      {/* Info banner */}
      <View style={[s.infoBanner, { backgroundColor: theme.accent.light, borderColor: theme.accent.primary }]}>
        <Text style={[s.infoTitle, { color: theme.accent.dark }]}>📲 How to Import Bank SMS</Text>
        <Text style={[s.infoTxt, { color: theme.accent.dark }]}>
          {Platform.OS === 'ios'
            ? '1. Open your Messages app\n2. Find SMS alerts from your bank\n3. Copy the full message text\n4. Paste it below\n\nYou can paste multiple messages at once — separate them with a blank line.'
            : '1. Open your Messages app\n2. Find and copy your bank SMS alerts\n3. Paste them below\n\nPaste multiple messages at once for bulk import.'}
        </Text>
      </View>

      <Text style={[s.label, { color: theme.textSecondary }]}>Paste Bank SMS Message(s)</Text>
      <TextInput
        style={[s.bigInput, { backgroundColor: theme.inputBg, borderColor: theme.inputBorder, color: theme.text }]}
        value={text}
        onChangeText={setText}
        placeholder={'Paste your bank SMS messages here...\n\nExample:\nINR 1,500 debited from A/C XX1234. Avl Bal: INR 45,230'}
        placeholderTextColor={theme.textMuted}
        multiline
        textAlignVertical="top"
      />

      <TouchableOpacity style={[s.parseBtn, { backgroundColor: theme.accent.primary }]} onPress={handleParse}>
        <Text style={s.parseBtnTxt}>Parse Messages →</Text>
      </TouchableOpacity>

      {/* Sample messages */}
      <Text style={[s.sampleTitle, { color: theme.textSecondary }]}>Try with a sample message:</Text>
      {SAMPLE_SMS.map((msg, i) => (
        <TouchableOpacity key={i} onPress={() => setText(msg)}
          style={[s.sampleCard, { backgroundColor: theme.card, borderColor: theme.cardBorder }]}>
          <Text style={[s.sampleTxt, { color: theme.text }]} numberOfLines={2}>{msg}</Text>
          <Text style={[s.sampleUse, { color: theme.accent.primary }]}>Use this →</Text>
        </TouchableOpacity>
      ))}
    </ScrollView>
  );
}

const s = StyleSheet.create({
  screen:      { flex: 1 },
  infoBanner:  { borderRadius: 14, borderWidth: 1, padding: 14, marginBottom: 20 },
  infoTitle:   { fontSize: 14, fontWeight: '700', marginBottom: 6 },
  infoTxt:     { fontSize: 13, lineHeight: 20 },
  label:       { fontSize: 13, fontWeight: '600', marginBottom: 8 },
  bigInput:    { borderRadius: 14, borderWidth: 1, padding: 14, fontSize: 14, height: 160, marginBottom: 16, lineHeight: 22 },
  parseBtn:    { paddingVertical: 15, borderRadius: 14, alignItems: 'center', marginBottom: 24 },
  parseBtnTxt: { color: '#fff', fontSize: 16, fontWeight: '800' },
  sampleTitle: { fontSize: 13, fontWeight: '600', marginBottom: 10 },
  sampleCard:  { borderRadius: 12, borderWidth: 1, padding: 12, marginBottom: 8 },
  sampleTxt:   { fontSize: 13, lineHeight: 18, marginBottom: 4 },
  sampleUse:   { fontSize: 12, fontWeight: '600' },
  // review
  reviewHdr:   { padding: 16, borderBottomWidth: 1 },
  reviewTitle: { fontSize: 17, fontWeight: '700' },
  reviewSub:   { fontSize: 13, marginTop: 2, marginBottom: 10 },
  reviewBtns:  { flexDirection: 'row', gap: 8 },
  smallBtn:    { paddingHorizontal: 14, paddingVertical: 6, borderRadius: 20, borderWidth: 1 },
  smallBtnTxt: { fontSize: 13, fontWeight: '600' },
  parseCard:   { flexDirection: 'row', alignItems: 'center', borderRadius: 14, borderWidth: 2, padding: 12, marginBottom: 10 },
  checkBox:    { width: 24, height: 24, borderRadius: 12, borderWidth: 2, alignItems: 'center', justifyContent: 'center', marginRight: 10 },
  checkMark:   { color: '#fff', fontSize: 14, fontWeight: '700' },
  parseIco:    { fontSize: 18, borderRadius: 20, overflow: 'hidden', marginRight: 10, paddingHorizontal: 4 },
  parseMid:    { flex: 1 },
  parseDesc:   { fontSize: 14, fontWeight: '600' },
  parseMeta:   { fontSize: 12, marginTop: 2 },
  parseRight:  { alignItems: 'flex-end', gap: 4 },
  parseAmt:    { fontSize: 15, fontWeight: '800' },
  confBadge:   { fontSize: 10, fontWeight: '700', paddingHorizontal: 6, paddingVertical: 2, borderRadius: 6, overflow: 'hidden' },
  bottomBar:   { position: 'absolute', bottom: 0, left: 0, right: 0, flexDirection: 'row', padding: 16, gap: 12, borderTopWidth: 1 },
  backBtn:     { flex: 1, paddingVertical: 14, borderRadius: 14, alignItems: 'center', borderWidth: 1 },
  backBtnTxt:  { fontSize: 15, fontWeight: '600' },
  importBtn:   { flex: 2, paddingVertical: 14, borderRadius: 14, alignItems: 'center' },
  importBtnTxt:{ color: '#fff', fontSize: 15, fontWeight: '800' },
  // done
  doneEmoji:   { fontSize: 72, marginBottom: 16 },
  doneTitle:   { fontSize: 22, fontWeight: '800', marginBottom: 8 },
  doneSub:     { fontSize: 15, textAlign: 'center', marginBottom: 32 },
  doneBtn:     { paddingHorizontal: 32, paddingVertical: 14, borderRadius: 14 },
  doneBtnTxt:  { color: '#fff', fontSize: 16, fontWeight: '800' },
});
