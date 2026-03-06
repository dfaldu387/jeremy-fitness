import React, { useState, useCallback } from 'react';
import {
  View,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  Text,
  Modal,
} from 'react-native';
import { useNavigation, useRoute } from '@react-navigation/native';
import { useTheme } from '@context/ThemeContext';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { moderateScale } from 'react-native-size-matters';
import { AppView, AppText, AppButton, AppAlert, ListFooterLoader } from '@components/shared';
import { Colors, Fonts, screenHeight, screenWidth } from '@styles';
import { CommonHeaderNewsContents } from '@components/custom';
import { useDeleteGroceries, useGroceries } from '@customHooks';
import { ArrowDown, CalenderIcon, DeleteIcon, Egg, History, TickImage } from '@svgs/index';

const pantryRecipes = [
  {
    id: '1',
    name: 'May 04, 2025',
    items: [
      { id: '1', name: 'Egg, Large', qty: '1 dozen' },
      { id: '2', name: 'Egg, Large', qty: '1 dozen' },
      { id: '3', name: 'Egg, Large', qty: '1 dozen' },
      { id: '4', name: 'Egg, Large', qty: '1 dozen' },
    ],
  },
  {
    id: '2',
    name: 'April 27, 2025',
    items: [
      { id: '5', name: 'Egg, Large', qty: '1 dozen' },
      { id: '6', name: 'Egg, Large', qty: '1 dozen' },
      { id: '7', name: 'Egg, Large', qty: '1 dozen' },
      { id: '8', name: 'Egg, Large', qty: '1 dozen' },
    ],
  },
  {
    id: '3',
    name: 'April 21, 2025',
    items: [{ id: '9', name: 'Egg, Large', qty: '1 dozen' }],
  },
];

export default function GroceryFullList() {
  const { theme } = useTheme();
  const insets = useSafeAreaInsets();
  const navigation = useNavigation<any>();
  const route = useRoute<any>();
  const { selectedTab, date, mealsWithGroceries, startDate, endDate, onRefresh } = route.params || {};
  const [checkedItems, setCheckedItems] = useState<string[]>([]);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [selectedButton, setSelectedButton] = useState(selectedTab);
  const [isselectedPantry, setIsselectedPantry] = useState<string[]>([]);
  const [itemToDelete, setItemToDelete] = useState<string | null>(null);
  const [deleteMultiple, setDeleteMultiple] = useState(false);
  const [localMealsData, setLocalMealsData] = useState<any[]>(mealsWithGroceries || []);
  const { deleteGroceries, loading: deleteLoading } = useDeleteGroceries();

  const {
    loadMoreGroceries,
    loadingMore,
    hasMore,
    mealsWithGroceries: updatedMeals,
    fetchGroceries,
    resetPagination
  } = useGroceries();

  const formattedRecipes = localMealsData?.map((item: any, index: number) => ({
    id: index.toString(),
    meal: item.meal,
    name: item.meal_name || item.example,
    date: item.date,
    items: item.groceries?.map((g: any) => ({
      id: g.id?.toString(),
      name: g.item,
      qty: g.quantity,
    })) || [],
  })) || [];

  const handleLoadMore = useCallback(() => {
    if (hasMore && !loadingMore && startDate && endDate) {
      loadMoreGroceries(startDate, endDate);
    }
  }, [hasMore, loadingMore, startDate, endDate]);

  React.useEffect(() => {
    if (updatedMeals && updatedMeals.length > 0) {
      setLocalMealsData(updatedMeals);
    }
  }, [updatedMeals]);

  const renderFooter = () => {
    if (!loadingMore) return null;
    return (
      <View style={styles.footerLoader}>
        <ListFooterLoader />
        <AppText style={[styles.loadingText, { color: theme.text1 }]}>Loading more...</AppText>
      </View>
    );
  };
  const toggleCheck = (id: string) => {
    if (selectedButton === 0) {
      setCheckedItems(prev =>
        prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id],
      );
    } else {
      setIsselectedPantry(prev =>
        prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id],
      );
    }
  };

  const handleBackPress = () => navigation.goBack();
  const renderItem = ({ item }: { item: any }) => {
    const isChecked =
      selectedButton === 0
        ? checkedItems.includes(item.id)
        : isselectedPantry.includes(item.id);

    return (
      <View style={[styles.card, { backgroundColor: theme.listBg }]}>
        <View style={styles.leftSection}>
          <View style={styles.foodIcon}>
            <Egg width={10} height={10} />
          </View>

          <View style={styles.itemNameWrapper}>
            <AppText
              style={[styles.itemName, { color: theme.text }]}
              numberOfLines={1}>
              {item.name}
            </AppText>
          </View>

          <View style={styles.itemQtyWrapper}>
            <AppText style={styles.itemQty} numberOfLines={1}>
              qt: {item.qty}
            </AppText>
          </View>
        </View>

        <View style={styles.rightSection}>
          <TouchableOpacity
            style={[
              styles.checkCircle,
              isChecked && selectedButton === 1 && styles.filledCircle,
            ]}
            onPress={() => toggleCheck(item.id)}>
            {selectedButton === 1 && isChecked && (
              <View style={styles.innerCircle} />
            )}
            {selectedButton === 0 && isChecked && (
              <View style={styles.tickWrapper}>
                <TickImage width={20} height={20} />
              </View>
            )}
          </TouchableOpacity>

          <TouchableOpacity
            onPress={() => {
              setDeleteMultiple(false);
              setItemToDelete(item.id);
              setShowDeleteModal(true);
            }}>
            <DeleteIcon width={18} height={18} color={Colors.gray5} />
          </TouchableOpacity>
        </View>
      </View>
    );
  };

  const renderRecipe = ({ item }: { item: any }) => (
    <View style={[styles.recipeSection, { backgroundColor: theme.level4 }]}>
      <AppText style={[styles.recipeTitle, { color: theme.text1 }]}>
        {item.name}
      </AppText>
      {item.items.map((ingredient: any) => (
        <View key={ingredient.id}>{renderItem({ item: ingredient })}</View>
      ))}
    </View>
  );

  const renderPantry = ({ item }: { item: any }) => (
    <View style={[styles.recipeSection, { backgroundColor: theme.level4 }]}>
      <AppText style={[styles.recipeTitle, { color: theme.text1 }]}>
        Purchase Date: {item.name}
      </AppText>
      {item.items.map((ingredient: any) => (
        <View key={ingredient.id}>{renderItem({ item: ingredient })}</View>
      ))}
    </View>
  );

  const handleConfirm = () => {
    navigation.navigate('Recipe', {
      screen: 'RecipeViewScreen',
      params: { selectedTab: 1, date: 'May 04, 2025' },
    });
  };

  const handleConfirmDelete = async () => {
    try {
      let idsToDelete: number[] = [];

      if (deleteMultiple) {
        idsToDelete = checkedItems.map(id => Number(id));
      } else if (itemToDelete) {
        idsToDelete = [Number(itemToDelete)];
      }

      if (idsToDelete.length === 0) return;

      const response = await deleteGroceries(idsToDelete);

      if (response?.message) {
        AppAlert.show("success", response.message);
      }

      const updatedMealsData = localMealsData.map((meal: any) => ({
        ...meal,
        groceries: meal.groceries?.filter((g: any) => !idsToDelete.includes(g.id)) || [],
      })).filter((meal: any) => meal.groceries && meal.groceries.length > 0);

      setLocalMealsData(updatedMealsData);

      if (deleteMultiple) {
        setCheckedItems([]);
      }

      if (onRefresh) {
        onRefresh();
      }

      setShowDeleteModal(false);
      setItemToDelete(null);
      setDeleteMultiple(false);
    } catch (err: any) {
      AppAlert.show("error", err?.message || "Failed to delete groceries");
      setShowDeleteModal(false);
    }
  };

  const handleDeleteCheckedItems = () => {
    if (checkedItems.length === 0) {
      AppAlert.show("info", "Please select items to delete");
      return;
    }
    setDeleteMultiple(true);
    setShowDeleteModal(true);
  };

  return (
    <AppView
      style={[
        styles.container,
        { backgroundColor: theme.homeBg, paddingTop: insets.top },
      ]}>
      <CommonHeaderNewsContents
        menuIconPressScreen="NutritionDashboard"
        type={'calories'}
        onBackPress={handleBackPress}
      />

      <AppText style={[styles.title, { color: theme.text }]}>
        Grocery List
      </AppText>

      <View style={styles.contentContainer}>
        <View style={[styles.tabContainer, { backgroundColor: theme.appBackground3 }]}>
          <TouchableOpacity
            onPress={() => {
              setSelectedButton(0);
              if (startDate && endDate) {
                resetPagination();
                fetchGroceries(startDate, endDate, 1, false);
              }
            }}
            style={[styles.tab, selectedButton === 0 && styles.activeTab]}>
            <AppText style={[styles.tabText, { color: selectedButton === 0 ? Colors.white : theme.text }]}>
              Grocery List
            </AppText>
          </TouchableOpacity>
          <TouchableOpacity
            onPress={() => {
              setSelectedButton(1);
              if (startDate && endDate) {
                resetPagination();
                fetchGroceries(startDate, endDate, 1, false);
              }
            }}
            style={[styles.tab, selectedButton === 1 && styles.activeTab]}>
            <AppText style={[styles.tabText, { color: selectedButton === 1 ? Colors.white : theme.text },]}>
              Pantry
            </AppText>
          </TouchableOpacity>
        </View>

        <View style={[styles.listWrapperContainer, { backgroundColor: theme.appBackground4 }]}>
          {selectedButton === 0 ? (
            <View style={[styles.dateContainer, { backgroundColor: theme.appBackground4 }]}>
              <View style={styles.leftIcons}>
                <View style={styles.iconWrapper}>
                  <CalenderIcon width={16} height={16} fill={Colors.red1} />
                </View>
                <TouchableOpacity
                  onPress={() =>
                    navigation.navigate('GroceryCheckHistory', {
                      selectedTab: selectedButton,
                      date,
                      startDate,
                      endDate,
                    })
                  }
                  style={styles.iconWrapperSmall}>
                  <History width={20} height={20} fill={Colors.gray} />
                </TouchableOpacity>
                <Text style={[styles.dateText, { color: theme.text1 }]}>
                  {date}
                </Text>
              </View>
              <TouchableOpacity
                onPress={() => {
                  navigation.goBack();
                }}
                style={styles.rightIcon}>
                <ArrowDown width={12} height={12} fill={Colors.red1} />
              </TouchableOpacity>
            </View>
          ) : (
            <View style={[styles.pantryTextView, { backgroundColor: theme.appBackground4 }]}>
              <AppText style={styles.pantryText}>Pantry Items</AppText>
            </View>
          )}
          <FlatList
            data={selectedButton === 0 ? formattedRecipes : pantryRecipes}
            keyExtractor={item => item.id}
            renderItem={selectedButton === 0 ? renderRecipe : renderPantry}
            showsVerticalScrollIndicator={false}
            contentContainerStyle={styles.containerList}
            onEndReached={selectedButton === 0 ? handleLoadMore : undefined}
            onEndReachedThreshold={0.5}
            ListFooterComponent={selectedButton === 0 ? renderFooter : null}
            ListEmptyComponent={
              <View style={styles.emptyContainer}>
                <AppText style={[styles.emptyText, { color: theme.text1 }]}>
                  {selectedButton === 0
                    ? 'No groceries available for selected dates'
                    : 'No pantry items available'}
                </AppText>
              </View>
            }
          />
        </View>
      </View>

      {selectedButton === 0 && checkedItems.length > 0 && (
        <View style={[styles.appButtonContainer, { marginBottom: screenHeight * 0.12 }]}>
          <AppButton
            title={`Delete Selected Items (${checkedItems.length})`}
            bgColor={Colors.red1}
            onPress={handleDeleteCheckedItems}
            textColor={Colors.white}
          />
        </View>
      )}

      {selectedButton === 1 && (
        <View style={[styles.appButtonContainer, { marginBottom: screenHeight * 0.12 }]}>
          <AppButton
            title="Generate Recipes Using Selected Items"
            bgColor={
              isselectedPantry.length === 0 ? Colors.redDisable : Colors.red1
            }
            onPress={handleConfirm}
            textColor={Colors.white}
            disabled={isselectedPantry.length === 0}
          />
        </View>
      )}

      <Modal
        visible={showDeleteModal}
        transparent
        animationType="fade"
        onRequestClose={() => setShowDeleteModal(false)}>
        <View style={styles.modalOverlay}>
          <View style={[styles.modalContainer, { backgroundColor: theme.appBackground6 }]}>
            <AppText style={[styles.modalTitle, { color: theme.text }]}>
              {deleteMultiple
                ? `Delete ${checkedItems.length} Selected Item${checkedItems.length > 1 ? 's' : ''}?`
                : 'Confirm Item Deletion'}
            </AppText>
            <View style={styles.modalButtonRow}>
              <TouchableOpacity
                style={[styles.modalBtn, { backgroundColor: theme.level5 }]}
                onPress={() => {
                  setShowDeleteModal(false);
                  setDeleteMultiple(false);
                  setItemToDelete(null);
                }}>
                <Text style={styles.cancelText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.modalBtn, styles.confirmBtn]}
                onPress={handleConfirmDelete}
                disabled={deleteLoading}>
                <Text style={styles.confirmText}>{deleteLoading ? 'Deleting...' : 'Confirm'}</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </AppView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  title: {
    fontFamily: Fonts.DrukWideBold,
    fontSize: moderateScale(18),
    textAlign: 'center',
    marginTop: moderateScale(10),
  },
  tabContainer: {
    flexDirection: 'row',
    borderRadius: 12,
    alignSelf: 'center',
    marginTop: moderateScale(20),
    padding: moderateScale(6),
  },
  tab: {
    flex: 1,
    paddingVertical: moderateScale(10),
    alignItems: 'center',
    borderRadius: 8,
  },
  activeTab: {
    backgroundColor: Colors.red1,
  },
  tabText: {
    fontSize: moderateScale(15),
    fontFamily: Fonts.OutfitSemiBold,
  },
  listWrapperContainer: {
    flex: 1,
    borderRadius: moderateScale(12),
    marginTop: moderateScale(16),
    marginHorizontal: moderateScale(6),
    marginBottom: moderateScale(16),
  },
  dateContainer: {
    paddingVertical: moderateScale(14),
    justifyContent: 'center',
    marginTop: moderateScale(10),
    marginBottom: moderateScale(15),
  },
  pantryTextView: {
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: moderateScale(8),
  },
  contentContainer: {
    paddingHorizontal: moderateScale(12),
    flex: 1,
  },
  pantryText: {
    textAlign: 'center',
  },
  itemNameWrapper: {
    width: moderateScale(100),
    alignItems: 'flex-start',
  },
  itemQtyWrapper: {
    width: moderateScale(120),
    alignItems: 'flex-start',
  },
  recipeSection: {
    paddingHorizontal: moderateScale(10),
    paddingBottom: moderateScale(10),
  },
  recipeTitle: {
    fontFamily: Fonts.OutfitRegular,
    fontSize: moderateScale(12),
    marginLeft: moderateScale(6),
    marginTop: moderateScale(4),
  },
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderRadius: 12,
    paddingVertical: moderateScale(8),
    paddingHorizontal: moderateScale(10),
    marginVertical: moderateScale(4),
  },
  foodIcon: {
    backgroundColor: Colors.redDisable,
    borderRadius: 8,
    padding: moderateScale(8),
    marginRight: moderateScale(12),
  },
  leftSection: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
    justifyContent: 'space-between',
  },
  itemName: {
    fontFamily: Fonts.OutfitBold,
    fontSize: moderateScale(14),
  },
  itemQty: {
    fontFamily: Fonts.OutfitMedium,
    fontSize: moderateScale(12),
    color: Colors.red1,
    marginLeft: moderateScale(8),
    textAlign: 'left',
  },
  rightSection: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  checkCircle: {
    width: moderateScale(22),
    height: moderateScale(22),
    borderRadius: 11,
    borderWidth: 2,
    borderColor: Colors.gray5,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Colors.gray6,
    marginRight: moderateScale(12),
  },
  tickWrapper: {
    position: 'absolute',
    right: moderateScale(-2),
    top: moderateScale(-2),
  },
  leftSectionDate: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  leftIcons: {
    position: 'absolute',
    left: moderateScale(8),
    top: 0,
    bottom: 0,
    flexDirection: 'row',
    alignItems: 'center',
  },
  iconWrapper: {
    width: moderateScale(28),
    height: moderateScale(28),
    borderRadius: moderateScale(6),
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: moderateScale(6),
  },
  iconWrapperSmall: {
    width: moderateScale(26),
    height: moderateScale(26),
    borderRadius: moderateScale(6),
    alignItems: 'flex-start',
    justifyContent: 'center',
  },
  rightIcon: {
    position: 'absolute',
    right: moderateScale(10),
    top: 0,
    bottom: 0,
    justifyContent: 'center',
    alignItems: 'center',
  },
  dateText: {
    alignSelf: 'center',
    fontFamily: Fonts.OutfitBold,
    fontSize: moderateScale(14),
  },
  containerList: {
    paddingBottom: screenWidth * 0.25,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: Colors.brownOverlay50,
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalContainer: {
    width: '85%',
    borderRadius: 12,
    paddingVertical: moderateScale(20),
    paddingHorizontal: moderateScale(16),
  },
  modalTitle: {
    fontFamily: Fonts.SyneBold,
    fontSize: moderateScale(20),
    textAlign: 'center',
    marginBottom: moderateScale(40),
    marginTop: moderateScale(30),
  },
  modalButtonRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: moderateScale(10),
    marginBottom: moderateScale(20),
    gap: moderateScale(35),
  },
  modalBtn: {
    flex: 1,
    paddingVertical: moderateScale(10),
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  confirmBtn: {
    backgroundColor: Colors.red1,
  },
  cancelText: {
    fontFamily: Fonts.OutfitSemiBold,
    fontSize: moderateScale(14),
    color: Colors.white,
  },
  confirmText: {
    fontFamily: Fonts.OutfitSemiBold,
    fontSize: moderateScale(14),
    color: Colors.white,
  },
  appButtonContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: moderateScale(12),
    marginTop: moderateScale(10),
  },
  filledCircle: {
    backgroundColor: Colors.gray6,
    borderColor: Colors.gray5,
  },
  innerCircle: {
    width: moderateScale(12),
    height: moderateScale(12),
    borderRadius: 6,
    backgroundColor: Colors.red1,
  },
  footerLoader: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: moderateScale(16),
  },
  loadingText: {
    fontFamily: Fonts.OutfitRegular,
    fontSize: moderateScale(12),
    marginLeft: moderateScale(8),
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: moderateScale(40),
  },
  emptyText: {
    fontFamily: Fonts.OutfitRegular,
    fontSize: moderateScale(14),
    textAlign: 'center',
  },
});
