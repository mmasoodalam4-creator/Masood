import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, ScrollView, StyleSheet, Alert, Modal } from 'react-native';
import * as Haptics from 'expo-haptics';
import { useTheme } from '../context/ThemeContext';
import { useFinance } from '../context/FinanceContext';
import { formatAmount } from '../constants/currencies';
import EmptyState from '../components/EmptyState';

const GOAL_ICONS = ['🏠','🚗','✈️','💍','📚','💻','🏖️','🎓','👶','💰','🏋️','🎸','📷','⛵','🛡️'];
const GOAL_COLORS = ['#7C3AED','#2563EB','#059669','#D97706','#E11D48','#0891B2','#EC4899','#F97316'];

function GoalModal({ visible, onClose, onSave, initial }) {
  const { theme } = useTheme();
  const [name,    setName]    = useState(initial?.name    || '');
  const [target,  setTarget]  = useState(initial?.target  ? String(initial.target) : '');
  const [current, setCurrent] = useState(initial?.current ? String(initial.current) : '0');
  const [icon,    setIcon]    = useState(initial?.icon    || '💰');
  const [color,   setColor]   = useState(initial?.color   || GOAL_COLORS[0]);
  const [deadline,setDeadline]= useState(initial?.deadline || '');
  const [err, setErr] = useState('');

  function submit() {
    if (!name.trim())              return setErr('Name is required.');
    const t = parseFloat(target), c = parseFloat(current);
    if (!t || t <= 0)              return setErr('Enter a valid target amount.');
    if (isNaN(c) || c < 0)        return setErr('Enter a valid current amount.');
    setErr('');
    onSave({ name: name.trim(), target: t, current: c, icon, color, deadline });
  }

  if (!visible) return null;
  return (
    <Modal transparent animationType="slide" visible={visible} onRequestClose={onClose}>
      <View style={[ms.overlay, { backgroundColor: theme.overlay }]}>
        <ScrollView style={[ms.sheet, { backgroundColor: theme.card }]} keyboardShouldPersistTaps="handled">
          <Text style={[ms.title, { color: theme.text }]}>{initial ? 'Edit Goal' : 'New Goal'}</Text>
          {err ? <Text style={[ms.err, { color: theme.danger }]}>{err}</Text> : null}

          <Text style={[ms.lbl, { color: theme.textSecondary }]}>Goal Name</Text>
          <TextInput style={[ms.input, { backgroundColor: theme.inputBg, borderColor: theme.inputBorder, color: theme.text }]}
            value={name} onChangeText={setName} placeholder="e.g. New Car" placeholderTextColor={theme.textMuted} />

          <View style={ms.row}>
            <View style={{ flex: 1 }}>
              <Text style={[ms.lbl, { color: theme.textSecondary }]}>Target</Text>
              <TextInput style={[ms.input, { backgroundColor: theme.inputBg, borderColor: theme.inputBorder, color: theme.text }]}
                value={target} onChangeText={setTarget} keyboardType="decimal-pad" placeholder="0.00" placeholderTextColor={theme.textMuted} />
            </View>
            <View style={{ width: 12 }} />
            <View style={{ flex: 1 }}>
              <Text style={[ms.lbl, { color: theme.textSecondary }]}>Saved So Far</Text>
              <TextInput style={[ms.input, { backgroundColor: theme.inputBg, borderColor: theme.inputBorder, color: theme.text }]}
                value={current} onChangeText={setCurrent} keyboardType="decimal-pad" placeholder="0.00" placeholderTextColor={theme.textMuted} />
            </View>
          </View>

          <Text style={[ms.lbl, { color: theme.textSecondary }]}>Deadline (optional)</Text>
          <TextInput style={[ms.input, { backgroundColor: theme.inputBg, borderColor: theme.inputBorder, color: theme.text }]}
            value={deadline} onChangeText={setDeadline} placeholder="YYYY-MM-DD" placeholderTextColor={theme.textMuted} keyboardType="numbers-and-punctuation" />

          <Text style={[ms.lbl, { color: theme.textSecondary }]}>Icon</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginBottom: 14 }}>
            {GOAL_ICONS.map(ic => (
              <TouchableOpacity key={ic} onPress={() => setIcon(ic)}
                style={[ms.iconBtn, { backgroundColor: icon === ic ? theme.accent.primary + '22' : theme.inputBg, borderColor: icon === ic ? theme.accent.primary : theme.inputBorder }]}>
                <Text style={{ fontSize: 22 }}>{ic}</Text>
              </TouchableOpacity>
            ))}
          </ScrollView>

          <Text style={[ms.lbl, { color: theme.textSecondary }]}>Color</Text>
          <View style={ms.colorsRow}>
            {GOAL_COLORS.map(c => (
              <TouchableOpacity key={c} onPress={() => setColor(c)}
                style={[ms.colorCircle, { backgroundColor: c, borderWidth: color === c ? 3 : 0, borderColor: '#fff' }]} />
            ))}
          </View>

          <View style={[ms.btns, { marginTop: 16, marginBottom: 40 }]}>
            <TouchableOpacity style={[ms.btn, { backgroundColor: theme.accent.primary }]} onPress={submit}>
              <Text style={ms.btnTxt}>{initial ? 'Update Goal' : 'Create Goal'}</Text>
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

function GoalCard({ goal, onEdit, onDelete, onContribute, currency }) {
  const { theme } = useTheme();
  const pct     = Math.min((goal.current / goal.target) * 100, 100);
  const done    = goal.current >= goal.target;
  const remain  = Math.max(goal.target - goal.current, 0);

  return (
    <View style={[gc.card, { backgroundColor: theme.card, borderColor: theme.cardBorder }]}>
      <View style={gc.top}>
        <View style={[gc.iconBox, { backgroundColor: goal.color + '22' }]}>
          <Text style={gc.icon}>{goal.icon}</Text>
        </View>
        <View style={gc.mid}>
          <Text style={[gc.name, { color: theme.text }]}>{goal.name}</Text>
          {goal.deadline && <Text style={[gc.deadline, { color: theme.textMuted }]}>📅 {goal.deadline}</Text>}
        </View>
        <View style={gc.actions}>
          <TouchableOpacity onPress={onEdit}><Text style={gc.actIco}>✏️</Text></TouchableOpacity>
          <TouchableOpacity onPress={onDelete}><Text style={gc.actIco}>🗑️</Text></TouchableOpacity>
        </View>
      </View>

      <View style={gc.amtRow}>
        <Text style={[gc.current, { color: goal.color }]}>{formatAmount(goal.current, currency)}</Text>
        <Text style={[gc.target, { color: theme.textMuted }]}>of {formatAmount(goal.target, currency)}</Text>
      </View>

      <View style={[gc.track, { backgroundColor: theme.separator }]}>
        <View style={[gc.fill, { width: `${pct}%`, backgroundColor: done ? theme.income : goal.color }]} />
      </View>

      <View style={gc.footer}>
        <Text style={[gc.pct, { color: done ? theme.income : goal.color }]}>{pct.toFixed(0)}%{done ? ' 🎉 Complete!' : ''}</Text>
        {!done && <Text style={[gc.remain, { color: theme.textMuted }]}>{formatAmount(remain, currency)} to go</Text>}
      </View>

      {!done && (
        <TouchableOpacity style={[gc.addBtn, { backgroundColor: goal.color + '18', borderColor: goal.color }]} onPress={onContribute}>
          <Text style={[gc.addBtnTxt, { color: goal.color }]}>+ Add Savings</Text>
        </TouchableOpacity>
      )}
    </View>
  );
}

export default function GoalsScreen() {
  const { theme, settings } = useTheme();
  const { goals, addGoal, updateGoal, deleteGoal } = useFinance();
  const [modal, setModal]     = useState(false);
  const [editing, setEditing] = useState(null);
  const [contrib, setContrib] = useState({ visible: false, goalId: null, amount: '' });

  function handleSave(data) {
    if (editing) updateGoal(editing.id, data);
    else         addGoal(data);
    setModal(false); setEditing(null);
  }

  function confirmDelete(id) {
    Alert.alert('Delete Goal', 'Remove this savings goal?', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Delete', style: 'destructive', onPress: () => deleteGoal(id) },
    ]);
  }

  function submitContrib() {
    const amt = parseFloat(contrib.amount);
    if (!amt || amt <= 0) return Alert.alert('Invalid', 'Enter a valid amount.');
    const g = goals.find(g => g.id === contrib.goalId);
    if (g) updateGoal(g.id, { current: Math.min(g.current + amt, g.target) });
    if (settings.haptics) Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    setContrib({ visible: false, goalId: null, amount: '' });
  }

  return (
    <View style={[s.screen, { backgroundColor: theme.bg }]}>
      <ScrollView contentContainerStyle={{ padding: 16, paddingBottom: 30 }} showsVerticalScrollIndicator={false}>
        {goals.length === 0
          ? <EmptyState emoji="🏆" title="No goals yet"
              subtitle="Create savings goals to track your progress toward big purchases."
              action={
                <TouchableOpacity style={[s.addBtn, { backgroundColor: theme.accent.primary }]} onPress={() => setModal(true)}>
                  <Text style={s.addBtnTxt}>Create First Goal</Text>
                </TouchableOpacity>
              } />
          : goals.map(g => (
              <GoalCard key={g.id} goal={g} currency={settings.currency}
                onEdit={() => { setEditing(g); setModal(true); }}
                onDelete={() => confirmDelete(g.id)}
                onContribute={() => setContrib({ visible: true, goalId: g.id, amount: '' })}
              />
            ))
        }
      </ScrollView>

      {goals.length > 0 && (
        <TouchableOpacity style={[s.fab, { backgroundColor: theme.accent.primary }]} onPress={() => { setEditing(null); setModal(true); }}>
          <Text style={s.fabTxt}>+</Text>
        </TouchableOpacity>
      )}

      <GoalModal visible={modal} onClose={() => { setModal(false); setEditing(null); }} onSave={handleSave} initial={editing} />

      {/* Contribute modal */}
      <Modal transparent animationType="fade" visible={contrib.visible} onRequestClose={() => setContrib(p => ({ ...p, visible: false }))}>
        <View style={[ms.overlay, { backgroundColor: theme.overlay, justifyContent: 'center', paddingHorizontal: 24 }]}>
          <View style={[ms.sheet, { backgroundColor: theme.card, borderRadius: 20, paddingBottom: 20 }]}>
            <Text style={[ms.title, { color: theme.text }]}>Add Savings</Text>
            <TextInput style={[ms.input, { backgroundColor: theme.inputBg, borderColor: theme.inputBorder, color: theme.text }]}
              value={contrib.amount} onChangeText={a => setContrib(p => ({ ...p, amount: a }))}
              keyboardType="decimal-pad" placeholder="Amount to add" placeholderTextColor={theme.textMuted} autoFocus />
            <View style={ms.btns}>
              <TouchableOpacity style={[ms.btn, { backgroundColor: theme.accent.primary }]} onPress={submitContrib}>
                <Text style={ms.btnTxt}>Add</Text>
              </TouchableOpacity>
              <TouchableOpacity style={[ms.btn, { backgroundColor: theme.inputBg }]} onPress={() => setContrib(p => ({ ...p, visible: false }))}>
                <Text style={[ms.btnTxt, { color: theme.textSecondary }]}>Cancel</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const s = StyleSheet.create({
  screen:    { flex: 1 },
  addBtn:    { paddingHorizontal: 24, paddingVertical: 12, borderRadius: 14 },
  addBtnTxt: { color: '#fff', fontSize: 15, fontWeight: '700' },
  fab:       { position: 'absolute', bottom: 24, right: 20, width: 56, height: 56, borderRadius: 28, alignItems: 'center', justifyContent: 'center', elevation: 6, shadowOffset: { width: 0, height: 3 }, shadowOpacity: 0.3, shadowRadius: 6 },
  fabTxt:    { color: '#fff', fontSize: 28, lineHeight: 32 },
});

const gc = StyleSheet.create({
  card:      { borderRadius: 16, borderWidth: 1, padding: 16, marginBottom: 14 },
  top:       { flexDirection: 'row', alignItems: 'center', marginBottom: 12 },
  iconBox:   { width: 48, height: 48, borderRadius: 24, alignItems: 'center', justifyContent: 'center', marginRight: 12 },
  icon:      { fontSize: 24 },
  mid:       { flex: 1 },
  name:      { fontSize: 16, fontWeight: '700' },
  deadline:  { fontSize: 12, marginTop: 2 },
  actions:   { flexDirection: 'row', gap: 8 },
  actIco:    { fontSize: 18 },
  amtRow:    { flexDirection: 'row', alignItems: 'baseline', gap: 6, marginBottom: 8 },
  current:   { fontSize: 22, fontWeight: '800' },
  target:    { fontSize: 14 },
  track:     { height: 10, borderRadius: 5, overflow: 'hidden', marginBottom: 6 },
  fill:      { height: 10, borderRadius: 5 },
  footer:    { flexDirection: 'row', justifyContent: 'space-between' },
  pct:       { fontSize: 13, fontWeight: '700' },
  remain:    { fontSize: 12 },
  addBtn:    { marginTop: 12, paddingVertical: 10, borderRadius: 12, alignItems: 'center', borderWidth: 1 },
  addBtnTxt: { fontSize: 14, fontWeight: '700' },
});

const ms = StyleSheet.create({
  overlay:    { flex: 1, justifyContent: 'flex-end' },
  sheet:      { borderTopLeftRadius: 24, borderTopRightRadius: 24, padding: 24 },
  title:      { fontSize: 18, fontWeight: '700', marginBottom: 16 },
  lbl:        { fontSize: 13, fontWeight: '600', marginBottom: 6 },
  err:        { fontSize: 13, marginBottom: 8 },
  row:        { flexDirection: 'row' },
  input:      { borderRadius: 12, borderWidth: 1, padding: 14, fontSize: 15, marginBottom: 14 },
  btns:       { gap: 10 },
  btn:        { paddingVertical: 14, borderRadius: 14, alignItems: 'center' },
  btnTxt:     { color: '#fff', fontSize: 15, fontWeight: '700' },
  iconBtn:    { width: 48, height: 48, borderRadius: 12, alignItems: 'center', justifyContent: 'center', marginRight: 8, borderWidth: 1.5 },
  colorsRow:  { flexDirection: 'row', flexWrap: 'wrap', gap: 10, marginBottom: 8 },
  colorCircle:{ width: 34, height: 34, borderRadius: 17 },
});
