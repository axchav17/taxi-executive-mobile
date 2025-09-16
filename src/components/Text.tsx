import { DefaultTheme } from '@react-navigation/native';
import React from 'react';
import { TextProps, StyleSheet, Text as RNText } from 'react-native';

type CustomTextProps = TextProps & {
  weight?:
    | 'regular'
    | 'bold'
    | 'medium'
    | 'light'
    | 'semibold'
    | 'extrabold'
    | 'thin'
    | 'black'
    | 'extralight';
};

const fontMap: Record<string, string> = {
  regular: 'Poppins-Regular',
  bold: 'Poppins-Bold',
  medium: 'Poppins-Medium',
  light: 'Poppins-Light',
  semibold: 'Poppins-SemiBold',
  extrabold: 'Poppins-ExtraBold',
  thin: 'Poppins-Thin',
  black: 'Poppins-Black',
  extralight: 'Poppins-ExtraLight',
};

export default function Text({
  style,
  weight = 'regular',
  ...props
}: CustomTextProps) {
  const theme = DefaultTheme;

  const styles = StyleSheet.create({
    text: {
      color: theme.colors.text,
    },
  });

  return (
    <RNText
      {...props}
      style={[styles.text, { fontFamily: fontMap[weight] }, style]}
    />
  );
}
