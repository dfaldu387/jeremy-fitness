import { StyleSheet, View } from 'react-native';
import React from 'react';
import { AppInputText, AppText } from '../shared';
import { Colors, Fonts } from '../../styles';
import { moderateScale } from 'react-native-size-matters';
import { useTheme } from '../../context/ThemeContext';

interface StepNameProps {
  name: string;
  setName: (name: string) => void;
  isFilled: boolean;
}

const StepName = ({ name, setName, isFilled }: StepNameProps) => {
  const { theme } = useTheme();

  return (
    <View style={styles.container}>
      <AppText style={[styles.description, { color: Colors.gray5 }]}>
        What would you like us to call you?
      </AppText>

      <View style={styles.inputContainer}>
        <AppInputText
          placeholder="Enter your name"
          iconType="MaterialCommunityIcons"
          icon={isFilled ? 'check-circle-outline' : 'close-circle-outline'}
          iconColor={isFilled ? Colors.redFF0029 : Colors.gray}
          iconSize={moderateScale(24)}
          value={name}
          inputStyle={styles.inputText}
          style={[
            styles.inputBase,
            {
              borderColor: isFilled ? Colors.redFF0029 : theme.level5,
              backgroundColor: theme.level2,
            }
          ]}
          onChangeText={setName}
          keyboardType="default"
          autoCapitalize="words"
        />
      </View>
    </View>
  );
};

export default StepName;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
  },
  description: {
    fontSize: moderateScale(18),
    fontFamily: Fonts.RobotoRegular,
    textAlign: 'center',
    marginBottom: moderateScale(40),
    marginTop: moderateScale(10),
  },
  inputContainer: {
    width: '100%',
  },
  inputText: {
    fontSize: moderateScale(18),
    fontFamily: Fonts.RobotoMedium,
  },
  inputBase: {
    borderWidth: 1,
    borderRadius: moderateScale(26),
  },
});
