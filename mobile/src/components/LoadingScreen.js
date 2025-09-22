import React from 'react';
import { View, StyleSheet, Dimensions } from 'react-native';
import { ActivityIndicator, Text } from 'react-native-paper';
import { LinearGradient } from 'expo-linear-gradient';
import { colors, spacing, fontSizes, fonts } from '../styles/theme';

const { width, height } = Dimensions.get('window');

const LoadingScreen = ({ message = 'Loading...' }) => {
  return (
    <LinearGradient
      colors={colors.gradients.primary}
      style={styles.container}
    >
      <View style={styles.content}>
        {/* App Logo/Icon */}
        <View style={styles.logoContainer}>
          <Text style={styles.appName}>Fitness with Shree</Text>
          <Text style={styles.tagline}>Your Personal Fitness Journey</Text>
        </View>

        {/* Loading Indicator */}
        <View style={styles.loadingContainer}>
          <ActivityIndicator 
            size="large" 
            color="#FFFFFF" 
            style={styles.spinner}
          />
          <Text style={styles.loadingText}>{message}</Text>
        </View>
      </View>

      {/* Bottom Branding */}
      <View style={styles.footer}>
        <Text style={styles.footerText}>
          Empowering your fitness transformation
        </Text>
      </View>
    </LinearGradient>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  content: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: spacing.xl,
  },
  logoContainer: {
    alignItems: 'center',
    marginBottom: spacing.xxxl,
  },
  appName: {
    fontSize: fontSizes.display,
    fontFamily: fonts.headingBold,
    color: '#FFFFFF',
    textAlign: 'center',
    marginBottom: spacing.sm,
  },
  tagline: {
    fontSize: fontSizes.lg,
    fontFamily: fonts.regular,
    color: '#FFFFFF',
    textAlign: 'center',
    opacity: 0.9,
  },
  loadingContainer: {
    alignItems: 'center',
  },
  spinner: {
    marginBottom: spacing.md,
  },
  loadingText: {
    fontSize: fontSizes.md,
    fontFamily: fonts.medium,
    color: '#FFFFFF',
    textAlign: 'center',
    opacity: 0.8,
  },
  footer: {
    position: 'absolute',
    bottom: spacing.xl,
    alignItems: 'center',
  },
  footerText: {
    fontSize: fontSizes.sm,
    fontFamily: fonts.regular,
    color: '#FFFFFF',
    opacity: 0.7,
  },
});

export default LoadingScreen;
