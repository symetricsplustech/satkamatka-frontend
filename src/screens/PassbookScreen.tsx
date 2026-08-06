import React from 'react';
import {View, Text, StyleSheet, TouchableOpacity, RefreshControl, ScrollView, ActivityIndicator} from 'react-native';
import {ArrowLeft, FileText} from 'lucide-react-native';
import SafeScreen from '../components/SafeScreen';
import {COLORS} from '../constants/colors';
import {useGetTransactionsQuery} from '../services/api';

const PassbookScreen = ({navigation}: any) => {
  const {data: transactions = [], isLoading, refetch} = useGetTransactionsQuery(undefined);
  const [refreshing, setRefreshing] = React.useState(false);

  const onRefresh = async () => {
    setRefreshing(true);
    await refetch();
    setRefreshing(false);
  };

  return (
    <SafeScreen style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <ArrowLeft size={24} color={COLORS.white} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Passbook</Text>
        <View style={{width: 24}} />
      </View>

      <View style={styles.tableHeader}>
        <Text style={[styles.tableHeaderText, {flex: 1.5}]}>Date</Text>
        <Text style={[styles.tableHeaderText, {flex: 2}]}>Particulars</Text>
        <Text style={[styles.tableHeaderText, {flex: 1}]}>Type</Text>
        <Text style={[styles.tableHeaderText, {flex: 1}]}>Amount</Text>
        <Text style={[styles.tableHeaderText, {flex: 1}]}>Status</Text>
      </View>

      <ScrollView
        style={styles.tableBody}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} colors={[COLORS.primary]} />
        }>
        {isLoading ? (
          <View style={styles.loadingContainer}>
            <ActivityIndicator size="large" color={COLORS.primary} />
          </View>
        ) : transactions.length === 0 ? (
          <View style={styles.emptyState}>
            <FileText size={60} color={COLORS.border} />
            <Text style={styles.emptyText}>No transactions found</Text>
          </View>
        ) : (
          transactions.map((tx: any) => (
            <View key={tx._id} style={styles.tableRow}>
              <Text style={[styles.tableCell, {flex: 1.5}]}>
                {new Date(tx.createdAt).toLocaleDateString()}
              </Text>
              <Text style={[styles.tableCell, {flex: 2}]}>
                {tx.type === 'credit' ? 'Fund Added' : 'Withdrawal'}
              </Text>
              <Text
                style={[
                  styles.tableCell,
                  {flex: 1, color: tx.type === 'credit' ? COLORS.green : COLORS.red},
                ]}>
                {tx.type === 'credit' ? 'CR' : 'DR'}
              </Text>
              <Text style={[styles.tableCell, {flex: 1}]}>₹{tx.amount}</Text>
              <View style={[styles.statusBadge, {flex: 1}]}>
                <Text
                  style={[
                    styles.statusText,
                    {
                      color:
                        tx.status === 'approved'
                          ? COLORS.green
                          : tx.status === 'pending'
                          ? COLORS.yellow
                          : COLORS.red,
                    },
                  ]}>
                  {tx.status}
                </Text>
              </View>
            </View>
          ))
        )}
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
  tableHeader: {
    flexDirection: 'row',
    backgroundColor: COLORS.surface,
    paddingVertical: 12,
    paddingHorizontal: 8,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  tableHeaderText: {
    fontSize: 12,
    fontWeight: 'bold',
    color: COLORS.textPrimary,
    textAlign: 'center',
  },
  tableBody: {
    flex: 1,
  },
  tableRow: {
    flexDirection: 'row',
    paddingVertical: 12,
    paddingHorizontal: 8,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
    alignItems: 'center',
  },
  tableCell: {
    fontSize: 12,
    color: COLORS.textPrimary,
    textAlign: 'center',
  },
  statusBadge: {
    alignItems: 'center',
  },
  statusText: {
    fontSize: 11,
    fontWeight: '600',
    textTransform: 'capitalize',
  },
  emptyState: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingTop: 100,
    gap: 12,
  },
  emptyText: {
    fontSize: 14,
    color: COLORS.textSecondary,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingTop: 100,
  },
});

export default PassbookScreen;
