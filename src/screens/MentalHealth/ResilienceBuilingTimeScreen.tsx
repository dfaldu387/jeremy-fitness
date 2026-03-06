import React, { useState } from 'react';
import {
  View,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Platform,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme } from '@context/ThemeContext';
import { AppIcons, AppText, AppView } from '@components/shared';
import { Colors, Fonts } from '@styles';
import { moderateScale } from 'react-native-size-matters';
import MentalHealthHeaderBar from '@components/custom/MentalHealthHeaderBar';
import LinearGradient from 'react-native-linear-gradient';
import { useNavigation } from '@react-navigation/native';

interface GradientOptionProps {
  label: string;
  isSelected: boolean;
  onPress: () => void;
  isLightMode: boolean;
}

const GradientOption: React.FC<GradientOptionProps> = ({
  label,
  isSelected,
  onPress,
  isLightMode,
}) => (
  <TouchableOpacity onPress={onPress} activeOpacity={0.8}>
    <View style={styles.optionContainer}>
      <LinearGradient
        colors={
          isLightMode
            ? ['rgba(245, 240, 255, 0.95)', 'rgba(230, 220, 245, 0.95)']
            : ['rgba(36, 36, 36, 0.75)', 'rgba(95, 83, 104, 0.75)']
        }
        start={{ x: 0, y: 0 }}
        end={{ x: 0, y: 1 }}
        style={StyleSheet.absoluteFillObject}
      />
      <View style={styles.optionContent}>
        <AppText
          style={[
            styles.optionLabel,
            { color: isLightMode ? '#374151' : Colors.white },
          ]}
        >
          {label}
        </AppText>
        <View
          style={[
            styles.radioOuter,
            {
              borderColor: isSelected
                ? '#757474'
                : isLightMode
                ? 'rgba(0, 0, 0, 0.3)'
                : 'rgba(255, 255, 255, 0.5)',
              backgroundColor: isLightMode ? '#E5E7EB' : '#1D1D1D',
            },
          ]}
        >
          {isSelected && <View style={styles.radioInner} />}
        </View>
      </View>
    </View>
  </TouchableOpacity>
);

export default function ResilienceBuilingTimeScreen() {
  const { theme, mode } = useTheme();
  const isLightMode = mode === 'light';
  const insets = useSafeAreaInsets();
  const navigation = useNavigation<any>();

  const [selectedTime, setSelectedTime] = useState<string | null>(null);

  const timeOptions = [
    '2 to 3 Minutes',
    '4 to 5 Minutes',
    '6 to 8 Minutes',
    '9 to 10 Minutes',
  ];

  const handleNext = () => {
    console.log('Selected time:', selectedTime);
    navigation.navigate('ResilienceCalScreen');
  };

  const themeColors = {
    backIconColor: isLightMode ? '#374151' : Colors.red,
    titleColor: isLightMode ? '#374151' : Colors.white,
    questionColor: isLightMode ? '#1F2937' : Colors.white,
  };

  return (
    <AppView
      style={[
        styles.container,
        { backgroundColor: theme.homeBg, paddingTop: insets.top },
      ]}
    >
      <MentalHealthHeaderBar />

      <AppText style={[styles.title, { color: themeColors.titleColor }]}>
        Resilience Building
      </AppText>

      <TouchableOpacity
        style={styles.backButton}
        onPress={() => navigation.goBack()}
        activeOpacity={0.7}
      >
        <AppIcons
          color={Colors.Radiobutton}
          name="chevron-left"
          type="Entypo"
          size={30}
        />
      </TouchableOpacity>

      <ScrollView
        style={styles.scrollContainer}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <AppText
          style={[styles.question, { color: themeColors.questionColor }]}
        >
          How much time can you{'\n'}commit per day?
        </AppText>

        <View style={styles.optionsWrapper}>
          {timeOptions.map(time => (
            <GradientOption
              key={time}
              label={time}
              isSelected={selectedTime === time}
              onPress={() => setSelectedTime(time)}
              isLightMode={isLightMode}
            />
          ))}
        </View>

      </ScrollView>
       <View style={styles.ButtonCenter}>
          <TouchableOpacity
            style={[
              styles.nextButton,
              {
                backgroundColor: selectedTime
                  ? 'rgba(39, 254, 228, 0.91)'
                  : 'rgba(39, 254, 228, 0.58)',
              },
              selectedTime && styles.nextButtonShadow,
            ]}
            onPress={handleNext}
            activeOpacity={0.8}
          >
            <AppText style={[styles.nextButtonText, { color: isLightMode ? '#1F2937' : Colors.white }]}>Next</AppText>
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
     marginTop: Platform.OS === 'ios' ? moderateScale(10) : moderateScale(5),
  },
  backButton: {
    marginTop: moderateScale(0),
    marginLeft: moderateScale(20),
    width: moderateScale(30),
    height: moderateScale(30),
    justifyContent: 'center',
    alignItems: 'flex-start',
  },
  scrollContainer: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: moderateScale(20),
    paddingBottom: moderateScale(120),
  },
  question: {
    fontSize: moderateScale(20),
    fontFamily: Fonts.SyneBold,
    marginTop: moderateScale(10),
    marginBottom: moderateScale(40),
    textAlign: 'center',
  },
  optionsWrapper: {
    gap: moderateScale(12),
  },
  optionContainer: {
    borderRadius: moderateScale(16),
    overflow: 'hidden',
  },
  optionContent: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    height: moderateScale(48),
    paddingHorizontal: moderateScale(20),
  },
  optionLabel: {
    fontSize: moderateScale(18),
    fontFamily: Fonts.OutfitMedium,
  },
  radioOuter: {
    width: moderateScale(22),
    height: moderateScale(22),
    borderRadius: moderateScale(11),
    borderWidth: 1,
    justifyContent: 'center',
    borderColor: '#757474',
    alignItems: 'center',
  },
  radioInner: {
    width: moderateScale(14),
    height: moderateScale(14),
    borderRadius: moderateScale(345),
    backgroundColor: Colors.Radiobutton,
  },
  nextButton: {
    borderRadius: moderateScale(14),
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: moderateScale(30),
    width: moderateScale(200),
    height: moderateScale(48),
  },
  nextButtonShadow: {
    shadowColor: 'rgba(39, 254, 228, 1)',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.6,
    shadowRadius: 16,
    elevation: 12,
  },
  nextButtonText: {
    fontSize: moderateScale(20),
    fontFamily: Fonts.SyneBold,
    color: Colors.white,
  },
  ButtonCenter: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    position:'absolute',
    bottom:moderateScale(100),
    width:'100%'
  },
});
