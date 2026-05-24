import React from 'react';
import { ActivityIndicator, Pressable, StyleSheet, Text, View } from 'react-native';
import { theme } from '../../theme/theme';

const AppButton = ({
  title,
  onPress,
  loading = false,
  disabled = false,
  variant = 'primary',
  icon = null,
  style,
  textStyle
}) => {
  const isDisabled = disabled || loading;

  return (
    <Pressable
      style={[
        styles.base,
        variant === 'secondary' ? styles.secondary : styles.primary,
        variant === 'ghost' ? styles.ghost : null,
        isDisabled && styles.disabled,
        style
      ]}
      onPress={onPress}
      disabled={isDisabled}
      accessibilityRole="button"
    >
      {loading ? (
        <ActivityIndicator color={variant === 'secondary' || variant === 'ghost' ? theme.colors.primary : '#fff'} />
      ) : (
        <View style={styles.content}>
          {icon}
          <Text
            style={[
              styles.label,
              variant === 'secondary' || variant === 'ghost' ? styles.secondaryLabel : styles.primaryLabel,
              textStyle
            ]}
          >
            {title}
          </Text>
        </View>
      )}
    </Pressable>
  );
};

const styles = StyleSheet.create({
  base: {
    minHeight: 54,
    borderRadius: theme.radius.pill,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 20
  },
  primary: {
    backgroundColor: theme.colors.primary,
    ...theme.shadows.soft
  },
  secondary: {
    backgroundColor: theme.colors.surface,
    borderWidth: 1,
    borderColor: theme.colors.borderStrong
  },
  ghost: {
    backgroundColor: 'transparent'
  },
  disabled: {
    opacity: 0.6
  },
  content: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10
  },
  label: {
    fontSize: 15,
    fontWeight: '700'
  },
  primaryLabel: {
    color: '#fff'
  },
  secondaryLabel: {
    color: theme.colors.primary
  }
});

export default AppButton;
