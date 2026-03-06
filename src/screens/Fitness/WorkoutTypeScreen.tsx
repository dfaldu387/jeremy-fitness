import React, { useState } from 'react';
import {
  Platform,
  StyleSheet,
  TouchableOpacity,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme } from '@context/ThemeContext';
import { AppText, AppView } from '@components/shared';
import { Colors, Fonts } from '@styles';
import { moderateScale } from 'react-native-size-matters';
import CommonHeaderNewsContents from '@components/custom/CommonHeaderNewsContents';
import { useNavigation } from '@react-navigation/native';

type WorkoutType = 'resistance' | 'hiit' | null;

export default function WorkoutTypeScreen() {
  const { theme, mode } = useTheme();
  const insets = useSafeAreaInsets();
  const navigation = useNavigation<any>();
  const [selectedType, setSelectedType] = useState<WorkoutType>(null);

  // Theme-aware colors
  const cardBgColor = mode === 'light' ? '#E5E5E5' : Colors.gray6;
  const textColor = mode === 'light' ? Colors.black : Colors.white;

  const handleTypeSelect = (type: WorkoutType) => {
    setSelectedType(type);
  };

  const handleNext = () => {
    if (selectedType) {
      navigation.navigate('WorkoutDurationScreen', { workoutType: selectedType });
    }
  };

  const renderOption = (type: WorkoutType, label: string) => (
    <TouchableOpacity
      key={type}
      style={[
        styles.optionContainer,
        { backgroundColor: cardBgColor },
        selectedType === type && styles.optionCardSelected,
      ]}
      onPress={() => handleTypeSelect(type)}
      activeOpacity={0.7}
    >
      <AppText style={[styles.optionText, { color: textColor }]}>{label}</AppText>
    </TouchableOpacity>
  );

  return (
    <AppView
      style={[
        styles.container,
        { backgroundColor: theme.homeBg, paddingTop: insets.top },
      ]}
    >
      <CommonHeaderNewsContents
        menuIconPressScreen="NutritionDashboard"
        type={'news'}
      />
      <AppText style={[styles.title, { color: theme.text }]}>Resistance Training / HIIT</AppText>
      <AppText style={[styles.subtitle]}>A strong future awaits you!</AppText>

      <View style={styles.contentContainer}>
        <AppText style={[styles.questionText, { color: theme.text }]}>Desired Workout Type?</AppText>

        <View style={styles.optionsContainer}>
          {renderOption('resistance', 'Resistance Training')}
          {renderOption('hiit', 'HIIT (High Intensity Interval Training)')}
        </View>
      </View>

      <View style={styles.bottomContainer}>
        <TouchableOpacity
          style={[
            styles.button,
            !selectedType && styles.buttonDisabled,
          ]}
          onPress={handleNext}
          disabled={!selectedType}
        >
          <AppText style={styles.buttonText}>Next</AppText>
        </TouchableOpacity>
      </View>
    </AppView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  title: {
    fontSize: moderateScale(13),
    fontFamily: Fonts.DrukWideBold,
    textAlign: 'center',
    marginTop: Platform.OS === 'ios' ? moderateScale(10) : moderateScale(0),
  },
  subtitle: {
    fontSize: moderateScale(14),
    fontFamily: Fonts.OutfitRegular,
    textAlign: 'center',
    color: Colors.black6,
  },
  contentContainer: {
    flex: 1,
    paddingHorizontal: moderateScale(20),
    marginTop: moderateScale(60),
  },
  questionText: {
    fontSize: moderateScale(30),
    fontFamily: Fonts.SyneBold,
    textAlign: 'center',
    marginBottom: moderateScale(40),
  },
  optionsContainer: {
    gap: moderateScale(16),
  },
  optionContainer: {
    borderRadius: moderateScale(16),
    paddingVertical: moderateScale(18),
    paddingHorizontal: moderateScale(20),
    alignItems: 'center',
    justifyContent: 'space-between',
    flexDirection: 'row',
    borderWidth: 2,
    borderColor: 'transparent',
  },
  optionCardSelected: {
    borderColor: Colors.orangeFF8036,
    shadowColor: Colors.orangeFF8036,
    shadowOffset: {
      width: 0,
      height: 0,
    },
    shadowOpacity: 0.25,
    shadowRadius: 4,
    elevation: 8,
  },
  optionText: {
    fontSize: moderateScale(16),
    fontFamily: Fonts.SyneSemiBold,
    flex: 1,
  },
  bottomContainer: {
    flex: 1,
    justifyContent: 'flex-end',
    paddingBottom: moderateScale(80),
  },
  button: {
    backgroundColor: Colors.red1,
    paddingVertical: moderateScale(14),
    marginHorizontal: moderateScale(20),
    borderRadius: moderateScale(12),
    width: '80%',
    alignSelf: 'center',
    marginBottom: moderateScale(30),
  },
  buttonDisabled: {
    opacity: 0.5,
  },
  buttonText: {
    fontFamily: Fonts.OutfitSemiBold,
    fontSize: moderateScale(16),
    color: Colors.white,
    textAlign: 'center',
  },
});
