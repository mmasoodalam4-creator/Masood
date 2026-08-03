import React from 'react';
import { Text } from 'react-native';
import { NavigationContainer } from '@react-navigation/native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createStackNavigator } from '@react-navigation/stack';
import { useTheme } from '../context/ThemeContext';

import HomeScreen            from '../screens/HomeScreen';
import TransactionsScreen    from '../screens/TransactionsScreen';
import BudgetsScreen         from '../screens/BudgetsScreen';
import GoalsScreen           from '../screens/GoalsScreen';
import InsightsScreen        from '../screens/InsightsScreen';
import SettingsScreen        from '../screens/SettingsScreen';
import AddTransactionScreen  from '../screens/AddTransactionScreen';
import TransactionDetailScreen from '../screens/TransactionDetailScreen';
import SMSImportScreen       from '../screens/SMSImportScreen';
import AccountsScreen        from '../screens/AccountsScreen';
import CategoriesScreen      from '../screens/CategoriesScreen';

const Tab   = createBottomTabNavigator();
const Stack = createStackNavigator();

const TAB_ICONS = {
  HomeTab:         { active: '🏠', inactive: '🏠' },
  TransactionsTab: { active: '💳', inactive: '💳' },
  BudgetsTab:      { active: '🎯', inactive: '🎯' },
  GoalsTab:        { active: '🏆', inactive: '🏆' },
  InsightsTab:     { active: '📊', inactive: '📊' },
};

function TabIcon({ name, focused, color }) {
  const icons = TAB_ICONS[name] || { active: '•', inactive: '•' };
  return <Text style={{ fontSize: focused ? 22 : 20, opacity: focused ? 1 : 0.55 }}>{icons.active}</Text>;
}

function HomeTabs() {
  const { theme } = useTheme();
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        tabBarIcon: (props) => <TabIcon name={route.name} {...props} />,
        tabBarActiveTintColor:   theme.accent.primary,
        tabBarInactiveTintColor: theme.textMuted,
        tabBarStyle: { backgroundColor: theme.tabBar, borderTopColor: theme.tabBarBorder, height: 80, paddingBottom: 16, paddingTop: 8 },
        tabBarLabelStyle: { fontSize: 11, fontWeight: '600' },
        headerStyle: { backgroundColor: theme.card, shadowColor: 'transparent', elevation: 0, borderBottomWidth: 1, borderBottomColor: theme.cardBorder },
        headerTintColor: theme.text,
        headerTitleStyle: { fontWeight: '700', fontSize: 17 },
      })}
    >
      <Tab.Screen name="HomeTab" component={HomeScreen}
        options={({ navigation }) => ({
          title: 'FinanceTracker', tabBarLabel: 'Home',
          headerRight: () => (
            <Text onPress={() => navigation.navigate('Settings')} style={{ fontSize: 22, marginRight: 16 }}>⚙️</Text>
          ),
        })} />
      <Tab.Screen name="TransactionsTab" component={TransactionsScreen} options={{ title: 'Transactions', tabBarLabel: 'Txns' }} />
      <Tab.Screen name="BudgetsTab"      component={BudgetsScreen}      options={{ title: 'Budgets',      tabBarLabel: 'Budgets' }} />
      <Tab.Screen name="GoalsTab"        component={GoalsScreen}        options={{ title: 'Goals',        tabBarLabel: 'Goals' }} />
      <Tab.Screen name="InsightsTab"     component={InsightsScreen}     options={{ title: 'Insights',     tabBarLabel: 'Insights' }} />
    </Tab.Navigator>
  );
}

export default function AppNavigator() {
  const { theme } = useTheme();

  const screenOpts = {
    headerStyle: { backgroundColor: theme.card, shadowColor: 'transparent', elevation: 0, borderBottomWidth: 1, borderBottomColor: theme.cardBorder },
    headerTintColor: theme.text,
    headerTitleStyle: { fontWeight: '700', fontSize: 17 },
    headerBackTitleVisible: false,
    cardStyle: { backgroundColor: theme.bg },
  };

  return (
    <NavigationContainer>
      <Stack.Navigator screenOptions={screenOpts}>
        <Stack.Screen name="Main"              component={HomeTabs}               options={{ headerShown: false }} />
        <Stack.Screen name="AddTransaction"    component={AddTransactionScreen}   options={({ route }) => ({ title: route.params?.tx ? 'Edit Transaction' : `Add ${route.params?.type === 'income' ? 'Income' : 'Expense'}` })} />
        <Stack.Screen name="TransactionDetail" component={TransactionDetailScreen} options={{ title: 'Transaction' }} />
        <Stack.Screen name="SMSImport"         component={SMSImportScreen}        options={{ title: 'Import from Bank SMS' }} />
        <Stack.Screen name="Accounts"          component={AccountsScreen}         options={{ title: 'Accounts' }} />
        <Stack.Screen name="Categories"        component={CategoriesScreen}       options={{ title: 'Categories' }} />
        <Stack.Screen name="Settings"          component={SettingsScreen}         options={{ title: 'Settings' }} />
      </Stack.Navigator>
    </NavigationContainer>
  );
}
