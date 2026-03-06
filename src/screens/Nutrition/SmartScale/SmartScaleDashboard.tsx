import React from 'react';
import {
  SafeAreaView,
  StyleSheet,
  View,
  ScrollView,
  TouchableOpacity,
} from 'react-native';
import { CommonHeaderNewsContents } from '@components/custom';
import { AppText, AppView } from '@components/shared';
import { useTheme } from '@context/ThemeContext';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { moderateScale } from 'react-native-size-matters';
import { useNavigation } from '@react-navigation/native';
import { Colors, Fonts } from '@styles';
import { Chart, Report, WeightScale } from '@svgs/index';
import { COMMON_STRINGS } from '@constants/strings';

const DashboardCard = ({ Icon, label, color, theme, marginStyle }) => (
  <View
    style={[
      styles.card,
      { backgroundColor: theme.appBackground5 },
      marginStyle,
    ]}>
    <Icon fill={color} width={24} height={24} style={styles.icon} />
    <AppText style={styles.cardLabel}>{label}</AppText>
  </View>
);

const ValueCard = ({ label, value, unit, theme, marginStyle }) => (
  <View
    style={[
      styles.card,
      { backgroundColor: theme.appBackground5 },
      marginStyle,
    ]}
  >
    <View style={styles.valueContainer}>
      <AppText style={[styles.valueNumber, { color: theme.text }]}>
        {value}
      </AppText>
      {unit ? (
        <AppText style={[styles.valueUnit, { color: theme.text }]}>
          {unit}
        </AppText>
      ) : null}
    </View>
    <AppText
      style={[
        styles.cardLabel,
        {
          color: theme.text,
          fontFamily: Fonts.OutfitBold,
          fontSize: moderateScale(16),
        },
      ]}
    >
      {label}
    </AppText>
  </View>
);

export default function SmartScaleDashboard() {
  const { theme } = useTheme();
  const insets = useSafeAreaInsets();
  const navigation = useNavigation<any>();

  const handleNavigateToDetails = () => {
    navigation.navigate('DetailsScreen');
  };

  const handleNavigateToWeightControl = () => {
    navigation.navigate('WeightControlScreen');
  };

  const iconCards = [
    { Icon: WeightScale, label: 'Measure' },
    { Icon: Chart, label: 'Charts' },
    { Icon: Report, label: 'Reports' },
  ];

  const valueCards = [
    { label: 'Weight', value: '0.8', unit: 'lb' },
    { label: 'Fat', value: '0.0', unit: '%' },
    { label: 'BMI', value: '0.1', unit: '' },
  ];

  const details = [
    { label: 'Weight', value: '187.0', unit: 'lb' },
    { label: 'BMI', value: '24.8', unit: '' },
    { label: 'Body Fat', value: '15', unit: '%' },
  ];

  const weightControlDetails = [
    { label: 'Recommended Weight', value: '187.0', unit: 'lb' },
    { label: 'Weight Control', value: '187.0', unit: 'lb' },
    { label: 'Fat', value: '187.0', unit: 'lb' },
    { label: 'Muscle Control', value: '187.0', unit: 'lb' },
  ];

  return (
    <AppView
      style={[
        styles.container,
        { backgroundColor: theme.homeBg, paddingTop: insets.top },
      ]}
    >
      <SafeAreaView
        style={[styles.container, { backgroundColor: theme.appBackground1 }]}
      >
        <CommonHeaderNewsContents type="smartScale" />

        <AppText style={styles.title}>Smart Scale Dashboard</AppText>
        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={[
            styles.scrollContent,
            { paddingBottom: insets.bottom + 120 },
          ]}>
          <AppText style={[styles.addDeviceText, { color: Colors.red1 }]}>
            Add Device
          </AppText>

          <View style={[styles.infoBox, { backgroundColor: theme.appBackground5 }]}>
            <View
              style={[
                styles.progressBar,
                { backgroundColor: theme.appBackground4 },
              ]}
            />
            <View style={styles.initialTargetRow}>
              <AppText>{COMMON_STRINGS.INITIAL_TARGET}</AppText>
              <AppText>{COMMON_STRINGS.TARGET}</AppText>
            </View>
          </View>

          <View style={styles.cardRow}>
            {iconCards.map(({ Icon, label }, index) => (
              <DashboardCard
                key={label}
                Icon={Icon}
                label={label}
                color={Colors.red1}
                theme={theme}
                marginStyle={getCardMargin(index, iconCards.length)}
              />
            ))}
          </View>

          <AppText style={[styles.compareText, { color: theme.text }]}>
            Comparison 08:25 Jun 21, 2024
          </AppText>

          <View style={styles.cardRow}>
            {valueCards.map(({ label, value, unit }, index) => (
              <ValueCard
                key={label}
                label={label}
                value={value}
                unit={unit}
                theme={theme}
                marginStyle={getCardMargin(index, valueCards.length)}
              />
            ))}
          </View>

          <View style={styles.sectionHeader}>
            <AppText
              style={[
                styles.detailsText,
                { color: theme.text, fontSize: moderateScale(20) },
              ]}>
              Details
            </AppText>
            <TouchableOpacity onPress={handleNavigateToDetails}>
              <AppText style={[styles.detailsText, { color: Colors.red1 }]}>
                More Data
              </AppText>
            </TouchableOpacity>
          </View>

          {details.map(({ label, value, unit }) => (
            <View
              key={label}
              style={[
                styles.listItemView,
                { backgroundColor: theme.appBackground5 },
              ]}>
              <AppText style={[styles.listItemText, { color: theme.text }]}>
                {label}
              </AppText>

              <View style={styles.valueContainer}>
                <AppText style={[styles.valueNumber, { color: theme.text }]}>
                  {value}
                </AppText>
                {unit ? (
                  <AppText style={[styles.valueUnit, { color: theme.text }]}>
                    {unit}
                  </AppText>
                ) : null}
              </View>
            </View>
          ))}
          <View>
            <AppText style={[styles.descriptionText, { color: theme.text }]}>
              Lorem ipsum dolor sit amet, consectetur adipiscing elit, sed do
              eiusmod tempor incididunt ut labore et dolore magna aliqua. Ut
              enim ad minim veniam, quis nostrud exercitation ullamco laboris
              nisi ut aliquip ex ea commodo consequat.
            </AppText>
          </View>
          <View style={styles.sectionHeader}>
            <AppText
              style={[
                styles.detailsText,
                { color: theme.text, fontSize: moderateScale(20) },
              ]}>
              Weight Control
            </AppText>
            <TouchableOpacity onPress={handleNavigateToWeightControl}>
              <AppText style={[styles.detailsText, { color: Colors.red1 }]}>
                More Data
              </AppText>
            </TouchableOpacity>
          </View>
          {weightControlDetails.map(({ label, value, unit }) => (
            <View
              key={label}
              style={[
                styles.listItemView,
                styles.weightControlItem,
                { backgroundColor: theme.appBackground5 },
              ]}>
              <AppText style={[styles.listItemText, { color: theme.text }]}>
                {label}
              </AppText>

              <View style={styles.valueContainer}>
                <AppText
                  style={[
                    styles.valueNumberSmall,
                    { color: theme.text },
                  ]}>
                  {value}
                </AppText>
                {unit ? (
                  <AppText style={[styles.valueUnitSmall, { color: theme.text }]}>
                    {unit}
                  </AppText>
                ) : null}
              </View>
            </View>
          ))}
        </ScrollView>
      </SafeAreaView>
    </AppView>
  );
}

const getCardMargin = (index, length) => {
  if (index === 0) return { marginRight: moderateScale(10) };
  if (index === length - 1) return { marginLeft: moderateScale(10) };
  return { marginHorizontal: moderateScale(10) };
};

const styles = StyleSheet.create({
  container: { flex: 1 },
  title: {
    fontSize: moderateScale(16),
    fontFamily: Fonts.DrukWideBold,
    textAlign: 'center',
    marginVertical: moderateScale(20),
  },
  cardLabel: {
    fontFamily: Fonts.OutfitSemiBold,
    fontSize: moderateScale(14),
  },
  addDeviceText: {
    fontFamily: Fonts.OutfitSemiBold,
    fontSize: moderateScale(16),
    textAlign: 'right',
    marginHorizontal: moderateScale(20),
  },
  infoBox: {
    marginTop: moderateScale(6),
    marginHorizontal: moderateScale(20),
    padding: moderateScale(15),
    borderRadius: moderateScale(14),
    justifyContent: 'space-between',
  },
  cardRow: {
    marginTop: moderateScale(20),
    marginHorizontal: moderateScale(10),
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  card: {
    flex: 1,
    padding: moderateScale(14),
    borderRadius: moderateScale(14),
    alignItems: 'center',
  },
  icon: { marginBottom: moderateScale(20) },
  valueContainer: {
    flexDirection: 'row',
    alignItems: 'flex-end',
  },
  valueNumber: {
    fontSize: moderateScale(36),
    fontFamily: Fonts.OutfitBold,
    lineHeight: moderateScale(40),
    marginBottom: moderateScale(12),
  },
  valueUnitSmall: {
    fontSize: moderateScale(16),
    fontFamily: Fonts.OutfitSemiBold,
    marginLeft: moderateScale(4),
  },
  valueNumberSmall: {
    fontSize: moderateScale(16),
    fontFamily: Fonts.OutfitBold,
  },
  valueUnit: {
    fontSize: moderateScale(16),
    fontFamily: Fonts.OutfitSemiBold,
    marginBottom: moderateScale(12),
  },
  compareText: {
    fontSize: moderateScale(16),
    textAlign: 'center',
    marginTop: moderateScale(16),
    fontFamily: Fonts.SyneBold,
  },
  detailsText: {
    fontFamily: Fonts.OutfitSemiBold,
    fontSize: moderateScale(16),
  },
  listItemText: {
    fontSize: moderateScale(16),
    fontFamily: Fonts.OutfitSemiBold,
  },
  listItemView: {
    paddingVertical: moderateScale(10),
    paddingHorizontal: moderateScale(18),
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginHorizontal: moderateScale(10),
    marginBottom: moderateScale(10),
    borderRadius: moderateScale(20),
  },
  descriptionText: {
    fontSize: moderateScale(14),
    fontFamily: Fonts.OutfitRegular,
    marginHorizontal: moderateScale(20),
    marginTop: moderateScale(4),
  },
  scrollContent: {
  },
  progressBar: {
    width: '100%',
    height: moderateScale(10),
    borderRadius: moderateScale(15),
  },
  initialTargetRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: moderateScale(10),
  },
  sectionHeader: {
    marginBottom: moderateScale(2),
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginHorizontal: moderateScale(20),
    marginTop: moderateScale(30),
    alignItems: 'center',
  },
  weightControlItem: {
    paddingVertical: moderateScale(15),
  },
});
