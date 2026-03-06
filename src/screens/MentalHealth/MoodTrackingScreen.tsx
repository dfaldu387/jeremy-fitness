import React, { useState, useRef } from 'react';
import {
  View,
  StyleSheet,
  TouchableOpacity,
  TextInput,
  Platform,
  Keyboard,
  TouchableWithoutFeedback,
} from 'react-native';
import { KeyboardAwareScrollView } from 'react-native-keyboard-aware-scroll-view';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme } from '@context/ThemeContext';
import { AppText, AppView } from '@components/shared';
import { Colors, Fonts } from '@styles';
import { moderateScale } from 'react-native-size-matters';
import CommonHeaderNewsContents from '@components/custom/CommonHeaderNewsContents';
import { useNavigation } from '@react-navigation/native';
import LinearGradient from 'react-native-linear-gradient';
import { Calendar } from 'react-native-calendars';
import {
  Wave,
  Overjoyed,
  Happy,
  Calm,
  Sad,
  Angry,
  Disgusted,
  Cool,
  Empty,
  Tired1,
  VeryAngry,
  Unwell,
  Flirty,
  Restless,
  Love,
  Evil,
  Euphoric,
  Stressed,
  Depressed,
  Irritability,
  Anxious,
  ArrowUpYellow,
  ArrowDownYellow,
  MoodWaveBlue,
  Sendsvg,
  InputChat,
} from '@svgs/index';
import MentalHealthHeaderBar from '@components/custom/MentalHealthHeaderBar';

// iOS-compatible GradientSection component
interface GradientSectionProps {
  children: React.ReactNode;
  style?: any;
  isLightMode?: boolean;
  horizontal?: boolean;
}

const GradientSection: React.FC<GradientSectionProps> = ({
  children,
  style,
  isLightMode = false,
  horizontal = false,
}) => (
  <View style={[styles.gradientWrapper, style, isLightMode && styles.gradientWrapperLight]}>
    <LinearGradient
      colors={
        isLightMode
          ? ['#FFFFFF', '#FFFFFF']
          : ['rgba(36, 36, 36, 0.75)', 'rgba(95, 83, 104, 0.75)']
      }
      start={{ x: 0, y: 0 }}
      end={horizontal ? { x: 1, y: 0 } : { x: 0, y: 1 }}
      style={StyleSheet.absoluteFillObject}
    />
    {children}
  </View>
);

export default function MoodTrackingScreen() {
  const { theme, mode } = useTheme();
  const isLightMode = mode === 'light';

  // Theme-aware colors
  const themeColors = {
    tabBg: isLightMode ? 'rgba(0, 0, 0, 0.08)' : 'rgba(255, 255, 255, 0.15)',
    emojiLabel: isLightMode
      ? 'rgba(55, 65, 81, 0.70)'
      : 'rgba(255, 255, 255, 0.50)',
    inputBg: isLightMode ? '#E5E7EB' : theme.homeSubBg,
    placeholderText: isLightMode ? '#9CA3AF' : Colors.white9,
    textInputColor: isLightMode ? '#374151' : Colors.white,
    calendarDayText: isLightMode ? '#374151' : Colors.white,
    calendarMonthText: isLightMode ? '#B45309' : Colors.yellowF6D42E,
    calendarDisabledText: isLightMode
      ? 'rgba(55, 65, 81, 0.25)'
      : 'rgba(255, 255, 255, 0.25)',
    calendarHeaderText: isLightMode ? '#374151' : Colors.white,
    calendarBorderColor: isLightMode ? '#D1D5DB' : Colors.white,
    selectedDateBorder: isLightMode ? 'black' : '#FFD000',
    selectedDateText: isLightMode ? '#000000' : Colors.white,
    historyTitleGray: isLightMode ? '#9CA3AF' : Colors.gray,
    modalBg: isLightMode ? '#FFFFFF' : Colors.modalBgDarkmodal,
    modalTitle: isLightMode ? '#1F2937' : Colors.white,
    modalDescription: isLightMode ? '#4B5563' : Colors.white,
  };
  const insets = useSafeAreaInsets();
  const navigation = useNavigation<any>();
  const [selectedTab, setSelectedTab] = useState(0);
  const [typedMood, setTypedMood] = useState('');
  const [spokenMood, setSpokenMood] = useState('');
  const [selectedEmoji, setSelectedEmoji] = useState<number | null>(null);
  const [modalVisible, setModalVisible] = useState(false);
  const [selectedDate, setSelectedDate] = useState('2025-04-11');
  const typedMoodInputRef = useRef<TextInput>(null);

  const moodHistory = {
    '2025-04-11': [
      { time: '8:35 am', mood: "I'm feeling very happy!", Icon: Overjoyed },
      { time: '11:35 am', mood: 'Calm/Constant', Icon: Calm },
      { time: '3:15 pm', mood: 'Stressed', Icon: Stressed },
      { time: '9:50 pm', mood: 'Tired/Exhausted', Icon: Tired1 },
    ],
    '2025-04-12': [{ time: '9:35 am', mood: 'Calm/Constant', Icon: Calm }],
  };

  const emojiList = [
    { id: 1, label: 'Overjoyed/Very Happy', Icon: Overjoyed },
    { id: 2, label: 'Happy', Icon: Happy },
    { id: 3, label: 'Calm & Content', Icon: Calm },
    { id: 4, label: 'Sad', Icon: Sad },
    { id: 5, label: 'Angry', Icon: Angry },

    { id: 6, label: 'Disgusted', Icon: Disgusted },
    { id: 7, label: 'Cool & Confident', Icon: Cool },
    { id: 8, label: 'Empty', Icon: Empty },
    { id: 9, label: 'Tired/Exhausted', Icon: Tired1 },
    { id: 10, label: 'Very Angry', Icon: VeryAngry },

    { id: 11, label: 'Unwell/Sick', Icon: Unwell },
    { id: 12, label: 'Flirty/Playful', Icon: Flirty },
    { id: 13, label: 'Restless', Icon: Restless },
    { id: 14, label: 'In Love/Loving', Icon: Love },
    { id: 15, label: 'Evil/Mischievous', Icon: Evil },

    { id: 16, label: 'Euphoric', Icon: Euphoric },
    { id: 17, label: 'Stressed', Icon: Stressed },
    { id: 18, label: 'Depressed', Icon: Depressed },
    { id: 19, label: 'Irritable', Icon: Irritability },
    { id: 20, label: 'Anxious', Icon: Anxious },
  ];

  const handleTypedMoodLog = () => {
    typedMoodInputRef.current?.blur();
    Keyboard.dismiss();
    if (typedMood.trim() !== '') {
      setTimeout(() => setModalVisible(true), 150);
    }
  };

  const handleSpokenMoodLog = () => {
    if (spokenMood.trim() !== '') {
      setModalVisible(true);
    } else {
      console.log('Speak Your Mood is empty');
    }
  };

  const formatDate = dateString => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      weekday: 'long',
      month: 'long',
      day: 'numeric',
      year: 'numeric',
    });
  };

  const getNextDateRaw = dateString => {
    const date = new Date(dateString);
    date.setDate(date.getDate() + 1);
    return date.toISOString().split('T')[0];
  };

  const getNextDate = dateString => {
    const date = new Date(dateString);
    date.setDate(date.getDate() + 1);
    return date.toLocaleDateString('en-US', {
      weekday: 'long',
      month: 'long',
      day: 'numeric',
      year: 'numeric',
    });
  };

  return (
   
      <AppView
        style={[
          styles.container,
          { backgroundColor: theme.homeBg, paddingTop: insets.top },
        ]}
      >
        <MentalHealthHeaderBar />
        <AppText style={[styles.title, { color: theme.text }]}>
          Mood Tracking
        </AppText>
        <View
          style={[styles.tabContainer, { backgroundColor: themeColors.tabBg }]}
        >
          <TouchableOpacity
            style={[styles.tab, selectedTab === 0 && styles.activeTab]}
            onPress={() => setSelectedTab(0)}
          >
            <AppText
              style={[
                styles.tabText,
                { color: selectedTab === 0 ? Colors.blacktabtext : theme.text },
              ]}
              numberOfLines={1}
              adjustsFontSizeToFit
            >
              Log Current Mood
            </AppText>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.tab, selectedTab === 1 && styles.activeTab]}
            onPress={() => setSelectedTab(1)}
          >
            <AppText
              style={[
                styles.tabText,
                { color: selectedTab === 1 ? Colors.blacktabtext : theme.text },
              ]}
              numberOfLines={1}
              adjustsFontSizeToFit
            >
              Mood History
            </AppText>
          </TouchableOpacity>
        </View>
          <TouchableWithoutFeedback onPress={Keyboard.dismiss} accessible={false}>
        <KeyboardAwareScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
          keyboardDismissMode="on-drag"
          enableOnAndroid={true}
          enableAutomaticScroll={true}
          extraScrollHeight={
            Platform.OS === 'ios' ? moderateScale(20) : moderateScale(30)
          }
          extraHeight={
            Platform.OS === 'ios' ? moderateScale(150) : moderateScale(120)
          }
          keyboardOpeningTime={0}
        >
          <View style={selectedTab !== 0 ? { display: 'none' } : undefined}>
              <AppText style={[styles.sectionTitle, { color: theme.text }]}>
                Quick Emoji Selection
              </AppText>
             
              <GradientSection
                style={styles.emojiContainer}
                isLightMode={isLightMode}
                horizontal={true}
              >
                <View style={styles.emojiGrid}>
                  {emojiList.map(({ id, label, Icon }) => {
                    const isSelected = selectedEmoji === id;

                    return (
                      <TouchableOpacity
                        key={id}
                        style={styles.emojiItem}
                        activeOpacity={0.8}
                        onPress={() => setSelectedEmoji(id)}
                      >
                        <View
                          style={{
                            opacity:
                              isSelected || selectedEmoji === null ? 1 : 0.25,
                          }}
                        >
                          <Icon width={45} height={45} />
                        </View>
                        <AppText
                          style={[
                            styles.emojiLabel,
                            { color: themeColors.emojiLabel },
                          ]}
                        >
                          {label}
                        </AppText>
                      </TouchableOpacity>
                    );
                  })}
                </View>
                <View style={styles.ButtonCenter}>
                  <TouchableOpacity
                    style={styles.logButtonAlignRight}
                    onPress={() => {
                      Keyboard.dismiss();
                      selectedEmoji && setModalVisible(true);
                    }}
                  >
                    <AppText style={styles.logButtonText}>Log</AppText>
                  </TouchableOpacity>
                </View>
              </GradientSection>

              <AppText
                style={[
                  styles.sectionTitle,
                  { color: theme.text, marginBottom: -5 },
                ]}
              >
                Log Mood
              </AppText>
              <View
                style={[
                  styles.moodInputContainer,
                  // { backgroundColor: theme.homeSubBg },
                ]}
              >
                <View
                  style={[
                    styles.inputRowGray,
                    { backgroundColor: themeColors.inputBg },
                  ]}
                >
                  <TextInput
                    ref={typedMoodInputRef}
                    style={[
                      styles.textInput,
                      { color: themeColors.textInputColor },
                    ]}
                    placeholder="Type here..."
                    placeholderTextColor={themeColors.placeholderText}
                    value={typedMood}
                    onChangeText={setTypedMood}
                  />
                  <TouchableOpacity
                    style={styles.logButton}
                    onPress={handleTypedMoodLog}
                  >
                    {typedMood ? (
                      <Sendsvg
                        width={moderateScale(22)}
                        height={moderateScale(22)}
                        fill={isLightMode ? '#6B7280' : Colors.white}
                      />
                    ) : (
                      <InputChat
                        width={moderateScale(22)}
                        height={moderateScale(22)}
                        color={isLightMode ? '#6B7280' : Colors.white}
                      />
                    )}
                  </TouchableOpacity>
                </View>
              </View>
            
              {/* <AppText style={[styles.sectionTitle, { color: theme.text }]}>
              Speak Your Mood
            </AppText>
            <View
              style={[
                styles.speakMoodContainer,
                { backgroundColor: theme.homeSubBg },
              ]}
            >
              <View style={styles.inputRowGrayNarrow}>
                <TextInput
                  style={[styles.textInput]}
                  placeholder="What’s your mood..."
                  placeholderTextColor={Colors.white}
                  value={spokenMood}
                  onChangeText={setSpokenMood}
                />
                <TouchableOpacity
                  style={styles.logButton}
                  onPress={handleSpokenMoodLog}
                >
                  <AppText style={styles.logButtonText}>Log</AppText>
                </TouchableOpacity>
              </View>
              <Wave />
            </View> */}
          </View>
          
          <View style={selectedTab !== 1 ? { display: 'none' } : undefined}>
              <View style={[styles.calendarCard, isLightMode && styles.calendarCardLight]}>
                <Calendar
                  key={mode}
                  current={selectedDate}
                  onDayPress={day => setSelectedDate(day.dateString)}
                  theme={{
                    backgroundColor: 'transparent',
                    calendarBackground: 'transparent',
                    textSectionTitleColor: isLightMode ? '#000000' : '#FFFFFF',
                    dayTextColor: isLightMode ? '#000000' : '#FFFFFF',
                    todayTextColor: isLightMode ? '#000000' : '#FFFFFF',
                    monthTextColor: themeColors.calendarMonthText,
                    textDisabledColor: themeColors.calendarDisabledText,
                    textMonthFontFamily: Fonts.SyneBold,
                    textMonthFontSize: moderateScale(20),
                    textDayFontFamily: Fonts.SyneBold,
                    textDayFontSize: moderateScale(16),
                    textDayHeaderFontFamily: Fonts.SyneBold,
                    textDayHeaderFontSize: moderateScale(12),
                    arrowColor: themeColors.calendarMonthText,
                    todayBackgroundColor: isLightMode ? 'rgba(180, 83, 9, 0.12)' : undefined,
                    'stylesheet.calendar.header': {
                      header: {
                        flexDirection: 'row',
                        justifyContent: 'center',
                        alignItems: 'center',
                        paddingVertical: moderateScale(10),
                      },
                      monthText: {
                        fontSize: moderateScale(20),
                        fontFamily: Fonts.SyneBold,
                        color: themeColors.calendarHeaderText,
                        marginHorizontal: moderateScale(10),
                      },
                      week: {
                        flexDirection: 'row',
                        justifyContent: 'space-around',
                        borderBottomWidth: 1,
                        borderBottomColor: isLightMode ? '#E5E7EB' : themeColors.calendarBorderColor,
                        paddingBottom: moderateScale(8),
                        marginTop: moderateScale(-5),
                      },
                      dayHeader: {
                        width: moderateScale(40),
                        textAlign: 'center',
                        fontSize: moderateScale(12),
                        fontFamily: Fonts.SyneBold,
                        color: isLightMode ? '#000000' : '#FFFFFF',
                      },
                    },
                  }}
                  markingType={'custom'}
                  markedDates={{
                    [selectedDate]: {
                      customStyles: {
                        container: {
                          borderWidth: 2,
                          borderColor: themeColors.selectedDateBorder,
                          borderStyle: 'dotted',
                          borderRadius: 20,
                          alignItems: 'center',
                          justifyContent: 'center',
                        },
                        text: {
                          color: themeColors.selectedDateText,
                          fontFamily: Fonts.SyneBold,
                          textAlign: 'center',
                        },
                      },
                    },
                  }}
                  renderArrow={direction =>
                    direction === 'left' ? (
                      <ArrowUpYellow width={20} height={20} />
                    ) : (
                      <ArrowDownYellow width={20} height={20} />
                    )
                  }
                  style={styles.calendar}
                />
              </View>

              <GradientSection
                style={styles.historyCard}
                isLightMode={isLightMode}
              >
                <AppText style={[styles.historyTitle, { color: theme.text }]}>
                  {formatDate(selectedDate)}
                </AppText>
                <View style={styles.SetRightBorder} />
                {moodHistory[selectedDate]?.map((item, idx) => (
                  <View key={idx} style={styles.historyRow}>
                    <AppText
                      style={[styles.historyTime, { color: theme.text }]}
                    >
                      {item.time}
                    </AppText>
                    <AppText
                      style={[styles.historyMood, { color: theme.text }]}
                    >
                      {item.mood}
                    </AppText>
                    <item.Icon
                      width={22}
                      height={22}
                      style={styles.historyIcon}
                    />
                  </View>
                ))}

                <AppText
                  style={[
                    styles.historyTitleGray,
                    { color: themeColors.historyTitleGray },
                  ]}
                >
                  {getNextDate(selectedDate)}
                </AppText>

                {moodHistory[getNextDateRaw(selectedDate)]?.map((item, idx) => (
                  <View key={idx} style={styles.historyRow}>
                    <AppText
                      style={[
                        styles.historyTime,
                        { color: themeColors.historyTitleGray },
                      ]}
                    >
                      {item.time}
                    </AppText>
                    <AppText
                      style={[
                        styles.historyMood,
                        { color: themeColors.historyTitleGray },
                      ]}
                    >
                      {item.mood}
                    </AppText>
                  </View>
                ))}
              </GradientSection>
          </View>

        </KeyboardAwareScrollView>
        </TouchableWithoutFeedback>
        {modalVisible && (
          <View style={styles.modalBackground}>
            <View
              style={[
                styles.modalBox,
                { backgroundColor: themeColors.modalBg },
              ]}
            >
              <AppText
                style={[styles.modalTitle, { color: themeColors.modalTitle }]}
              >
                Your current mood has been logged!
              </AppText>

              <AppText
                style={[
                  styles.modalDescription,
                  { color: themeColors.modalDescription },
                ]}
              >
                Continue back to Mental Health Home
              </AppText>

              <TouchableOpacity
                style={styles.continueButton}
                onPress={() => {
                  setSelectedEmoji(null);
                  setTypedMood('');
                  setModalVisible(false);
                  
                }}
              >
                <AppText style={styles.continueButtonText}>Continue</AppText>
              </TouchableOpacity>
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
  gradientWrapper: {
    borderRadius: moderateScale(10),
    overflow: 'hidden',
  },
  gradientWrapperLight: {
    borderWidth: 1,
    borderColor: '#E5E7EB',
    shadowColor: '#94A3B8',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.10,
    shadowRadius: 4,
    elevation: 3,
  },
  scrollContent: {
    paddingHorizontal: moderateScale(5),
    paddingBottom: moderateScale(100),
  },
  title: {
    fontSize: moderateScale(13),
    fontFamily: Fonts.DrukWideBold,
    textAlign: 'center',
    marginTop: Platform.OS === 'ios' ? moderateScale(10) : moderateScale(0),
    marginBottom: moderateScale(15),
  },
  tabContainer: {
    flexDirection: 'row',
    marginBottom: moderateScale(4),
    borderRadius: moderateScale(12),
    alignSelf: 'center',
    marginTop: moderateScale(0),
    marginHorizontal: moderateScale(20),
    padding: moderateScale(5),
  },
  tab: {
    flex: 1,
    paddingVertical: moderateScale(12),
    paddingHorizontal: moderateScale(8),
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 8,
  },
  activeTab: {
    backgroundColor: Colors.yellowFFD000,
  },
  tabText: {
    fontSize: moderateScale(14),
    fontFamily: Fonts.OutfitBold,
    textAlign: 'center',
  },
  sectionTitle: {
    fontSize: moderateScale(15),
    fontFamily: Fonts.OutfitSemiBold,
    marginBottom: moderateScale(4),
    marginLeft: moderateScale(25),
  },
  inputRow: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: moderateScale(20),
  },
  input: {
    flex: 1,
    borderRadius: moderateScale(20),
    paddingHorizontal: moderateScale(16),
    paddingVertical: moderateScale(12),
  },
  inputPlaceholder: {
    fontSize: moderateScale(14),
    fontFamily: Fonts.OutfitRegular,
    color: Colors.gray7,
  },
  logButton: {
    paddingHorizontal: moderateScale(12),
    borderRadius: moderateScale(20),
  },
  logButtonText: {
    fontSize: moderateScale(13),
    fontFamily: Fonts.SyneBold,
    color: Colors.textDark,
  },
  waveformBar: {
    width: moderateScale(3),
    backgroundColor: Colors.yellowF6D42E,
    borderRadius: moderateScale(2),
  },
  textInput: {
    flex: 1,
    borderRadius: moderateScale(20),
    paddingHorizontal: moderateScale(16),
    height: moderateScale(47),
    fontSize: moderateScale(14),
    fontFamily: Fonts.OutfitRegular,
  },
  emojiContainer: {
    marginBottom: moderateScale(20),
    padding: moderateScale(12),
    marginHorizontal: moderateScale(16),
  },
  emojiGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  emojiItem: {
    width: '18%',
    marginBottom: moderateScale(18),
    alignItems: 'center',
  },
  emojiLabel: {
    fontSize: moderateScale(9),
    textAlign: 'center',
    marginTop: moderateScale(4),
    fontFamily: Fonts.SyneMedium,
  },
  modalBackground: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: Colors.blackOverlay70,
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalBox: {
    width: '80%',
    padding: 20,
    borderRadius: 10,
    alignItems: 'center',
    paddingTop: 10,
  },
  modalTitle: {
    fontSize: moderateScale(24),
    fontFamily: Fonts.OutfitMedium,
    marginBottom: 10,
    textAlign: 'center',
    lineHeight: 45,
  },
  modalDescription: {
    fontSize: moderateScale(16),
    fontFamily: Fonts.OutfitRegular,
    marginBottom: 20,
    textAlign: 'center',
  },
  continueButton: {
    backgroundColor: Colors.orangeFFD972,
    paddingHorizontal: 30,
    paddingVertical: 10,
    borderRadius: 50,
    marginTop: 30,
  },
  continueButtonText: {
    fontSize: moderateScale(13),
    fontFamily: Fonts.SyneSemiBold,
    color: Colors.textDark,
  },
  historyCard: {
    padding: moderateScale(16),
    marginHorizontal: moderateScale(16),
    marginBottom: moderateScale(50),
    paddingTop: 10,
  },
  historyTitle: {
    fontSize: moderateScale(18),
    fontFamily: Fonts.OutfitSemiBold,
    marginBottom: moderateScale(12),
    textAlign: 'center',
  },
  historyRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: moderateScale(10),
    width: '100%',
    alignSelf: 'center',
    paddingLeft: moderateScale(40),
  },
  SetRightBorder: {
    width: 5,
    height: 16,
    backgroundColor: Colors.yellowFFD000,
    borderRadius: 300,
    position: 'absolute',
    right: 0,
    top: 50,
  },
  historyTime: {
    width: '25%',
    fontSize: moderateScale(12),
    fontFamily: Fonts.SyneSemiBold,
  },
  historyMood: {
    fontSize: moderateScale(13),
    fontFamily: Fonts.SyneSemiBold,
    marginRight: moderateScale(8),
  },
  FlexRowSpace: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  TopPadding: {
    marginTop: 5,
  },
  logButtonAlignRight: {
    backgroundColor: Colors.yellowF6D42E,
    width: moderateScale(56),
    height: moderateScale(33),
    borderRadius: moderateScale(20),
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 10,
  },
  ButtonCenter: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'flex-end',
  },
  inputRowGray: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: moderateScale(14),
    backgroundColor: Colors.inputBgTransparent,
  },
  moodInputContainer: {
    // marginHorizontal: moderateScale(16),
    marginBottom: moderateScale(20),
    padding: moderateScale(12),
    borderRadius: moderateScale(12),
  },
  speakMoodContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 8,
    marginHorizontal: moderateScale(16),
    marginBottom: moderateScale(20),
    padding: moderateScale(12),
    borderRadius: moderateScale(12),
  },
  inputRowGrayNarrow: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: moderateScale(20),
    backgroundColor: Colors.inputBgTransparent,
    width: '80%',
  },
  calendarCard: {
    marginHorizontal: moderateScale(16),
    marginTop: moderateScale(-10),
    borderRadius: moderateScale(14),
  },
  calendarCardLight: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E5E7EB',
    shadowColor: '#94A3B8',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.10,
    shadowRadius: 4,
    elevation: 3,
  },
  calendar: {
    borderRadius: moderateScale(14),
    marginBottom: moderateScale(0),
    backgroundColor: 'transparent',
  },
  historyTitleGray: {
    fontSize: moderateScale(18),
    fontFamily: Fonts.OutfitSemiBold,
    marginBottom: moderateScale(12),
    textAlign: 'center',
    marginTop: 20,
  },
  historyIcon: {
    marginLeft: 8,
  },
});
