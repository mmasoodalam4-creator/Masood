import AsyncStorage from '@react-native-async-storage/async-storage';

const DATA_KEY = '@fintracker_data';
const SETTINGS_KEY = '@fintracker_settings';

export async function loadData() {
  try {
    const raw = await AsyncStorage.getItem(DATA_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch { return null; }
}

export async function saveData(data) {
  try { await AsyncStorage.setItem(DATA_KEY, JSON.stringify(data)); } catch {}
}

export async function loadSettings() {
  try {
    const raw = await AsyncStorage.getItem(SETTINGS_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch { return null; }
}

export async function saveSettings(s) {
  try { await AsyncStorage.setItem(SETTINGS_KEY, JSON.stringify(s)); } catch {}
}
