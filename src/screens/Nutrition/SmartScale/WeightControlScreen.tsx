import React from 'react';
import {
  SafeAreaView,
  StyleSheet,
  TouchableOpacity,
  View,
  FlatList,
  ScrollView,
  Image,
} from 'react-native';
import { useTheme } from '@context/ThemeContext';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { moderateScale } from 'react-native-size-matters';
import { useNavigation } from '@react-navigation/native';
import { Colors, Fonts } from '@styles';
import { AppText, AppView } from '@components/shared';
import { CommonHeaderNewsContents } from '@components/custom';
import images from '@images/index';

export default function WeightControlScreen() {
  const { theme } = useTheme();
  const insets = useSafeAreaInsets();
  const navigation = useNavigation<any>();

  const weightControlData = [
    { id: '1', label: 'Skeletal Muscle', value: '187.0 lb' },
    { id: '2', label: 'Bone Mass', value: '24.8' },
    { id: '3', label: 'Protein Mass', value: '15.7 %' },
    { id: '4', label: 'Protein', value: '29.3 lb' },
    { id: '5', label: 'Water Weight', value: '157.6 lb' },
    { id: '6', label: 'Body Water', value: '147.0 lb' },
    { id: '7', label: 'Subcutaneous Fat', value: '78.7 %' },
    { id: '8', label: 'Visceral Fat', value: '12.0 %' },
    { id: '9', label: 'BMR', value: '4' },
    { id: '10', label: 'Body Age', value: '32' },
    { id: '11', label: 'WHR', value: '0.85' },
    { id: '12', label: 'Ideal Body Weight', value: '166.0 lb' },
    { id: '13', label: 'Obesity Level', value: 'Standard' },
    { id: '14', label: 'Body Type', value: 'Fit' },
  ];

  const renderItem = ({ item }) => (
    <View style={[styles.listItemView, { backgroundColor: theme.appBackground5 }]}>
      <AppText style={[styles.listItemText, { color: theme.text }]}>
        {item.label}
      </AppText>
      <AppText style={[styles.valueNumber, { color: theme.text }]}>
        {item.value}
      </AppText>
    </View>
  );

  return (
    <AppView
      style={[styles.container, { backgroundColor: theme.homeBg, paddingTop: insets.top }]}>
      <SafeAreaView style={[styles.container, { backgroundColor: theme.appBackground1 }]}>
        <CommonHeaderNewsContents type="smartScale" />
        <AppText style={styles.title}>Smart Scale Dashboard</AppText>
        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={[
            styles.scrollContent,
            { paddingBottom: insets.bottom + moderateScale(120) },
          ]}>
          <View style={styles.headerRow}>
            <AppText
              style={[
                styles.detailsText,
                { color: theme.text, fontSize: moderateScale(20) },
              ]}>
              Weight Control
            </AppText>
            <TouchableOpacity onPress={() => navigation.goBack()}>
              <AppText style={[styles.detailsText, { color: Colors.red1 }]}>
                Collapse Data
              </AppText>
            </TouchableOpacity>
          </View>

          <FlatList
            data={weightControlData}
            keyExtractor={item => item.id}
            renderItem={renderItem}
            scrollEnabled={false}
            contentContainerStyle={styles.flatListContent}
          />

          <View style={styles.sectionsContainer}>
            <AppText style={[styles.sectionTitle, { color: theme.text }]}>
              Limb Data
            </AppText>
            <AppText style={styles.descriptionText}>
              Segmental body fat analysis is an infrared value
            </AppText>

            <AppText
              style={[
                styles.sectionTitle,
                styles.sectionTitleSpacing,
                { color: theme.text },
              ]}
            >
              Segmental Fat Analysis
            </AppText>
            <AppText style={styles.descriptionText}>
              Standard Range: 80% - 160%
            </AppText>
            <View style={styles.bodyImageContainer}>
              <Image source={images.bodyImage} style={styles.bodyImage} />
            </View>
            <AppText style={[styles.sectionTitle, styles.sectionTitleSpacing, { color: theme.text }]}>
              Muscle Balance
            </AppText>
            <AppText style={styles.descriptionText}>
              Standard Range: Left and Right upper limbs
              (80% - 115%) Trunk, left and right lower limbs (90%-110%)
            </AppText>
            <View style={styles.bodyImageContainer}>
              <Image source={images.bodyImage} style={styles.bodyImage} />
            </View>
          </View>
        </ScrollView>
      </SafeAreaView>
    </AppView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  title: {
    fontSize: moderateScale(16),
    fontFamily: Fonts.DrukWideBold,
    textAlign: 'center',
    marginVertical: moderateScale(20),
  },
  detailsText: {
    fontFamily: Fonts.OutfitSemiBold,
    fontSize: moderateScale(16),
  },
  listItemView: {
    paddingVertical: moderateScale(20),
    paddingHorizontal: moderateScale(18),
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginHorizontal: moderateScale(10),
    marginBottom: moderateScale(10),
    borderRadius: moderateScale(20),
  },
  listItemText: {
    fontSize: moderateScale(16),
    fontFamily: Fonts.OutfitSemiBold,
  },
  valueNumber: {
    fontSize: moderateScale(16),
    fontFamily: Fonts.OutfitBold,
  },
  sectionTitle: {
    fontSize: moderateScale(20),
    fontFamily: Fonts.OutfitSemiBold,
    marginBottom: moderateScale(4),
  },
  descriptionText: {
    fontSize: moderateScale(14),
    fontFamily: Fonts.OutfitRegular,
    lineHeight: moderateScale(20),
    color: Colors.black6,
  },
  bodyImage: {
    width: '100%',
    height: '100%',
    resizeMode: 'stretch',
    borderRadius: moderateScale(22),
  },
  bodyImageContainer: {
    width: '100%',
    aspectRatio: 1,
    borderRadius: moderateScale(22),
    borderWidth: 5,
    overflow: 'hidden',
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: moderateScale(10),
  },
  scrollContent: {
  },
  headerRow: {
    marginBottom: moderateScale(2),
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginHorizontal: moderateScale(20),
    marginTop: moderateScale(10),
    alignItems: 'center',
  },
  flatListContent: {
    paddingBottom: moderateScale(20),
  },
  sectionsContainer: {
    marginHorizontal: moderateScale(20),
  },
  sectionTitleSpacing: {
    marginTop: moderateScale(20),
  },
});
