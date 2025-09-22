import { DefaultTheme } from 'react-native-paper';

export const colors = {
  // Primary colors
  primary: '#00C851',
  primaryDark: '#00A041',
  primaryLight: '#4DD887',
  
  // Secondary colors
  secondary: '#FF6B35',
  secondaryDark: '#E5502B',
  secondaryLight: '#FF8C69',
  
  // Accent colors
  accent: '#007BFF',
  accentDark: '#0056CC',
  accentLight: '#4DA3FF',
  
  // Neutral colors
  background: '#FFFFFF',
  surface: '#F8F9FA',
  surfaceDark: '#E9ECEF',
  text: '#212529',
  textSecondary: '#6C757D',
  textLight: '#ADB5BD',
  border: '#DEE2E6',
  
  // Status colors
  success: '#28A745',
  successLight: '#D4EDDA',
  warning: '#FFC107',
  warningLight: '#FFF3CD',
  error: '#DC3545',
  errorLight: '#F8D7DA',
  info: '#17A2B8',
  infoLight: '#D1ECF1',
  
  // Dark theme colors
  dark: {
    background: '#121212',
    surface: '#1E1E1E',
    surfaceDark: '#2D2D2D',
    text: '#FFFFFF',
    textSecondary: '#B0B0B0',
    textLight: '#808080',
    border: '#404040',
  },
  
  // Gradient colors
  gradients: {
    primary: ['#00C851', '#00A041'],
    secondary: ['#FF6B35', '#E5502B'],
    success: ['#28A745', '#1E7E34'],
    workout: ['#007BFF', '#0056CC'],
    diet: ['#FF6B35', '#E5502B'],
    progress: ['#00C851', '#00A041'],
  }
};

export const fonts = {
  regular: 'Roboto-Regular',
  medium: 'Roboto-Medium',
  bold: 'Roboto-Bold',
  headingRegular: 'Poppins-Regular',
  headingMedium: 'Poppins-SemiBold',
  headingBold: 'Poppins-Bold',
};

export const fontSizes = {
  xs: 12,
  sm: 14,
  md: 16,
  lg: 18,
  xl: 20,
  xxl: 24,
  xxxl: 28,
  display: 32,
};

export const spacing = {
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
  xxl: 48,
  xxxl: 64,
};

export const borderRadius = {
  sm: 4,
  md: 8,
  lg: 12,
  xl: 16,
  xxl: 24,
  round: 50,
};

export const shadows = {
  small: {
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 1,
    },
    shadowOpacity: 0.22,
    shadowRadius: 2.22,
    elevation: 3,
  },
  medium: {
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
    elevation: 5,
  },
  large: {
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 4,
    },
    shadowOpacity: 0.30,
    shadowRadius: 4.65,
    elevation: 8,
  },
};

export const animations = {
  fast: 200,
  normal: 300,
  slow: 500,
};

// React Native Paper theme
export const theme = {
  ...DefaultTheme,
  colors: {
    ...DefaultTheme.colors,
    primary: colors.primary,
    accent: colors.accent,
    background: colors.background,
    surface: colors.surface,
    text: colors.text,
    disabled: colors.textLight,
    placeholder: colors.textSecondary,
    backdrop: 'rgba(0, 0, 0, 0.5)',
    onSurface: colors.text,
    notification: colors.primary,
  },
  fonts: {
    ...DefaultTheme.fonts,
    regular: {
      fontFamily: fonts.regular,
      fontWeight: 'normal',
    },
    medium: {
      fontFamily: fonts.medium,
      fontWeight: 'normal',
    },
    light: {
      fontFamily: fonts.regular,
      fontWeight: 'normal',
    },
    thin: {
      fontFamily: fonts.regular,
      fontWeight: 'normal',
    },
  },
  roundness: borderRadius.md,
};

// Style helpers
export const getElevation = (level) => {
  switch (level) {
    case 1:
      return shadows.small;
    case 2:
      return shadows.medium;
    case 3:
      return shadows.large;
    default:
      return {};
  }
};

export const getSpacing = (multiplier = 1) => spacing.md * multiplier;

export const getFontSize = (size) => fontSizes[size] || fontSizes.md;

export const getColor = (colorName, opacity = 1) => {
  const color = colors[colorName];
  if (opacity < 1) {
    // Convert hex to rgba
    const r = parseInt(color.slice(1, 3), 16);
    const g = parseInt(color.slice(3, 5), 16);
    const b = parseInt(color.slice(5, 7), 16);
    return `rgba(${r}, ${g}, ${b}, ${opacity})`;
  }
  return color;
};

// Common styles
export const commonStyles = {
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  screenPadding: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
  },
  card: {
    backgroundColor: colors.surface,
    borderRadius: borderRadius.lg,
    padding: spacing.md,
    ...shadows.small,
  },
  button: {
    borderRadius: borderRadius.lg,
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.lg,
  },
  input: {
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: borderRadius.md,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    fontSize: fontSizes.md,
    fontFamily: fonts.regular,
  },
  text: {
    fontSize: fontSizes.md,
    fontFamily: fonts.regular,
    color: colors.text,
  },
  heading: {
    fontSize: fontSizes.xl,
    fontFamily: fonts.headingBold,
    color: colors.text,
  },
  subheading: {
    fontSize: fontSizes.lg,
    fontFamily: fonts.headingMedium,
    color: colors.text,
  },
  caption: {
    fontSize: fontSizes.sm,
    fontFamily: fonts.regular,
    color: colors.textSecondary,
  },
  center: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  spaceBetween: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  flex1: {
    flex: 1,
  },
  shadow: shadows.medium,
};
