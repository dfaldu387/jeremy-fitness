import React, { useState } from 'react';
import {
  StyleSheet,
  View,
  TouchableOpacity,
  Image,
  Modal,
  Text,
  ScrollView,
  Alert,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme } from '@context/ThemeContext';
import CommonHeaderNewsContents from '@components/custom/CommonHeaderNewsContents';
import { AppButton, AppLoader, AppText, AppView } from '@components/shared';
import { Colors, Fonts, screenHeight } from '@styles';
import { moderateScale } from 'react-native-size-matters';
import { useNavigation, useRoute } from '@react-navigation/native';
import DatePicker from 'react-native-date-picker';
import { useFoodEntry } from '@customHooks';
import { ArrowIcon, ClockIcon } from '@svgs/index';

const ConfirmFoodEntry = () => {
  const navigation = useNavigation<any>();
  const insets = useSafeAreaInsets();
  const { theme } = useTheme();
  const route = useRoute<any>();
  const { image, result } = route.params || {};
  const [selectedMeal, setSelectedMeal] = useState<string | null>(null);
  const [time, setTime] = useState(new Date());
  const [timePickerVisible, setTimePickerVisible] = useState(false);
  const { loading, addFoodEntry } = useFoodEntry();

  const handleSelectMeal = (meal: string) => {
    setSelectedMeal(meal === selectedMeal ? null : meal);
  };

  const handleConfirmTime = (date: Date) => {
    setTime(date);
    setTimePickerVisible(false);
  };

  function formatToHHMM(input: any): string {
    if (input instanceof Date) {
      const hh = input.getHours().toString().padStart(2, '0');
      const mm = input.getMinutes().toString().padStart(2, '0');
      return `${hh}:${mm}`;
    }

    if (typeof input === 'string') {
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
    }

    return '00:00';
  }

  const submitFoodEntry = async () => {
    try {
      const foodEntryData = {
        food_name: result?.dish_name || '',
        food_type: selectedMeal?.toLowerCase() || '',
        food_time: formatToHHMM(time),
        total_weight_grams: result?.total_weight_grams?.toString() || '0',
        water_content_ml: result?.water_content_ml?.toString() || '0',
        food_entry_source: 'imageUpload',
        ai_details: JSON.stringify({
          data: {
            nutritional_info: result?.nutritional_info || {},
            grocery_items: result?.grocery_items || [],
            ingredients_detected: result?.ingredients_detected || [],
          },
        }),
        food_image: image,
      };

      const response = await addFoodEntry(foodEntryData);

      if (response?.status === true) {
        navigation.navigate("AddedManualFoodWithNutritionData", {
          food_image: response.data.entries[0].food_image,
          food_type: selectedMeal?.toLowerCase(),
          food_time: formatToHHMM(time),
          data: result,
          selectedFood: result,
          analysis: result,
          time: time.toISOString(),
          fromText: false,
        });
      } else {
        Alert.alert('Error', response?.message || 'Failed to add food entry. Please try again.');
      }
    } catch (error) {
      Alert.alert('Error', 'Something went wrong. Please try again.');
    }
  };

  const handleAccept = () => {
    Alert.alert(
      'Confirm Food Entry',
      `Are you sure you want to add "${result?.dish_name}" to your ${selectedMeal?.toLowerCase()}?`,
      [
        {
          text: 'Cancel',
          style: 'cancel',
        },
        {
          text: 'Add',
          onPress: submitFoodEntry,
        },
      ],
      { cancelable: true }
    );
  };

  const isAcceptDisabled = !selectedMeal || !time;

  const mealOptions = ['Breakfast', 'Lunch', 'Dinner', 'Snack'];

  return (
    <AppView
      style={[styles.container, {
        backgroundColor: theme.appBackground,
        paddingTop: insets.top,
      }]}>
      <CommonHeaderNewsContents
        type={'calories'}
        menuIconPressScreen="NutritionDashboard"
      />

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={{ paddingBottom: screenHeight * 0.12 + moderateScale(40) }}
        showsVerticalScrollIndicator={false}
        bounces={true}
        keyboardShouldPersistTaps="handled">
        <AppText style={[styles.title, { color: theme.text }]}>
          Confirm Entry
        </AppText>

        <View style={styles.imageContainer}>
          <Image
            source={{ uri: image }}
            style={styles.imagePreview}
            resizeMode="cover"
          />
        </View>

        <View style={styles.mealContainer}>
          {mealOptions.map((meal, index) => (
            <TouchableOpacity
              key={index}
              style={[
                styles.mealButton,
                {
                  backgroundColor:
                    selectedMeal === meal ? Colors.red1 : theme.level3,
                },
              ]}
              onPress={() => handleSelectMeal(meal)}>
              <AppText style={[styles.mealText, { color: Colors.white },]}>
                {meal}
              </AppText>
            </TouchableOpacity>
          ))}
        </View>

        <View style={styles.timeSection}>
          <AppText style={[styles.timeTitle, { color: theme.text }]}>
            Confirm Time
          </AppText>

          <TouchableOpacity
            style={[
              styles.timeSelector,
              { backgroundColor: theme.appBackground }]}
            onPress={() => setTimePickerVisible(true)}>
            <ClockIcon width={20} height={20} fill={Colors.red1} />
            <AppText style={[styles.timePlaceholder, { color: theme.text }]}>
              {time
                .toLocaleTimeString('en-US', {
                  hour: 'numeric',
                  minute: '2-digit',
                  hour12: true,
                })
                .toUpperCase() || 'Select Time'}
            </AppText>
            <ArrowIcon width={16} height={16} fill={Colors.red1} />
          </TouchableOpacity>
        </View>

        <AppButton
          title="Accept Image"
          onPress={handleAccept}
          bgColor={isAcceptDisabled ? Colors.redDisable : Colors.red1}
          textColor={Colors.white}
          disabled={isAcceptDisabled}
          style={styles.acceptButton}
        />
      </ScrollView>

      <Modal
        visible={timePickerVisible}
        transparent
        animationType="fade"
        onRequestClose={() => setTimePickerVisible(false)}>
        <View style={styles.modalOverlay}>
          <View
            style={[
              styles.timePickerModal,
              { backgroundColor: theme.appBackground1 }]}>
            <AppText style={[styles.timePickerTitle, { color: theme.text }]}>
              Select Time
            </AppText>

            <Text style={[styles.timeValue, { color: theme.text }]}>
              {time
                .toLocaleTimeString('en-US', {
                  hour: 'numeric',
                  minute: '2-digit',
                  hour12: true,
                })
                .toUpperCase()}
            </Text>

            <View
              style={[
                styles.timePickerContainer,
                { backgroundColor: theme.appBackground4 }]}>
              <DatePicker
                mode="time"
                date={time}
                onDateChange={setTime}
                style={styles.datePicker}
              />
            </View>

            <View style={styles.buttonRow}>
              <TouchableOpacity
                style={[
                  styles.modalButton,
                  styles.cancelButton,
                  { backgroundColor: theme.appBackground4 },
                ]}
                onPress={() => setTimePickerVisible(false)}>
                <AppText style={[styles.buttonText, { color: theme.text }]}>
                  Cancel
                </AppText>
              </TouchableOpacity>

              <TouchableOpacity
                style={[styles.modalButton, styles.confirmButton]}
                onPress={() => handleConfirmTime(time)}>
                <AppText style={[styles.buttonText, { color: Colors.white }]}>
                  Confirm
                </AppText>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
      <AppLoader visible={loading} />
    </AppView>
  );
};

export default ConfirmFoodEntry;

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  scrollView: {
    flex: 1,
  },
  title: {
    fontFamily: Fonts.SyneBold,
    fontSize: moderateScale(18),
    textAlign: 'center',
    marginVertical: moderateScale(10),
  },
  imageContainer: {
    width: '100%',
    height: moderateScale(310),
    justifyContent: 'center',
    alignItems: 'center',
  },
  imagePreview: {
    width: '90%',
    height: '100%',
    borderRadius: 12,
  },
  mealContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-around',
    marginTop: moderateScale(20),
  },
  mealButton: {
    width: '40%',
    paddingVertical: moderateScale(18),
    borderRadius: 12,
    alignItems: 'center',
    marginVertical: moderateScale(8),
  },
  mealText: {
    fontFamily: Fonts.OutfitBold,
    fontSize: moderateScale(14),
  },
  timeSection: {
    marginTop: moderateScale(20),
    width: '90%',
    alignSelf: 'center',
  },
  timeTitle: {
    fontFamily: Fonts.SyneBold,
    fontSize: moderateScale(18),
    marginBottom: moderateScale(10),
  },
  timeSelector: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderRadius: 8,
    paddingVertical: moderateScale(12),
    paddingHorizontal: moderateScale(15),
    borderWidth: 1,
    borderColor: Colors.gray5,
  },
  timePlaceholder: {
    flex: 1,
    marginLeft: moderateScale(10),
    fontFamily: Fonts.OutfitMedium,
    fontSize: moderateScale(13),
  },
  acceptButton: {
    width: '90%',
    alignSelf: 'center',
    marginTop: moderateScale(30),
  },
  modalOverlay: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: Colors.black18,
  },
  timePickerModal: {
    width: '85%',
    borderRadius: 12,
    padding: moderateScale(10),
    alignItems: 'center',
  },
  timePickerTitle: {
    fontFamily: Fonts.OutfitSemiBold,
    fontSize: moderateScale(16),
    textAlign: 'center',
  },
  timeValue: {
    fontFamily: Fonts.OutfitSemiBold,
    fontSize: moderateScale(20),
    textAlign: 'center',
    marginVertical: moderateScale(2),
  },
  timePickerContainer: {
    width: '100%',
    borderRadius: 10,
    paddingVertical: moderateScale(20),
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: moderateScale(16),
  },
  timeSelectorRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    width: '100%',
    marginBottom: 20,
  },
  pickerColumn: {
    flex: 1,
    alignItems: 'center',
  },
  selectedPickerItem: {
    color: Colors.white,
    fontSize: moderateScale(16),
  },
  timeLabel: {
    fontFamily: Fonts.OutfitSemiBold,
    fontSize: moderateScale(14),
    textAlign: 'center',
    marginTop: moderateScale(8),
    marginBottom: moderateScale(4),
  },
  datePicker: {
    alignSelf: 'center',
  },
  buttonRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    width: '95%',
    marginTop: moderateScale(10),
  },
  modalButton: {
    flex: 1,
    paddingVertical: moderateScale(12),
    borderRadius: 8,
    alignItems: 'center',
  },
  cancelButton: {
    backgroundColor: Colors.gray5,
    marginRight: moderateScale(10),
  },
  confirmButton: {
    backgroundColor: Colors.red1,
  },
  buttonText: {
    fontFamily: Fonts.OutfitSemiBold,
    fontSize: moderateScale(14),
  },
});
