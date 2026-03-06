import React, { useState, useRef, useCallback } from 'react';
import {
  StyleSheet,
  TouchableOpacity,
  View,
  GestureResponderEvent,
  StatusBar,
  TextInput,
  Keyboard,
  Platform,
  TouchableWithoutFeedback,
  KeyboardAvoidingView,
  ScrollView,
} from 'react-native';
import { KeyboardAwareScrollView } from 'react-native-keyboard-aware-scroll-view';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import { useTheme } from '@context/ThemeContext';
import { AppText, AppView } from '@components/shared';
import { Colors, Fonts } from '@styles';
import { moderateScale } from 'react-native-size-matters';
import MentalHealthHeader from '@components/custom/MentalHealthHeader';
import LinearGradient from 'react-native-linear-gradient';
import {
  StressSvg,
  AnxietySvg,
  DepressionSvg,
  IrritabilitySvg,
  HeartHrv12,
  HeartRateLine,
  VideoPlaySvg,
  PlayDesignBottom,
  Bottomanimation,
  LikeSvgModal,
  UnLikeSvgModal,
} from '@svgs/index';
import Svg, { Path } from 'react-native-svg';
import MentalHealthHeaderBar from '@components/custom/MentalHealthHeaderBar';

// iOS-compatible GradientCard component
interface GradientCardProps {
  colors: string[];
  children: React.ReactNode;
  style?: any;
  start?: { x: number; y: number };
  end?: { x: number; y: number };
}

const GradientCard: React.FC<GradientCardProps> = ({
  colors,
  children,
  style,
  start = { x: 0, y: 0 },
  end = { x: 0, y: 1 },
}) => (
  <View style={[styles.gradientCardWrapper, style]}>
    <LinearGradient
      colors={colors}
      start={start}
      end={end}
      style={StyleSheet.absoluteFillObject}
    />
    <View style={styles.gradientCardContent}>{children}</View>
  </View>
);

interface LevelSliderProps {
  label: string;
  levelText: string;
  initialValue: number; // 0-10 scale
  Icon: React.FC<any>;
  gradientColors: string[];
  onValueChange?: (value: number) => void;
  mode: 'light' | 'dark';
}

const LevelSlider = ({
  label,
  levelText,
  initialValue,
  Icon,
  gradientColors,
  onValueChange,
  mode,
}: LevelSliderProps) => {
  const { theme } = useTheme();
  const [sliderValue, setSliderValue] = useState(initialValue);
  const sliderRef = useRef<View>(null);
  const sliderLayout = useRef({ x: 0, width: 0 });

  // Calculate position percentage (value is 0-10 scale)
  const positionPercent = Math.min(Math.max((sliderValue / 10) * 100, 5), 95);

  const updateSliderValue = useCallback(
    (pageX: number) => {
      if (sliderLayout.current.width > 0) {
        const relativeX = pageX - sliderLayout.current.x;
        const percentage = relativeX / sliderLayout.current.width;
        const newValue = Math.min(Math.max(percentage * 10, 0), 10);
        setSliderValue(newValue);
        onValueChange?.(newValue);
      }
    },
    [onValueChange],
  );

  const handleTouchStart = useCallback(
    (evt: GestureResponderEvent) => {
      updateSliderValue(evt.nativeEvent.pageX);
    },
    [updateSliderValue],
  );

  const handleTouchMove = useCallback(
    (evt: GestureResponderEvent) => {
      updateSliderValue(evt.nativeEvent.pageX);
    },
    [updateSliderValue],
  );

  const handleLayout = () => {
    sliderRef.current?.measure((x, y, width, height, pageX, pageY) => {
      sliderLayout.current = { x: pageX, width };
    });
  };

  // Light/Dark mode gradient colors for level bar container
  const containerGradientColors: [string, string] =
    mode === 'dark'
      ? ['rgba(36, 36, 36, 0.75)', 'rgba(95, 83, 104, 0.75)']
      : ['rgba(245, 245, 245, 0.95)', 'rgba(220, 210, 225, 0.95)'];

  const levelTextColor = mode === 'dark' ? Colors.white : Colors.black3;

  return (
    <View style={styles.levelMeterContainer}>
      <AppText style={[styles.levelLabel, { color: theme.text }]}>
        {label}
      </AppText>
      <GradientCard colors={containerGradientColors} style={styles.levelBarContainer}>
        <View
          ref={sliderRef}
          style={[
            styles.levelBarWrapper,
            { backgroundColor: mode === 'dark' ? '#000000' : '#E5E5E5' },
          ]}
          onLayout={handleLayout}
          onStartShouldSetResponder={() => true}
          onMoveShouldSetResponder={() => true}
          onResponderGrant={handleTouchStart}
          onResponderMove={handleTouchMove}>
          {/* Progress fill (gradient) */}
          <View style={[styles.levelBarFillWrapper, { width: `${positionPercent}%` }]}>
            <LinearGradient
              colors={gradientColors}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 0 }}
              style={StyleSheet.absoluteFillObject}
            />
            {/* Vertical dividers on gradient fill */}
            {[1, 2, 3, 4, 5].map(i => (
              <View
                key={i}
                style={[styles.levelDivider, { left: `${i * 14.28}%` }]}
              />
            ))}
          </View>
          {/* Icon indicator (draggable) */}
          <View style={[styles.levelIndicator, { left: `${positionPercent}%` }]}>
            <Icon width={moderateScale(22)} height={moderateScale(22)} />
          </View>
        </View>
        <AppText style={[styles.levelText, { color: levelTextColor }]}>
          {levelText}
        </AppText>
      </GradientCard>
    </View>
  );
};

export default function MindfullnessMeditationScreen() {
  const { theme, mode } = useTheme();
  const insets = useSafeAreaInsets();
  const navigation = useNavigation<any>();
  const [activeTab, setActiveTab] = useState<'mood' | 'guided'>('mood');
  const [selectedDuration, setSelectedDuration] = useState<'3' | '5' | '10'>('3');
  const [showLoadingModal, setShowLoadingModal] = useState(false);
  const [showFeedbackModal, setShowFeedbackModal] = useState(false);
  const [showThankYouModal, setShowThankYouModal] = useState(false);
  const [selectedFeedback, setSelectedFeedback] = useState<'great' | 'same' | null>(null);
  const [customFeedback, setCustomFeedback] = useState('');

  // Slider states (0-10 scale)
  const [stressLevel, setStressLevel] = useState(6); // Moderate
  const [anxietyLevel, setAnxietyLevel] = useState(3); // Low
  const [depressionLevel, setDepressionLevel] = useState(8.5); // High
  const [irritabilityLevel, setIrritabilityLevel] = useState(3); // Low

  const handleGuidedMindfulnessPress = () => {
    setShowLoadingModal(true);
  };

  const handleGuidedMeditationPress = () => {
    setShowFeedbackModal(true);
  };

  const handleFeedbackSubmit = () => {
    Keyboard.dismiss();
    setShowFeedbackModal(false);
    setShowThankYouModal(true);
  };

  const handleFeedbackSkip = () => {
    Keyboard.dismiss();
    setShowFeedbackModal(false);
  };

  const handleContinue = () => {
    setShowThankYouModal(false);
    setSelectedFeedback(null);
    setCustomFeedback('');
    // navigation.navigate('MentalHealthDashboard');
  };

  // Light/Dark mode gradient colors
  const isLightMode = mode === 'light';

  const sectionGradientColors: [string, string] =
    mode === 'dark'
      ? ['rgba(36, 36, 36, 0.75)', 'rgba(95, 83, 104, 0.75)']
      : ['rgba(245, 245, 245, 0.95)', 'rgba(220, 210, 225, 0.95)'];

  const tabContainerBg =
    mode === 'dark' ? 'rgba(255, 255, 255, 0.15)' : 'rgba(0, 0, 0, 0.08)';

  const inactiveTabTextColor = mode === 'dark' ? Colors.white : Colors.black3;
  const activeTabTextColor = mode === 'dark' ? '#353535' : Colors.white;
  const moodTextColor = mode === 'dark' ? Colors.white : Colors.black3;
  const hrvTextColor = mode === 'dark' ? Colors.white : Colors.black3;

  // Theme colors for modals and other elements
  const themeColors = {
    // Modal gradients
    modalGradient: isLightMode
      ? ['rgba(255, 255, 255, 0.98)', 'rgba(240, 235, 250, 0.98)']
      : ['rgba(36, 36, 36, 0.95)', 'rgba(95, 83, 104, 0.95)'],
    loadingModalGradient: isLightMode
      ? ['rgba(255, 255, 255, 0.95)', 'rgba(240, 235, 250, 0.95)']
      : ['rgba(36, 36, 36, 0.75)', 'rgba(95, 83, 104, 0.75)'],
    // Text colors
    modalTitle: isLightMode ? '#1F2937' : Colors.white,
    modalSubtitle: isLightMode ? '#374151' : Colors.white,
    modalText: isLightMode ? '#4B5563' : Colors.white,
    feedbackOptionText: isLightMode ? '#1F2937' : Colors.white,
    // Border colors
    feedbackBorder: isLightMode ? '#E11D48' : '#FF6F6F',
    // Input colors
    inputPlaceholder: isLightMode ? 'rgba(55, 65, 81, 0.5)' : 'rgba(255, 255, 255, 0.5)',
    inputText: isLightMode ? '#374151' : Colors.white,
    // Button colors
    submitButtonBg: isLightMode ? '#E11D48' : '#FF6F6F',
    submitButtonText: isLightMode ? Colors.white : '#1F1F1F',
    skipButtonText: isLightMode ? '#6B7280' : Colors.white,
    // Duration selector
    durationContainerBg: isLightMode ? 'rgba(229, 231, 235, 0.95)' : 'rgba(60, 60, 60, 0.9)',
    durationInactiveBorder: isLightMode ? '#D1D5DB' : Colors.black15,
    durationInactiveText: isLightMode ? '#374151' : Colors.white,
    // Progress bar
    progressBarBg: isLightMode ? '#E5E7EB' : Colors.black,
    // Overlay
    overlayBg: isLightMode ? 'rgba(0, 0, 0, 0.4)' : 'rgba(0, 0, 0, 0.6)',
  };

  return (
    <AppView
      style={[
        styles.container,
        { backgroundColor: theme.homeBg, paddingTop: insets.top },
      ]}>
      <MentalHealthHeader />

      <StatusBar
        barStyle={mode === 'dark' ? 'light-content' : 'dark-content'}
        backgroundColor={theme.homeBg}
      />
      <AppText style={[styles.title, { color: theme.text }]}>
        Mindfullness & Meditation
      </AppText>
      <KeyboardAwareScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
        keyboardShouldPersistTaps="handled"
        keyboardDismissMode="on-drag"
        enableOnAndroid={true}
        enableAutomaticScroll={true}
        extraScrollHeight={Platform.OS === 'ios' ? moderateScale(20) : moderateScale(30)}
        extraHeight={Platform.OS === 'ios' ? moderateScale(150) : moderateScale(120)}
        keyboardOpeningTime={0}>
        {/* Tab Toggle Section */}
        <View style={[styles.tabContainer, { backgroundColor: tabContainerBg }]}>
          <TouchableOpacity
            onPress={() => setActiveTab('mood')}
            activeOpacity={0.8}
            style={styles.tabButtonWrapper}>
            <View style={styles.tabButtonActiveWrapper}>
              {activeTab === 'mood' && (
                <LinearGradient
                  colors={['#1465F2', '#FF4040']}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 0 }}
                  style={[StyleSheet.absoluteFillObject, { borderRadius: moderateScale(8) }]}
                />
              )}
              <AppText style={[styles.tabTextActive, { color: activeTab === 'mood' ? activeTabTextColor : inactiveTabTextColor }]}>Current Mood</AppText>
            </View>
          </TouchableOpacity>

          <TouchableOpacity
            onPress={() => setActiveTab('guided')}
            activeOpacity={0.8}
            style={styles.tabButtonWrapper}>
            <View style={styles.tabButtonActiveWrapper}>
              {activeTab === 'guided' && (
                <LinearGradient
                  colors={[Colors.blue5916F1, Colors.redFD4A5D]}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 0 }}
                  style={[StyleSheet.absoluteFillObject, { borderRadius: moderateScale(8) }]}
                />
              )}
              {activeTab === 'guided' ? (
                <AppText style={[styles.tabTextActiveSecondTab, { color: activeTabTextColor }]}>
                  Guided{'\n'}Mindfulness/Meditation
                </AppText>
              ) : (
                <View>
                  <AppText
                    style={[
                      styles.tabTextInActiveSecondTab,
                      { color: inactiveTabTextColor },
                    ]}>
                    Guided
                  </AppText>
                  <AppText
                    style={[
                      styles.tabTextInActiveSecondTab,
                      { color: inactiveTabTextColor },
                    ]}>
                    Mindfulness/Meditation
                  </AppText>
                </View>
              )}
            </View>
          </TouchableOpacity>
        </View>

        {activeTab === 'mood' ? (
          <>
            {/* Most Recent Mood Section */}
            <AppText style={[styles.sectionTitle, { color: theme.text }]}>
              Most Recent Mood
            </AppText>
            <GradientCard colors={sectionGradientColors} style={styles.moodSection}>
              <View style={styles.moodInfoRow}>
                <View>
                  <AppText style={[styles.moodDate, { color: theme.text }]}>
                    Friday, April 11 2025
                  </AppText>
                  <View style={styles.moodTimeRow}>
                    <AppText style={[styles.moodTime, { color: moodTextColor }]}>
                      7:50 pm
                    </AppText>
                    <AppText style={[styles.moodDescription, { color: moodTextColor }]}>
                      Tired/Exhausted
                    </AppText>
                  </View>
                </View>
                <TouchableOpacity style={styles.logMoodButton}>
                  <AppText style={[styles.logMoodButtonText, { color: activeTabTextColor }]}>Log Mood</AppText>
                </TouchableOpacity>
              </View>
            </GradientCard>

            {/* Level Sliders */}
            <LevelSlider
              label="Current Stress Level"
              levelText="Moderate Stress"
              initialValue={stressLevel}
              Icon={StressSvg}
              gradientColors={[
                '#3B82F6',
                '#6366F1',
                '#8B5CF6',
                '#C084FC',
                '#F472B6',
                '#EF4444',
              ]}
              onValueChange={setStressLevel}
              mode={mode}
            />
            <LevelSlider
              label="Current Anxiety Level"
              levelText="Low Anxiety"
              initialValue={anxietyLevel}
              Icon={AnxietySvg}
              gradientColors={[
                '#3B82F6',
                '#818CF8',
                '#A78BFA',
                '#C4B5FD',
                '#F9A8D4',
                '#FDA4AF',
              ]}
              onValueChange={setAnxietyLevel}
              mode={mode}
            />
            <LevelSlider
              label="Current Depression Level"
              levelText="High Depression"
              initialValue={depressionLevel}
              Icon={DepressionSvg}
              gradientColors={[
                '#3B82F6',
                '#6366F1',
                '#7C3AED',
                '#A855F7',
                '#F9A8D4',
                '#FDA4AF',
              ]}
              onValueChange={setDepressionLevel}
              mode={mode}
            />
            <LevelSlider
              label="Current Irritability Level"
              levelText="Low Irritability"
              initialValue={irritabilityLevel}
              Icon={IrritabilitySvg}
              gradientColors={[
                '#3B82F6',
                '#8B5CF6',
                '#A855F7',
                '#D946EF',
                '#F472B6',
                '#FB7185',
              ]}
              onValueChange={setIrritabilityLevel}
              mode={mode}
            />

            {/* HRV Section */}
            <AppText
              style={[
                styles.sectionTitle,
                { color: theme.text, marginTop: moderateScale(10) },
              ]}>
              Heart Rate Variability (HRV) (most recent)
            </AppText>
            <GradientCard colors={sectionGradientColors} style={styles.hrvSection}>
              <View style={styles.hrvContent}>
                {/* HRV Waveform */}
                <View>
                  <View style={styles.hrvWaveformContainer}>
                    <View style={styles.FlexBox}>
                      <HeartRateLine />
                      <View style={{ marginHorizontal: 10 }}>
                        <HeartRateLine />
                      </View>
                      <HeartRateLine />
                    </View>
                    <View style={styles.hrvDateContainer}>
                      <AppText style={[styles.hrvDate, { color: hrvTextColor }]}>
                        04.14.25 3:30pm
                      </AppText>
                    </View>
                  </View>
                  <AppText style={[styles.hrvValue, { color: hrvTextColor }]}>
                    16 ms
                  </AppText>
                  <View style={styles.hrvInfoContainer}>
                    <View style={styles.hrvLabelRow}>
                      <AppText style={[styles.hrvLabel, { color: hrvTextColor }]}>
                        Low
                      </AppText>
                      <AppText style={[styles.hrvLabel, { color: hrvTextColor }]}>
                        HRV
                      </AppText>
                    </View>
                    <View>
                      <AppText style={[styles.hrvArrows, { color: hrvTextColor }]}>
                        ← →
                      </AppText>
                    </View>
                    <View style={styles.hrvLabelRow}>
                      <AppText style={[styles.hrvLabel, { color: hrvTextColor }]}>
                        High
                      </AppText>
                      <AppText style={[styles.hrvLabel, { color: hrvTextColor }]}>
                        Stress
                      </AppText>
                    </View>
                  </View>
                </View>
                {/* HRV Info */}

                {/* Date/Time */}
              </View>
            </GradientCard>
          </>
        ) : (
          <>
            {/* Guided Mindfulness/Meditation Content */}
            {/* Duration Selector */}
            <View style={[styles.durationContainer, { backgroundColor: themeColors.durationContainerBg }]}>
              {['3', '5', '10'].map((duration) => {
                const isActive = selectedDuration === duration;
                return (
                  <TouchableOpacity
                    key={duration}
                    onPress={() => setSelectedDuration(duration as '3' | '5' | '10')}
                    activeOpacity={0.8}
                    style={styles.durationButtonWrapper}>
                    <View style={[
                      styles.durationActiveWrapper,
                      !isActive && { borderWidth: 1, borderColor: themeColors.durationInactiveBorder },
                    ]}>
                      {isActive && (
                        <LinearGradient
                          colors={['#1465F2', '#FF4040']}
                          start={{ x: 0, y: 0 }}
                          end={{ x: 1, y: 0 }}
                          style={[StyleSheet.absoluteFillObject, { borderRadius: moderateScale(8),height:moderateScale(32) }]}
                        />
                      )}
                      <AppText style={[
                        styles.durationActiveText,
                        !isActive && { color: themeColors.durationInactiveText },
                      ]}>
                        {duration} min
                      </AppText>
                    </View>
                  </TouchableOpacity>
                );
              })}
            </View>

            {/* Description Text */}
            <AppText style={[styles.guidedDescription, { color: moodTextColor }]}>
              Based on your current mood, stress, anxiety, depression, and irritability levels we have tailored Guided Mindfulness and Guided Meditations sessions precisely to meet your needs.
            </AppText>

            {/* Title */}
            <AppText style={[styles.guidedTitle, { color: theme.text }]}>
              Press Play. Relax. Recharge.
            </AppText>

            {/* Guided Mindfulness Row */}
            <TouchableOpacity style={styles.guidedRow} onPress={handleGuidedMindfulnessPress} activeOpacity={0.8}>
              <View style={styles.playButtonContainer}>
                <VideoPlaySvg />
              </View>
              <View style={styles.guidedTextContainer}>
                <AppText style={[styles.guidedItemTitle, { color: theme.text }]}>
                  Guided Mindfulness
                </AppText>
                {/* Sound wave indicator */}
                <PlayDesignBottom />
              </View>
            </TouchableOpacity>

            {/* Guided Meditation Row */}
            <TouchableOpacity style={[styles.guidedRow, { marginBottom: 0, }]} onPress={handleGuidedMeditationPress} activeOpacity={0.8}>
              <View style={styles.playButtonContainer}>
                <VideoPlaySvg />
              </View>
              <View style={styles.guidedTextContainer}>
                <AppText style={[styles.guidedItemTitle, { color: theme.text }]}>
                  Guided Meditation
                </AppText>
              </View>
            </TouchableOpacity>
              <View style={styles.CenterView}>
          <Bottomanimation />
        </View>
          </>
        )}
      
      </KeyboardAwareScrollView>

      {/* Loading Modal */}
      {showLoadingModal && (
        <View style={[styles.modalOverlay, { backgroundColor: themeColors.overlayBg }]}>
          <TouchableOpacity
            style={styles.modalOverlayTouchable}
            activeOpacity={1}
            onPress={() => setShowLoadingModal(false)}
          />

          <View style={styles.loadingModalWrapper}>
            <LinearGradient
              colors={themeColors.loadingModalGradient}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 0 }}
              style={StyleSheet.absoluteFillObject}
            />
            <View style={styles.progressBarContainerCenter}>
            <View style={[styles.progressBarContainer, { backgroundColor: themeColors.progressBarBg }]}>
              <LinearGradient
                colors={['#FF6F6F', '#FF6F6F']}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 0 }}
                style={styles.progressBarFill}
              />
            </View>
            </View>
            <View style={styles.loadingModalContent}>
              <AppText style={[styles.loadingModalText, { color: themeColors.modalText }]}>
                One moment while we create your personalized Guided Mindfulness and Guided Meditation sessions.
              </AppText>
              {/* Progress Bar */}

            </View>
          </View>
        </View>
      )}

      {/* Feedback Modal */}
      {showFeedbackModal && (
        <View style={[styles.modalOverlay, { backgroundColor: themeColors.overlayBg }]}>
          <TouchableOpacity
            style={styles.modalOverlayTouchable}
            activeOpacity={1}
            onPress={() => setShowFeedbackModal(false)}
          />
          <TouchableWithoutFeedback onPress={Keyboard.dismiss} accessible={false}>
          <KeyboardAvoidingView
            behavior={Platform.OS === 'ios' ? 'padding' : undefined}
            keyboardVerticalOffset={Platform.OS === 'ios' ? moderateScale(40) : 0}
          >
          <View style={styles.feedbackModalWrapper}>
            <LinearGradient
              colors={themeColors.modalGradient}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 0 }}
              style={StyleSheet.absoluteFillObject}
            />
            <ScrollView
              contentContainerStyle={styles.feedbackModalContent}
              keyboardShouldPersistTaps="handled"
              showsVerticalScrollIndicator={false}
              bounces={false}
            >
              <AppText style={[styles.feedbackTitle, { color: themeColors.modalTitle }]}>
                {selectedDuration} minute Guided{'\n'}Mindfulness completed!
              </AppText>
              <AppText style={[styles.feedbackSubtitle, { color: themeColors.modalSubtitle }]}>How do you feel?</AppText>

              {/* Feedback Options */}
              <TouchableOpacity
                style={[
                  styles.feedbackOption,
                  { borderColor: themeColors.feedbackBorder },
                  selectedFeedback === 'great' && styles.feedbackOptionSelected,
                ]}
                onPress={() => setSelectedFeedback('great')}
                activeOpacity={0.8}>
                <View style={styles.feedbackIconContainer}>
                  <LikeSvgModal color={'gray'} />
                </View>
                <AppText style={[styles.feedbackOptionText, { color: themeColors.feedbackOptionText }]}>I'm feeling great after that!</AppText>
              </TouchableOpacity>

              <TouchableOpacity
                style={[
                  styles.feedbackOption,
                  { borderColor: themeColors.feedbackBorder },
                  selectedFeedback === 'same' && styles.feedbackOptionSelected,
                ]}
                onPress={() => setSelectedFeedback('same')}
                activeOpacity={0.8}>
                <View style={styles.feedbackIconContainer}>
                 <UnLikeSvgModal color={'gray'}  />
                </View>
                <AppText style={[styles.feedbackOptionText, { color: themeColors.feedbackOptionText }]}>I feel about the same</AppText>
              </TouchableOpacity>

              {/* Custom Input */}
              <View style={[styles.customFeedbackContainer, { borderColor: themeColors.feedbackBorder }]}>
                <TextInput
                  style={[styles.customFeedbackInput, { color: themeColors.inputText }]}
                  placeholder="or tell us how you feel..."
                  placeholderTextColor={themeColors.inputPlaceholder}
                  value={customFeedback}
                  onChangeText={setCustomFeedback}
                />
              </View>

              {/* Buttons */}
              <View style={styles.feedbackButtonsRow}>
                <View></View>
                <TouchableOpacity style={[styles.submitButton, { paddingHorizontal: 40, backgroundColor: themeColors.submitButtonBg }]} onPress={handleFeedbackSubmit}>
                  <AppText style={[styles.submitButtonText, { color: themeColors.submitButtonText }]}>Submit</AppText>
                </TouchableOpacity>
                <TouchableOpacity onPress={handleFeedbackSkip}>
                  <AppText style={[styles.skipButtonText, { color: themeColors.skipButtonText }]}>Skip</AppText>
                </TouchableOpacity>
              </View>
            </ScrollView>
          </View>
          </KeyboardAvoidingView>
          </TouchableWithoutFeedback>
        </View>
      )}

      {/* Thank You Modal */}
      {showThankYouModal && (
        <View style={[styles.modalOverlay, { backgroundColor: themeColors.overlayBg }]}>
          <TouchableOpacity
            style={styles.modalOverlayTouchable}
            activeOpacity={1}
            onPress={() => setShowThankYouModal(false)}
          />
          <View style={styles.thankYouModalWrapper}>
            <LinearGradient
              colors={themeColors.modalGradient}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 0 }}
              style={StyleSheet.absoluteFillObject}
            />
            <View style={styles.thankYouModalContent}>
              <AppText style={[styles.thankYouTitle, { color: themeColors.modalTitle }]}>
                Thank you for your{'\n'}feedback!
              </AppText>
              <AppText style={[styles.thankYouSubtitle, { color: themeColors.modalSubtitle }]}>
                Continue back to Mental Health Home
              </AppText>
              <TouchableOpacity style={[styles.submitButton, { backgroundColor: themeColors.submitButtonBg }]} onPress={handleContinue}>
                <AppText style={[styles.submitButtonText, { color: themeColors.submitButtonText }]}>Continue</AppText>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      )}
    </AppView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: moderateScale(20),
    paddingBottom: moderateScale(120),
  },
  title: {
    fontSize: moderateScale(17),
    fontFamily: Fonts.DrukWideBold,
    textAlign: 'center',
     marginTop: Platform.OS === 'ios' ? moderateScale(25) : moderateScale(10),
    marginBottom: moderateScale(10),
  },
  // GradientCard styles
  gradientCardWrapper: {
    overflow: 'hidden',
    borderRadius: moderateScale(10),
  },
  gradientCardContent: {
    position: 'relative',
  },
  // Tab styles
  tabContainer: {
    flexDirection: 'row',
    marginBottom: moderateScale(20),
    alignItems: 'center',
    borderRadius: moderateScale(12),
    height: moderateScale(52),
    paddingHorizontal: 5,
  },
  tabButtonWrapper: {
    flex: 1,
  },
  tabButtonActiveWrapper: {
    height: moderateScale(42),
    paddingHorizontal: moderateScale(16),
    borderRadius: moderateScale(8),
    alignItems: 'center',
    justifyContent: 'center',
  },
  tabButtonInactive: {
    paddingVertical: moderateScale(12),
    paddingHorizontal: moderateScale(16),
    alignItems: 'center',
    justifyContent: 'center',
  },
  tabText: {
    fontSize: moderateScale(16),
    fontFamily: Fonts.OutfitSemiBold,
    textAlign: 'center',
  },
  tabTextActive: {
    fontSize: moderateScale(16),
    fontFamily: Fonts.OutfitSemiBold,
    color: '#353535',
    textAlign: 'center',
  },
  tabTextActiveSecondTab: {
    fontSize: moderateScale(11),
    fontFamily: Fonts.OutfitSemiBold,
    color: '#353535',
    textAlign: 'center',
  },
  tabTextInActiveSecondTab: {
    fontSize: moderateScale(11),
    fontFamily: Fonts.OutfitSemiBold,
    textAlign: 'center',
  },
  tabTextInActive: {
    fontSize: moderateScale(16),
    fontFamily: Fonts.OutfitSemiBold,
    textAlign: 'center',
  },
  sectionTitle: {
    fontSize: moderateScale(14),
    fontFamily: Fonts.OutfitSemiBold,
    marginBottom: moderateScale(4),
    paddingLeft: moderateScale(10),
  },
  moodSection: {
    marginBottom: moderateScale(20),
    height: moderateScale(66),
  },
  moodInfoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: moderateScale(7),
    paddingHorizontal: 10,
    height: moderateScale(66),
  },
  moodDate: {
    fontSize: moderateScale(18),
    fontFamily: Fonts.OutfitSemiBold,
  },
  moodTimeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: moderateScale(4),
    gap: moderateScale(12),
    paddingLeft: moderateScale(20),
  },
  moodTime: {
    fontSize: moderateScale(12),
    fontFamily: Fonts.SyneSemiBold,
  },
  moodDescription: {
    fontSize: moderateScale(13),
    fontFamily: Fonts.SyneSemiBold,
  },
  logMoodButton: {
    backgroundColor: '#FF6F6F',
    paddingHorizontal: moderateScale(16),
    height: moderateScale(30),
    borderRadius: moderateScale(568),
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  logMoodButtonText: {
    fontSize: moderateScale(14),
    fontFamily: Fonts.SyneSemiBold,
    color: '#353535',
  },
  levelMeterContainer: {
    marginBottom: moderateScale(12),
  },
  levelLabel: {
    fontSize: moderateScale(14),
    fontFamily: Fonts.OutfitSemiBold,
    marginBottom: moderateScale(6),
  },
  levelBarContainer: {
    borderRadius: moderateScale(10),
  },
  levelBarWrapper: {
    position: 'relative',
    height: moderateScale(32),
    justifyContent: 'center',
    paddingHorizontal: moderateScale(5),
    paddingVertical: moderateScale(5),
    borderRadius: 300,
    marginHorizontal: moderateScale(14),
    marginTop: moderateScale(10),
  },
  levelBarFillWrapper: {
    position: 'absolute',
    left: moderateScale(5),
    height: moderateScale(22),
    borderRadius: moderateScale(20),
    overflow: 'hidden',
  },
  levelDivider: {
    position: 'absolute',
    width: moderateScale(4),
    height: '70%',
    top: '15%',
    backgroundColor: 'rgba(255, 255, 255, 0.3)',
    borderRadius: moderateScale(2),
  },
  levelIndicator: {
    position: 'absolute',
    transform: [{ translateX: -moderateScale(20) }],
    alignItems: 'center',
    justifyContent: 'center',
    top: moderateScale(5),
  },
  levelText: {
    fontSize: moderateScale(14),
    fontFamily: Fonts.OutfitSemiBold,
    textAlign: 'center',
    marginTop: moderateScale(8),
    marginBottom: moderateScale(10),
  },
  hrvSection: {
    marginBottom: moderateScale(20),
    height: moderateScale(85),
  },
  hrvContent: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: moderateScale(14),
    paddingTop: 5,
    paddingRight: 10,
  },
  hrvWaveformContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    width: '100%',
  },
  FlexBox: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  hrvValue: {
    fontSize: moderateScale(14),
    fontFamily: Fonts.SyneBold,
    marginTop: moderateScale(10),
    paddingLeft: moderateScale(50),
  },
  hrvInfoContainer: {
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'space-around',
    paddingHorizontal: moderateScale(10),
    position: 'absolute',
    right: moderateScale(20),
    top: moderateScale(35),
  },
  hrvLabelRow: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  hrvLabel: {
    fontSize: moderateScale(14),
    fontFamily: Fonts.SyneBold,
    paddingBottom: moderateScale(5),
  },
  hrvArrows: {
    fontSize: moderateScale(14),
    fontFamily: Fonts.OutfitSemiBold,
    marginHorizontal: moderateScale(4),
  },
  hrvDateContainer: {
    alignItems: 'flex-end',
  },
  hrvDate: {
    fontSize: moderateScale(12),
    fontFamily: Fonts.SyneBold,
  },
  // Guided Mindfulness/Meditation styles
  durationContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: moderateScale(12),
    paddingVertical: moderateScale(5),
    paddingHorizontal: moderateScale(3),
    marginBottom: moderateScale(20),
    alignSelf: 'center',
    height: moderateScale(40),
    marginTop: 10,
  },
  durationButtonWrapper: {
    marginHorizontal: moderateScale(4),
  },
  durationActiveWrapper: {
    paddingHorizontal: moderateScale(20),
    borderRadius: moderateScale(8),
    alignItems: 'center',
    justifyContent: 'center',
    height: moderateScale(33),
  },
  durationInactive: {
    paddingHorizontal: moderateScale(20),
    borderRadius: moderateScale(8),
    alignItems: 'center',
    justifyContent: 'center',
    height: moderateScale(33),
    borderWidth: 1,
  },
  durationActiveText: {
    fontSize: moderateScale(14),
    fontFamily: Fonts.OutfitSemiBold,
    color: Colors.white,
  },
  durationText: {
    fontSize: moderateScale(14),
    fontFamily: Fonts.OutfitSemiBold,
  },
  guidedDescription: {
    fontSize: moderateScale(13),
    fontFamily: Fonts.SyneMedium,
    // fontStyle: 'italic',
    textAlign: 'center',
    marginHorizontal: moderateScale(10),
    marginBottom: moderateScale(40),
    lineHeight: moderateScale(24),
  },
  guidedTitle: {
    fontSize: moderateScale(16),
    fontFamily: Fonts.SyneBold,
    textAlign: 'center',
    marginBottom: moderateScale(40),
  },
  guidedRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: moderateScale(30),
    paddingHorizontal: moderateScale(20),
  },
  playButtonContainer: {
    marginRight: moderateScale(20),
  },
  playButton: {
    width: moderateScale(60),
    height: moderateScale(60),
    borderRadius: moderateScale(12),
    borderWidth: 2,
    borderColor: '#FF4040',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'transparent',
  },
  guidedTextContainer: {
    flex: 1,
  },
  CenterView: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  guidedItemTitle: {
    fontSize: moderateScale(20),
    fontFamily: Fonts.OutfitSemiBold,
    marginBottom: moderateScale(0),
  },
  soundWaveContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: moderateScale(3),
  },
  soundWaveBar: {
    width: moderateScale(3),
    borderRadius: moderateScale(2),
  },
  // Loading Modal styles
  modalOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 1000,
  },
  modalOverlayTouchable: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
  },
  loadingModalWrapper: {
    width: '85%',
    borderRadius: moderateScale(10),
    overflow: 'hidden',
  },
  loadingModalContent: {
    padding: moderateScale(24),
    alignItems: 'center',
  },
  loadingModalText: {
    fontSize: moderateScale(20),
    fontFamily: Fonts.OutfitMedium,
    textAlign: 'center',
    lineHeight: moderateScale(28),
    marginBottom: moderateScale(24),
  },
  progressBarContainer: {
    width: '30%',
    height: moderateScale(6),
    borderRadius: moderateScale(3),
    overflow: 'hidden',
  },
  progressBarContainerCenter: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 30,
  },
  progressBarFill: {
    width: '60%',
    height: '100%',
    borderRadius: moderateScale(3),
  },
  // Feedback Modal styles
  feedbackModalWrapper: {
    width: '90%',
    borderRadius: moderateScale(10),
    overflow: 'hidden',
  },
  feedbackModalContent: {
    padding: moderateScale(24),
    alignItems: 'center',
  },
  feedbackTitle: {
    fontSize: moderateScale(24),
    fontFamily: Fonts.OutfitMedium,
    textAlign: 'center',
    marginBottom: moderateScale(16),
  },
  feedbackSubtitle: {
    fontSize: moderateScale(22),
    fontFamily: Fonts.OutfitMedium,
    textAlign: 'center',
    marginBottom: moderateScale(24),
  },
  feedbackOption: {
    flexDirection: 'row',
    alignItems: 'center',
    width: '100%',
    height: moderateScale(49),
    paddingHorizontal: moderateScale(16),
    borderRadius: moderateScale(30),
    borderWidth: 3,
    marginBottom: moderateScale(12),
  },
  feedbackOptionSelected: {
    backgroundColor: 'rgba(255, 111, 111, 0.2)',
  },
  feedbackIconContainer: {
    marginRight: moderateScale(12),
  },
  feedbackIcon: {
    fontSize: moderateScale(20),
  },
  feedbackOptionText: {
    fontSize: moderateScale(16),
    fontFamily: Fonts.SyneMedium,
  },
  customFeedbackContainer: {
    width: '100%',
    borderRadius: moderateScale(30),
    borderWidth: 3,
    marginBottom: moderateScale(24),
    paddingHorizontal: moderateScale(16),
    backgroundColor:'rgba(217, 217, 217, 0.35)',
    height:moderateScale(48),
    paddingVertical:0,
    flexDirection:'row',
    alignItems:'center',
    justifyContent:'flex-start',
  },
  customFeedbackInput: {
    fontSize: moderateScale(16),
    fontFamily: Fonts.SyneMedium,
    width:'100%'
  },
  feedbackButtonsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    width:'100%',
    marginTop:20,
    marginBottom:30,
  },
  submitButton: {
    height: moderateScale(35),
    paddingHorizontal: moderateScale(20),
    borderRadius: moderateScale(566),
    flexDirection:'row',
    alignItems:'center',
    justifyContent:'center'
  },
  submitButtonText: {
    fontSize: moderateScale(13),
    fontFamily: Fonts.SyneBold,
  },
  skipButtonText: {
    fontSize: moderateScale(13),
    fontFamily: Fonts.SyneMedium,
    position:'relative',
    top:20,
    right:20,
  },
  // Thank You Modal styles
  thankYouModalWrapper: {
    width: '85%',
    borderRadius: moderateScale(10),
    overflow: 'hidden',
  },
  thankYouModalContent: {
    padding: moderateScale(30),
    alignItems: 'center',
  },
  thankYouTitle: {
    fontSize: moderateScale(24),
    fontFamily: Fonts.OutfitMedium,
    textAlign: 'center',
    marginBottom: moderateScale(16),
    lineHeight:45,
  },
  thankYouSubtitle: {
    fontSize: moderateScale(15),
    fontFamily: Fonts.OutfitRegular,
    textAlign: 'center',
    marginBottom: moderateScale(50),
  },
  continueButton: {
    paddingVertical: moderateScale(12),
    paddingHorizontal: moderateScale(40),
    borderRadius: moderateScale(25),
  },
  continueButtonText: {
    fontSize: moderateScale(16),
    fontFamily: Fonts.OutfitSemiBold,
  },
});
