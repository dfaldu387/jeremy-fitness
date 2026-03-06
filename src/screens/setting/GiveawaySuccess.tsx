import React, { useEffect, useState } from 'react';
import { View, TouchableOpacity, StyleSheet } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { AppBackClose, AppText, AppView } from '@components/shared';
import { Colors, Fonts, Sizes } from '@styles';
import { moderateScale } from 'react-native-size-matters';

const GiveawaySuccess = () => {
  const navigation = useNavigation<any>();
  const insets = useSafeAreaInsets();
  const [remainingTime, setRemainingTime] = useState(2 * 24 * 60 * 60 + 6 * 60 * 60 + 11 * 60 + 43);

  useEffect(() => {
    const timer = setInterval(() => {
      setRemainingTime(prev => Math.max(prev - 1, 0));
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  const formatTime = (seconds) => {
    const days = Math.floor(seconds / (3600 * 24));
    const hours = Math.floor((seconds % (3600 * 24)) / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    const secs = seconds % 60;
    return { days, hours, minutes, seconds: secs };
  };

  const { days, hours, minutes, seconds } = formatTime(remainingTime);

  const handleBackPress = () => navigation.goBack();
  const handleClosePress = () => navigation.goBack();
  const handleReturnHome = () => navigation.navigate('Home');

  return (
    <AppView style={[styles.container, { paddingTop: insets.top }]}>
      <AppBackClose onPress={handleBackPress} onClose={handleClosePress} />

      <View style={styles.content}>
        <AppText style={styles.titleText}>Giveaways</AppText>
        <AppText style={styles.header}>{'Good Luck,\nDocJ!'}</AppText>
        <AppText style={styles.subHeader}>DRAWING IN</AppText>
        <View style={styles.timerRow}>
          <TimeBlock label="Days" value={days} />
          <TimeBlock label="Hours" value={hours} />
          <TimeBlock label="Minutes" value={minutes} />
          <TimeBlock label="Seconds" value={seconds} />
        </View>
      </View>

      <TouchableOpacity style={styles.button} onPress={() => navigation.navigate('GiveAwayCongrats')}>
        <AppText style={styles.buttonText}>Return to Home</AppText>
      </TouchableOpacity>
    </AppView>
  );
};

const TimeBlock = ({ label, value }) => (
  <View style={styles.timeBlock}>
    <AppText style={styles.timeValue}>{value.toString().padStart(2, '0')}</AppText>
    <AppText style={styles.timeLabel}>{label}</AppText>
  </View>
);

export default GiveawaySuccess;

const styles = StyleSheet.create({
  container: {
    flex: 1
  },
  content: {
    flex: 1,
    alignItems: 'center',
    padding: Sizes.padding1,
  },
  titleText: {
    fontSize: 22,
    fontFamily: Fonts.SyneBold,
    textAlign: 'center',
    marginBottom: Sizes.padding1,
    marginTop: Sizes.padding3
  },
  header: {
    fontFamily: Fonts.SyneBold,
    fontSize: moderateScale(40),
    color: Colors.red1,
    textAlign: 'center',
    marginVertical: Sizes.padding1,
  },
  subHeader: {
    fontFamily: Fonts.SyneBold,
    fontSize: moderateScale(20),
    color: Colors.red1,
    marginBottom: Sizes.padding3,
  },
  timerRow: {
    flexDirection: 'row',
    gap: Sizes.padding1,
    justifyContent: 'center',
    alignItems: 'center',
    width: '100%',
  },
  timeBlock: {
    alignItems: 'center',
    gap: Sizes.base,
    width: '18%',
  },
  timeValue: {
    fontSize: moderateScale(30),
    fontFamily: Fonts.SyneBold,
    color: Colors.white,
  },
  timeLabel: {
    fontSize: moderateScale(12),
    fontFamily: Fonts.OutfitBold,
  },
  button: {
    backgroundColor: Colors.red1,
    paddingVertical: moderateScale(14),
    borderRadius: 10,
    marginHorizontal: Sizes.padding1,
    marginBottom: Sizes.large2,
  },
  buttonText: {
    fontFamily: Fonts.OutfitBold,
    color: Colors.white,
    fontSize: moderateScale(17),
    textAlign: 'center',
  },
});
