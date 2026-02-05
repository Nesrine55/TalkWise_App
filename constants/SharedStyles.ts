import { StyleSheet } from 'react-native';

// Color Palette
export const Colors = {
  // Primary Colors
  primary: '#6B9BFF',
  secondary: '#95E1A5',
  accent: '#FFD56B',
  warning: '#FF8B94',
  
  // Neutral Colors
  white: '#FFFFFF',
  black: '#000000',
  gray50: '#F9F9F9',
  gray100: '#F5F5F5',
  gray200: '#E0E0E0',
  gray300: '#CCCCCC',
  gray400: '#999999',
  gray500: '#666666',
  gray600: '#4A4A4A',
  gray700: '#2C3E50',
  
  // Background Colors
  backgroundLight: '#FFFFFF',
  backgroundGray: '#F9F9F9',
  backgroundBlue: '#E8F4FF',
  backgroundGreen: '#F0FAF3',
  backgroundYellow: '#FFF5E8',
  backgroundPink: '#FFF5F7',
  
  // Text Colors
  textPrimary: '#2C3E50',
  textSecondary: '#666666',
  textMuted: '#999999',
  textLight: '#FFFFFF',
  
  // Status Colors
  success: '#4CAF50',
  error: '#F44336',
  info: '#2196F3',
};

// Spacing System
export const Spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  xxl: 24,
  xxxl: 32,
};

// Border Radius
export const BorderRadius = {
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  round: 999,
};

// Typography
export const Typography = {
  // Font Sizes
  fontSizeXS: 11,
  fontSizeSM: 12,
  fontSizeMD: 14,
  fontSizeLG: 16,
  fontSizeXL: 18,
  fontSize2XL: 20,
  fontSize3XL: 24,
  fontSize4XL: 28,
  fontSize5XL: 32,
  fontSize6XL: 40,
  
  // Font Weights
  fontWeightRegular: '400' as const,
  fontWeightMedium: '500' as const,
  fontWeightSemiBold: '600' as const,
  fontWeightBold: '700' as const,
  
  // Line Heights
  lineHeightTight: 18,
  lineHeightNormal: 20,
  lineHeightRelaxed: 24,
  lineHeightLoose: 28,
};

// Shadows
export const Shadows = {
  small: {
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.08,
    shadowRadius: 4,
    elevation: 2,
  },
  medium: {
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 4,
    },
    shadowOpacity: 0.1,
    shadowRadius: 6,
    elevation: 4,
  },
  large: {
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 4,
    },
    shadowOpacity: 0.15,
    shadowRadius: 8,
    elevation: 6,
  },
  xl: {
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 6,
    },
    shadowOpacity: 0.2,
    shadowRadius: 12,
    elevation: 8,
  },
};

// Shared Styles
export const SharedStyles = StyleSheet.create({
  // Buttons
  buttonPrimary: {
    backgroundColor: Colors.primary,
    paddingVertical: Spacing.lg,
    paddingHorizontal: Spacing.xl,
    borderRadius: BorderRadius.md,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    ...Shadows.large,
  },
  buttonSecondary: {
    backgroundColor: Colors.secondary,
    paddingVertical: Spacing.lg,
    paddingHorizontal: Spacing.xl,
    borderRadius: BorderRadius.md,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    ...Shadows.medium,
  },
  buttonOutline: {
    backgroundColor: Colors.white,
    paddingVertical: Spacing.lg,
    paddingHorizontal: Spacing.xl,
    borderRadius: BorderRadius.md,
    borderWidth: 2,
    borderColor: Colors.primary,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    ...Shadows.small,
  },
  buttonText: {
    fontSize: Typography.fontSizeLG,
    fontWeight: Typography.fontWeightSemiBold,
    color: Colors.textLight,
  },
  buttonTextOutline: {
    fontSize: Typography.fontSizeLG,
    fontWeight: Typography.fontWeightSemiBold,
    color: Colors.primary,
  },
  buttonDisabled: {
    opacity: 0.5,
  },
  
  // Cards
  card: {
    backgroundColor: Colors.white,
    borderRadius: BorderRadius.lg,
    padding: Spacing.lg,
    ...Shadows.medium,
  },
  cardLarge: {
    backgroundColor: Colors.white,
    borderRadius: BorderRadius.xl,
    padding: Spacing.xl,
    ...Shadows.large,
  },
  cardSmall: {
    backgroundColor: Colors.white,
    borderRadius: BorderRadius.md,
    padding: Spacing.md,
    ...Shadows.small,
  },
  
  // Containers
  container: {
    flex: 1,
    padding: Spacing.xl,
  },
  containerNoPadding: {
    flex: 1,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    padding: Spacing.lg,
    paddingBottom: Spacing.xxxl,
  },
  
  // Text Styles
  heading1: {
    fontSize: Typography.fontSize5XL,
    fontWeight: Typography.fontWeightBold,
    color: Colors.textPrimary,
    marginBottom: Spacing.sm,
  },
  heading2: {
    fontSize: Typography.fontSize4XL,
    fontWeight: Typography.fontWeightBold,
    color: Colors.textPrimary,
    marginBottom: Spacing.sm,
  },
  heading3: {
    fontSize: Typography.fontSize3XL,
    fontWeight: Typography.fontWeightSemiBold,
    color: Colors.textPrimary,
    marginBottom: Spacing.sm,
  },
  heading4: {
    fontSize: Typography.fontSize2XL,
    fontWeight: Typography.fontWeightSemiBold,
    color: Colors.textPrimary,
    marginBottom: Spacing.xs,
  },
  bodyLarge: {
    fontSize: Typography.fontSizeLG,
    lineHeight: Typography.lineHeightRelaxed,
    color: Colors.textPrimary,
  },
  bodyMedium: {
    fontSize: Typography.fontSizeMD,
    lineHeight: Typography.lineHeightNormal,
    color: Colors.textPrimary,
  },
  bodySmall: {
    fontSize: Typography.fontSizeSM,
    lineHeight: Typography.lineHeightNormal,
    color: Colors.textSecondary,
  },
  caption: {
    fontSize: Typography.fontSizeXS,
    color: Colors.textMuted,
  },
  
  // Input Fields
  input: {
    backgroundColor: Colors.gray50,
    borderWidth: 1,
    borderColor: Colors.gray200,
    borderRadius: BorderRadius.md,
    padding: Spacing.lg,
    fontSize: Typography.fontSizeMD,
    color: Colors.textPrimary,
  },
  inputFocused: {
    borderColor: Colors.primary,
    backgroundColor: Colors.white,
  },
  inputError: {
    borderColor: Colors.error,
  },
  textArea: {
    backgroundColor: Colors.gray50,
    borderWidth: 1,
    borderColor: Colors.gray200,
    borderRadius: BorderRadius.md,
    padding: Spacing.lg,
    fontSize: Typography.fontSizeMD,
    minHeight: 120,
    textAlignVertical: 'top',
  },
  
  // Layout Helpers
  row: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  rowBetween: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  rowCenter: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
  },
  column: {
    flexDirection: 'column',
  },
  centerContent: {
    justifyContent: 'center',
    alignItems: 'center',
  },
  
  // Spacing Utilities
  mb4: { marginBottom: Spacing.xs },
  mb8: { marginBottom: Spacing.sm },
  mb12: { marginBottom: Spacing.md },
  mb16: { marginBottom: Spacing.lg },
  mb20: { marginBottom: Spacing.xl },
  mb24: { marginBottom: Spacing.xxl },
  
  mt4: { marginTop: Spacing.xs },
  mt8: { marginTop: Spacing.sm },
  mt12: { marginTop: Spacing.md },
  mt16: { marginTop: Spacing.lg },
  mt20: { marginTop: Spacing.xl },
  mt24: { marginTop: Spacing.xxl },
  
  // Dividers
  divider: {
    height: 1,
    backgroundColor: Colors.gray200,
    marginVertical: Spacing.lg,
  },
  dividerThick: {
    height: 2,
    backgroundColor: Colors.gray200,
    marginVertical: Spacing.xl,
  },
  
  // Badges and Tags
  badge: {
    paddingVertical: Spacing.xs,
    paddingHorizontal: Spacing.md,
    borderRadius: BorderRadius.round,
    backgroundColor: Colors.primary,
  },
  badgeText: {
    fontSize: Typography.fontSizeXS,
    fontWeight: Typography.fontWeightSemiBold,
    color: Colors.white,
  },
  
  // Icons
  iconContainer: {
    width: 48,
    height: 48,
    borderRadius: BorderRadius.round,
    justifyContent: 'center',
    alignItems: 'center',
  },
  iconContainerSmall: {
    width: 32,
    height: 32,
    borderRadius: BorderRadius.round,
    justifyContent: 'center',
    alignItems: 'center',
  },
  iconContainerLarge: {
    width: 64,
    height: 64,
    borderRadius: BorderRadius.round,
    justifyContent: 'center',
    alignItems: 'center',
  },
  
  // Floating Action Button
  fab: {
    position: 'absolute',
    bottom: Spacing.xl,
    right: Spacing.xl,
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: Colors.primary,
    justifyContent: 'center',
    alignItems: 'center',
    ...Shadows.xl,
  },
  
  // List Items
  listItem: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: Spacing.lg,
    backgroundColor: Colors.white,
    borderRadius: BorderRadius.md,
    marginBottom: Spacing.sm,
    ...Shadows.small,
  },
});

// Helper functions for dynamic styles
export const getButtonStyle = (variant: 'primary' | 'secondary' | 'outline' = 'primary') => {
  switch (variant) {
    case 'primary':
      return SharedStyles.buttonPrimary;
    case 'secondary':
      return SharedStyles.buttonSecondary;
    case 'outline':
      return SharedStyles.buttonOutline;
    default:
      return SharedStyles.buttonPrimary;
  }
};

export const getCardStyle = (size: 'small' | 'medium' | 'large' = 'medium') => {
  switch (size) {
    case 'small':
      return SharedStyles.cardSmall;
    case 'medium':
      return SharedStyles.card;
    case 'large':
      return SharedStyles.cardLarge;
    default:
      return SharedStyles.card;
  }
};

export default SharedStyles;
