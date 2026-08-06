import React from 'react';
import {View, Text, StyleSheet, TouchableOpacity, RefreshControl, ScrollView} from 'react-native';
import {ArrowLeft, Wallet, Download, History, Building2} from 'lucide-react-native';
import SafeScreen from '../components/SafeScreen';
import {COLORS} from '../constants/colors';
import {useGetBalanceQuery} from '../services/api';

const FundsScreen = ({navigation}: any) => {
  const {data: walletData, refetch} = useGetBalanceQuery(undefined);
  const [refreshing, setRefreshing] = React.useState(false);

  const balance = walletData?.balance ?? 0;

  const onRefresh = async () => {
    setRefreshing(true);
    await refetch();
    setRefreshing(false);
  };

  const FUND_OPTIONS = [
    {id: '1', title: 'Add\nFunds', icon: Wallet, screen: 'AddFunds', color: '#2E7D32'},
    {id: '2', title: 'Withdraw\nFunds', icon: Download, screen: 'Withdraw', color: '#C62828'},
    {id: '3', title: 'Transaction\nHistory', icon: History, screen: 'TransactionHistory', color: '#1565C0'},
    {id: '4', title: 'Bank\nDetails', icon: Building2, screen: 'BankDetails', color: '#00695C'},
  ];

  const handlePress = (screen: string) => {
    navigation.navigate(screen);
  };

  return (
    <SafeScreen style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <ArrowLeft size={24} color={COLORS.white} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>My Funds</Text>
        <TouchableOpacity style={styles.walletButton}>
          <Wallet size={18} color={COLORS.white} />
          <Text style={styles.walletText}>₹{balance.toLocaleString()}</Text>
        </TouchableOpacity>
      </View>

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} colors={[COLORS.primary]} />
        }>
        <View style={styles.balanceCard}>
          <Text style={styles.balanceLabel}>Available Balance</Text>
          <Text style={styles.balanceAmount}>₹{balance.toLocaleString()}</Text>
          <Text style={styles.balanceSubtext}>Tap to add funds</Text>
        </View>

        <View style={styles.grid}>
          {FUND_OPTIONS.map(option => {
            const IconComponent = option.icon;
            return (
              <TouchableOpacity
                key={option.id}
                style={[styles.gridItem, {borderTopColor: option.color}]}
                onPress={() => handlePress(option.screen)}
              >
                <View style={[styles.iconContainer, {backgroundColor: option.color}]}>
                  <IconComponent size={28} color={COLORS.white} />
                </View>
                <Text style={styles.gridText}>{option.title}</Text>
              </TouchableOpacity>
            );
          })}
        </View>
      </ScrollView>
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
  walletButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.primaryDark,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
    gap: 6,
  },
  walletText: {
    color: COLORS.white,
    fontSize: 14,
    fontWeight: 'bold',
  },
  scrollContent: {
    flexGrow: 1,
  },
  balanceCard: {
    backgroundColor: COLORS.surface,
    marginHorizontal: 16,
    marginTop: -10,
    borderRadius: 16,
    padding: 24,
    alignItems: 'center',
    shadowColor: COLORS.black,
    shadowOffset: {width: 0, height: 4},
    shadowOpacity: 0.15,
    shadowRadius: 12,
    elevation: 4,
  },
  balanceLabel: {
    color: COLORS.textSecondary,
    fontSize: 14,
    opacity: 0.8,
  },
  balanceAmount: {
    color: COLORS.textPrimary,
    fontSize: 36,
    fontWeight: 'bold',
    marginTop: 8,
  },
  balanceSubtext: {
    color: COLORS.textSecondary,
    fontSize: 12,
    marginTop: 4,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    padding: 16,
    justifyContent: 'space-between',
    marginTop: 10,
  },
  gridItem: {
    width: '48%',
    backgroundColor: COLORS.surface,
    borderRadius: 16,
    padding: 20,
    alignItems: 'center',
    marginBottom: 16,
    borderTopWidth: 4,
    shadowColor: COLORS.black,
    shadowOffset: {width: 0, height: 2},
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
  },
  iconContainer: {
    width: 70,
    height: 70,
    borderRadius: 35,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 12,
  },
  gridText: {
    textAlign: 'center',
    fontSize: 13,
    fontWeight: '600',
    color: COLORS.textPrimary,
    lineHeight: 18,
  },
});

export default FundsScreen;
