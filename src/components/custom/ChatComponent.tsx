import { useTheme } from '@context/ThemeContext';
import { Colors, Fonts } from '@styles';
import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { moderateScale } from 'react-native-size-matters';
import Svg, { Path } from 'react-native-svg';

const ChatComponent = ({ text, type, color, bgColor }: { text: string; type: 'user' | 'ai'; color?: string; bgColor?: string; }) => {
  const isAI = type === 'ai';
  const { theme, mode } = useTheme();

  return (
    <View style={isAI ? styles.aiWrapper : styles.userWrapper}>
      <View style={[styles.bubble, isAI ? styles.aiBubble : styles.userBubble, bgColor && {backgroundColor: bgColor}, !isAI && {borderColor: theme.text}]}>
        <Text style={[styles.text, isAI ? styles.aiText : styles.userText, !isAI && {color: theme.text} ]}>{text}</Text>
        {isAI ? 
          <View style={styles.aiTailContainer}>
            <Svg width={12} height={12} viewBox="0 0 12 12">
              <Path d="M15 0 L0 0 L0 25 Z" fill={bgColor ? bgColor : "#000000"} />
              <Path d="M15 0 L0 12" stroke={color ? color : "#4B2691"} strokeWidth={1.8} />
              <Path d="M1 0 L1 12" stroke={color ? color : "#4B2691"} strokeWidth={1.8} />
              {/* <Path d="M12 0 L0 0" stroke={bgColor ? bgColor : "#000000"} strokeWidth={3} /> */}
            </Svg>
          </View>
        : <View style={styles.userTailContainer}>
          <Svg width={12} height={12} viewBox="0 0 12 12">
            <Path d="M0 0 L12 0 L12 12 Z" fill={mode === 'light' ? theme.appBackground : "#2C2C2E"} />
            <Path d="M0 0 L12 12" stroke={mode === 'light' ? theme.text : "#FFFFFF"} strokeWidth={1.5} />
            <Path d="M11 0 L11 11" stroke={mode === 'light' ? theme.text : "#FFFFFF"} strokeWidth={1.5} />
            {/* <Path d="M0 0 L12 0" stroke={mode === 'light' ? theme.text : "#2C2C2E"} strokeWidth={3} /> */}
          </Svg>
        </View>}
      </View>
    </View>
  );
};

export default ChatComponent;

const styles = StyleSheet.create({
  bubble: {
    paddingHorizontal: moderateScale(16),
    paddingVertical: moderateScale(12),
    borderRadius: moderateScale(22),
    maxWidth: '85%',
    position: 'relative',
  },
  userBubble: {
    backgroundColor: Colors.black9,
    borderWidth: 1.2,
    borderColor: Colors.white,
    borderBottomRightRadius: 4,
  },
  aiBubble: {
    backgroundColor: Colors.black,
    borderWidth: 1.8,
    borderColor: Colors.blue9361FF,
    borderBottomLeftRadius: 4,
  },
  text: {
    fontSize: moderateScale(13),
  },
  userText: {
    color: Colors.white,
    lineHeight: moderateScale(22),
    fontFamily: Fonts.PoppinsRegular,
  },
  aiText: {
    color: Colors.blue9361FF,
    fontFamily: Fonts.PoppinsRegular,
    lineHeight: moderateScale(24),
  },
  userWrapper: {
    alignItems: 'flex-end',
    marginBottom: moderateScale(12),
    marginRight: moderateScale(12),
  },
  aiWrapper: {
    alignItems: 'flex-start',
    marginBottom: moderateScale(12),
    marginLeft: moderateScale(12),
  },
  userTailContainer: {
    position: 'absolute',
    right: -1.5,
    bottom: -10.9,
    zIndex: 2,
  },
  aiTailContainer: {
    position: 'absolute',
    left: -2,
    bottom: -10,
    zIndex: 2,
  },
});
