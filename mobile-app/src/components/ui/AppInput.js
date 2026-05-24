import React from 'react';
import { StyleSheet, Text, TextInput, View } from 'react-native';
import { theme } from '../../theme/theme';

const AppInput = ({
  label,
  hint,
  error,
  icon,
  rightElement,
  multiline = false,
  style,
  inputStyle,
  ...props
}) => (
  <View style={style}>
    {label ? <Text style={styles.label}>{label}</Text> : null}
    <View style={[styles.inputShell, error && styles.inputShellError, multiline && styles.inputShellMultiline]}>
      {icon ? <View style={styles.icon}>{icon}</View> : null}
      <TextInput
        style={[styles.input, multiline && styles.multilineInput, inputStyle]}
        placeholderTextColor={theme.colors.textMuted}
        multiline={multiline}
        textAlignVertical={multiline ? 'top' : 'center'}
        {...props}
      />
      {rightElement}
    </View>
    {error ? <Text style={styles.error}>{error}</Text> : hint ? <Text style={styles.hint}>{hint}</Text> : null}
  </View>
);

const styles = StyleSheet.create({
  label: {
    marginBottom: 8,
    color: theme.colors.textPrimary,
    fontSize: theme.typography.caption,
    fontWeight: '700'
  },
  inputShell: {
    minHeight: 56,
    borderRadius: theme.radius.sm,
    borderWidth: 1,
    borderColor: theme.colors.border,
    backgroundColor: theme.colors.surface,
    paddingHorizontal: 14,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10
  },
  inputShellError: {
    borderColor: theme.colors.danger
  },
  inputShellMultiline: {
    alignItems: 'flex-start',
    paddingVertical: 14
  },
  icon: {
    paddingTop: 1
  },
  input: {
    flex: 1,
    minHeight: 52,
    color: theme.colors.textPrimary,
    fontSize: theme.typography.body
  },
  multilineInput: {
    minHeight: 96
  },
  hint: {
    marginTop: 8,
    color: theme.colors.textSecondary,
    fontSize: 12
  },
  error: {
    marginTop: 8,
    color: theme.colors.danger,
    fontSize: 12,
    fontWeight: '600'
  }
});

export default AppInput;
