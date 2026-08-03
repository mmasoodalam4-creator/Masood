import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, ScrollView, StyleSheet, Alert, Modal, Switch } from 'react-native';
import * as Haptics from 'expo-haptics';
import { useTheme } from '../context/ThemeContext';
import { useFinance } from '../context/FinanceContext';
import { formatAmount } from '../constants/currencies';
import EmptyState from '../components/EmptyState';

const ACC_TYPES = [
  { id: 'checking',  label: 'Checking',   icon: '🏦' },
  { id: 'savings',   label: 'Savings',     icon: '💰' },
  { id: 'credit',    label: 'Credit Card', icon: '💳' },
  { id: 'cash',      label: 'Cash',        icon: '💵' },
  { id: 'investment',label: 'Investment',  icon: '📈' },
  { id: 'crypto',    label: 'Crypto',      icon: '₿'  },
  { id: 'loan',      label: 'Loan',        icon: '🏧' },
];

const ACC_COLORS = ['#3B82F6','#10B981','#F59E0B','#EF4444','#8B5CF6','#EC4899','#06B6D4','#F97316'];
const ACC_ICONS  = ['🏦','💰','💳','💵','📈','₿','🏧','🏠','🚗','✈️','🛡️','📊'];

function AccountModal({ visible, onClose, onSave, initial }) {
  const { theme } = useTheme();
  const [name,    setName]    = useState(initial?.name    || '');
  const [type,    setType]    = useState(initial?.type    || 'checking');
  const [balance, setBalance] = useState(initial?.balance ? String(initial.balance) : '0');
  const [icon,    setIcon]    = useState(initial?.icon    || '🏦');
  const [color,   setColor]   = useState(initial?.color   || ACC_COLORS[0]);
  const [inNet,   setInNet]   = useState(initial?.includeInNet !== false);
  const [err, setErr] = useState('');

  function submit() {
    if (!name.trim()) return setErr('Account name is required.');
    const bal = parseFloat(balance);
    if (isNaN(bal)) return setErr('Enter a valid balance.');
    setErr('');
    onSave({ name: name.trim(), type, balance: bal, icon, color, includeInNet: inNet });
  }

  if (!visible) return null;
  const inp = [ms.input, { backgroundColor: theme.inputBg, borderColor: theme.inputBorder, color: theme.text }];
  const lbl = [ms.lbl, { color: theme.textSecondary }];

  return (
    <Modal transparent animationType="slide" visible={visible} onRequestClose={onClose}>
      <View style={[ms.overlay, { backgroundColor: theme.overlay }]}>
        <ScrollView style={[ms.sheet, { backgroundColor: theme.card }]} keyboardShouldPersistTaps="handled">
          <Text style={[ms.title, { color: theme.text }]}>{initial ? 'Edit Account' : 'New Account'}</Text>
          {err ? <Text style={{ color: theme.danger, fontSize: 13, marginBottom: 8 }}>{err}</Text> : null}

          <Text style={lbl}>Account Name</Text>
          <TextInput style={inp} value={name} onChangeText={setName} placeholder="e.g. Chase Checking" placeholderTextColor={theme.textMuted} />

          <Text style={lbl}>Type</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginBottom: 14 }}>
            {ACC_TYPES.map(t => {
              const sel = type === t.id;
              return (
                <TouchableOpacity key={t.id} onPress={() => { setType(t.id); setIcon(t.icon); }}
                  style={[ms.chip, { borderColor: sel ? theme.accent.primary : theme.inputBorder, backgroundColor: sel ? theme.accent.primary : 'transparent' }]}>
                  <Text style={ms.chipIco}>{t.icon}</Text>
                  <Text style={[ms.chipLbl, { color: sel ? '#fff' : theme.textSecondary }]}>{t.label}</Text>
                </TouchableOpacity>
              );
            })}
          </ScrollView>

          <Text style={lbl}>Current Balance</Text>
          <TextInput style={inp} value={balance} onChangeText={setBalance} keyboardType="decimal-pad" placeholder="0.00" placeholderTextColor={theme.textMuted} />

          <Text style={lbl}>Icon</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginBottom: 14 }}>
            {ACC_ICONS.map(ic => (
              <TouchableOpacity key={ic} onPress={() => setIcon(ic)}
                style={[ms.iconBtn, { backgroundColor: icon === ic ? theme.accent.primary + '22' : theme.inputBg, borderColor: icon === ic ? theme.accent.primary : theme.inputBorder }]}>
                <Text style={{ fontSize: 22 }}>{ic}</Text>
              </TouchableOpacity>
            ))}
          </ScrollView>

          <Text style={lbl}>Color</Text>
          <View style={ms.colorsRow}>
            {ACC_COLORS.map(c => (
              <TouchableOpacity key={c} onPress={() => setColor(c)}
                style={[ms.colorCircle, { backgroundColor: c, borderWidth: color === c ? 3 : 0, borderColor: '#fff' }]} />
            ))}
          </View>

          <View style={[ms.switchRow, { borderTopColor: theme.separator }]}>
            <View>
              <Text style={[ms.switchLbl, { color: theme.text }]}>Include in Net Worth</Text>
              <Text style={[ms.switchSub, { color: theme.textMuted }]}>Count balance toward total</Text>
            </View>
            <Switch value={inNet} onValueChange={setInNet} trackColor={{ true: theme.accent.primary }} />
          </View>

          <View style={[ms.btns, { marginBottom: 40 }]}>
            <TouchableOpacity style={[ms.btn, { backgroundColor: theme.accent.primary }]} onPress={submit}>
              <Text style={ms.btnTxt}>{initial ? 'Update' : 'Add Account'}</Text>
            </TouchableOpacity>
            <TouchableOpacity style={[ms.btn, { backgroundColor: theme.inputBg }]} onPress={onClose}>
              <Text style={[ms.btnTxt, { color: theme.textSecondary }]}>Cancel</Text>
            </TouchableOpacity>
          </View>
        </ScrollView>
      </View>
    </Modal>
  );
}

export default function AccountsScreen() {
  const { theme, settings } = useTheme();
  const { accounts, netWorth, addAccount, updateAccount, deleteAccount } = useFinance();
  const [modal, setModal]     = useState(false);
  const [editing, setEditing] = useState(null);

  function handleSave(data) {
    if (editing) updateAccount(editing.id, data);
    else         addAccount(data);
    setModal(false); setEditing(null);
  }

  function confirmDelete(id) {
    Alert.alert('Delete Account', 'Transactions linked to this account will remain.', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Delete', style: 'destructive', onPress: () => deleteAccount(id) },
    ]);
  }

  return (
    <View style={[s.screen, { backgroundColor: theme.bg }]}>
      <ScrollView contentContainerStyle={{ padding: 16, paddingBottom: 30 }} showsVerticalScrollIndicator={false}>
        <View style={[s.netWorth, { backgroundColor: theme.card, borderColor: theme.cardBorder }]}>
          <Text style={[s.nwLbl, { color: theme.textMuted }]}>Total Net Worth</Text>
          <Text style={[s.nwAmt, { color: theme.text }]}>{formatAmount(netWorth, settings.currency)}</Text>
        </View>

        {accounts.length === 0
          ? <EmptyState emoji="🏦" title="No accounts" subtitle="Add your bank accounts, credit cards, and cash wallets." />
          : accounts.map(acc => (
              <View key={acc.id} style={[s.accCard, { backgroundColor: acc.color + '18', borderColor: acc.color + '44' }]}>
                <View style={[s.accIcon, { backgroundColor: acc.color + '33' }]}>
                  <Text style={s.accIcoTxt}>{acc.icon}</Text>
                </View>
                <View style={s.accMid}>
                  <Text style={[s.accName, { color: theme.text }]}>{acc.name}</Text>
                  <Text style={[s.accType, { color: theme.textMuted }]}>{ACC_TYPES.find(t => t.id === acc.type)?.label || acc.type}</Text>
                </View>
                <View style={s.accRight}>
                  <Text style={[s.accBal, { color: acc.balance < 0 ? theme.danger : theme.text }]}>{formatAmount(acc.balance, settings.currency)}</Text>
                  {!acc.includeInNet && <Text style={[s.excluded, { color: theme.textMuted }]}>excluded</Text>}
                </View>
                <TouchableOpacity onPress={() => { setEditing(acc); setModal(true); }} style={s.accAction}>
                  <Text style={s.accActTxt}>✏️</Text>
                </TouchableOpacity>
                <TouchableOpacity onPress={() => confirmDelete(acc.id)} style={s.accAction}>
                  <Text style={s.accActTxt}>🗑️</Text>
                </TouchableOpacity>
              </View>
            ))
        }
      </ScrollView>

      <TouchableOpacity style={[s.fab, { backgroundColor: theme.accent.primary }]} onPress={() => { setEditing(null); setModal(true); }}>
        <Text style={s.fabTxt}>+</Text>
      </TouchableOpacity>

      <AccountModal visible={modal} onClose={() => { setModal(false); setEditing(null); }} onSave={handleSave} initial={editing} />
    </View>
  );
}

const s = StyleSheet.create({
  screen:    { flex: 1 },
  netWorth:  { borderRadius: 16, borderWidth: 1, padding: 16, marginBottom: 16, alignItems: 'center' },
  nwLbl:     { fontSize: 13, marginBottom: 4 },
  nwAmt:     { fontSize: 28, fontWeight: '800' },
  accCard:   { flexDirection: 'row', alignItems: 'center', borderRadius: 14, borderWidth: 1, padding: 14, marginBottom: 10 },
  accIcon:   { width: 48, height: 48, borderRadius: 24, alignItems: 'center', justifyContent: 'center', marginRight: 12 },
  accIcoTxt: { fontSize: 24 },
  accMid:    { flex: 1 },
  accName:   { fontSize: 15, fontWeight: '700' },
  accType:   { fontSize: 12, marginTop: 2 },
  accRight:  { alignItems: 'flex-end', marginRight: 8 },
  accBal:    { fontSize: 16, fontWeight: '800' },
  excluded:  { fontSize: 10, marginTop: 2 },
  accAction: { padding: 4 },
  accActTxt: { fontSize: 18 },
  fab:       { position: 'absolute', bottom: 24, right: 20, width: 56, height: 56, borderRadius: 28, alignItems: 'center', justifyContent: 'center', elevation: 6, shadowOffset: { width: 0, height: 3 }, shadowOpacity: 0.3, shadowRadius: 6 },
  fabTxt:    { color: '#fff', fontSize: 28, lineHeight: 32 },
});

const ms = StyleSheet.create({
  overlay:    { flex: 1, justifyContent: 'flex-end' },
  sheet:      { borderTopLeftRadius: 24, borderTopRightRadius: 24, padding: 24, maxHeight: '85%' },
  title:      { fontSize: 18, fontWeight: '700', marginBottom: 16 },
  lbl:        { fontSize: 13, fontWeight: '600', marginBottom: 6 },
  input:      { borderRadius: 12, borderWidth: 1, padding: 14, fontSize: 15, marginBottom: 14 },
  chip:       { flexDirection: 'row', alignItems: 'center', borderWidth: 1.5, borderRadius: 20, paddingHorizontal: 12, paddingVertical: 6, marginRight: 8, gap: 4 },
  chipIco:    { fontSize: 14 },
  chipLbl:    { fontSize: 12, fontWeight: '600' },
  iconBtn:    { width: 48, height: 48, borderRadius: 12, alignItems: 'center', justifyContent: 'center', marginRight: 8, borderWidth: 1.5 },
  colorsRow:  { flexDirection: 'row', flexWrap: 'wrap', gap: 10, marginBottom: 16 },
  colorCircle:{ width: 34, height: 34, borderRadius: 17 },
  switchRow:  { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingVertical: 14, borderTopWidth: 1, marginBottom: 16 },
  switchLbl:  { fontSize: 15, fontWeight: '600' },
  switchSub:  { fontSize: 12, marginTop: 2 },
  btns:       { gap: 10 },
  btn:        { paddingVertical: 14, borderRadius: 14, alignItems: 'center' },
  btnTxt:     { color: '#fff', fontSize: 15, fontWeight: '700' },
});
