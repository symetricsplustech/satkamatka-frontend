import React from 'react';
import {View, StyleSheet, ActivityIndicator} from 'react-native';
import {NavigationContainer} from '@react-navigation/native';
import {createDrawerNavigator} from '@react-navigation/drawer';
import {createBottomTabNavigator} from '@react-navigation/bottom-tabs';
import {createStackNavigator} from '@react-navigation/stack';
import {Home, Clock, FileText, Wallet, Settings} from 'lucide-react-native';
import {useSelector} from 'react-redux';

import HomeScreen from '../screens/HomeScreen';
import MyBidsScreen from '../screens/MyBidsScreen';
import PassbookScreen from '../screens/PassbookScreen';
import FundsScreen from '../screens/FundsScreen';
import SettingsScreen from '../screens/SettingsScreen';
import LoginScreen from '../screens/LoginScreen';
import RegisterScreen from '../screens/RegisterScreen';
import MPINScreen from '../screens/MPINScreen';
import AddFundsScreen from '../screens/AddFundsScreen';
import WithdrawScreen from '../screens/WithdrawScreen';
import TransactionHistoryScreen from '../screens/TransactionHistoryScreen';
import BankDetailsScreen from '../screens/BankDetailsScreen';
import CustomDrawer from '../components/CustomDrawer';
import {COLORS} from '../constants/colors';
import type {RootState} from '../store';

const Tab = createBottomTabNavigator();
const Drawer = createDrawerNavigator();
const AuthStack = createStackNavigator();
const FundStack = createStackNavigator();

function TabIcon({route, color, size}: {route: string; color: string; size: number}) {
  const icons: Record<string, React.ComponentType<any>> = {
    Home,
    MyBids: Clock,
    Passbook: FileText,
    Funds: Wallet,
    Settings,
  };
  const IconComponent = icons[route] || Home;
  return <IconComponent size={size} color={color} />;
}

function AuthNavigator() {
  return (
    <AuthStack.Navigator
      screenOptions={{
        headerShown: false,
        cardStyle: {backgroundColor: COLORS.background},
      }}>
      <AuthStack.Screen name="Login" component={LoginScreen} />
      <AuthStack.Screen name="Register" component={RegisterScreen} />
      <AuthStack.Screen name="MPIN" component={MPINScreen} />
    </AuthStack.Navigator>
  );
}

function FundNavigator() {
  return (
    <FundStack.Navigator
      screenOptions={{
        headerShown: false,
        cardStyle: {backgroundColor: COLORS.lightGray},
      }}>
      <FundStack.Screen name="FundsHome" component={FundsScreen} />
      <FundStack.Screen name="AddFunds" component={AddFundsScreen} />
      <FundStack.Screen name="Withdraw" component={WithdrawScreen} />
      <FundStack.Screen name="TransactionHistory" component={TransactionHistoryScreen} />
      <FundStack.Screen name="BankDetails" component={BankDetailsScreen} />
    </FundStack.Navigator>
  );
}

function HomeTabs() {
  return (
    <Tab.Navigator
      screenOptions={({route}) => ({
        tabBarIcon: ({color, size}) => (
          <TabIcon route={route.name} color={color} size={size} />
        ),
        tabBarActiveTintColor: COLORS.primary,
        tabBarInactiveTintColor: COLORS.gray,
        tabBarStyle: styles.tabBar,
        tabBarLabelStyle: styles.tabLabel,
        headerShown: false,
      })}>
      <Tab.Screen name="Home" component={HomeScreen} />
      <Tab.Screen name="MyBids" component={MyBidsScreen} options={{tabBarLabel: 'My Bids'}} />
      <Tab.Screen name="Passbook" component={PassbookScreen} />
      <Tab.Screen name="Funds" component={FundNavigator} options={{tabBarLabel: 'My Funds'}} />
      <Tab.Screen name="Settings" component={SettingsScreen} />
    </Tab.Navigator>
  );
}

function AppNavigator() {
  const {isAuthenticated, isRestoring} = useSelector((state: RootState) => state.auth);

  if (isRestoring) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={COLORS.primary} />
      </View>
    );
  }

  return (
    <NavigationContainer>
      <Drawer.Navigator
        drawerContent={props => <CustomDrawer {...props} />}
        screenOptions={{
          headerShown: false,
          drawerStyle: styles.drawer,
          drawerActiveTintColor: COLORS.primary,
          drawerInactiveTintColor: COLORS.textSecondary,
        }}>
        {isAuthenticated ? (
          <Drawer.Screen name="Main" component={HomeTabs} />
        ) : (
          <Drawer.Screen name="Auth" component={AuthNavigator} />
        )}
      </Drawer.Navigator>
    </NavigationContainer>
  );
}

const styles = StyleSheet.create({
  tabBar: {
    position: 'absolute',
    left: 14,
    right: 14,
    bottom: 12,
    height: 64,
    paddingTop: 8,
    paddingBottom: 10,
    backgroundColor: COLORS.surface,
    borderTopWidth: 0,
    borderRadius: 22,
    shadowColor: COLORS.black,
    shadowOpacity: 0.14,
    shadowRadius: 18,
    shadowOffset: {width: 0, height: 8},
    elevation: 10,
  },
  tabLabel: {
    fontSize: 11,
    fontWeight: '700',
    marginBottom: 2,
  },
  drawer: {
    width: 280,
    backgroundColor: COLORS.background,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: COLORS.background,
  },
});

export default AppNavigator;
