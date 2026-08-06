import React from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  View,
  ViewStyle,
} from 'react-native';
import {SafeAreaView, useSafeAreaInsets, type Edge} from 'react-native-safe-area-context';

interface SafeScreenProps {
  children: React.ReactNode;
  style?: ViewStyle;
  barStyle?: 'light-content' | 'dark-content';
  edges?: Edge[];
  scrollable?: boolean;
  keyboardAware?: boolean;
  keyboardVerticalOffset?: number;
  contentContainerStyle?: ViewStyle;
}

const SafeScreen = ({
  children,
  style,
  barStyle: _barStyle = 'light-content',
  edges = ['top', 'left', 'right'],
  scrollable = false,
  keyboardAware = false,
  keyboardVerticalOffset = 80,
  contentContainerStyle,
}: SafeScreenProps) => {
  const insets = useSafeAreaInsets();
  const bottomPadding = Math.max(insets.bottom, 16);

  return (
    <SafeAreaView style={[styles.container, style]} edges={edges}>
      {keyboardAware ? (
        <KeyboardAvoidingView
          style={styles.flex}
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
          keyboardVerticalOffset={keyboardVerticalOffset}>
          {scrollable ? (
            <ScrollView
              style={styles.flex}
              keyboardShouldPersistTaps="handled"
              showsVerticalScrollIndicator={false}
              contentContainerStyle={[styles.scrollContent, {paddingBottom: bottomPadding}, contentContainerStyle]}>
              {children}
            </ScrollView>
          ) : (
            <View style={styles.flex}>{children}</View>
          )}
        </KeyboardAvoidingView>
      ) : scrollable ? (
        <ScrollView
          style={styles.flex}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
          contentContainerStyle={[styles.scrollContent, {paddingBottom: bottomPadding}, contentContainerStyle]}>
          {children}
        </ScrollView>
      ) : (
        <View style={styles.flex}>{children}</View>
      )}
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  flex: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
  },
});

export default SafeScreen;
