import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { useTheme } from '../context/ThemeContext';

export default function EmptyState({ emoji = '📭', title, subtitle, action }) {
  const { theme } = useTheme();
  return (
    <View style={styles.wrap}>
      <Text style={styles.emoji}>{emoji}</Text>
      <Text style={[styles.title, { color: theme.text }]}>{title}</Text>
      {subtitle && <Text style={[styles.sub, { color: theme.textMuted }]}>{subtitle}</Text>}
      {action && <View style={styles.action}>{action}</View>}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap:   { alignItems: 'center', paddingVertical: 48, paddingHorizontal: 24 },
  emoji:  { fontSize: 52, marginBottom: 12 },
  title:  { fontSize: 17, fontWeight: '700', textAlign: 'center', marginBottom: 6 },
  sub:    { fontSize: 14, textAlign: 'center', lineHeight: 21 },
  action: { marginTop: 20 },
});
