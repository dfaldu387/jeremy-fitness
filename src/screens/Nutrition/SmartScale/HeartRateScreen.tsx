import React, { useState, useEffect, useRef } from 'react';
import {
  StyleSheet,
  View,
  Image,
  ScrollView,
  TouchableOpacity,
  Animated,
  FlatList,
  Modal,
} from 'react-native';
import { AppButton, AppText, AppView } from '@components/shared';
import { moderateScale } from 'react-native-size-matters';
import { Calendar } from 'react-native-calendars';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { BlurView } from '@react-native-community/blur';
import { Colors, Fonts } from '@styles';
import { useTheme } from '@context/ThemeContext';
import images from '@images/index';
import { ArrowDown, ArrowLeft, ArrowRight, ArrowUp } from '@svgs/index';


export default function HeartRateScreen() {
  const { theme } = useTheme();
  const insets = useSafeAreaInsets();
  const calendarRef = useRef(null);

  const [step, setStep] = useState(0);
  const [expandedItem, setExpandedItem] = useState<number | null>(null);
  const [calendarVisible, setCalendarVisible] = useState(false);
  const [selectedDate, setSelectedDate] = useState('');
  const [currentMonth, setCurrentMonth] = useState('');
  const progress = useRef(new Animated.Value(0)).current;

  const heartRateData = [
    { id: 1, bpm: 57, date: '14:10 Nov 3, 2025' },
    { id: 2, bpm: 59, date: '10:10 Nov 1, 2025' },
    { id: 3, bpm: 62, date: '09:10 April 3, 2025' },
  ];

  const daysWithMeasurement = [
    '2025-04-29',
    '2025-05-05',
    '2025-11-05',
    '2025-11-02',
  ];

  const HeartRateItem = ({ item, expanded, onPress, theme }) => {
    return (
      <View
        style={[styles.listItem, { backgroundColor: theme.appBackground5 }]}
      >
        <TouchableOpacity
          style={styles.listItemHeader}
          onPress={onPress}
          activeOpacity={0.7}>
          <View style={styles.listLeft}>
            <Image source={images.Heart} style={styles.listHeartIcon} />
            <AppText style={styles.listBpmText}>{item.bpm} BPM</AppText>
          </View>

          <View style={styles.listRight}>
            <AppText style={styles.listDateText}>{item.date}</AppText>
            {expanded ? <ArrowUp /> : <ArrowDown />}
          </View>
        </TouchableOpacity>

        {expanded && (
          <View style={styles.expandedContainer}>
            <AppText style={[styles.sectionTitle, { color: theme.level5 }]}>
              Heart Rate
            </AppText>

            <View style={styles.rangeLabelsRow}>
              <AppText style={styles.rangeText}>40</AppText>
              <AppText style={styles.rangeText}>60</AppText>
              <AppText style={styles.rangeText}>100</AppText>
              <AppText style={styles.rangeText}>160</AppText>
            </View>

            <View style={styles.colorBarContainer}>
              {[Colors.blue3077F1, Colors.blue2BD2F3, Colors.tertiary10, Colors.orangeF9AB4C, Colors.danger8].map(
                (color, index) => (
                  <View
                    key={index}
                    style={[styles.colorSegment, { backgroundColor: color }]}
                  />
                ),
              )}
              <View
                style={[
                  styles.marker,
                  styles.heartRateMarker,
                  {
                    borderColor: Colors.blue2BD2F3,
                  },
                ]}
              />
            </View>

            <View style={styles.labelsRow}>
              {['Insufficient', 'Low', 'Standard', 'High', 'Too High'].map(
                (label, i) => (
                  <AppText key={i} style={styles.categoryLabel}>
                    {label}
                  </AppText>
                ),
              )}
            </View>

            <AppText style={[styles.descText, { color: theme.text }]}>
              The average heart rate for healthy adults is 60–100 bpm. Most
              people fall within the 60–80 range. Women’s heart rates are
              generally higher.
            </AppText>

            <View style={styles.cardiacIndexSection}>
              <View style={styles.cardiacHeaderRow}>
                <Image source={images.heartSmall} style={styles.cardiacIcon} />
                <AppText style={styles.cardiacValueText}>2.0 L/min/m²</AppText>
              </View>
              <AppText style={[styles.sectionTitle, { color: theme.level5 }]}>
                Cardiac Index
              </AppText>
              <View style={styles.cardiacLabelsRow}>
                <AppText style={styles.rangeText}>2.5</AppText>
                <AppText style={styles.rangeText}>4.2</AppText>
              </View>

              <View style={styles.colorBarContainer}>
                {[Colors.blue2BD2F3, Colors.tertiary10, Colors.danger8].map((color, index) => (
                  <View
                    key={index}
                    style={[styles.colorSegment, { backgroundColor: color }]}
                  />
                ))}

                <View
                  style={[
                    styles.marker,
                    styles.cardiacMarker,
                    {
                      borderColor: Colors.blue2BD2F3,
                    },
                  ]}
                />
              </View>

              <View style={styles.labelsRow}>
                {['Low', 'Standard', 'High'].map((label, i) => (
                  <AppText key={i} style={styles.categoryLabel}>
                    {label}
                  </AppText>
                ))}
              </View>

              <AppText style={[styles.descText, { color: theme.text }]}>
                Evaluation of cardiac function (blood flow rate) status. Unit:
                L/min/m².
              </AppText>
            </View>
          </View>
        )}
      </View>
    );
  };

  useEffect(() => {
    if (step === 2 || step === 3) {
      Animated.timing(progress, {
        toValue: (step - 1) / 2,
        duration: 500,
        useNativeDriver: false,
      }).start();

      if (step < 3) {
        const timer = setTimeout(() => setStep(step + 1), 1000);
        return () => clearTimeout(timer);
      }
    }
  }, [step]);

  if (step === 0) {
    return (
      <AppView
        style={[
          styles.container,
          { backgroundColor: theme.homeBg, paddingTop: insets.top },
        ]}>
        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={[
            styles.scrollContent,
            { paddingBottom: insets.bottom + moderateScale(100) },
          ]}>
          <View style={styles.bodyImageContainer}>
            <Image source={images.Heart} style={styles.bodyImage} />
          </View>

          <AppText style={styles.weightText}>
            <AppText style={styles.numberText}>57</AppText>
            <AppText style={styles.unitText}> BPM</AppText>
          </AppText>

          <AppText style={styles.dateText}>14:10 May 3, 2025</AppText>

          <TouchableOpacity
            style={[
              styles.moreDataButton,
              { backgroundColor: theme.appBackground5 },
            ]}
            activeOpacity={0.8}
            onPress={() => setCalendarVisible(true)} >
            <AppText style={styles.moreDataText}>More Data</AppText>
            <ArrowDown />
          </TouchableOpacity>

          <FlatList
            data={heartRateData}
            keyExtractor={item => item.id.toString()}
            renderItem={({ item }) => (
              <HeartRateItem
                item={item}
                expanded={expandedItem === item.id}
                onPress={() =>
                  setExpandedItem(expandedItem === item.id ? null : item.id)
                }
                theme={theme}
              />
            )}
            scrollEnabled={false}
            contentContainerStyle={styles.flatListContent}
          />

          <AppButton
            title="New Heart Rate Measurement"
            onPress={() => setStep(1)}
            bgColor={Colors.red1}
            textColor={Colors.white}
            textStyle={styles.buttonTextStyle}
            style={styles.newMeasurementButton}
          />
        </ScrollView>
        <Modal
          animationType="fade"
          transparent
          visible={calendarVisible}
          onRequestClose={() => setCalendarVisible(false)}>
          <View style={styles.absoluteFill}>
            <BlurView
              style={styles.absoluteFill}
              blurType="light"
              blurAmount={10}
              reducedTransparencyFallbackColor="white"
            />
          </View>

          <View style={styles.modalOverlay}>
            <View style={styles.modalHeaderOutside}>
              <AppText style={styles.modalTitle}>More Data</AppText>
              <TouchableOpacity
                style={styles.closeIconWrapper}
                onPress={() => setCalendarVisible(false)}>
                <AppText style={styles.closeButtonText}>
                  ✕
                </AppText>
              </TouchableOpacity>
            </View>

            <View
              style={[
                styles.modalContainer,
                { backgroundColor: Colors.black22 },
              ]}>
              <Calendar
                markingType="custom"
                theme={{
                  calendarBackground: Colors.black22,
                  dayTextColor: theme.text,
                  monthTextColor: theme.text,
                  textMonthFontFamily: Fonts.OutfitSemiBold,
                  textMonthFontSize: moderateScale(14),
                  arrowColor: Colors.red1,
                }}
                onDayPress={day => setSelectedDate(day.dateString)}
                renderArrow={direction => (
                  <View style={styles.arrowWrapper}>
                    {direction === 'left' ? (
                      <ArrowLeft width={20} height={20} fill={Colors.red1} />
                    ) : (
                      <ArrowRight width={20} height={20} fill={Colors.red1} />
                    )}
                  </View>
                )}
                onPressArrowLeft={subtractMonth => subtractMonth()}
                onPressArrowRight={addMonth => addMonth()}
                markedDates={{
                  ...daysWithMeasurement.reduce((acc, d) => {
                    acc[d] = {
                      customStyles: {
                        container: {
                          borderWidth: 1.5,
                          borderColor: Colors.white,
                          borderRadius: 50,
                        },
                        text: {
                          color: theme.text,
                        },
                      },
                    };
                    return acc;
                  }, {}),

                  [selectedDate]: {
                    selected: true,
                    customStyles: {
                      container: {
                        backgroundColor: Colors.disabledGray,
                        borderRadius: 50,
                      },
                      text: {
                        color: Colors.white,
                      },
                    },
                  },

                  [new Date().toISOString().split('T')[0]]: {
                    customStyles: {
                      container: {
                        borderWidth: 1.5,
                        borderColor: Colors.red1,
                        borderRadius: 50,
                      },
                      text: {
                        color: theme.text,
                      },
                    },
                  },
                }}
                style={styles.calendarStyle}
              />

              <View
                style={[
                  styles.detailCard,
                  { backgroundColor: theme.appBackground5 },
                ]}
              >
                <AppText style={[styles.detailDate, { color: theme.text }]}>
                  {selectedDate
                    ? new Date(selectedDate).toLocaleDateString('en-US', {
                      month: 'long',
                      day: 'numeric',
                      year: 'numeric',
                    })
                    : 'Select a date'}
                </AppText>

                {selectedDate === '2025-11-02' ? (
                  <>
                    <AppText
                      style={[styles.timeText, { color: theme.text }]}
                    >
                      14:25
                    </AppText>
                    <View style={styles.measureRow}>
                      <AppText
                        style={[styles.measureValue, { color: theme.text }]}
                      >
                        62 BPM
                      </AppText>
                      <AppText
                        style={[styles.measureValue, { color: theme.text }]}
                      >
                        2.2 L/min/m²
                      </AppText>
                    </View>
                    <View style={styles.measureRow}>
                      <AppText style={styles.measureLabel}>Heart Rate</AppText>
                      <AppText style={styles.measureLabel}>
                        Cardiac Index
                      </AppText>
                    </View>
                  </>
                ) : (
                  <AppText
                    style={[styles.noMeasureText, { color: theme.text }]}
                  >
                    No Measurement
                  </AppText>
                )}
              </View>
            </View>
          </View>
        </Modal>
      </AppView>
    );
  }

  if (step === 1) {
    return (
      <AppView
        style={[
          styles.container,
          { backgroundColor: theme.homeBg, paddingTop: insets.top },
        ]}>
        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={[
            styles.instructionScrollContent,
            { paddingBottom: insets.bottom + moderateScale(50) },
          ]}>
          <Image source={images.Phone} style={styles.phoneImage} />

          <AppText style={[styles.instructionText, { color: theme.text }]}>
            1. Place your finger on the main camera lens.
          </AppText>
          <AppText style={[styles.instructionText, { color: theme.text }]}>
            2. Cover the camera area with the other hand.
          </AppText>

          <TouchableOpacity
            style={[
              styles.roundIcon,
              { backgroundColor: theme.appBackground5 },
            ]}
            onPress={() => setStep(2)}
            activeOpacity={0.7}>
          </TouchableOpacity>

          <AppText style={[styles.warningText, { color: theme.text }]}>
            Make sure your finger is on the correct camera lens. The above
            circle should be covered. Do not touch the flash. It can be hot.
          </AppText>
        </ScrollView>
      </AppView>
    );
  }

  const isComplete = step === 3;
  return (
    <AppView
      style={[
        styles.container,
        { backgroundColor: theme.homeBg, paddingTop: insets.top },
      ]}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={[
          styles.instructionScrollContent,
          { paddingBottom: insets.bottom + moderateScale(50) },
        ]}>
        <Image source={images.Heart} style={styles.heartImage} />
        {isComplete ? (
          <>
            <AppText style={styles.weightText}>
              <AppText style={styles.numberText}>59</AppText>
              <AppText style={styles.unitText}> BPM</AppText>
            </AppText>
            <AppText style={[styles.measureDesc, { color: theme.text }]}>
              3:10 May 6, 2025
            </AppText>
          </>
        ) : (
          <AppText style={[styles.measureDesc, { color: theme.text }]}>
            --BPM
          </AppText>
        )}
        <View style={styles.progressBarBackground}>
          <Animated.View
            style={[
              styles.progressBarFill,
              {
                width: progress.interpolate({
                  inputRange: [0, 1],
                  outputRange: ['0%', '100%'],
                }),
              },
            ]}
          />
        </View>

        <AppText style={[styles.measureTitle, { color: theme.text }]}>
          {isComplete ? 'Measurement Complete!' : 'Measuring Pulse'}
        </AppText>

        {!isComplete && (
          <AppText style={[styles.measureDesc, { color: theme.text }]}>
            Please hold still during to ensure an accurate measurement.
          </AppText>
        )}

        {isComplete && (
          <AppButton
            title="Return to Heart Rate Home"
            onPress={() => {
              setStep(0);
              progress.setValue(0);
            }}
            bgColor={Colors.red1}
            textColor={Colors.white}
            textStyle={styles.buttonTextStyle}
            style={styles.returnButton}
          />
        )}
      </ScrollView>
    </AppView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  bodyImageContainer: {
    width: 240,
    height: 200,
    borderRadius: moderateScale(22),
    borderWidth: 0.5,
    overflow: 'hidden',
    alignItems: 'center',
    alignSelf: 'center',
  },
  bodyImage: {
    width: 220,
    height: 144,
    resizeMode: 'stretch',
    borderRadius: moderateScale(22),
  },
  phoneImage: {
    width: 220,
    height: 220,
    resizeMode: 'contain',
    marginTop: moderateScale(30),
  },
  dateText: {
    fontSize: moderateScale(11),
    fontFamily: Fonts.SyneBold,
    marginTop: moderateScale(8),
    textAlign: 'center',
  },
  weightText: { textAlign: 'center' },
  numberText: {
    fontSize: moderateScale(36),
    fontFamily: Fonts.SyneBold,
  },
  unitText: {
    fontSize: moderateScale(18),
    fontFamily: Fonts.SyneBold,
  },
  moreDataButton: {
    alignSelf: 'center',
    marginTop: moderateScale(20),
    paddingVertical: moderateScale(12),
    borderRadius: moderateScale(10),
    width: '90%',
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: moderateScale(10),
    alignItems: 'center',
  },
  moreDataText: {
    fontSize: moderateScale(14),
    fontFamily: Fonts.OutfitSemiBold,
  },
  instructionText: {
    fontSize: moderateScale(14),
    fontFamily: Fonts.OutfitBold,
    marginTop: moderateScale(10),
  },
  roundIcon: {
    width: moderateScale(48),
    height: moderateScale(48),
    borderRadius: moderateScale(48),
    marginTop: moderateScale(100),
    justifyContent: 'center',
    alignItems: 'center',
  },
  roundInner: {
    width: moderateScale(48),
    height: moderateScale(48),
    borderRadius: moderateScale(24),
  },
  warningText: {
    fontSize: moderateScale(10),
    fontFamily: Fonts.OutfitRegular,
    textAlign: 'center',
    marginTop: moderateScale(20),
    paddingHorizontal: moderateScale(30),
  },
  heartImage: {
    width: 220,
    height: 220,
    resizeMode: 'contain',
    marginTop: moderateScale(40),
  },
  progressBarBackground: {
    height: moderateScale(10),
    width: '80%',
    backgroundColor: Colors.white7,
    borderRadius: moderateScale(10),
    alignSelf: 'center',
    marginTop: moderateScale(20),
    overflow: 'hidden',
  },
  progressBarFill: {
    height: '100%',
    backgroundColor: Colors.red1,
    borderRadius: moderateScale(10),
  },
  measureTitle: {
    fontSize: moderateScale(20),
    fontFamily: Fonts.SyneBold,
    textAlign: 'center',
    marginTop: moderateScale(20),
  },
  measureDesc: {
    fontSize: moderateScale(12),
    fontFamily: Fonts.OutfitRegular,
    textAlign: 'center',
    marginTop: moderateScale(10),
    paddingHorizontal: moderateScale(30),
  },
  bottomButtons: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: 'transparent',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: moderateScale(10),
  },
  listItem: {
    borderRadius: moderateScale(12),
    marginHorizontal: moderateScale(10),
    marginBottom: moderateScale(10),
    paddingVertical: moderateScale(10),
    paddingHorizontal: moderateScale(10),
    width: '90%',
    alignSelf: 'center',
  },
  listItemHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  listLeft: { flexDirection: 'row', alignItems: 'center' },
  listHeartIcon: { width: 28, height: 28, resizeMode: 'contain' },
  listBpmText: {
    fontSize: moderateScale(14),
    fontFamily: Fonts.OutfitBold,
    marginLeft: moderateScale(6),
  },
  listRight: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  listDateText: {
    fontSize: moderateScale(10),
    fontFamily: Fonts.OutfitRegular,
  },
  expandedContainer: { marginTop: moderateScale(10) },
  sectionTitle: {
    fontSize: moderateScale(16),
    fontFamily: Fonts.OutfitBold,
    marginTop: moderateScale(8),
  },
  rangeLabelsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: moderateScale(60),
  },
  rangeText: {
    fontSize: moderateScale(10),
    fontFamily: Fonts.OutfitRegular,
  },
  colorBarContainer: {
    flexDirection: 'row',
    width: '100%',
    height: moderateScale(8),
    borderRadius: moderateScale(8),
    overflow: 'visible',
    marginTop: moderateScale(4),
    position: 'relative',
  },
  colorSegment: { flex: 1 },
  marker: {
    position: 'absolute',
    width: 20,
    height: 20,
    borderRadius: 10,
    borderWidth: 2,
    backgroundColor: Colors.white,
    zIndex: 10,
  },
  cardiacHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: moderateScale(6),
    marginBottom: moderateScale(4),
  },
  cardiacIcon: {
    width: 20,
    height: 20,
    resizeMode: 'contain',
    marginRight: moderateScale(6),
  },
  cardiacValueText: {
    fontSize: moderateScale(16),
    fontFamily: Fonts.OutfitSemiBold,
  },

  cardiacLabelsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: moderateScale(100),
    marginBottom: moderateScale(2),
  },
  labelsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: moderateScale(6),
  },
  categoryLabel: {
    fontSize: moderateScale(10),
    fontFamily: Fonts.OutfitRegular,
    textAlign: 'center',
    flex: 1,
  },
  descText: {
    fontSize: moderateScale(10),
    fontFamily: Fonts.OutfitLight,
    marginTop: moderateScale(8),
    width: '93.5%',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: Colors.black20,
    justifyContent: 'center',
    alignItems: 'center',
  },
  absoluteFill: {
    ...StyleSheet.absoluteFillObject,
  },
  modalContainer: {
    width: '90%',
    borderRadius: moderateScale(14),
    padding: moderateScale(10),
  },
  closeIconWrapper: {
    backgroundColor: Colors.black21,
    borderRadius: 10,
    width: moderateScale(34),
    height: moderateScale(34),
    alignItems: 'center',
    justifyContent: 'center',
  },
  modalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    width: '100%',
    marginBottom: moderateScale(12),
    paddingHorizontal: moderateScale(4),
  },
  modalTitle: {
    fontSize: moderateScale(18),
    fontFamily: Fonts.SyneBold,
    color: Colors.white,
  },
  monthNav: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    marginVertical: moderateScale(10),
    marginHorizontal: moderateScale(10),
  },
  monthTitle: {
    fontSize: moderateScale(14),
    fontFamily: Fonts.OutfitSemiBold,
    paddingHorizontal: moderateScale(10),
  },
  detailCard: {
    marginTop: moderateScale(10),
    borderRadius: moderateScale(10),
    padding: moderateScale(10),
    alignItems: 'center',
  },
  detailDate: {
    fontSize: moderateScale(13),
    fontFamily: Fonts.OutfitSemiBold,
    marginBottom: moderateScale(8),
  },
  measureRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    width: '90%',
  },
  measureValue: {
    fontSize: moderateScale(14),
    fontFamily: Fonts.OutfitSemiBold,
  },
  measureLabel: {
    fontSize: moderateScale(10),
    fontFamily: Fonts.OutfitRegular,
    color: Colors.gray5,
  },
  noMeasureText: {
    fontSize: moderateScale(12),
    fontFamily: Fonts.OutfitRegular,
  },
  modalHeaderOutside: {
    position: 'absolute',
    top: moderateScale(150),
    width: '85%',
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    zIndex: 10,
  },
  arrowWrapper: {
    borderRadius: 8,
    padding: 6,
    justifyContent: 'center',
    alignItems: 'center',
    marginHorizontal: 6,
  },
  scrollContent: {
  },
  flatListContent: {
    marginTop: moderateScale(10),
  },
  buttonTextStyle: {
    fontSize: moderateScale(16),
    fontFamily: Fonts.OutfitSemiBold,
  },
  newMeasurementButton: {
    marginTop: moderateScale(10),
    alignSelf: 'center',
    width: '90%',
  },
  closeButtonText: {
    color: Colors.red1,
    fontSize: moderateScale(14),
  },
  calendarStyle: {
    borderRadius: moderateScale(10),
    marginHorizontal: moderateScale(10),
  },
  timeText: {
  },
  instructionScrollContent: {
    alignItems: 'center',
  },
  returnButton: {
    marginTop: moderateScale(100),
    alignSelf: 'center',
    width: '90%',
  },
  cardiacIndexSection: {
    marginTop: moderateScale(20),
  },
  heartRateMarker: {
    left: `${(2.0 / 5.5) * 100}%`,
    transform: [{ translateX: -10 }, { translateY: -5 }],
  },
  cardiacMarker: {
    left: `${(2.0 / 7) * 100}%`,
    transform: [{ translateX: -10 }, { translateY: -5 }],
  },
});
