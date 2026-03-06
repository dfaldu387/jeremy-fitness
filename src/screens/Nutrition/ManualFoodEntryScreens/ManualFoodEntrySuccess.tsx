import React from 'react';
import {
  View,
  Text,
  TouchableWithoutFeedback,
  StyleSheet,
  TextInput,
} from 'react-native';
import { useNavigation, useRoute } from '@react-navigation/native';
import { useTheme } from '@context/ThemeContext';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { moderateScale } from 'react-native-size-matters';
import { Colors, Fonts } from '@styles';
import { AppButton, AppIcons, AppText, AppView } from '@components/shared';
import CommonHeaderNewsContents from '@components/custom/CommonHeaderNewsContents';
import { ScrollView } from 'react-native-gesture-handler';
import { SearchText } from '@svgs/index';

const ITEM_HEIGHT = moderateScale(30);
const VISIBLE_ITEMS = 5;

export default function ManualFoodEntrySuccess() {
  const navigation = useNavigation<any>();
  const { theme } = useTheme();
  const insets = useSafeAreaInsets();
  const route = useRoute<any>();
  const { food_type, searchText, time, amount, selectedFood, analysis, response } = route.params || {};

  const handleBackPress = () => navigation.goBack();

  const formatToHHMM = (input: string) => {
    if (/^\d{2}:\d{2}$/.test(input)) return input;
    if (/^\d{1}:\d{2}$/.test(input)) return `0${input}`;

    const ampmMatch = input.match(/(\d{1,2}):(\d{2})\s?(AM|PM)/i);
    if (ampmMatch) {
      let [_, hourStr, minute, ampm] = ampmMatch;
      let hour = parseInt(hourStr);
      if (ampm.toUpperCase() === 'PM' && hour !== 12) hour += 12;
      if (ampm.toUpperCase() === 'AM' && hour === 12) hour = 0;
      return `${hour.toString().padStart(2, '0')}:${minute}`;
    }

    const d = new Date(input);
    if (!isNaN(d.getTime())) {
      const hh = d.getHours().toString().padStart(2, '0');
      const mm = d.getMinutes().toString().padStart(2, '0');
      return `${hh}:${mm}`;
    }

    return '00:00';
  };

  const handleConfirm = () => {
    const formattedFoodTime = formatToHHMM(time);

    const aiDetails = {
      data: {
        nutritional_info: selectedFood?.nutritional_info || {},
        grocery_items: selectedFood?.grocery_items || [],
      },
    };

    navigation.reset({
      index: 0,
      routes: [
        {
          name: 'Food',
          state: {
            routes: [
              {
                name: 'AddedManualFoodWithNutritionData',
                params: {
                  food_image: analysis?.data?.saved_image_path,
                  food_type: food_type,
                  food_time: formattedFoodTime,
                  data: response,
                  selectedFood: selectedFood,
                  aiDetails: aiDetails,
                  fromText: true,
                  time: time
                },
              },
            ],
          },
        },
      ],
    });
  };

  const handleAnotherItem = () => {
    navigation.reset({
      index: 0,
      routes: [{ name: 'ManualFoodEntry' }],
    });
  };

  return (
    <TouchableWithoutFeedback>
      <AppView
        style={[
          styles.container,
          { backgroundColor: theme.homeBg, paddingTop: insets.top },
        ]}>
        <CommonHeaderNewsContents
          menuIconPressScreen="NutritionDashboard"
          type="calories"
          onBackPress={handleBackPress} />

        <AppText style={[styles.title, { color: theme.text }]}>
          Manual Food Entry
        </AppText>
        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.containerScrollView}>
          <View
            style={[
              styles.searchContainer,
              { backgroundColor: theme.appBackground3 },
            ]}>
            <TextInput
              placeholder="Search food item..."
              placeholderTextColor={theme.level5}
              value={searchText}
              style={[styles.searchInput, { color: theme.text }]}
              editable={false}
              returnKeyType="search"
            />
            <SearchText />
          </View>

          <View
            style={[
              styles.cardContainer,
              { backgroundColor: theme.appBackground3 },
            ]}>
            <View
              style={[
                styles.containerSuccess,
                { backgroundColor: theme.appBackground2 },
              ]}>
              <View style={styles.foodRow}>
                <View style={styles.foodLeft}>
                  <View style={styles.foodIcon}>
                    <AppIcons
                      name="fish"
                      type="Ionicons"
                      size={18}
                      color={Colors.white}
                    />
                  </View>
                  <Text style={[styles.foodName, { color: theme.text }]}>
                    {selectedFood?.dish_name}
                  </Text>
                </View>

                <Text style={[styles.qtyText, { color: theme.text }]}>
                  Qty: {amount}g
                </Text>
              </View>
              <Text
                style={[styles.timeLabel, { color: theme.text }]}
              >{`at  ${time}`}</Text>
              <Text style={[styles.timeValue, { color: theme.text }]}>
                {'Successfully added!'}
              </Text>
            </View>
            <AppButton
              title="Manually Enter Another Food"
              onPress={handleAnotherItem}
              bgColor={Colors.red1}
              textColor={Colors.white}
              style={styles.confirmButton}
            />
          </View>

          <View style={styles.confirmButtonContainer}>
            <AppButton
              title="Confirm and Finalize Meal"
              onPress={handleConfirm}
              bgColor={Colors.red1}
              textColor={Colors.white}
              style={styles.confirmButton}
            />
          </View>
        </ScrollView>
      </AppView>
    </TouchableWithoutFeedback>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  digitText: {
    fontFamily: Fonts.OutfitSemiBold,
    fontSize: moderateScale(16),
    color: Colors.white,
    opacity: 0.6,
  },
  digitItem: {
    justifyContent: 'center',
    alignItems: 'center',
    height: ITEM_HEIGHT,
  },
  scrollWrapper: {
    width: moderateScale(35),
    height: ITEM_HEIGHT * VISIBLE_ITEMS,
    overflow: 'hidden',
  },
  containerScrollView: {
    paddingBottom: moderateScale(40),
  },
  title: {
    fontFamily: Fonts.DrukWideBold,
    fontSize: moderateScale(18),
    textAlign: 'center',
    marginTop: moderateScale(10),
  },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 12,
    paddingHorizontal: moderateScale(12),
    paddingVertical: moderateScale(8),
    marginTop: moderateScale(20),
    marginHorizontal: moderateScale(12),
  },
  searchInput: {
    flex: 1,
    fontFamily: Fonts.OutfitRegular,
    fontSize: moderateScale(15),
    marginRight: moderateScale(8),
  },
  cardContainer: {
    marginTop: moderateScale(20),
    marginHorizontal: moderateScale(12),
    borderRadius: 16,
    padding: moderateScale(16),
  },
  foodIcon: {
    backgroundColor: Colors.redDisable,
    borderRadius: 8,
    padding: moderateScale(8),
  },
  foodName: {
    fontFamily: Fonts.OutfitMedium,
    fontSize: moderateScale(15),
    marginLeft: moderateScale(10),
    flex: 1,
    flexWrap: 'wrap',
  },
  confirmButton: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: moderateScale(14),
    borderRadius: 10,
    backgroundColor: Colors.red1,
    marginTop: moderateScale(50),
  },
  foodRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: moderateScale(12),
    paddingHorizontal: moderateScale(10),
  },
  foodLeft: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    flex: 1,
    marginRight: moderateScale(10),
  },
  qtyText: {
    fontFamily: Fonts.OutfitBold,
    fontSize: moderateScale(14),
    flexShrink: 0,
  },
  timeLabel: {
    fontFamily: Fonts.OutfitSemiBold,
    fontSize: moderateScale(15),
    textAlign: 'center',
    marginTop: moderateScale(8),
    marginBottom: moderateScale(4),
  },
  timeValue: {
    fontFamily: Fonts.OutfitSemiBold,
    fontSize: moderateScale(15),
    textAlign: 'center',
    marginVertical: moderateScale(20),
    paddingBottom: moderateScale(20),
  },
  containerSuccess: {
    paddingTop: moderateScale(25),
    paddingHorizontal: moderateScale(5),
    marginBottom: moderateScale(20),
    borderRadius: 15,
  },
  confirmButtonContainer: {
    paddingHorizontal: moderateScale(25),
  },
});