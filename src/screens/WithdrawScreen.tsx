import React, {useState} from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Alert,
  ScrollView,
  ActivityIndicator,
} from 'react-native';
import {useNavigation} from '@react-navigation/native';
import {ArrowLeft, Banknote, Info} from 'lucide-react-native';
import SafeScreen from '../components/SafeScreen';
import {COLORS} from '../constants/colors';
import {useGetBalanceQuery, useWithdrawFundsMutation} from '../services/api';
import type {FundStackNavigationProp} from '../types/navigation';

const WithdrawScreen = () => {
  const navigation = useNavigation<FundStackNavigationProp>();
  const {data: walletData} = useGetBalanceQuery(undefined);
  const [withdrawFunds, {isLoading: isWithdrawing}] = useWithdrawFundsMutation();

  const balance = walletData?.balance ?? 0;

  const [amount, setAmount] = useState('');
  const [bankName, setBankName] = useState('');
  const [accountNumber, setAccountNumber] = useState('');
  const [ifscCode, setIfscCode] = useState('');
  const [accountHolder, setAccountHolder] = useState('');

  const quickAmounts = [500, 1000, 2000, 5000, 10000];

  const handleWithdraw = async () => {
    if (!amount || Number(amount) <= 0) {
      Alert.alert('Error', 'Please enter a valid amount');
      return;
    }

    if (Number(amount) > balance) {
      Alert.alert('Error', 'Insufficient balance');
      return;
    }

    if (Number(amount) < 100) {
      Alert.alert('Error', 'Minimum withdrawal is ₹100');
      return;
    }

    if (!bankName || !accountNumber || !ifscCode || !accountHolder) {
      Alert.alert('Error', 'Please add your bank details first');
      return;
    }

    Alert.alert(
      'Confirm Withdrawal',
      `Withdraw ₹${Number(amount).toLocaleString()} to ${bankName}?`,
      [
        {text: 'Cancel', style: 'cancel'},
        {
          text: 'Confirm',
          onPress: async () => {
            try {
              await withdrawFunds({
                amount: Number(amount),
                bankDetails: {bankName, accountNumber, ifscCode, accountHolder},
              }).unwrap();
              Alert.alert('Success', 'Withdrawal request submitted! It will be processed within 24 hours.');
              navigation.goBack();
            } catch (err: any) {
              Alert.alert('Error', err?.data?.error || 'Failed to submit withdrawal request');
            }
          },
        },
      ],
    );
  };

  return (
    <SafeScreen style={styles.container} keyboardAware scrollable>
      <ScrollView style={styles.scrollView} contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
        <View style={styles.backContainer}>
          <TouchableOpacity onPress={() => navigation.goBack()}>
            <ArrowLeft size={24} color={COLORS.primary} />
          </TouchableOpacity>
        </View>

        <View style={styles.header}>
          <Banknote size={32} color={COLORS.primary} />
          <Text style={styles.headerTitle}>Withdraw Funds</Text>
          <Text style={styles.headerSubtitle}>Transfer to your bank account</Text>
        </View>

        <View style={styles.balanceCard}>
          <Text style={styles.balanceLabel}>Available Balance</Text>
          <Text style={styles.balanceAmount}>₹{balance.toLocaleString()}</Text>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Withdrawal Amount</Text>
          <View style={styles.amountInputWrapper}>
            <Text style={styles.currencySymbol}>₹</Text>
            <TextInput
              style={styles.amountInput}
              placeholder="0"
              value={amount}
              onChangeText={setAmount}
              keyboardType="numeric"
              placeholderTextColor={COLORS.gray}
              textAlign="center"
            />
          </View>

          <View style={styles.quickAmounts}>
            {quickAmounts.map(amt => (
              <TouchableOpacity key={amt} style={styles.quickAmount} onPress={() => setAmount(amt.toString())}>
                <Text style={styles.quickAmountText}>₹{amt.toLocaleString()}</Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        <View style={styles.section}>
          <View style={styles.bankHeader}>
            <Text style={styles.sectionTitle}>Bank Account</Text>
            <TouchableOpacity onPress={() => navigation.navigate('BankDetails')}>
              <Text style={styles.changeBankText}>Open Bank Details</Text>
            </TouchableOpacity>
          </View>

          <View style={styles.inputBlock}>
            <Text style={styles.label}>Bank Name *</Text>
            <View style={styles.inputWrapper}>
              <TextInput style={styles.input} placeholder="Enter bank name" placeholderTextColor={COLORS.textSecondary} value={bankName} onChangeText={setBankName} autoCapitalize="words" />
            </View>
          </View>

          <View style={styles.inputBlock}>
            <Text style={styles.label}>Account Number *</Text>
            <View style={styles.inputWrapper}>
              <TextInput style={styles.input} placeholder="Enter account number" placeholderTextColor={COLORS.textSecondary} value={accountNumber} onChangeText={setAccountNumber} keyboardType="numeric" autoComplete="off" />
            </View>
          </View>

          <View style={styles.inputBlock}>
            <Text style={styles.label}>IFSC Code *</Text>
            <View style={styles.inputWrapper}>
              <TextInput style={styles.input} placeholder="Enter IFSC code" placeholderTextColor={COLORS.textSecondary} value={ifscCode.toUpperCase()} onChangeText={text => setIfscCode(text.toUpperCase())} autoCapitalize="characters" />
            </View>
          </View>

          <View style={styles.inputBlock}>
            <Text style={styles.label}>Account Holder *</Text>
            <View style={styles.inputWrapper}>
              <TextInput style={styles.input} placeholder="As per bank records" placeholderTextColor={COLORS.textSecondary} value={accountHolder} onChangeText={setAccountHolder} autoCapitalize="words" />
            </View>
          </View>
        </View>

        <View style={styles.infoCard}>
          <Info size={18} color={COLORS.primary} />
          <Text style={styles.infoText}>Processing time: 2-24 hours on business days. Withdrawals above ₹50,000 may require additional verification.</Text>
        </View>

        <TouchableOpacity
          style={[styles.submitButton, isWithdrawing && styles.buttonDisabled]}
          onPress={handleWithdraw}
          disabled={isWithdrawing}
        >
          {isWithdrawing ? (
            <ActivityIndicator size="small" color={COLORS.white} />
          ) : (
            <Text style={styles.submitButtonText}>Withdraw ₹{Number(amount || 0).toLocaleString()}</Text>
          )}
        </TouchableOpacity>
      </ScrollView>
    </SafeScreen>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  scrollView: {
    flex: 1,
  },
  content: {
    flexGrow: 1,
    paddingHorizontal: 20,
    paddingBottom: 40,
  },
  backContainer: {
    marginBottom: 8,
  },
  header: {
    alignItems: 'center',
    marginBottom: 20,
  },
  headerTitle: {
    fontSize: 28,
    fontWeight: 'bold',
    color: COLORS.textPrimary,
    marginTop: 12,
  },
  headerSubtitle: {
    fontSize: 14,
    color: COLORS.textSecondary,
    marginTop: 4,
  },
  balanceCard: {
    backgroundColor: COLORS.surface,
    borderRadius: 16,
    padding: 20,
    alignItems: 'center',
    marginBottom: 20,
    shadowColor: COLORS.black,
    shadowOffset: {width: 0, height: 2},
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
  },
  balanceLabel: {
    color: COLORS.textSecondary,
    fontSize: 14,
  },
  balanceAmount: {
    color: COLORS.textPrimary,
    fontSize: 36,
    fontWeight: 'bold',
    marginTop: 8,
  },
  section: {
    backgroundColor: COLORS.surface,
    borderRadius: 16,
    padding: 20,
    marginBottom: 20,
    shadowColor: COLORS.black,
    shadowOffset: {width: 0, height: 2},
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: COLORS.textPrimary,
    marginBottom: 16,
  },
  amountInputWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.background,
    borderRadius: 16,
    paddingHorizontal: 16,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  currencySymbol: {
    fontSize: 18,
    fontWeight: 'bold',
    color: COLORS.textPrimary,
    marginRight: 8,
  },
  amountInput: {
    flex: 1,
    height: 54,
    fontSize: 18,
    color: COLORS.textPrimary,
  },
  quickAmounts: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
    marginTop: 16,
  },
  quickAmount: {
    backgroundColor: COLORS.primaryLight,
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 999,
  },
  quickAmountText: {
    color: COLORS.primary,
    fontWeight: '700',
  },
  bankHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  changeBankText: {
    color: COLORS.primary,
    fontWeight: '700',
  },
  inputBlock: {
    marginBottom: 14,
  },
  label: {
    fontSize: 14,
    fontWeight: '700',
    color: COLORS.textPrimary,
    marginBottom: 8,
  },
  inputWrapper: {
    backgroundColor: COLORS.background,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: COLORS.border,
    paddingHorizontal: 14,
  },
  input: {
    height: 50,
    color: COLORS.textPrimary,
    fontSize: 16,
  },
  infoCard: {
    flexDirection: 'row',
    gap: 10,
    alignItems: 'flex-start',
    backgroundColor: COLORS.surface,
    borderRadius: 16,
    padding: 16,
    marginBottom: 20,
  },
  infoText: {
    flex: 1,
    color: COLORS.textSecondary,
    lineHeight: 20,
  },
  submitButton: {
    backgroundColor: COLORS.primary,
    borderRadius: 16,
    paddingVertical: 16,
    alignItems: 'center',
  },
  submitButtonText: {
    color: COLORS.white,
    fontSize: 16,
    fontWeight: 'bold',
  },
  buttonDisabled: {
    opacity: 0.65,
  },
});

export default WithdrawScreen;
