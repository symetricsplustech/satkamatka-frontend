import React from 'react';
import {View, Text, StyleSheet, TouchableOpacity, ScrollView, Alert} from 'react-native';
import {
  Home,
  User,
  FileText,
  Wallet,
  Clock,
  PlayCircle,
  MessageSquare,
  Banknote,
  HelpCircle,
  Lightbulb,
  Settings,
  LogOut,
} from 'lucide-react-native';
import {useSelector, useDispatch} from 'react-redux';
import {COLORS} from '../constants/colors';
import {logout} from '../store/authSlice';
import {api} from '../services/api';
import {useGetBalanceQuery} from '../services/api';
import type {RootState} from '../store';

const MENU_ITEMS = [
  {id: '1', title: 'Home', icon: Home, screen: 'Home'},
  {id: '2', title: 'My Profile', icon: User, screen: 'Profile'},
  {id: '3', title: 'Bid History', icon: FileText, screen: 'MyBids'},
  {id: '4', title: 'My Funds', icon: Wallet, screen: 'Funds'},
  {id: '5', title: 'My Transactions', icon: Clock, screen: 'Transactions'},
  {id: '6', title: 'Videos', icon: PlayCircle, screen: 'Videos'},
  {id: '7', title: 'Notice Board/Rules', icon: MessageSquare, screen: 'Notice'},
  {id: '8', title: 'Game Rates', icon: Banknote, screen: 'GameRates'},
  {id: '9', title: 'How to Play', icon: HelpCircle, screen: 'HowToPlay'},
  {id: '10', title: 'Submit Idea', icon: Lightbulb, screen: 'SubmitIdea'},
  {id: '11', title: 'Settings', icon: Settings, screen: 'Settings'},
];

const CustomDrawer = (props: any) => {
  const dispatch = useDispatch();
  const {user} = useSelector((state: RootState) => state.auth);
  const {data: walletData} = useGetBalanceQuery(undefined);

  const balance = walletData?.balance ?? 0;
  const userName = user?.name || 'User';
  const userPhone = user?.phone || '9876543210';

  const handleLogout = () => {
    Alert.alert(
      'Logout',
      'Are you sure you want to logout?',
      [
        {text: 'Cancel', style: 'cancel'},
        {
          text: 'Logout',
          style: 'destructive',
          onPress: () => {
            dispatch(api.util.resetApiState());
            dispatch(logout());
            props.navigation.closeDrawer();
          },
        },
      ],
    );
  };

  return (
    <View style={styles.container}>
      <View style={styles.hero}>
        <View style={styles.avatarContainer}>
          <User size={28} color={COLORS.white} />
        </View>
        <Text style={styles.userName}>{userName}</Text>
        <Text style={styles.userPhone}>VIP Account • {userPhone}</Text>

        <View style={styles.badgesRow}>
          <View style={styles.badge}>
            <Text style={styles.badgeText}>Verified</Text>
          </View>
          <View style={styles.badgeAccent}>
            <Text style={styles.badgeAccentText}>₹{balance.toLocaleString()} Balance</Text>
          </View>
        </View>
      </View>

      <ScrollView contentContainerStyle={styles.menuContainer} showsVerticalScrollIndicator={false}>
        {MENU_ITEMS.map(item => {
          const IconComponent = item.icon;
          return (
            <TouchableOpacity
              key={item.id}
              style={styles.menuItem}
              onPress={() => {
                if (['Home', 'MyBids', 'Funds', 'Settings'].includes(item.screen)) {
                  props.navigation.navigate(item.screen);
                }
                props.navigation.closeDrawer();
              }}>
              <View style={styles.menuIconWrap}>
                <IconComponent size={18} color={COLORS.primary} />
              </View>
              <Text style={styles.menuText}>{item.title}</Text>
            </TouchableOpacity>
          );
        })}
      </ScrollView>

      <View style={styles.footer}>
        <TouchableOpacity style={styles.logoutButton} onPress={handleLogout}>
          <LogOut size={18} color={COLORS.white} />
          <Text style={styles.logoutText}>Logout</Text>
        </TouchableOpacity>
        <Text style={styles.versionText}>Matka Bro v1.0.0</Text>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  hero: {
    backgroundColor: COLORS.primary,
    paddingTop: 56,
    paddingBottom: 24,
    paddingHorizontal: 18,
    borderBottomLeftRadius: 28,
    borderBottomRightRadius: 28,
  },
  avatarContainer: {
    width: 64,
    height: 64,
    borderRadius: 20,
    backgroundColor: 'rgba(255,255,255,0.16)',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 14,
  },
  userName: {
    color: COLORS.white,
    fontSize: 22,
    fontWeight: '800',
    marginBottom: 4,
  },
  userPhone: {
    color: 'rgba(255,255,255,0.86)',
    fontSize: 13,
  },
  menuContainer: {
    paddingVertical: 14,
    paddingHorizontal: 12,
  },
  menuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    paddingHorizontal: 12,
    marginBottom: 10,
    borderRadius: 18,
    backgroundColor: COLORS.surface,
    gap: 14,
    shadowColor: COLORS.black,
    shadowOpacity: 0.05,
    shadowRadius: 10,
    shadowOffset: {width: 0, height: 5},
    elevation: 2,
  },
  menuIconWrap: {
    width: 34,
    height: 34,
    borderRadius: 11,
    backgroundColor: COLORS.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
  },
  menuText: {
    fontSize: 15,
    color: COLORS.textPrimary,
    fontWeight: '700',
  },
  badgesRow: {
    flexDirection: 'row',
    gap: 8,
    marginTop: 12,
  },
  badge: {
    backgroundColor: 'rgba(255,255,255,0.18)',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 999,
  },
  badgeText: {
    color: COLORS.white,
    fontSize: 11,
    fontWeight: '700',
  },
  badgeAccent: {
    backgroundColor: COLORS.white,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 999,
  },
  badgeAccentText: {
    color: COLORS.primary,
    fontSize: 11,
    fontWeight: '800',
  },
  footer: {
    padding: 16,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
    backgroundColor: COLORS.background,
  },
  logoutButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: COLORS.error,
    borderRadius: 16,
    paddingVertical: 12,
    marginBottom: 12,
  },
  logoutText: {
    color: COLORS.white,
    fontSize: 14,
    fontWeight: '800',
  },
  versionText: {
    fontSize: 12,
    color: COLORS.textSecondary,
    textAlign: 'center',
  },
});

export default CustomDrawer;
