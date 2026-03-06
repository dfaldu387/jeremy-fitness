import React from 'react';
import {
  SafeAreaView,
  StyleSheet,
  TouchableOpacity,
  View,
  FlatList,
} from 'react-native';
import { useTheme } from '@context/ThemeContext';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { moderateScale } from 'react-native-size-matters';
import { useNavigation } from '@react-navigation/native';
import { Colors, Fonts } from '@styles';
import { AppText, AppView } from '@components/shared';
import { CommonHeaderNewsContents } from '@components/custom';

export default function DetailsScreen() {
  const { theme } = useTheme();
  const insets = useSafeAreaInsets();
  const navigation = useNavigation<any>();

  const weightControlData = [
    { id: '1', label: 'Weight', value: '187.0 lb', unit: '' },
    { id: '2', label: 'BMI', value: '24.8', unit: '' },
    { id: '3', label: 'Body Fat', value: '15.7 %', unit: '' },
    { id: '4', label: 'Fat Mass', value: '29.3 lb', unit: '' },
    { id: '5', label: 'Fat Free Body Weight', value: '157.6 lb', unit: '' },
    { id: '6', label: 'Muscle Mass', value: '147.0 lb', unit: '' },
    { id: '7', label: 'Muscle Rate', value: '78.7 %', unit: '' },
  ];

  const renderItem = ({ item }) => (
    <View style={[styles.listItemView, { backgroundColor: theme.appBackground5 }]}>
      <AppText style={[styles.listItemText, { color: theme.text }]}>
        {item.label}
      </AppText>

      <View style={styles.valueContainer}>
        <AppText style={[styles.valueNumber, { color: theme.text }]}>
          {item.value}
        </AppText>
        {item.unit ? (
          <AppText style={[styles.valueUnit, { color: theme.text }]}>
            {item.unit}
          </AppText>
        ) : null}
      </View>
    </View>
  );

  return (
    <AppView
      style={[
        styles.container,
        { backgroundColor: theme.homeBg, paddingTop: insets.top },
      ]}>
      <SafeAreaView style={[styles.container, { backgroundColor: theme.appBackground1 }]}>
        <CommonHeaderNewsContents type="smartScale" />
        <AppText style={styles.title}>Smart Scale Dashboard</AppText>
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
          showsVerticalScrollIndicator={false}
          contentContainerStyle={[
            styles.flatListContent,
            { paddingBottom: insets.bottom + moderateScale(100) },
          ]}
        />
      </SafeAreaView>
    </AppView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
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
    paddingVertical: moderateScale(10),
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
  valueContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  valueNumber: {
    fontSize: moderateScale(16),
    fontFamily: Fonts.OutfitBold,
    lineHeight: moderateScale(40),
  },
  valueUnit: {
    fontSize: moderateScale(16),
    fontFamily: Fonts.OutfitSemiBold,
    marginLeft: moderateScale(4),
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
  },
});
