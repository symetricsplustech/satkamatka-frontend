import React, {useState} from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  FlatList,
  ActivityIndicator,
  RefreshControl,
  Alert,
  ScrollView,
} from 'react-native';
import {useNavigation} from '@react-navigation/native';
import {ArrowLeft, Clock, Download, Upload, CheckCircle, XCircle, Filter} from 'lucide-react-native';
import SafeScreen from '../components/SafeScreen';
import {COLORS} from '../constants/colors';
import {useGetTransactionsQuery} from '../services/api';

interface Transaction {
  _id: string;
  type: 'credit' | 'debit';
  amount: number;
  paymentMethod?: string;
  status: 'pending' | 'approved' | 'rejected';
  bankDetails?: {bankName: string; accountNumber: string};
  transactionId?: string;
  createdAt: string;
  description?: string;
}

const TransactionHistoryScreen = () => {
  const navigation = useNavigation();
  const {data: transactions = [], refetch} = useGetTransactionsQuery(undefined);
  const [refreshing, setRefreshing] = useState(false);
  const [filter, setFilter] = useState<'all' | 'credit' | 'debit' | 'pending' | 'approved' | 'rejected'>('all');

  const onRefresh = async () => {
    setRefreshing(true);
    await refetch();
    setRefreshing(false);
  };

  const filteredTransactions = (transactions as Transaction[]).filter(txn => {
    if (filter === 'all') return true;
    if (filter === 'credit') return txn.type === 'credit';
    if (filter === 'debit') return txn.type === 'debit';
    return txn.status === filter;
  });

  const formatDate = (dateStr: string) => {
    const date = new Date(dateStr);
    return date.toLocaleDateString('en-IN', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const getStatusStyle = (status: string) => {
    switch (status) {
      case 'approved': return styles.statusApproved;
      case 'pending': return styles.statusPending;
      case 'rejected': return styles.statusRejected;
      default: return styles.statusPending;
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'approved': return <CheckCircle size={16} color={COLORS.success} />;
      case 'pending': return <Clock size={16} color={COLORS.warning} />;
      case 'rejected': return <XCircle size={16} color={COLORS.error} />;
      default: return <Clock size={16} color={COLORS.warning} />;
    }
  };

  const renderTransaction = ({item}: {item: Transaction}) => (
    <TouchableOpacity style={styles.txnCard} onPress={() => Alert.alert('Transaction Details', JSON.stringify(item, null, 2))}>
      <View style={styles.txnHeader}>
        <View style={styles.txnTypeContainer}>
          {item.type === 'credit' ? (
            <Upload size={20} color={COLORS.success} />
          ) : (
            <Download size={20} color={COLORS.primary} />
          )}
          <Text style={styles.txnType}>
            {item.type === 'credit' ? 'Added' : 'Withdrawn'}
          </Text>
        </View>
        <View style={getStatusStyle(item.status)}>
          {getStatusIcon(item.status)}
          <Text style={styles.txnStatusText}>{item.status.charAt(0).toUpperCase() + item.status.slice(1)}</Text>
        </View>
      </View>

      <View style={styles.txnAmount}>
        <Text style={[styles.txnAmountText, item.type === 'credit' ? styles.amountCredit : styles.amountDebit]}>
          {item.type === 'credit' ? '+' : '-'}₹{item.amount.toLocaleString()}
        </Text>
        <Text style={styles.txnDate}>{formatDate(item.createdAt)}</Text>
      </View>

      <View style={styles.txnDetails}>
        {item.paymentMethod && (
          <>
            <Text style={styles.txnDetailLabel}>Method</Text>
            <Text style={styles.txnDetailValue}>{item.paymentMethod.toUpperCase()}</Text>
          </>
        )}
        {item.bankDetails && (
          <>
            <Text style={styles.txnDetailLabel}>Bank</Text>
            <Text style={styles.txnDetailValue}>
              {item.bankDetails.bankName} - ****{item.bankDetails.accountNumber?.slice(-4)}
            </Text>
          </>
        )}
        {item.description && (
          <>
            <Text style={styles.txnDetailLabel}>Note</Text>
            <Text style={styles.txnDetailValue}>{item.description}</Text>
          </>
        )}
      </View>
    </TouchableOpacity>
  );

  const renderEmpty = () => (
    <View style={styles.emptyContainer}>
      <ActivityIndicator size="large" color={COLORS.gray} style={styles.emptyIcon} />
      <Text style={styles.emptyText}>
        {filter === 'all' ? 'No transactions yet' : `No ${filter} transactions`}
      </Text>
      <Text style={styles.emptySubtext}>
        {filter === 'all' ? 'Your transaction history will appear here' : 'Try a different filter'}
      </Text>
    </View>
  );

  return (
    <SafeScreen style={styles.container} edges={['left', 'right']}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <ArrowLeft size={24} color={COLORS.textPrimary} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Transaction History</Text>
        <TouchableOpacity onPress={() => setFilter('all')}>
          <Filter size={24} color={filter !== 'all' ? COLORS.primary : COLORS.gray} />
        </TouchableOpacity>
      </View>

      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        style={styles.filterContainer}
        contentContainerStyle={styles.filterContent}
      >
        {(['all', 'credit', 'debit', 'pending', 'approved', 'rejected'] as const).map(f => (
          <TouchableOpacity
            key={f}
            style={[styles.filterTab, filter === f && styles.filterTabActive]}
            onPress={() => setFilter(f)}
          >
            <Text style={[styles.filterTabText, filter === f && styles.filterTabTextActive]}>
              {f.charAt(0).toUpperCase() + f.slice(1)}
            </Text>
          </TouchableOpacity>
        ))}
      </ScrollView>

      <FlatList
        data={filteredTransactions}
        renderItem={renderTransaction}
        keyExtractor={item => item._id}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} colors={[COLORS.primary]} />
        }
        ListEmptyComponent={renderEmpty}
        contentContainerStyle={styles.listContent}
      />
    </SafeScreen>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 8,
    backgroundColor: COLORS.surface,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: COLORS.textPrimary,
    flex: 1,
    textAlign: 'center',
  },
  filterContainer: {
    backgroundColor: COLORS.surface,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  filterContent: {
    flexDirection: 'row',
    paddingHorizontal: 12,
    paddingVertical: 10,
    gap: 8,
  },
  filterTab: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: COLORS.surfaceSecondary,
    flexShrink: 0,
  },
  filterTabActive: {
    backgroundColor: COLORS.primary,
  },
  filterTabText: {
    fontSize: 12,
    fontWeight: '600',
    color: COLORS.textSecondary,
  },
  filterTabTextActive: {
    color: COLORS.white,
  },
  txnCard: {
    backgroundColor: COLORS.surface,
    borderRadius: 12,
    padding: 16,
    marginHorizontal: 16,
    marginVertical: 8,
    shadowColor: COLORS.black,
    shadowOffset: {width: 0, height: 1},
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 1,
  },
  txnHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  txnTypeContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  txnType: {
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.textPrimary,
  },
  txnStatusText: {
    fontSize: 11,
    fontWeight: '600',
    color: COLORS.white,
    marginLeft: 4,
  },
  txnAmount: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-end',
    marginBottom: 12,
    paddingBottom: 12,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  txnAmountText: {
    fontSize: 24,
    fontWeight: 'bold',
  },
  amountCredit: {
    color: COLORS.success,
  },
  amountDebit: {
    color: COLORS.error,
  },
  txnDate: {
    fontSize: 12,
    color: COLORS.textSecondary,
    marginBottom: 4,
  },
  txnDetails: {
    gap: 8,
  },
  txnDetailLabel: {
    fontSize: 11,
    color: COLORS.textSecondary,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  txnDetailValue: {
    fontSize: 13,
    color: COLORS.textPrimary,
    fontFamily: 'monospace',
  },
  statusApproved: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#E8F5E9',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
  },
  statusPending: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFF8E1',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
  },
  statusRejected: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FDEDEC',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
  },
  emptyContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 40,
  },
  emptyIcon: {
    marginBottom: 16,
  },
  emptyText: {
    fontSize: 16,
    fontWeight: '600',
    color: COLORS.textPrimary,
    textAlign: 'center',
    marginBottom: 8,
  },
  emptySubtext: {
    fontSize: 14,
    color: COLORS.textSecondary,
    textAlign: 'center',
  },
  listContent: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    paddingBottom: 40,
  },
});

export default TransactionHistoryScreen;
