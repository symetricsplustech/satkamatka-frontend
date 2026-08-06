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
import {ArrowLeft, Building2, Save, Info, CheckCircle} from 'lucide-react-native';
import SafeScreen from '../components/SafeScreen';
import {COLORS} from '../constants/colors';
import {useAddBankDetailsMutation} from '../services/api';

const BankDetailsScreen = () => {
  const navigation = useNavigation();
  const [addBankDetails, {isLoading}] = useAddBankDetailsMutation();

  const [bankName, setBankName] = useState('');
  const [accountNumber, setAccountNumber] = useState('');
  const [confirmAccountNumber, setConfirmAccountNumber] = useState('');
  const [ifscCode, setIfscCode] = useState('');
  const [accountHolder, setAccountHolder] = useState('');
  const [saved, setSaved] = useState(false);

  const banks = [
    'HDFC Bank', 'ICICI Bank', 'State Bank of India (SBI)',
    'Axis Bank', 'Kotak Mahindra Bank', 'Punjab National Bank (PNB)',
    'Bank of Baroda', 'Canara Bank', 'Union Bank of India',
    'IndusInd Bank', 'Yes Bank', 'IDFC First Bank',
    'Federal Bank', 'RBL Bank', 'Other'
  ];

  const [showBankPicker, setShowBankPicker] = useState(false);

  const validateIFSC = (ifsc: string): boolean => {
    return /^[A-Z]{4}0[A-Z0-9]{6}$/i.test(ifsc);
  };

  const validateAccountNumber = (acc: string): boolean => {
    return /^\d{9,18}$/.test(acc);
  };

  const handleSave = async () => {
    if (!bankName) {
      Alert.alert('Error', 'Please select a bank');
      return;
    }
    if (!accountNumber || !validateAccountNumber(accountNumber)) {
      Alert.alert('Error', 'Please enter a valid account number (9-18 digits)');
      return;
    }
    if (accountNumber !== confirmAccountNumber) {
      Alert.alert('Error', 'Account numbers do not match');
      return;
    }
    if (!ifscCode || !validateIFSC(ifscCode)) {
      Alert.alert('Error', 'Please enter a valid IFSC code (e.g., HDFC0000001)');
      return;
    }
    if (!accountHolder) {
      Alert.alert('Error', 'Please enter account holder name');
      return;
    }

    try {
      await addBankDetails({bankName, accountNumber, ifscCode, accountHolder}).unwrap();
      setSaved(true);
      Alert.alert('Success', 'Bank details saved successfully!');
      setTimeout(() => {
        navigation.goBack();
      }, 1500);
    } catch (err: any) {
      Alert.alert('Error', err?.data?.error || 'Failed to save bank details');
    }
  };

  return (
    <SafeScreen style={styles.container} keyboardAware scrollable>
      <ScrollView style={styles.scrollView} contentContainerStyle={styles.content}>
        <View style={styles.backContainer}>
          <TouchableOpacity onPress={() => navigation.goBack()}>
            <ArrowLeft size={24} color={COLORS.primary} />
          </TouchableOpacity>
        </View>

        <View style={styles.header}>
          <Building2 size={32} color={COLORS.primary} />
          <Text style={styles.headerTitle}>Bank Details</Text>
          <Text style={styles.headerSubtitle}>Add your bank account for withdrawals</Text>
        </View>

        <View style={styles.infoCard}>
          <Info size={20} color={COLORS.primary} />
          <Text style={styles.infoText}>
            Your bank details are encrypted and stored securely.
            They are only used for processing withdrawals.
          </Text>
        </View>

        <View style={styles.section}>
          <Text style={styles.label}>Bank Name *</Text>
          <TouchableOpacity
            style={[styles.bankPicker, bankName && styles.bankPickerFilled]}
            onPress={() => setShowBankPicker(true)}
          >
            <Text style={[styles.bankPickerText, bankName ? styles.bankPickerTextFilled : styles.bankPickerPlaceholder]}>
              {bankName || 'Select your bank'}
            </Text>
          </TouchableOpacity>
        </View>

        <View style={styles.section}>
          <Text style={styles.label}>Account Number *</Text>
          <View style={styles.inputWrapper}>
            <TextInput
              style={styles.input}
              placeholder="Enter account number"
              value={accountNumber}
              onChangeText={setAccountNumber}
              keyboardType="numeric"
              maxLength={18}
              autoComplete="off"
            />
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.label}>Confirm Account Number *</Text>
          <View style={styles.inputWrapper}>
            <TextInput
              style={[styles.input, confirmAccountNumber && accountNumber !== confirmAccountNumber && styles.inputError]}
              placeholder="Re-enter account number"
              value={confirmAccountNumber}
              onChangeText={setConfirmAccountNumber}
              keyboardType="numeric"
              maxLength={18}
              autoComplete="off"
            />
          </View>
          {confirmAccountNumber && accountNumber !== confirmAccountNumber && (
            <Text style={styles.errorText}>Account numbers do not match</Text>
          )}
        </View>

        <View style={styles.section}>
          <Text style={styles.label}>IFSC Code *</Text>
          <View style={styles.inputWrapper}>
            <TextInput
              style={[styles.input, ifscCode && !/^[A-Z]{4}0[A-Z0-9]{6}$/i.test(ifscCode) && styles.inputError]}
              placeholder="e.g., HDFC0000001"
              value={ifscCode.toUpperCase()}
              onChangeText={text => setIfscCode(text.toUpperCase())}
              maxLength={11}
              autoCapitalize="characters"
              autoComplete="off"
            />
          </View>
          <Text style={styles.hintText}>Format: 4 letters + 0 + 6 digits (e.g., HDFC0000001)</Text>
        </View>

        <View style={styles.section}>
          <Text style={styles.label}>Account Holder Name *</Text>
          <View style={styles.inputWrapper}>
            <TextInput
              style={styles.input}
              placeholder="As per bank records"
              value={accountHolder}
              onChangeText={setAccountHolder}
              autoCapitalize="words"
              autoComplete="name"
            />
          </View>
        </View>

        <View style={styles.verificationCard}>
          <View style={styles.verificationIcon}>
            <CheckCircle size={24} color={COLORS.primary} />
          </View>
          <View>
            <Text style={styles.verificationTitle}>Account Verification</Text>
            <Text style={styles.verificationText}>
              We'll verify your account with a small test deposit (₹1) before processing withdrawals.
            </Text>
          </View>
        </View>

        <TouchableOpacity
          style={[styles.saveButton, isLoading && styles.buttonDisabled]}
          onPress={handleSave}
          disabled={isLoading}
        >
          {isLoading ? (
            <ActivityIndicator size="large" color={COLORS.white} />
          ) : saved ? (
            <>
              <CheckCircle size={24} color={COLORS.white} />
              <Text style={styles.saveButtonText}>Saved Successfully!</Text>
            </>
          ) : (
            <>
              <Save size={20} color={COLORS.white} />
              <Text style={styles.saveButtonText}>Save Bank Details</Text>
            </>
          )}
        </TouchableOpacity>

        <View style={styles.helpContainer}>
          <Text style={styles.helpText}>IFSC code can be found on your cheque book or bank passbook</Text>
          <Text style={styles.helpText}>Account holder name must match your bank records exactly</Text>
        </View>
      </ScrollView>

      {showBankPicker && (
        <View style={styles.modalOverlay} onTouchStart={() => setShowBankPicker(false)}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Select Your Bank</Text>
              <TouchableOpacity onPress={() => setShowBankPicker(false)}>
                <Text style={styles.modalClose}>Cancel</Text>
              </TouchableOpacity>
            </View>
            <ScrollView style={styles.bankList}>
              {banks.map(bank => (
                <TouchableOpacity
                  key={bank}
                  style={[styles.bankItem, bankName === bank && styles.bankItemSelected]}
                  onPress={() => {
                    setBankName(bank);
                    setShowBankPicker(false);
                  }}
                >
                  <Text style={[styles.bankItemText, bankName === bank && styles.bankItemTextSelected]}>{bank}</Text>
                  {bankName === bank && <CheckCircle size={20} color={COLORS.primary} />}
                </TouchableOpacity>
              ))}
            </ScrollView>
          </View>
        </View>
      )}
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
  infoCard: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 12,
    backgroundColor: COLORS.surface,
    borderRadius: 12,
    padding: 16,
    marginBottom: 20,
  },
  infoText: {
    fontSize: 13,
    color: COLORS.textSecondary,
    lineHeight: 20,
  },
  section: {
    marginBottom: 20,
  },
  label: {
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.textPrimary,
    marginBottom: 8,
  },
  bankPicker: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: COLORS.surface,
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 14,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  bankPickerFilled: {
    borderColor: COLORS.primary,
  },
  bankPickerText: {
    fontSize: 16,
    color: COLORS.textSecondary,
  },
  bankPickerTextFilled: {
    color: COLORS.textPrimary,
    fontWeight: '500',
  },
  bankPickerPlaceholder: {
    color: COLORS.textSecondary,
  },
  inputWrapper: {
    backgroundColor: COLORS.surface,
    borderRadius: 12,
    paddingHorizontal: 16,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  input: {
    height: 50,
    fontSize: 16,
    color: COLORS.textPrimary,
  },
  inputError: {
    borderColor: COLORS.red,
    borderWidth: 2,
  },
  hintText: {
    fontSize: 12,
    color: COLORS.textSecondary,
    marginTop: 6,
    marginLeft: 4,
  },
  errorText: {
    fontSize: 12,
    color: COLORS.red,
    marginTop: 6,
    marginLeft: 4,
  },
  verificationCard: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 12,
    backgroundColor: COLORS.surface,
    borderRadius: 12,
    padding: 16,
    marginBottom: 20,
  },
  verificationIcon: {
    marginTop: 2,
  },
  verificationTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.textPrimary,
    marginBottom: 4,
  },
  verificationText: {
    fontSize: 13,
    color: COLORS.textSecondary,
    lineHeight: 18,
  },
  saveButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: COLORS.primary,
    borderRadius: 12,
    paddingVertical: 16,
    marginHorizontal: 4,
    marginBottom: 20,
  },
  buttonDisabled: {
    opacity: 0.6,
  },
  saveButtonText: {
    color: COLORS.white,
    fontSize: 18,
    fontWeight: 'bold',
  },
  helpContainer: {
    alignItems: 'center',
    paddingHorizontal: 24,
    marginTop: 10,
  },
  helpText: {
    fontSize: 12,
    color: COLORS.textSecondary,
    textAlign: 'center',
    marginBottom: 4,
  },
  modalOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    backgroundColor: COLORS.surface,
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    maxHeight: '70%',
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 20,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: COLORS.textPrimary,
  },
  modalClose: {
    color: COLORS.primary,
    fontSize: 16,
    fontWeight: '600',
  },
  bankList: {
    maxHeight: 300,
  },
  bankItem: {
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  bankItemSelected: {
    backgroundColor: COLORS.surfaceSecondary,
  },
  bankItemText: {
    fontSize: 16,
    color: COLORS.textPrimary,
  },
  bankItemTextSelected: {
    color: COLORS.primary,
    fontWeight: '600',
  },
});

export default BankDetailsScreen;
