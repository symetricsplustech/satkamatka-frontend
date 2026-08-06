import React, {useState} from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Alert,
  ActivityIndicator,
} from 'react-native';
import {useNavigation, useRoute} from '@react-navigation/native';
import {useDispatch} from 'react-redux';
import {ArrowLeft} from 'lucide-react-native';
import SafeScreen from '../components/SafeScreen';
import {COLORS} from '../constants/colors';
import {useVerifyMPINMutation} from '../services/api';
import {setCredentials} from '../store/authSlice';
import type {AuthStackNavigationProp, MPINRouteProp} from '../types/navigation';

const MPINScreen = () => {
  const navigation = useNavigation<AuthStackNavigationProp>();
  const route = useRoute<MPINRouteProp>();
  const dispatch = useDispatch();
  const {mode = 'verify', phone} = route.params || {};

  const [verifyMPIN, {isLoading}] = useVerifyMPINMutation();
  const [mpin, setMpin] = useState('');

  const handleVerify = async () => {
    if (!mpin || mpin.length !== 4) {
      Alert.alert('Error', 'Please enter 4-digit MPIN');
      return;
    }

    if (!phone) {
      Alert.alert('Error', 'Phone number not found');
      return;
    }

    try {
      const result = await verifyMPIN({phone, mpin}).unwrap();

      if (mode === 'verify') {
        dispatch(setCredentials({token: result.token, user: result.user}));
      } else if (mode === 'set') {
        Alert.alert('Success', 'MPIN set successfully!');
        navigation.navigate('Login');
      }
    } catch (err: any) {
      Alert.alert('Error', err?.data?.error || 'Invalid MPIN');
    }
  };

  return (
    <SafeScreen style={styles.container} keyboardAware scrollable>
      <View style={styles.content}>
        <View style={styles.backContainer}>
          <TouchableOpacity onPress={() => navigation.goBack()}>
            <ArrowLeft size={24} color={COLORS.primary} />
          </TouchableOpacity>
        </View>

        <View style={styles.logoContainer}>
          <Text style={styles.logoText}>Matka Bro</Text>
          <Text style={styles.tagline}>
            {mode === 'verify' ? 'Enter your MPIN' : 'Set new MPIN'}
          </Text>
          {phone && <Text style={styles.phoneText}>{phone}</Text>}
        </View>

        <View style={styles.mpinWrapper}>
          {[0, 1, 2, 3].map(i => (
            <TextInput
              key={i}
              style={styles.mpinInput}
              maxLength={1}
              value={mpin[i] || ''}
              onChangeText={text => {
                const newMpin = mpin.split('');
                newMpin[i] = text;
                setMpin(newMpin.join(''));
                if (newMpin.filter(Boolean).length === 4) {
                  setTimeout(() => handleVerify(), 100);
                }
              }}
              keyboardType="number-pad"
              secureTextEntry
              textAlign="center"
              autoFocus={i === 0}
            />
          ))}
        </View>

        <TouchableOpacity
          style={[styles.verifyButton, isLoading && styles.buttonDisabled]}
          onPress={handleVerify}
          disabled={isLoading || mpin.length !== 4}
        >
          {isLoading ? (
            <ActivityIndicator size="large" color={COLORS.white} />
          ) : (
            <Text style={styles.verifyButtonText}>
              {mode === 'verify' ? 'Verify MPIN' : 'Set MPIN'}
            </Text>
          )}
        </TouchableOpacity>
      </View>
    </SafeScreen>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  content: {
    flex: 1,
    paddingHorizontal: 24,
    justifyContent: 'center',
  },
  backContainer: {
    marginBottom: 24,
  },
  logoContainer: {
    alignItems: 'center',
    marginBottom: 40,
  },
  logoText: {
    fontSize: 32,
    fontWeight: 'bold',
    color: COLORS.primary,
  },
  tagline: {
    fontSize: 18,
    color: COLORS.textSecondary,
    marginTop: 8,
  },
  phoneText: {
    fontSize: 14,
    color: COLORS.textSecondary,
    marginTop: 4,
  },
  mpinWrapper: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 40,
  },
  mpinInput: {
    width: 70,
    height: 70,
    backgroundColor: COLORS.surface,
    borderRadius: 16,
    fontSize: 28,
    fontWeight: 'bold',
    textAlign: 'center',
    color: COLORS.textPrimary,
  },
  verifyButton: {
    backgroundColor: COLORS.primary,
    borderRadius: 12,
    paddingVertical: 16,
    alignItems: 'center',
  },
  buttonDisabled: {
    opacity: 0.5,
  },
  verifyButtonText: {
    color: COLORS.white,
    fontSize: 18,
    fontWeight: 'bold',
  },
});

export default MPINScreen;
