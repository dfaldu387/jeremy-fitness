import React, { ReactNode, useEffect, useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  TextInput,
  Keyboard,
  Platform,
  FlatList,
} from 'react-native';
import { useNavigation, useRoute } from '@react-navigation/native';
import { useTheme } from '@context/ThemeContext';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { moderateScale } from 'react-native-size-matters';
import { Colors, Fonts, screenHeight } from '@styles';
import { AppButton, AppLoader, AppText, AppView } from '@components/shared';
import CommonHeaderNewsContents from '@components/custom/CommonHeaderNewsContents';
import { useBottomTabBarHeight } from '@react-navigation/bottom-tabs';
import { useFoodEntry } from '@customHooks';
import { SearchText, TickImage } from '@svgs/index';

export default function ManualFoodEntrySearch() {
  const navigation = useNavigation<any>();
  const { theme } = useTheme();
  const insets = useSafeAreaInsets();
  const route = useRoute<any>();
  const { food_type } = route.params || {};
  const tabBarHeight = useBottomTabBarHeight();

  const [searchText, setSearchText] = useState('');
  const [selectedItem, setSelectedItem] = useState<string | null>(null);
  const [isKeyboardVisible, setIsKeyboardVisible] = useState(false);
  type FoodItem = {
    dish_name: ReactNode;
    id: string;
    name: string;
  };

  const [foodList, setFoodList] = useState<FoodItem[]>([]);

  const { loading, error, searchStoredFoods } = useFoodEntry();

  let typingTimeout: ReturnType<typeof setTimeout> | undefined = undefined;

  React.useEffect(() => {
    const showListener = Keyboard.addListener(
      Platform.OS === 'ios' ? 'keyboardWillShow' : 'keyboardDidShow',
      () => setIsKeyboardVisible(true),
    );
    const hideListener = Keyboard.addListener(
      Platform.OS === 'ios' ? 'keyboardWillHide' : 'keyboardDidHide',
      () => setIsKeyboardVisible(false),
    );
    return () => {
      showListener.remove();
      hideListener.remove();
    };
  }, []);

  const handleBackPress = () => navigation.goBack();

  const searchFoodsFromAPI = async (text: string) => {
    if (!text || text.trim().length < 2) {
      setFoodList([]);
      return;
    }

    const result = await searchStoredFoods(text);
    if (result) {
      setFoodList(result);
    }
  };

  useEffect(() => {
    if (typingTimeout !== undefined) {
      clearTimeout(typingTimeout);
    }

    typingTimeout = setTimeout(() => {
      searchFoodsFromAPI(searchText);
    }, 400);

    return () => clearTimeout(typingTimeout);
  }, [searchText]);

  const filteredItems = foodList;

  const handleConfirm = () => {
    if (selectedItem) {
      const selectedFood = foodList.find(f => f.id === selectedItem);
      navigation.navigate('ManualFoodEntryAmount', {
        food_type,
        selectedFood,
        searchText,
      });
    }
  };

  const buttonBottomPadding = isKeyboardVisible
    ? moderateScale(20)
    : insets.bottom + tabBarHeight + screenHeight * 0.08;

  const renderFoodItem = ({
    item,
  }: {
    item: {
      dish_name: ReactNode;
      id: string;
      name: string;
    };
  }) => {
    const isSelected = selectedItem === item.id;
    return (
      <TouchableOpacity
        key={item.id}
        onPress={() => setSelectedItem(item.id)}
        activeOpacity={0.8}
        style={[styles.foodItem, { backgroundColor: theme.appBackground3 }]}>
        {/* <View style={styles.foodIcon}>
          <AppIcons
            name="fish"
            type="Ionicons"
            size={18}
            color={Colors.white}
          />
        </View> */}
        <Text style={[styles.foodName, { color: theme.text }]}>
          {item?.dish_name}
        </Text>
        <View style={styles.radioOuter}>
          {isSelected && (
            <View style={styles.tickWrapper}>
              <TickImage width={20} height={20} />
            </View>
          )}
        </View>
      </TouchableOpacity>
    );
  };

  return (
    <AppView
      style={[
        styles.container,
        { backgroundColor: theme.homeBg, paddingTop: insets.top }]}>
      <CommonHeaderNewsContents
        menuIconPressScreen="NutritionDashboard"
        type="calories"
        onBackPress={handleBackPress}
      />

      <View style={styles.headerSection}>
        <AppText style={[styles.title, { color: theme.text }]}>
          Manual Food Entry
        </AppText>

        <AppText style={[styles.subtitle, { color: theme.text }]}>
          {food_type}
        </AppText>
      </View>

      <View style={styles.scrollableSection}>
        <View
          style={[
            styles.searchContainer,
            { backgroundColor: theme.appBackground3 }]}>
          <TextInput
            placeholder="Search food item..."
            placeholderTextColor={theme.level5}
            value={searchText}
            onChangeText={setSearchText}
            style={[styles.searchInput, { color: theme.text }]}
            returnKeyType="search"
          />
          <SearchText />
        </View>

        <FlatList
          data={filteredItems}
          renderItem={renderFoodItem}
          keyExtractor={item => item.id.toString()}
          contentContainerStyle={{
            paddingBottom: tabBarHeight + moderateScale(180),
            paddingHorizontal: moderateScale(12),
          }}
          showsVerticalScrollIndicator={false}
          ListEmptyComponent={() => (
            <View style={styles.emptyContainer}>
              {loading ? (
                <Text style={[styles.emptyText, { color: theme.text }]}>
                  Searching...
                </Text>
              ) : error ? (
                <Text style={[styles.emptyText, { color: theme.text }]}>
                  {error}
                </Text>
              ) : (
                <Text style={[styles.emptyText, { color: theme.text }]}>
                  {searchText.trim().length === 0
                    ? 'Start typing to search food items 🍎'
                    : 'No results found...\nUse image capture to add your food easily!'}
                </Text>
              )}
            </View>
          )}
        />
      </View>

      <View
        style={[
          styles.fixedButtonContainer,
          {
            paddingBottom: buttonBottomPadding,
            backgroundColor: theme.homeBg,
          }]}>
        <AppButton
          title="Confirm Food Item"
          onPress={handleConfirm}
          disabled={!selectedItem}
          bgColor={!selectedItem ? Colors.redDisable : Colors.red1}
          textColor={Colors.white}
          style={styles.confirmButton}
        />
      </View>

      <AppLoader visible={loading} />
    </AppView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  loaderOverlay: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: Colors.blackOverlay40,
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 999,
  },
  loaderBox: {
    width: 120,
    height: 120,
    backgroundColor: Colors.white,
    borderRadius: 15,
    justifyContent: 'center',
    alignItems: 'center',
    elevation: 10,
  },
  headerSection: {
    paddingHorizontal: moderateScale(12),
    marginTop: moderateScale(10),
  },
  scrollableSection: {
    flex: 1,
    marginTop: moderateScale(10),
  },
  title: {
    fontFamily: Fonts.DrukWideBold,
    fontSize: moderateScale(18),
    textAlign: 'center',
  },
  subtitle: {
    fontFamily: Fonts.OutfitSemiBold,
    fontSize: moderateScale(16),
    textAlign: 'center',
    marginTop: moderateScale(6),
  },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 12,
    paddingHorizontal: moderateScale(12),
    paddingVertical: moderateScale(8),
    marginVertical: moderateScale(14),
    marginHorizontal: moderateScale(12),
  },
  searchInput: {
    flex: 1,
    fontFamily: Fonts.OutfitRegular,
    fontSize: moderateScale(15),
    marginRight: moderateScale(8),
  },
  foodItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: moderateScale(12),
    paddingHorizontal: moderateScale(12),
    borderRadius: 10,
    marginVertical: moderateScale(6),
  },
  foodIcon: {
    backgroundColor: Colors.redDisable,
    borderRadius: 8,
    padding: moderateScale(6),
  },
  foodName: {
    flex: 1,
    fontFamily: Fonts.OutfitMedium,
    fontSize: moderateScale(15),
    marginLeft: moderateScale(8),
  },
  radioOuter: {
    width: moderateScale(22),
    height: moderateScale(22),
    borderRadius: 11,
    borderWidth: 1.5,
    borderColor: Colors.gray,
    alignItems: 'center',
    justifyContent: 'center',
  },
  tickWrapper: {
    position: 'absolute',
    right: moderateScale(-2),
    top: moderateScale(-2),
  },
  fixedButtonContainer: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    paddingHorizontal: moderateScale(12),
    paddingTop: moderateScale(10),
  },
  confirmButton: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: moderateScale(14),
    borderRadius: 10,
    width: '100%',
    color: Colors.red1,
  },
  confirmText: {
    fontFamily: Fonts.OutfitSemiBold,
    fontSize: moderateScale(16),
    color: Colors.white,
  },
  selectedContainer: {
    marginTop: moderateScale(16),
    alignItems: 'center',
  },
  selectedLabel: {
    fontFamily: Fonts.OutfitSemiBold,
    fontSize: moderateScale(16),
    marginBottom: moderateScale(10),
    textAlign: 'center',
    paddingTop: moderateScale(20),
  },
  selectedBox: {
    width: '100%',
    alignSelf: 'center',
    borderRadius: 24,
    paddingVertical: moderateScale(10),
    paddingHorizontal: moderateScale(16),
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  leftSection: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
  },
  rightSection: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'flex-end',
  },
  selectedFoodName: {
    fontFamily: Fonts.OutfitSemiBold,
    fontSize: moderateScale(15),
  },
  selectedFoodWeight: {
    fontFamily: Fonts.OutfitMedium,
    fontSize: moderateScale(14),
  },
  caloriesLabel: {
    fontFamily: Fonts.OutfitSemiBold,
    fontSize: moderateScale(15),
    flex: 1,
  },
  caloriesValue: {
    fontFamily: Fonts.OutfitSemiBold,
    fontSize: moderateScale(15),
    color: Colors.blue12B3A8,
    flex: 1,
    textAlign: 'right',
  },
  emptyContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: moderateScale(10),
  },
  emptyText: {
    textAlign: 'center',
    fontFamily: Fonts.OutfitMedium,
    fontSize: moderateScale(16),
    color: Colors.gray9,
    paddingHorizontal: moderateScale(16),
    lineHeight: moderateScale(22),
  },
});
