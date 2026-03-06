import React, { useState } from 'react';
import {
  View,
  StyleSheet,
  TouchableOpacity,
  TextInput,
  Platform,
} from 'react-native';
import { KeyboardAwareScrollView } from 'react-native-keyboard-aware-scroll-view';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme } from '@context/ThemeContext';
import { AppIcons, AppText, AppView } from '@components/shared';
import { Colors, Fonts } from '@styles';
import { moderateScale } from 'react-native-size-matters';
import MentalHealthHeaderBar from '@components/custom/MentalHealthHeaderBar';
import LinearGradient from 'react-native-linear-gradient';
import { useNavigation } from '@react-navigation/native';
import { ArrowLeft } from '@svgs/index';

interface GradientOptionProps {
  label: string;
  isSelected: boolean;
  onPress: () => void;
  isLightMode: boolean;
  hasInput?: boolean;
  inputValue?: string;
  onInputChange?: (text: string) => void;
  placeholder?: string;
}

const GradientOption: React.FC<GradientOptionProps> = ({
  label,
  isSelected,
  onPress,
  isLightMode,
  hasInput = false,
  inputValue = '',
  onInputChange,
  placeholder = 'Specify...',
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
        {hasInput ? (
          <View style={styles.inputRow}>
            <AppText
              style={[
                styles.optionLabel,
                { color: isLightMode ? '#374151' : Colors.white },
              ]}
            >
              {label}
            </AppText>
            <View style={[styles.InputView, { backgroundColor: isLightMode ? '#D1D5DB' : '#525054' }]}>
            <TextInput
              style={[
                styles.otherInput,
                {
                  color: isLightMode ? '#374151' : Colors.white,
                  borderColor: isLightMode
                    ? 'rgba(0, 0, 0, 0.1)'
                    : 'rgba(255, 255, 255, 0.2)',
                },
              ]}
              placeholder={placeholder}
              placeholderTextColor={
                isLightMode
                  ? 'rgba(55, 65, 81, 0.5)'
                  : 'rgba(255, 255, 255, 0.4)'
              }
              value={inputValue}
              onChangeText={onInputChange}
            />
            </View>
          </View>
        ) : (
          <AppText
            style={[
              styles.optionLabel,
              { color: isLightMode ? '#374151' : Colors.white },
            ]}
          >
            {label}
          </AppText>
        )}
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

export default function ResilienceBuildingTabScreen() {
  const { theme, mode } = useTheme();
  const isLightMode = mode === 'light';
  const insets = useSafeAreaInsets();
  const navigation = useNavigation<any>();

  const [selectedStressor, setSelectedStressor] = useState<string | null>(null);
  const [otherText, setOtherText] = useState('');

  const stressors = [
    'Work',
    'Relationships',
    'Health',
    'Finances',
    'Time Management',
    'Life Transitions',
    'Uncertainty/Anxiety',
  ];

  const handleNext = () => {
    const selectedValue =
      selectedStressor === 'Other' ? otherText : selectedStressor;
    console.log('Selected stressor:', selectedValue);
    navigation.navigate('ResilienceBuildingGoals');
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

      <KeyboardAwareScrollView
        style={styles.scrollContainer}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
        enableOnAndroid={true}
        extraScrollHeight={120}
        enableAutomaticScroll={true}
      >
        <AppText
          style={[styles.question, { color: themeColors.questionColor }]}
        >
          What's your main stressor?
        </AppText>

        <View style={styles.optionsWrapper}>
          {stressors.map(stressor => (
            <GradientOption
              key={stressor}
              label={stressor}
              isSelected={selectedStressor === stressor}
              onPress={() => setSelectedStressor(stressor)}
              isLightMode={isLightMode}
            />
          ))}

          <GradientOption
            label="Other"
            isSelected={selectedStressor === 'Other'}
            onPress={() => setSelectedStressor('Other')}
            isLightMode={isLightMode}
            hasInput={true}
            inputValue={otherText}
            onInputChange={setOtherText}
            placeholder="Specify..."
          />
        </View>
          <View style={styles.ButtonCenter}>
        <TouchableOpacity
          style={[
            styles.nextButton,
            {
              backgroundColor: selectedStressor
                ? 'rgba(39, 254, 228, 0.91)'
                : 'rgba(39, 254, 228, 0.58)',
            },
            selectedStressor && styles.nextButtonShadow,
          ]}
          onPress={handleNext}
          activeOpacity={0.8}
        >
          <AppText style={[styles.nextButtonText, { color: isLightMode ? '#1F2937' : Colors.white }]}>Next</AppText>
        </TouchableOpacity>
        </View>
      </KeyboardAwareScrollView>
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
    marginBottom: moderateScale(20),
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
    // paddingVertical: moderateScale(16),
    height: moderateScale(48),
    paddingHorizontal: moderateScale(20),
  },
  optionLabel: {
    fontSize: moderateScale(18),
    fontFamily: Fonts.OutfitMedium,
  },
  inputRow: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
    marginRight: moderateScale(10),
  },
  otherInput: {
    flex: 1,
    fontSize: moderateScale(13),
    fontFamily: Fonts.OutfitBold,
    paddingVertical: moderateScale(0),
    color:'#908F8F'
  },
  InputView: {
    backgroundColor:'#525054',
    height: moderateScale(26),
    borderRadius: moderateScale(456),
    paddingHorizontal: moderateScale(10),
    justifyContent: 'center',
    width:'70%',
    marginLeft:moderateScale(20)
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
    flexDirection:'row',
    justifyContent:'center',
    alignItems: 'center',
    marginTop: moderateScale(30),
    width:moderateScale(200),
    height:moderateScale(48),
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
    flexDirection:'row',
    alignItems:'center',
    justifyContent:'center'
  }
});
