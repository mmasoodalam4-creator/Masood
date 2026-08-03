import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, ScrollView, StyleSheet, Alert, Modal } from 'react-native';
import { useTheme } from '../context/ThemeContext';
import { useFinance } from '../context/FinanceContext';
import { CATEGORY_ICONS, CATEGORY_COLORS } from '../constants/categories';

function CatModal({ visible, onClose, onSave, initial, type }) {
  const { theme } = useTheme();
  const [name,  setName]  = useState(initial?.name  || '');
  const [icon,  setIcon]  = useState(initial?.icon  || '📦');
  const [color, setColor] = useState(initial?.color || CATEGORY_COLORS[0]);
  const [err, setErr] = useState('');

  function submit() {
    if (!name.trim()) return setErr('Name is required.');
    setErr('');
    onSave({ name: name.trim(), icon, color });
  }

  if (!visible) return null;
  return (
    <Modal transparent animationType="slide" visible={visible} onRequestClose={onClose}>
      <View style={[ms.overlay, { backgroundColor: theme.overlay }]}>
        <ScrollView style={[ms.sheet, { backgroundColor: theme.card }]} keyboardShouldPersistTaps="handled">
          <Text style={[ms.title, { color: theme.text }]}>{initial ? 'Edit Category' : `New ${type === 'income' ? 'Income' : 'Expense'} Category`}</Text>
          {err ? <Text style={{ color: theme.danger, fontSize: 13, marginBottom: 8 }}>{err}</Text> : null}

          <Text style={[ms.lbl, { color: theme.textSecondary }]}>Name</Text>
          <TextInput style={[ms.input, { backgroundColor: theme.inputBg, borderColor: theme.inputBorder, color: theme.text }]}
            value={name} onChangeText={setName} placeholder="Category name" placeholderTextColor={theme.textMuted} />

          <Text style={[ms.lbl, { color: theme.textSecondary }]}>Icon</Text>
          <View style={ms.grid}>
            {CATEGORY_ICONS.map(ic => (
              <TouchableOpacity key={ic} onPress={() => setIcon(ic)}
                style={[ms.iconBtn, { backgroundColor: icon === ic ? theme.accent.primary + '22' : theme.inputBg, borderColor: icon === ic ? theme.accent.primary : theme.inputBorder }]}>
                <Text style={{ fontSize: 22 }}>{ic}</Text>
              </TouchableOpacity>
            ))}
          </View>

          <Text style={[ms.lbl, { color: theme.textSecondary }]}>Color</Text>
          <View style={ms.colorsRow}>
            {CATEGORY_COLORS.map(c => (
              <TouchableOpacity key={c} onPress={() => setColor(c)}
                style={[ms.colorCircle, { backgroundColor: c, borderWidth: color === c ? 3 : 0, borderColor: '#fff' }]} />
            ))}
          </View>

          <View style={[ms.preview, { backgroundColor: color + '22', borderColor: color }]}>
            <Text style={{ fontSize: 28 }}>{icon}</Text>
            <Text style={[ms.prevName, { color }]}>{name || 'Preview'}</Text>
          </View>

          <View style={[ms.btns, { marginBottom: 40 }]}>
            <TouchableOpacity style={[ms.btn, { backgroundColor: theme.accent.primary }]} onPress={submit}>
              <Text style={ms.btnTxt}>{initial ? 'Update' : 'Add Category'}</Text>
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

function CatList({ categories, type, onEdit, onDelete, onAdd, theme }) {
  return (
    <View style={cl.wrap}>
      <View style={cl.header}>
        <Text style={[cl.title, { color: theme.textSecondary }]}>{type === 'income' ? 'INCOME' : 'EXPENSE'} CATEGORIES</Text>
        <TouchableOpacity onPress={onAdd} style={[cl.addBtn, { backgroundColor: theme.accent.primary }]}>
          <Text style={cl.addTxt}>+ Add</Text>
        </TouchableOpacity>
      </View>
      <View style={[cl.list, { backgroundColor: theme.card, borderColor: theme.cardBorder }]}>
        {categories.map(cat => (
          <View key={cat.id} style={[cl.row, { borderBottomColor: theme.separator }]}>
            <View style={[cl.ico, { backgroundColor: cat.color + '22' }]}>
              <Text style={{ fontSize: 20 }}>{cat.icon}</Text>
            </View>
            <Text style={[cl.name, { color: theme.text }]}>{cat.name}</Text>
            <View style={[cl.badge, { backgroundColor: cat.color + '22' }]}>
              <View style={[cl.dot, { backgroundColor: cat.color }]} />
            </View>
            <TouchableOpacity onPress={() => onEdit(cat)} style={cl.action}><Text style={{ fontSize: 16 }}>✏️</Text></TouchableOpacity>
            <TouchableOpacity onPress={() => onDelete(cat.id)} style={cl.action}><Text style={{ fontSize: 16 }}>🗑️</Text></TouchableOpacity>
          </View>
        ))}
      </View>
    </View>
  );
}

export default function CategoriesScreen() {
  const { theme }  = useTheme();
  const { expenseCategories, incomeCategories, addCategory, updateCategory, deleteCategory } = useFinance();
  const [modal, setModal]     = useState({ visible: false, type: 'expense', initial: null });

  function openAdd(type) { setModal({ visible: true, type, initial: null }); }
  function openEdit(cat, type) { setModal({ visible: true, type, initial: cat }); }

  function handleSave(data) {
    if (modal.initial) updateCategory(modal.initial.id, modal.type, data);
    else               addCategory(data, modal.type);
    setModal(p => ({ ...p, visible: false }));
  }

  function confirmDelete(id, type) {
    Alert.alert('Delete Category', 'Transactions with this category will show "Other".', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Delete', style: 'destructive', onPress: () => deleteCategory(id, type) },
    ]);
  }

  return (
    <ScrollView style={[s.screen, { backgroundColor: theme.bg }]} contentContainerStyle={{ padding: 16, paddingBottom: 40 }}>
      <CatList categories={expenseCategories} type="expense" theme={theme}
        onAdd={() => openAdd('expense')}
        onEdit={cat => openEdit(cat, 'expense')}
        onDelete={id => confirmDelete(id, 'expense')} />

      <CatList categories={incomeCategories} type="income" theme={theme}
        onAdd={() => openAdd('income')}
        onEdit={cat => openEdit(cat, 'income')}
        onDelete={id => confirmDelete(id, 'income')} />

      <CatModal visible={modal.visible} type={modal.type} initial={modal.initial}
        onClose={() => setModal(p => ({ ...p, visible: false }))} onSave={handleSave} />
    </ScrollView>
  );
}

const s = StyleSheet.create({
  screen: { flex: 1 },
});

const cl = StyleSheet.create({
  wrap:   { marginBottom: 20 },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 },
  title:  { fontSize: 11, fontWeight: '700', letterSpacing: 0.8 },
  addBtn: { paddingHorizontal: 14, paddingVertical: 6, borderRadius: 20 },
  addTxt: { color: '#fff', fontSize: 13, fontWeight: '700' },
  list:   { borderRadius: 14, borderWidth: 1, overflow: 'hidden' },
  row:    { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 12, paddingVertical: 12, borderBottomWidth: 1 },
  ico:    { width: 36, height: 36, borderRadius: 18, alignItems: 'center', justifyContent: 'center', marginRight: 10 },
  name:   { flex: 1, fontSize: 15, fontWeight: '500' },
  badge:  { padding: 4, borderRadius: 8, marginRight: 8 },
  dot:    { width: 10, height: 10, borderRadius: 5 },
  action: { padding: 6 },
});

const ms = StyleSheet.create({
  overlay:    { flex: 1, justifyContent: 'flex-end' },
  sheet:      { borderTopLeftRadius: 24, borderTopRightRadius: 24, padding: 24, maxHeight: '85%' },
  title:      { fontSize: 18, fontWeight: '700', marginBottom: 16 },
  lbl:        { fontSize: 13, fontWeight: '600', marginBottom: 8 },
  input:      { borderRadius: 12, borderWidth: 1, padding: 14, fontSize: 15, marginBottom: 14 },
  grid:       { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 14 },
  iconBtn:    { width: 48, height: 48, borderRadius: 12, alignItems: 'center', justifyContent: 'center', borderWidth: 1.5 },
  colorsRow:  { flexDirection: 'row', flexWrap: 'wrap', gap: 10, marginBottom: 16 },
  colorCircle:{ width: 34, height: 34, borderRadius: 17 },
  preview:    { flexDirection: 'row', alignItems: 'center', gap: 12, borderRadius: 12, borderWidth: 1, padding: 14, marginBottom: 16 },
  prevName:   { fontSize: 16, fontWeight: '700' },
  btns:       { gap: 10 },
  btn:        { paddingVertical: 14, borderRadius: 14, alignItems: 'center' },
  btnTxt:     { color: '#fff', fontSize: 15, fontWeight: '700' },
});
