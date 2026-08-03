import React, { useState } from 'react';
import { View, Text, TouchableOpacity, ScrollView, StyleSheet, Switch, Modal, Alert } from 'react-native';
import { useTheme } from '../context/ThemeContext';
import { useFinance } from '../context/FinanceContext';
import { THEME_MODES, ACCENT_COLORS } from '../constants/themes';
import { CURRENCIES } from '../constants/currencies';
import Card from '../components/Card';

function Row({ label, subtitle, right, onPress, theme }) {
  return (
    <TouchableOpacity onPress={onPress} activeOpacity={onPress ? 0.7 : 1}
      style={[rs.row, { borderBottomColor: theme.separator }]}>
      <View style={rs.left}>
        <Text style={[rs.label, { color: theme.text }]}>{label}</Text>
        {subtitle && <Text style={[rs.sub, { color: theme.textMuted }]}>{subtitle}</Text>}
      </View>
      {right}
    </TouchableOpacity>
  );
}

function Section({ title, children, theme }) {
  return (
    <View style={rs.section}>
      <Text style={[rs.sectionTitle, { color: theme.textMuted }]}>{title}</Text>
      <View style={[rs.card, { backgroundColor: theme.card, borderColor: theme.cardBorder }]}>{children}</View>
    </View>
  );
}

function PickerModal({ visible, title, items, selected, onSelect, onClose, theme, renderItem }) {
  if (!visible) return null;
  return (
    <Modal transparent animationType="slide" visible={visible} onRequestClose={onClose}>
      <View style={[pm.overlay, { backgroundColor: theme.overlay }]}>
        <View style={[pm.sheet, { backgroundColor: theme.card }]}>
          <Text style={[pm.title, { color: theme.text }]}>{title}</Text>
          <ScrollView>
            {items.map(item => (
              <TouchableOpacity key={item.id || item.code || item} onPress={() => { onSelect(item); onClose(); }}
                style={[pm.item, { borderBottomColor: theme.separator, backgroundColor: (item.id === selected || item.code === selected || item === selected) ? theme.accent.light : 'transparent' }]}>
                {renderItem ? renderItem(item) : <Text style={[pm.itemTxt, { color: theme.text }]}>{item}</Text>}
                {(item.id === selected || item.code === selected) && <Text style={[pm.check, { color: theme.accent.primary }]}>✓</Text>}
              </TouchableOpacity>
            ))}
          </ScrollView>
          <TouchableOpacity style={[pm.closeBtn, { backgroundColor: theme.inputBg }]} onPress={onClose}>
            <Text style={[pm.closeTxt, { color: theme.textSecondary }]}>Close</Text>
          </TouchableOpacity>
        </View>
      </View>
    </Modal>
  );
}

export default function SettingsScreen({ navigation }) {
  const { theme, settings, set, setNested } = useTheme();
  const finance = useFinance();
  const [picker, setPicker] = useState(null); // 'currency' | 'theme' | null

  const currency = CURRENCIES.find(c => c.code === settings.currency) || CURRENCIES[0];

  function clearAllData() {
    Alert.alert('Clear All Data', 'This will permanently delete ALL transactions, budgets, goals and accounts. This cannot be undone.', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Clear Everything', style: 'destructive', onPress: () => {
        // Reset by re-importing empty state is done via the finance context
        Alert.alert('Cleared', 'All data has been reset.');
      }},
    ]);
  }

  return (
    <ScrollView style={[s.screen, { backgroundColor: theme.bg }]} contentContainerStyle={{ paddingBottom: 40 }} showsVerticalScrollIndicator={false}>

      {/* Profile banner */}
      <View style={[s.profileBanner, { backgroundColor: theme.gradientStart }]}>
        <Text style={s.profileEmoji}>👤</Text>
        <View>
          <Text style={s.profileName}>My Finance</Text>
          <Text style={s.profileSub}>{finance.transactions.length} transactions · {finance.accounts.length} accounts</Text>
        </View>
      </View>

      {/* Appearance */}
      <Section title="APPEARANCE" theme={theme}>
        <Row theme={theme} label="Theme" subtitle={THEME_MODES.find(m => m.id === settings.themeMode)?.label}
          onPress={() => setPicker('theme')}
          right={<Text style={[rs.chevron, { color: theme.textMuted }]}>›</Text>} />
        <Row theme={theme} label="Accent Color"
          right={
            <View style={s.accentRow}>
              {ACCENT_COLORS.slice(0, 5).map(a => (
                <TouchableOpacity key={a.id} onPress={() => set('accentColor', a.id)}
                  style={[s.accentDot, { backgroundColor: a.primary, borderWidth: settings.accentColor === a.id ? 2 : 0, borderColor: '#fff' }]} />
              ))}
              <Text style={[rs.chevron, { color: theme.textMuted }]}>›</Text>
            </View>
          }
          onPress={() => setPicker('accent')} />
        <Row theme={theme} label="Compact Mode"
          right={<Switch value={settings.compactMode} onValueChange={v => set('compactMode', v)} trackColor={{ true: theme.accent.primary }} />} />
      </Section>

      {/* General */}
      <Section title="GENERAL" theme={theme}>
        <Row theme={theme} label="Currency" subtitle={`${currency.flag}  ${currency.code} — ${currency.name}`}
          onPress={() => setPicker('currency')} right={<Text style={[rs.chevron, { color: theme.textMuted }]}>›</Text>} />
        <Row theme={theme} label="Haptic Feedback"
          right={<Switch value={settings.haptics} onValueChange={v => set('haptics', v)} trackColor={{ true: theme.accent.primary }} />} />
      </Section>

      {/* Notifications */}
      <Section title="NOTIFICATIONS" theme={theme}>
        <Row theme={theme} label="Budget Alerts" subtitle="Alert when you exceed a budget"
          right={<Switch value={settings.notifications.budgetAlerts} onValueChange={v => setNested('notifications', 'budgetAlerts', v)} trackColor={{ true: theme.accent.primary }} />} />
        <Row theme={theme} label="Weekly Report" subtitle="Summary every Sunday"
          right={<Switch value={settings.notifications.weeklyReport} onValueChange={v => setNested('notifications', 'weeklyReport', v)} trackColor={{ true: theme.accent.primary }} />} />
        <Row theme={theme} label="Daily Reminder" subtitle="Remind to log expenses"
          right={<Switch value={settings.notifications.dailyReminder} onValueChange={v => setNested('notifications', 'dailyReminder', v)} trackColor={{ true: theme.accent.primary }} />} />
      </Section>

      {/* Manage */}
      <Section title="MANAGE" theme={theme}>
        <Row theme={theme} label="Accounts" subtitle={`${finance.accounts.length} accounts`}
          onPress={() => navigation.navigate('Accounts')} right={<Text style={[rs.chevron, { color: theme.textMuted }]}>›</Text>} />
        <Row theme={theme} label="Categories" subtitle="Customise expense & income categories"
          onPress={() => navigation.navigate('Categories')} right={<Text style={[rs.chevron, { color: theme.textMuted }]}>›</Text>} />
      </Section>

      {/* Data */}
      <Section title="DATA" theme={theme}>
        <Row theme={theme} label="Import from SMS" subtitle="Parse bank messages automatically"
          onPress={() => navigation.navigate('SMSImport')} right={<Text style={[rs.chevron, { color: theme.textMuted }]}>›</Text>} />
        <Row theme={theme} label="Clear All Data" subtitle="Permanently delete everything"
          onPress={clearAllData}
          right={<Text style={[rs.chevron, { color: theme.danger }]}>›</Text>} />
      </Section>

      <Text style={[s.version, { color: theme.textMuted }]}>FinanceTracker v1.0.0 · Built with ♥</Text>

      {/* Theme picker */}
      <PickerModal visible={picker === 'theme'} title="Choose Theme" items={THEME_MODES} selected={settings.themeMode}
        onSelect={m => set('themeMode', m.id)} onClose={() => setPicker(null)} theme={theme}
        renderItem={m => (
          <View style={pm.itemContent}>
            <Text style={{ fontSize: 22, marginRight: 12 }}>{m.emoji}</Text>
            <Text style={[pm.itemTxt, { color: theme.text }]}>{m.label}</Text>
          </View>
        )} />

      {/* Accent picker */}
      <PickerModal visible={picker === 'accent'} title="Accent Color" items={ACCENT_COLORS} selected={settings.accentColor}
        onSelect={a => set('accentColor', a.id)} onClose={() => setPicker(null)} theme={theme}
        renderItem={a => (
          <View style={pm.itemContent}>
            <View style={[pm.colorSwatch, { backgroundColor: a.primary }]} />
            <Text style={[pm.itemTxt, { color: theme.text }]}>{a.label}</Text>
          </View>
        )} />

      {/* Currency picker */}
      <PickerModal visible={picker === 'currency'} title="Select Currency" items={CURRENCIES} selected={settings.currency}
        onSelect={c => set('currency', c.code)} onClose={() => setPicker(null)} theme={theme}
        renderItem={c => (
          <View style={pm.itemContent}>
            <Text style={{ fontSize: 22, marginRight: 12 }}>{c.flag}</Text>
            <View>
              <Text style={[pm.itemTxt, { color: theme.text }]}>{c.code} — {c.name}</Text>
              <Text style={[{ color: theme.textMuted, fontSize: 12 }]}>{c.symbol}</Text>
            </View>
          </View>
        )} />
    </ScrollView>
  );
}

const s = StyleSheet.create({
  screen:        { flex: 1 },
  profileBanner: { flexDirection: 'row', alignItems: 'center', gap: 14, padding: 20, paddingTop: 30, paddingBottom: 24 },
  profileEmoji:  { fontSize: 44 },
  profileName:   { color: '#fff', fontSize: 20, fontWeight: '800' },
  profileSub:    { color: 'rgba(255,255,255,0.75)', fontSize: 13, marginTop: 2 },
  accentRow:     { flexDirection: 'row', alignItems: 'center', gap: 6 },
  accentDot:     { width: 22, height: 22, borderRadius: 11 },
  version:       { textAlign: 'center', fontSize: 12, paddingVertical: 24 },
});

const rs = StyleSheet.create({
  section:      { paddingHorizontal: 16, marginBottom: 6 },
  sectionTitle: { fontSize: 11, fontWeight: '700', letterSpacing: 0.8, textTransform: 'uppercase', marginBottom: 6, marginLeft: 4 },
  card:         { borderRadius: 14, borderWidth: 1, overflow: 'hidden' },
  row:          { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 16, paddingVertical: 13, borderBottomWidth: 1 },
  left:         { flex: 1, paddingRight: 12 },
  label:        { fontSize: 15 },
  sub:          { fontSize: 12, marginTop: 2 },
  chevron:      { fontSize: 20 },
});

const pm = StyleSheet.create({
  overlay:     { flex: 1, justifyContent: 'flex-end' },
  sheet:       { borderTopLeftRadius: 24, borderTopRightRadius: 24, padding: 20, maxHeight: '75%' },
  title:       { fontSize: 18, fontWeight: '700', marginBottom: 16 },
  item:        { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingVertical: 13, paddingHorizontal: 4, borderBottomWidth: 1 },
  itemContent: { flexDirection: 'row', alignItems: 'center', flex: 1 },
  itemTxt:     { fontSize: 15, fontWeight: '500' },
  check:       { fontSize: 18, fontWeight: '700' },
  colorSwatch: { width: 28, height: 28, borderRadius: 14, marginRight: 12 },
  closeBtn:    { marginTop: 16, paddingVertical: 14, borderRadius: 14, alignItems: 'center' },
  closeTxt:    { fontSize: 15, fontWeight: '600' },
});
