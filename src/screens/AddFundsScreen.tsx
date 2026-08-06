import React, {useState, useEffect} from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Alert,
  ScrollView,
} from 'react-native';
import {useNavigation} from '@react-navigation/native';
import {ArrowLeft, Wallet, Copy, Share2, CheckCircle, XCircle} from 'lucide-react-native';
import SafeScreen from '../components/SafeScreen';
import {COLORS} from '../constants/colors';
import {useAddFundsMutation} from '../services/api';
import QRCode from 'react-native-qrcode-svg';
import type {FundStackNavigationProp} from '../types/navigation';

const UPI_APPS = [
  {id: 'gpay', name: 'Google Pay', package: 'com.google.android.apps.nbu.paisa.user', scheme: 'tez://upi/pay?', color: '#4285F4'},
  {id: 'phonepe', name: 'PhonePe', package: 'com.phonepe.app', scheme: 'phonepe://pay?', color: '#5F259F'},
  {id: 'paytm', name: 'Paytm', package: 'net.one97.paytm', scheme: 'paytm://pay?', color: '#00BAF2'},
  {id: 'bhim', name: 'BHIM UPI', package: 'in.org.npci.upiapp', scheme: 'upi://pay?', color: '#007AFF'},
];

const PRESET_AMOUNTS = [100, 500, 1000, 2000, 5000, 10000];

const MERCHANT_VPA = 'matkabro@upi'; // Configure your merchant UPI ID
const MERCHANT_NAME = 'Matka Bro';

const AddFundsScreen = () => {
  const navigation = useNavigation<FundStackNavigationProp>();
  const [addFunds] = useAddFundsMutation();

  const [amount, setAmount] = useState('');
  const [selectedAmount, setSelectedAmount] = useState<number | null>(null);
  const [upiString, setUpiString] = useState('');
  const [showQR, setShowQR] = useState(false);
  const [paymentStatus, setPaymentStatus] = useState<'idle' | 'pending' | 'success' | 'failed'>('idle');
  const [transactionId, setTransactionId] = useState('');

  useEffect(() => {
    const generateUPIString = () => {
      if (!amount || Number(amount) <= 0) return '';
      const txnId = 'MB' + Date.now().toString(36).toUpperCase() + Math.random().toString(36).substring(2, 6).toUpperCase();
      setTransactionId(txnId);
      const upi = `upi://pay?pa=${MERCHANT_VPA}&pn=${encodeURIComponent(MERCHANT_NAME)}&am=${amount}&cu=INR&tn=Add%20Funds%20to%20Matka%20Bro&tr=${txnId}`;
      setUpiString(upi);
      setShowQR(true);
      setPaymentStatus('idle');
    };

    if (amount && Number(amount) > 0) {
      generateUPIString();
    } else {
      setShowQR(false);
    }
  }, [amount]);

  const handleAmountSelect = (amt: number) => {
    setSelectedAmount(amt);
    setAmount(amt.toString());
  };

  const handleCustomAmount = (text: string) => {
    setAmount(text);
    setSelectedAmount(null);
  };

  const handleCopyUPI = () => {
    if (upiString) {
      Alert.alert('Copied', 'UPI ID copied to clipboard');
    }
  };

  const handleShareUPI = () => {
    if (upiString) {
      Alert.alert('Share', 'Share functionality would open system share sheet with UPI link');
    }
  };

  const openUPIApp = (app: typeof UPI_APPS[0]) => {
    if (!upiString) return;
    Alert.alert(`Open ${app.name}`, `Would open ${app.name} with payment request`);
    // In real app: Linking.openURL(`${app.scheme}${upiString.split('?')[1]}`);
  };

  const simulatePayment = async (status: 'success' | 'failed') => {
    setPaymentStatus('pending');
    try {
      if (status === 'success') {
        await addFunds({
          amount: Number(amount),
          paymentMethod: 'upi',
          transactionId,
        }).unwrap();
      }
      setPaymentStatus(status);
      if (status === 'success') {
        setTimeout(() => {
          navigation.navigate('FundsHome');
        }, 2000);
      }
    } catch {
      setPaymentStatus('failed');
    }
  };

  const handleSubmit = () => {
    if (!amount || Number(amount) <= 0) {
      Alert.alert('Error', 'Please enter a valid amount');
      return;
    }

    // Show UPI app selection
    Alert.alert(
      'Choose Payment App',
      'Select your preferred UPI app to complete payment',
      [
        ...UPI_APPS.map(app => ({
          text: app.name,
          onPress: () => openUPIApp(app),
        })),
        {
          text: 'Show QR Code',
          onPress: () => setShowQR(true),
        },
        {text: 'Cancel', style: 'cancel'},
      ],
    );
  };

  return (
    <SafeScreen style={styles.container} keyboardAware scrollable>
        <ScrollView style={styles.scrollView} contentContainerStyle={styles.content}>
          {/* Back Button */}
          <View style={styles.backContainer}>
            <TouchableOpacity onPress={() => navigation.goBack()}>
              <ArrowLeft size={24} color={COLORS.primary} />
            </TouchableOpacity>
          </View>

          {/* Header */}
          <View style={styles.header}>
            <Wallet size={32} color={COLORS.primary} />
            <Text style={styles.headerTitle}>Add Funds</Text>
            <Text style={styles.headerSubtitle}>Deposit money to your wallet</Text>
          </View>

          {/* Amount Input */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Enter Amount</Text>
            <View style={styles.amountInputWrapper}>
              <Text style={styles.currencySymbol}>₹</Text>
              <TextInput
                style={styles.amountInput}
                placeholder="0"
                value={amount}
                onChangeText={handleCustomAmount}
                keyboardType="numeric"
                placeholderTextColor={COLORS.gray}
                textAlign="center"
              />
            </View>

            {/* Preset Amounts */}
            <Text style={styles.presetLabel}>Quick Amount</Text>
            <View style={styles.presetContainer}>
              {PRESET_AMOUNTS.map(amt => (
                <TouchableOpacity
                  key={amt}
                  style={[
                    styles.presetButton,
                    selectedAmount === amt && styles.presetButtonSelected,
                  ]}
                  onPress={() => handleAmountSelect(amt)}
                >
                  <Text style={[
                    styles.presetText,
                    selectedAmount === amt && styles.presetTextSelected,
                  ]}>
                    ₹{amt.toLocaleString()}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>

          {/* UPI Payment Section */}
          {showQR && upiString && (
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Pay via UPI</Text>

              {/* QR Code */}
              <View style={styles.qrContainer}>
                <View style={styles.qrBox}>
                  <QRCode value={upiString} size={200} color={COLORS.black} backgroundColor={COLORS.white} />
                </View>
                <Text style={styles.qrCaption}>Scan with any UPI app</Text>
              </View>

              {/* UPI ID Display */}
              <View style={styles.upiIdContainer}>
                <Text style={styles.upiIdLabel}>UPI ID: {MERCHANT_VPA}</Text>
                <View style={styles.upiActions}>
                  <TouchableOpacity style={styles.actionButton} onPress={handleCopyUPI}>
                    <Copy size={18} color={COLORS.primary} />
                    <Text style={styles.actionText}>Copy</Text>
                  </TouchableOpacity>
                  <TouchableOpacity style={styles.actionButton} onPress={handleShareUPI}>
                    <Share2 size={18} color={COLORS.primary} />
                    <Text style={styles.actionText}>Share</Text>
                  </TouchableOpacity>
                </View>
              </View>

              {/* UPI Apps */}
              <View style={styles.appsContainer}>
                <Text style={styles.appsLabel}>Or open directly in:</Text>
                <View style={styles.appsRow}>
                  {UPI_APPS.map(app => (
                    <TouchableOpacity
                      key={app.id}
                      style={[styles.appButton, {backgroundColor: app.color}]}
                      onPress={() => openUPIApp(app)}
                    >
                      <Text style={styles.appButtonText}>{app.name}</Text>
                    </TouchableOpacity>
                  ))}
                </View>
              </View>

              {/* Transaction ID */}
              <View style={styles.txnIdContainer}>
                <Text style={styles.txnIdLabel}>Transaction ID:</Text>
                <Text style={styles.txnIdValue}>{transactionId}</Text>
              </View>

              {/* Simulate Payment Buttons (for testing) */}
              <View style={styles.simulateContainer}>
                <Text style={styles.simulateLabel}>Test Payment:</Text>
                <View style={styles.simulateButtons}>
                  <TouchableOpacity
                    style={[styles.simulateButton, styles.simulateSuccess]}
                    onPress={() => simulatePayment('success')}
                    disabled={paymentStatus === 'pending'}
                  >
                    <Text style={styles.simulateButtonText}>Simulate Success</Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    style={[styles.simulateButton, styles.simulateFailed]}
                    onPress={() => simulatePayment('failed')}
                    disabled={paymentStatus === 'pending'}
                  >
                    <Text style={styles.simulateButtonText}>Simulate Failed</Text>
                  </TouchableOpacity>
                </View>
              </View>

              {/* Payment Status */}
              {paymentStatus !== 'idle' && (
                <View style={[
                  styles.statusContainer,
                  paymentStatus === 'success' ? styles.statusSuccess : styles.statusFailed,
                ]}>
                  {paymentStatus === 'success' ? (
                    <>
                      <CheckCircle size={48} color={COLORS.white} />
                      <Text style={styles.statusText}>Payment Successful!</Text>
                      <Text style={styles.statusSubtext}>
                        ₹{amount} added to your wallet
                      </Text>
                    </>
                  ) : (
                    <>
                      <XCircle size={48} color={COLORS.white} />
                      <Text style={styles.statusText}>Payment Failed</Text>
                      <Text style={styles.statusSubtext}>
                        Please try again or contact support
                      </Text>
                    </>
                  )}
                </View>
              )}
            </View>
          )}

          {/* Submit Button */}
          {!showQR && (
            <TouchableOpacity style={styles.submitButton} onPress={handleSubmit} disabled={!amount || Number(amount) <= 0}>
              <Text style={styles.submitButtonText}>Proceed to Pay</Text>
            </TouchableOpacity>
          )}

          {/* Help Text */}
          <View style={styles.helpContainer}>
            <Text style={styles.helpText}>
              Minimum deposit: ₹100 | Maximum: ₹50,000 per transaction
            </Text>
            <Text style={styles.helpText}>
              Funds will be credited after admin approval
            </Text>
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
  keyboardView: {
    flex: 1,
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
    marginBottom: 30,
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
    backgroundColor: COLORS.surfaceSecondary,
    borderRadius: 12,
    paddingHorizontal: 16,
    height: 56,
  },
  currencySymbol: {
    fontSize: 24,
    fontWeight: 'bold',
    color: COLORS.primary,
    marginRight: 8,
  },
  amountInput: {
    flex: 1,
    fontSize: 24,
    fontWeight: 'bold',
    color: COLORS.textPrimary,
    textAlign: 'right',
  },
  presetLabel: {
    fontSize: 14,
    color: COLORS.textSecondary,
    marginTop: 16,
    marginBottom: 12,
  },
  presetContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  presetButton: {
    width: '30%',
    backgroundColor: COLORS.surfaceSecondary,
    borderRadius: 10,
    paddingVertical: 12,
    alignItems: 'center',
    marginBottom: 10,
  },
  presetButtonSelected: {
    backgroundColor: COLORS.primary,
  },
  presetText: {
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.textPrimary,
  },
  presetTextSelected: {
    color: COLORS.white,
  },
  qrContainer: {
    alignItems: 'center',
    marginVertical: 20,
  },
  qrBox: {
    backgroundColor: COLORS.surface,
    padding: 16,
    borderRadius: 12,
    shadowColor: COLORS.black,
    shadowOffset: {width: 0, height: 4},
    shadowOpacity: 0.1,
    shadowRadius: 12,
    elevation: 3,
  },
  qrCaption: {
    fontSize: 12,
    color: COLORS.textSecondary,
    marginTop: 12,
  },
  upiIdContainer: {
    backgroundColor: COLORS.surfaceSecondary,
    borderRadius: 12,
    padding: 16,
    marginVertical: 16,
  },
  upiIdLabel: {
    fontSize: 14,
    color: COLORS.textPrimary,
    marginBottom: 12,
    textAlign: 'center',
    fontFamily: 'monospace',
  },
  upiActions: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 16,
  },
  actionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 8,
    backgroundColor: COLORS.primaryLight,
    borderRadius: 8,
  },
  actionText: {
    fontSize: 12,
    fontWeight: '600',
    color: COLORS.primary,
  },
  appsContainer: {
    marginTop: 16,
  },
  appsLabel: {
    fontSize: 13,
    color: COLORS.textSecondary,
    textAlign: 'center',
    marginBottom: 12,
  },
  appsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    gap: 10,
  },
  appButton: {
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 8,
    minWidth: 100,
    alignItems: 'center',
  },
  appButtonText: {
    color: COLORS.white,
    fontSize: 12,
    fontWeight: '600',
  },
  txnIdContainer: {
    backgroundColor: COLORS.surfaceSecondary,
    borderRadius: 8,
    padding: 12,
    marginTop: 16,
    alignItems: 'center',
  },
  txnIdLabel: {
    fontSize: 12,
    color: COLORS.textSecondary,
    marginBottom: 4,
  },
  txnIdValue: {
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.textPrimary,
    fontFamily: 'monospace',
  },
  simulateContainer: {
    marginTop: 20,
    paddingTop: 16,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
  },
  simulateLabel: {
    fontSize: 13,
    color: COLORS.textSecondary,
    textAlign: 'center',
    marginBottom: 12,
  },
  simulateButtons: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 12,
  },
  simulateButton: {
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 8,
  },
  simulateSuccess: {
    backgroundColor: '#E8F5E9',
  },
  simulateFailed: {
    backgroundColor: '#FDEDEC',
  },
  simulateButtonText: {
    fontSize: 13,
    fontWeight: '600',
  },
  statusContainer: {
    marginTop: 20,
    padding: 24,
    borderRadius: 16,
    alignItems: 'center',
  },
  statusSuccess: {
    backgroundColor: '#2E7D32',
  },
  statusFailed: {
    backgroundColor: '#C62828',
  },
  statusText: {
    fontSize: 18,
    fontWeight: 'bold',
    color: COLORS.white,
    marginTop: 12,
  },
  statusSubtext: {
    fontSize: 14,
    color: 'rgba(255,255,255,0.9)',
    marginTop: 4,
  },
  submitButton: {
    backgroundColor: COLORS.primary,
    borderRadius: 12,
    paddingVertical: 16,
    alignItems: 'center',
    marginTop: 20,
  },
  submitButtonText: {
    color: COLORS.white,
    fontSize: 18,
    fontWeight: 'bold',
  },
  helpContainer: {
    marginTop: 20,
    alignItems: 'center',
  },
  helpText: {
    fontSize: 12,
    color: COLORS.textSecondary,
    textAlign: 'center',
    marginBottom: 4,
  },
});

export default AddFundsScreen;