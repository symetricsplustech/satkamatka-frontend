import React, {useState} from 'react';
import {View, Text, StyleSheet, TouchableOpacity, Switch, Alert} from 'react-native';
import {
  ArrowLeft,
  Bell,
  Gamepad2,
  Star,
  Trophy,
  LogOut,
  User,
  Lock,
} from 'lucide-react-native';
import {useDispatch} from 'react-redux';
import SafeScreen from '../components/SafeScreen';
import {COLORS} from '../constants/colors';
import {logout} from '../store/authSlice';
import {api} from '../services/api';

const SettingsScreen = ({navigation}: any) => {
  const dispatch = useDispatch();
  const [mainNotification, setMainNotification] = useState(true);
  const [gameNotification, setGameNotification] = useState(true);
  const [starlineNotification, setStarlineNotification] = useState(true);
  const [jackpotNotification, setJackpotNotification] = useState(true);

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
          },
        },
      ],
    );
  };

  return (
    <SafeScreen style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <ArrowLeft size={24} color={COLORS.white} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Settings</Text>
        <View style={{width: 24}} />
      </View>

      <View style={styles.content}>
        <Text style={styles.sectionTitle}>Account</Text>

        <TouchableOpacity style={styles.settingItem}>
          <View style={styles.settingLeft}>
            <User size={22} color={COLORS.primary} />
            <Text style={styles.settingText}>My Profile</Text>
          </View>
        </TouchableOpacity>

        <TouchableOpacity style={styles.settingItem}>
          <View style={styles.settingLeft}>
            <Lock size={22} color={COLORS.primary} />
            <Text style={styles.settingText}>Change MPIN</Text>
          </View>
        </TouchableOpacity>

        <Text style={[styles.sectionTitle, {marginTop: 24}]}>Notifications</Text>

        <View style={styles.settingItem}>
          <View style={styles.settingLeft}>
            <Bell size={22} color={COLORS.primary} />
            <Text style={styles.settingText}>Main Notification</Text>
          </View>
          <Switch
            value={mainNotification}
            onValueChange={setMainNotification}
            trackColor={{false: COLORS.border, true: COLORS.primaryLight}}
            thumbColor={mainNotification ? COLORS.primary : COLORS.gray}
          />
        </View>

        <View style={styles.settingItem}>
          <View style={styles.settingLeft}>
            <Gamepad2 size={22} color={COLORS.primary} />
            <Text style={styles.settingText}>Game Notification</Text>
          </View>
          <Switch
            value={gameNotification}
            onValueChange={setGameNotification}
            trackColor={{false: COLORS.border, true: COLORS.primaryLight}}
            thumbColor={gameNotification ? COLORS.primary : COLORS.gray}
          />
        </View>

        <View style={styles.settingItem}>
          <View style={styles.settingLeft}>
            <Star size={22} color={COLORS.primary} />
            <Text style={styles.settingText}>Starline Notification</Text>
          </View>
          <Switch
            value={starlineNotification}
            onValueChange={setStarlineNotification}
            trackColor={{false: COLORS.border, true: COLORS.primaryLight}}
            thumbColor={starlineNotification ? COLORS.primary : COLORS.gray}
          />
        </View>

        <View style={styles.settingItem}>
          <View style={styles.settingLeft}>
            <Trophy size={22} color={COLORS.primary} />
            <Text style={styles.settingText}>Jackpot Notification</Text>
          </View>
          <Switch
            value={jackpotNotification}
            onValueChange={setJackpotNotification}
            trackColor={{false: COLORS.border, true: COLORS.primaryLight}}
            thumbColor={jackpotNotification ? COLORS.primary : COLORS.gray}
          />
        </View>

        <TouchableOpacity style={styles.logoutButton} onPress={handleLogout}>
          <LogOut size={20} color={COLORS.white} />
          <Text style={styles.logoutText}>Logout</Text>
        </TouchableOpacity>

        <View style={styles.appInfo}>
          <Text style={styles.appInfoText}>Matka Bro v1.0.0</Text>
        </View>
      </View>
    </SafeScreen>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  header: {
    backgroundColor: COLORS.primary,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 16,
  },
  headerTitle: {
    color: COLORS.white,
    fontSize: 20,
    fontWeight: 'bold',
    flex: 1,
    textAlign: 'center',
  },
  content: {
    flex: 1,
    padding: 20,
  },
  sectionTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: COLORS.textTertiary,
    textTransform: 'uppercase',
    letterSpacing: 0.8,
    marginBottom: 12,
  },
  settingItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  settingLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  settingText: {
    fontSize: 16,
    color: COLORS.textPrimary,
    fontWeight: '500',
  },
  logoutButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: COLORS.error,
    borderRadius: 12,
    paddingVertical: 14,
    marginTop: 32,
  },
  logoutText: {
    color: COLORS.white,
    fontSize: 16,
    fontWeight: 'bold',
  },
  appInfo: {
    marginTop: 24,
    alignItems: 'center',
  },
  appInfoText: {
    fontSize: 14,
    color: COLORS.textSecondary,
  },
});

export default SettingsScreen;
