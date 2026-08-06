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
import {useNavigation} from '@react-navigation/native';
import {useDispatch} from 'react-redux';
import {Mail, Lock, Eye, EyeOff, ArrowLeft} from 'lucide-react-native';
import SafeScreen from '../components/SafeScreen';
import {useThemeColors} from '../constants/colors';
import {useLoginMutation, useVerifyMPINMutation} from '../services/api';
import {setCredentials} from '../store/authSlice';
import type {AuthStackNavigationProp} from '../types/navigation';

const LoginScreen = () => {
  const navigation = useNavigation<AuthStackNavigationProp>();
  const dispatch = useDispatch();
  const colors = useThemeColors();
  const [login, {isLoading: isLoginLoading}] = useLoginMutation();
  const [verifyMPIN, {isLoading: isMPINLoading}] = useVerifyMPINMutation();
  const isLoading = isLoginLoading || isMPINLoading;

  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [useMPIN, setUseMPIN] = useState(false);
  const [mpin, setMpin] = useState('');

  const handleLogin = async () => {
    if (!phone) {
      Alert.alert('Error', 'Please enter your phone number');
      return;
    }
    if (!useMPIN && !password) {
      Alert.alert('Error', 'Please enter your password');
      return;
    }
    if (useMPIN && mpin.length !== 4) {
      Alert.alert('Error', 'Please enter 4-digit MPIN');
      return;
    }

    try {
      let result;
      if (useMPIN) {
        result = await verifyMPIN({phone, mpin}).unwrap();
      } else {
        result = await login({phone, password}).unwrap();
      }

      dispatch(setCredentials({token: result.token, user: result.user}));
    } catch (err: any) {
      Alert.alert('Error', err?.data?.error || 'Login failed. Please try again.');
    }
  };

  const goToRegister = () => navigation.navigate('Register');
  const goToMPIN = () => setUseMPIN(true);

  return (
    <SafeScreen style={styles.container} keyboardAware scrollable>
      <View style={styles.content}>
        <View style={styles.backContainer}>
          <TouchableOpacity onPress={() => navigation.goBack()}>
            <ArrowLeft size={24} color={colors.primary} />
          </TouchableOpacity>
        </View>

        <View style={styles.heroCard}>
          <View style={[styles.brandChip, {backgroundColor: colors.primaryLight}]}>
            <Text style={[styles.brandChipText, {color: colors.primary}]}>Premium Access</Text>
          </View>
          <View style={styles.logoContainer}>
            <Text style={[styles.logoText, {color: colors.textPrimary}]}>Matka Bro</Text>
            <Text style={[styles.tagline, {color: colors.textSecondary}]}>Fast, secure, and dark-mode friendly login</Text>
          </View>
        </View>

        <View style={[styles.formCard, {backgroundColor: colors.surface}]}>
          <View style={styles.inputGroup}>
            <Text style={[styles.label, {color: colors.textPrimary}]}>Phone Number</Text>
            <View style={[styles.inputWrapper, {borderColor: colors.border}]}>
              <Mail size={20} color={colors.gray} style={styles.icon} />
              <TextInput
                style={[styles.input, {color: colors.textPrimary}]}
                placeholder="Enter your phone number"
                placeholderTextColor={colors.textSecondary}
                value={phone}
                onChangeText={setPhone}
                keyboardType="phone-pad"
                maxLength={10}
                autoComplete="tel"
              />
            </View>
          </View>

          {!useMPIN ? (
            <>
              <View style={styles.inputGroup}>
                <Text style={[styles.label, {color: colors.textPrimary}]}>Password</Text>
                <View style={[styles.inputWrapper, {borderColor: colors.border}]}>
                  <Lock size={20} color={colors.gray} style={styles.icon} />
                  <TextInput
                    style={[styles.input, {color: colors.textPrimary}]}
                    placeholder="Enter your password"
                    placeholderTextColor={colors.textSecondary}
                    value={password}
                    onChangeText={setPassword}
                    secureTextEntry={!showPassword}
                    autoComplete="password"
                  />
                  <TouchableOpacity onPress={() => setShowPassword(!showPassword)} style={styles.eyeButton}>
                    {showPassword ? <EyeOff size={20} color={colors.gray} /> : <Eye size={20} color={colors.gray} />}
                  </TouchableOpacity>
                </View>
              </View>

              <TouchableOpacity style={styles.mpinLink} onPress={goToMPIN}>
                <Text style={[styles.mpinText, {color: colors.primary}]}>Login with MPIN instead</Text>
              </TouchableOpacity>
            </>
          ) : (
            <>
              <View style={styles.inputGroup}>
                <Text style={[styles.label, {color: colors.textPrimary}]}>MPIN (4 digits)</Text>
                <View style={styles.mpinWrapper}>
                  {[0, 1, 2, 3].map(i => (
                    <TextInput
                      key={i}
                      style={[styles.mpinInput, {backgroundColor: colors.surface, color: colors.textPrimary}]}
                      maxLength={1}
                      value={mpin[i] || ''}
                      onChangeText={text => {
                        const newMpin = mpin.split('');
                        newMpin[i] = text;
                        setMpin(newMpin.join(''));
                      }}
                      keyboardType="number-pad"
                      secureTextEntry
                      textAlign="center"
                    />
                  ))}
                </View>
              </View>

              <TouchableOpacity style={styles.mpinLink} onPress={() => setUseMPIN(false)}>
                <Text style={[styles.mpinText, {color: colors.primary}]}>Login with Password instead</Text>
              </TouchableOpacity>
            </>
          )}

          <TouchableOpacity
            style={[styles.loginButton, {backgroundColor: colors.primary}, isLoading && styles.buttonDisabled]}
            onPress={handleLogin}
            disabled={isLoading}
          >
            {isLoading ? (
              <ActivityIndicator size="large" color={colors.white} />
            ) : (
              <Text style={styles.loginButtonText}>Login</Text>
            )}
          </TouchableOpacity>

          <View style={styles.registerContainer}>
            <Text style={[styles.registerText, {color: colors.textSecondary}]}>Don't have an account? </Text>
            <TouchableOpacity onPress={goToRegister}>
              <Text style={[styles.registerLink, {color: colors.primary}]}>Register</Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </SafeScreen>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  content: {
    flex: 1,
    paddingHorizontal: 20,
    paddingTop: 8,
    paddingBottom: 28,
    justifyContent: 'flex-start',
  },
  backContainer: {
    marginBottom: 8,
  },
  logoContainer: {
    alignItems: 'center',
    marginBottom: 10,
  },
  heroCard: {
    marginTop: 48,
    marginBottom: 18,
    padding: 18,
    borderRadius: 24,
    shadowColor: '#000',
    shadowOpacity: 0.08,
    shadowRadius: 18,
    shadowOffset: {width: 0, height: 8},
    elevation: 4,
  },
  brandChip: {
    alignSelf: 'center',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 999,
    marginBottom: 14,
  },
  brandChipText: {
    fontSize: 11,
    fontWeight: '800',
    letterSpacing: 0.6,
    textTransform: 'uppercase',
  },
  formCard: {
    borderRadius: 28,
    padding: 18,
    shadowColor: '#000',
    shadowOpacity: 0.1,
    shadowRadius: 24,
    shadowOffset: {width: 0, height: 10},
    elevation: 6,
  },
  logoText: {
    fontSize: 32,
    fontWeight: '900',
  },
  tagline: {
    fontSize: 16,
    marginTop: 8,
    textAlign: 'center',
  },
  inputGroup: {
    marginBottom: 14,
  },
  label: {
    fontSize: 14,
    fontWeight: '700',
    marginBottom: 8,
  },
  inputWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 12,
    paddingHorizontal: 16,
    borderWidth: 1,
  },
  icon: {
    marginRight: 12,
  },
  input: {
    flex: 1,
    height: 50,
    fontSize: 16,
  },
  eyeButton: {
    padding: 8,
  },
  mpinLink: {
    alignSelf: 'center',
    marginTop: 8,
  },
  mpinText: {
    fontSize: 14,
    fontWeight: '600',
  },
  mpinWrapper: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  mpinInput: {
    width: 60,
    height: 60,
    borderRadius: 12,
    fontSize: 24,
    fontWeight: 'bold',
    textAlign: 'center',
  },
  loginButton: {
    borderRadius: 16,
    paddingVertical: 16,
    alignItems: 'center',
    marginTop: 6,
  },
  buttonDisabled: {
    opacity: 0.6,
  },
  loginButtonText: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: 'bold',
  },
  registerContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    marginTop: 20,
  },
  registerText: {
    fontSize: 14,
  },
  registerLink: {
    fontSize: 14,
    fontWeight: 'bold',
  },
});

export default LoginScreen;
