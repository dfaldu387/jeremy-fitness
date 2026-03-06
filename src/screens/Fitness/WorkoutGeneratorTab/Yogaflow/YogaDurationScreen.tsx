import React, { useState } from 'react';
import { Platform, StyleSheet, TouchableOpacity, View, ScrollView, Text } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { AppText, AppView, AppIcons } from '@components/shared';
import { useTheme } from '@context/ThemeContext';
import { Colors, Fonts, Sizes } from '@styles';
import { moderateScale } from 'react-native-size-matters';
import { useNavigation, useRoute } from '@react-navigation/native';
import { Logo, Bell, MenuNews, MenuCoachingPortal } from '@svgs/index';
import FitnessToolsHeader from '@components/custom/FitnessToolsHeader';

export default function YogaDurationScreen() {
  const { theme, mode } = useTheme();
  const insets = useSafeAreaInsets();
  const navigation = useNavigation<any>();
  const route = useRoute<any>();
  const gender = route.params?.gender || '';
  const level = route.params?.level || '';
  const [selectedDuration, setSelectedDuration] = useState<string>('');

  // Theme-aware colors
  const unselectedTextColor = mode === 'light' ? '#AAAAAA' : Colors.gray8;
  const selectedTextColor = mode === 'light' ? Colors.red1 : Colors.white;

  const durations = [
    { value: '30', label: '30 min' },
    { value: '45', label: '45 min' },
    { value: '60', label: '60 min' },
    { value: '75', label: '75 min' },
    { value: '90', label: '90 min' },
  ];

  const handleNext = () => {
    if (selectedDuration) {
      navigation.navigate('YogaTargetBodyScreen', {
        gender,
        level,
        duration: selectedDuration,
      });
    }
  };

  const handleMenuPress = () => {
    navigation.navigate('HomeMenuDrawer');
  };

  const renderOption = (duration: { value: string; label: string }) => {
    const isSelected = selectedDuration === duration.value;
    return (
      <View
        key={`${duration.value}-${isSelected}`}
        style={[
          styles.cardWrapper,
          isSelected && styles.cardWrapperSelected,
        ]}
      >
        <TouchableOpacity
          style={[
            styles.optionCard,
            isSelected && styles.optionCardSelected,
            isSelected && mode === 'dark' && {
              shadowOffset: { width: 1, height: 1 },
              shadowOpacity: 0.99,
              shadowRadius: 30,
              elevation: 16,
            },
          ]}
          onPress={() => setSelectedDuration(duration.value)}
          activeOpacity={0.7}
        >
          <Text
            style={[
              styles.optionText,
              {
                fontSize: isSelected ? moderateScale(46) : moderateScale(40),
                color: isSelected ? selectedTextColor : unselectedTextColor,
              },
            ]}
          >
            {duration.label}
          </Text>
        </TouchableOpacity>
      </View>
    );
  };

  return (
    <AppView
      style={[
        styles.container,
        { backgroundColor: theme.homeBg, paddingTop: insets.top },
      ]}
    >
      <FitnessToolsHeader />
      <View style={styles.headerContainer}>
        <AppText style={[styles.title, { color: theme.text }]}>
          Yoga Flow Creator
        </AppText>
        <AppText style={styles.subtitle}>
          Your Personalized Zen Begins Here!
        </AppText>
      </View>

      <View style={styles.contentContainer}>
        <AppText style={[styles.questionText, { color: theme.text }]}>
          Durations of Yoga{'\n'}Flow?
        </AppText>

        <View style={styles.scrollContainer}>
          <ScrollView
            style={styles.scrollView}
            contentContainerStyle={styles.optionsContainer}
            showsVerticalScrollIndicator={false}
            snapToInterval={moderateScale(90)}
            decelerationRate="fast"
          >
            {durations.map(duration => renderOption(duration))}
          </ScrollView>
        </View>
        <View style={styles.buttonContainer}>
          <TouchableOpacity
            style={[
              styles.button,
              selectedDuration === '' && styles.buttonDisabled,
            ]}
            onPress={handleNext}
            disabled={selectedDuration === ''}
          >
            <AppText style={styles.buttonText}>Next</AppText>
          </TouchableOpacity>
        </View>
      </View>


    </AppView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: moderateScale(12),
    paddingTop: Sizes.padding3,
  },
  leftIcons: {
    flexDirection: 'row',
    alignItems: 'center',
    zIndex: 1,
  },
  rightIcons: {
    flexDirection: 'row',
    alignItems: 'center',
    zIndex: 1,
  },
  headerIcon: {
    padding: moderateScale(6),
    borderRadius: moderateScale(8),
    marginHorizontal: moderateScale(4),
    justifyContent: 'center',
    alignItems: 'center',
  },
  logoContainer: {
    position: 'absolute',
    left: 0,
    right: 0,
    top: 0,
    bottom: 0,
    justifyContent: 'center',
    alignItems: 'center',
    pointerEvents: 'box-none',
  },
  logoTouch: {
    justifyContent: 'center',
    alignItems: 'center',
    paddingTop: moderateScale(8),
  },
  headerContainer: {
    alignItems: 'center',
    marginTop: moderateScale(0),
  },
  title: {
    fontSize: moderateScale(13),
    fontFamily: Fonts.DrukWideBold,
    textAlign: 'center',
    color: Colors.white,
    marginTop: Platform.OS === 'ios' ? moderateScale(10) : moderateScale(0),
  },
  subtitle: {
    fontSize: moderateScale(14),
    fontFamily: Fonts.OutfitRegular,
    textAlign: 'center',
    color: Colors.black6,
    marginTop: moderateScale(4),
    letterSpacing: 1
  },
  contentContainer: {
    flex: 1,
    paddingHorizontal: moderateScale(20),
    marginTop: moderateScale(30),
  },
  questionText: {
    fontSize: moderateScale(30),
    fontFamily: Fonts.SyneBold,
    textAlign: 'center',
    marginBottom: moderateScale(20),
  },
  scrollContainer: {
    height: moderateScale(220),
    overflow: 'hidden',
  },
  scrollView: {
    flex: 1,
  },
  optionsContainer: {
    alignItems: 'center',
    paddingVertical: moderateScale(10),
  },
  cardWrapper: {
    borderRadius: moderateScale(24),
    padding: moderateScale(4),
    alignSelf: 'center',
  },
  cardWrapperSelected: {
    // backgroundColor: 'rgba(255, 128, 54, 0.25)',
    borderRadius: moderateScale(24),

  },
  optionCard: {
    alignItems: 'center',
    justifyContent: 'center',
    alignSelf: 'center',
    paddingVertical: moderateScale(8),
    paddingHorizontal: moderateScale(16),
    borderWidth: 1.6,
    borderColor: 'transparent',
  },
  optionCardSelected: {
    borderRadius: moderateScale(20),
    width: moderateScale(220),
    height: moderateScale(81),
    borderWidth: 1.6,
    borderColor: '#FF0029',
    backgroundColor: 'transparent',
  },
  optionText: {
    fontFamily: Fonts.SyneBold,
    textAlign: 'center',
    // fontWeight:'700',
  },
  buttonContainer: {
    paddingBottom: moderateScale(0),
  },
  button: {
    backgroundColor: Colors.redbutton,
    paddingVertical: moderateScale(14),
    marginHorizontal: moderateScale(20),
    borderRadius: moderateScale(12),
    width: '55%',
    alignSelf: 'center',
    marginTop: moderateScale(60),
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
