import type { PropsWithChildren } from 'react';
import { StyleSheet, Text, type TextProps, View, type ViewProps } from 'react-native';

const styles = StyleSheet.create({
  card: {
    backgroundColor: '#111827',
    borderRadius: 12,
    padding: 16,
    gap: 8,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#cbd5f5',
  },
  muted: {
    color: '#94a3b8',
  },
  value: {
    fontSize: 28,
    fontWeight: '700',
    color: '#f8fafc',
  },
});

type SectionCardProps = PropsWithChildren<ViewProps>;

type TypographyProps = TextProps & PropsWithChildren;

export function SectionCard({ style, children, ...rest }: SectionCardProps) {
  return (
    <View {...rest} style={[styles.card, style]}>
      {children}
    </View>
  );
}

export function SectionTitle({ style, children, ...rest }: TypographyProps) {
  return (
    <Text {...rest} style={[styles.sectionTitle, style]}>
      {children}
    </Text>
  );
}

export function MutedText({ style, children, ...rest }: TypographyProps) {
  return (
    <Text {...rest} style={[styles.muted, style]}>
      {children}
    </Text>
  );
}

export function ValueText({ style, children, ...rest }: TypographyProps) {
  return (
    <Text {...rest} style={[styles.value, style]}>
      {children}
    </Text>
  );
}
