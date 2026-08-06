import {RouteProp} from '@react-navigation/native';
import {StackNavigationProp} from '@react-navigation/stack';
import {DrawerNavigationProp} from '@react-navigation/drawer';
import {BottomTabNavigationProp} from '@react-navigation/bottom-tabs';
import {CompositeNavigationProp} from '@react-navigation/native';

// Auth Stack
export type AuthStackParamList = {
  Login: undefined;
  Register: undefined;
  MPIN: {mode?: 'verify' | 'set'; phone?: string};
};

// Fund Stack
export type FundStackParamList = {
  FundsHome: undefined;
  AddFunds: undefined;
  Withdraw: undefined;
  TransactionHistory: undefined;
  BankDetails: undefined;
  FundRequests: undefined;
  Statement: undefined;
  SavedCards: undefined;
  WalletSettings: undefined;
};

// Main Tab Param List
export type MainTabParamList = {
  Home: undefined;
  MyBids: undefined;
  Passbook: undefined;
  Funds: FundStackParamList; // Nested navigator
  Settings: undefined;
};

// Drawer Param List
export type DrawerParamList = {
  Auth: AuthStackParamList;
  Main: MainTabParamList;
};

// Navigation prop types
export type AuthStackNavigationProp = StackNavigationProp<AuthStackParamList>;
export type FundStackNavigationProp = StackNavigationProp<FundStackParamList>;
export type MainTabNavigationProp = BottomTabNavigationProp<MainTabParamList>;
export type DrawerNavigationPropType = DrawerNavigationProp<DrawerParamList>;

// Combined navigation prop for screens that need access to multiple navigators
export type RootNavigationProp = CompositeNavigationProp<
  DrawerNavigationPropType,
  CompositeNavigationProp<MainTabNavigationProp, FundStackNavigationProp>
>;

// Route props
export type LoginRouteProp = RouteProp<AuthStackParamList, 'Login'>;
export type RegisterRouteProp = RouteProp<AuthStackParamList, 'Register'>;
export type MPINRouteProp = RouteProp<AuthStackParamList, 'MPIN'>;
export type AddFundsRouteProp = RouteProp<FundStackParamList, 'AddFunds'>;
export type WithdrawRouteProp = RouteProp<FundStackParamList, 'Withdraw'>;
export type TransactionHistoryRouteProp = RouteProp<FundStackParamList, 'TransactionHistory'>;
export type BankDetailsRouteProp = RouteProp<FundStackParamList, 'BankDetails'>;

// Navigation type helpers for components
export type NavigationProp = RootNavigationProp;
export type RoutePropType<T extends keyof DrawerParamList> = RouteProp<DrawerParamList, T>;