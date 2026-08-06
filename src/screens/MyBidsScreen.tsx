import React from 'react';
import {View, Text, StyleSheet, TouchableOpacity, RefreshControl, ScrollView} from 'react-native';
import {
  ArrowLeft,
  Wallet,
  Clock,
  Star,
  Trophy,
  FileText,
  ArrowDownCircle,
  ArrowUpCircle,
} from 'lucide-react-native';
import SafeScreen from '../components/SafeScreen';
import {COLORS} from '../constants/colors';
import {useGetMyBidsQuery, useGetBalanceQuery} from '../services/api';

const MyBidsScreen = ({navigation}: any) => {
  const {data: bids = [], refetch} = useGetMyBidsQuery(undefined);
  const {data: walletData} = useGetBalanceQuery(undefined);
  const [refreshing, setRefreshing] = React.useState(false);

  const balance = walletData?.balance ?? 0;

  const onRefresh = async () => {
    setRefreshing(true);
    await refetch();
    setRefreshing(false);
  };

  const GRID_ITEMS = [
    {id: '1', title: 'Bid\nHistory', icon: Clock, count: bids.length},
    {id: '2', title: 'Starline Bid\nHistory', icon: Star, count: 0},
    {id: '3', title: 'Jackpot Bid\nHistory', icon: Trophy, count: 0},
    {id: '4', title: 'Fund Request\nHistory', icon: FileText, count: 0},
    {id: '5', title: 'Approved Credit\nHistory', icon: ArrowDownCircle, count: 0},
    {id: '6', title: 'Approved Debit\nHistory', icon: ArrowUpCircle, count: 0},
  ];

  return (
    <SafeScreen style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <ArrowLeft size={24} color={COLORS.white} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>My Bids</Text>
        <TouchableOpacity style={styles.walletButton}>
          <Wallet size={18} color={COLORS.white} />
          <Text style={styles.walletText}>₹{balance.toLocaleString()}</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.bidCountContainer}>
        <Text style={styles.bidCountText}>Total Bids: {bids.length}</Text>
      </View>

      <ScrollView
        contentContainerStyle={styles.grid}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} colors={[COLORS.primary]} />
        }>
        {GRID_ITEMS.map(item => {
          const IconComponent = item.icon;
          return (
            <TouchableOpacity key={item.id} style={styles.gridItem}>
              <View style={styles.iconContainer}>
                <IconComponent size={30} color={COLORS.white} />
              </View>
              <Text style={styles.gridText}>{item.title}</Text>
              {item.count > 0 && (
                <View style={styles.countBadge}>
                  <Text style={styles.countText}>{item.count}</Text>
                </View>
              )}
            </TouchableOpacity>
          );
        })}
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
    marginLeft: 16,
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
    fontWeight: 'bold',
  },
  bidCountContainer: {
    backgroundColor: COLORS.surface,
    padding: 12,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  bidCountText: {
    fontSize: 14,
    color: COLORS.textSecondary,
    textAlign: 'center',
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    padding: 16,
    justifyContent: 'space-between',
  },
  gridItem: {
    width: '48%',
    backgroundColor: COLORS.surface,
    borderRadius: 12,
    padding: 20,
    alignItems: 'center',
    marginBottom: 16,
  },
  iconContainer: {
    width: 70,
    height: 70,
    borderRadius: 35,
    backgroundColor: COLORS.primary,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 12,
  },
  gridText: {
    textAlign: 'center',
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.textPrimary,
  },
  countBadge: {
    position: 'absolute',
    top: 12,
    right: 12,
    backgroundColor: COLORS.error,
    borderRadius: 10,
    minWidth: 20,
    height: 20,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 6,
  },
  countText: {
    color: COLORS.white,
    fontSize: 11,
    fontWeight: 'bold',
  },
});

export default MyBidsScreen;
