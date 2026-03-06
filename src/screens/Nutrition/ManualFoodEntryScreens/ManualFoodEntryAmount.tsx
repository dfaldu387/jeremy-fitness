import React, { useState, useRef, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TextInput,
  Modal,
  Image,
} from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import { useNavigation, useRoute } from '@react-navigation/native';
import { useTheme } from '@context/ThemeContext';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { moderateScale } from 'react-native-size-matters';
import { Colors, Fonts } from '@styles';
import { AppButton, AppIcons, AppText, AppView } from '@components/shared';
import CommonHeaderNewsContents from '@components/custom/CommonHeaderNewsContents';
import { ScrollView } from 'react-native-gesture-handler';
import gifs from '@gifs/index';
import { useFoodEntry } from '@customHooks';
import FastImage from 'react-native-fast-image';
import { SearchText } from '@svgs/index';

const ITEM_HEIGHT = moderateScale(30);
const VISIBLE_ITEMS = 5;

export default function ManualFoodEntryAmount() {
  const navigation = useNavigation<any>();
  const { theme } = useTheme();
  const insets = useSafeAreaInsets();
  const route = useRoute<any>();
  const { food_type, selectedFood, searchText } = route.params || {};

  const [digit1, setDigit1] = useState(0);
  const [digit2, setDigit2] = useState(0);
  const [digit3, setDigit3] = useState(0);
  const [showAnalyzingModal, setShowAnalyzingModal] = useState(false);

  const { analyzeFoodFromText } = useFoodEntry();

  const getAmount = () => digit1 * 100 + digit2 * 10 + digit3;

  const amount = getAmount();

  const isAmountZero = amount === 0;

  const handleBackPress = () => navigation.goBack();
  const handleConfirm = () => {
    if (isAmountZero) return;
    analyzeFood();
  };

  const DigitScroll = ({
    value,
    onSelect,
  }: {
    value: number;
    onSelect: (num: number) => void;
  }) => {
    const ref = useRef<FlatList>(null);
    const data = Array.from({ length: 10 }, (_, i) => i);
    const isInitialized = useRef(false);

    useEffect(() => {
      if (!isInitialized.current && ref.current) {
        setTimeout(() => {
          ref.current?.scrollToOffset({
            offset: value * ITEM_HEIGHT,
            animated: false,
          });
          isInitialized.current = true;
        }, 100);
      }
    }, []);

    const handleSnapToNearest = (event: any) => {
      const offsetY = event.nativeEvent.contentOffset.y;
      const index = Math.round(offsetY / ITEM_HEIGHT);
      const clampedIndex = Math.max(0, Math.min(9, index));

      ref.current?.scrollToOffset({
        offset: clampedIndex * ITEM_HEIGHT,
        animated: true,
      });

      onSelect(clampedIndex);
    };

    return (
      <View style={styles.scrollWrapper}>
        <FlatList
          ref={ref}
          data={data}
          keyExtractor={item => item.toString()}
          renderItem={({ item }) => (
            <View style={styles.digitItem}>
              <Text
                style={[
                  styles.digitText,
                  {
                    color: theme.text,
                    opacity: item === value ? 1 : 0.4,
                  },
                ]}
              >
                {item}
              </Text>
            </View>
          )}
          showsVerticalScrollIndicator={false}
          decelerationRate="fast"
          bounces={false}
          scrollEventThrottle={16}
          snapToInterval={ITEM_HEIGHT}
          snapToAlignment="center"
          onMomentumScrollEnd={handleSnapToNearest}
          onScrollEndDrag={handleSnapToNearest}
          getItemLayout={(_, index) => ({
            length: ITEM_HEIGHT,
            offset: ITEM_HEIGHT * index,
            index,
          })}
          contentContainerStyle={{
            paddingVertical: ITEM_HEIGHT * 2,
          }}
          nestedScrollEnabled
          removeClippedSubviews={false}
          inverted={true}
        />
      </View>
    );
  };

  const analyzeFood = async () => {
    setShowAnalyzingModal(true);
    const response = await analyzeFoodFromText(selectedFood?.dish_name, `${amount} grams`);
    setShowAnalyzingModal(false);

    if (response) {
      navigation.navigate('ManualFoodEntryTime', {
        food_type,
        selectedFood: response.data,
        amount: amount.toString(),
        searchText,
        analysis: response,
        fromText: true
      });
    }
  };

  return (
    <AppView
      style={[
        styles.container,
        { backgroundColor: theme.homeBg, paddingTop: insets.top },
      ]}
    >
      <CommonHeaderNewsContents
        menuIconPressScreen="NutritionDashboard"
        type="calories"
        onBackPress={handleBackPress}
      />

      <AppText style={[styles.title, { color: theme.text }]}>
        Manual Food Entry
      </AppText>

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.containerScrollView}
        nestedScrollEnabled={true}
        scrollEnabled={true}
      >
        <View
          style={[
            styles.searchContainer,
            { backgroundColor: theme.appBackground3 },
          ]}
        >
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
          ]}
        >
          <Text style={[styles.quantityTitle, { color: theme.text }]}>
            Quantity / Amount
          </Text>

          <View style={styles.selectedFoodContainer}>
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

          <View
            style={[
              styles.amountBox,
              { backgroundColor: theme.appBackground4 }]}>
            <Text style={[styles.amountLabel, { color: theme.homeTitle }]}>
              amount / quantity (grams)
            </Text>

            <View style={styles.scrollContainer}>
              <LinearGradient
                colors={[theme.appBackground4, 'transparent']}
                style={styles.topGradient}
                pointerEvents="none"
              />

              <View style={styles.scrollInner}>
                <DigitScroll value={digit1} onSelect={setDigit1} />
                <DigitScroll value={digit2} onSelect={setDigit2} />
                <DigitScroll value={digit3} onSelect={setDigit3} />
              </View>

              <View
                style={[
                  styles.centerHighlight,
                  { backgroundColor: theme.level5 },
                ]}
                pointerEvents="none"
              />

              <LinearGradient
                colors={['transparent', theme.appBackground4]}
                style={styles.bottomGradient}
                pointerEvents="none"
              />
            </View>
          </View>

          <AppButton
            title="Confirm Amount & Select Time"
            onPress={handleConfirm}
            bgColor={isAmountZero ? Colors.redDisable : Colors.red1}
            textColor={Colors.white}
            style={styles.confirmButton}
            disabled={isAmountZero}
          />
        </View>
      </ScrollView>

      <Modal
        visible={showAnalyzingModal}
        transparent
        animationType="fade"
        onRequestClose={() => { }}>
        <View style={styles.modalOverlay}>
          <View style={[styles.analyzingModalContent, { backgroundColor: theme.appBackground2 }]}>
            <FastImage
              source={gifs.Loading}
              style={styles.loadingGif}
              resizeMode={FastImage.resizeMode.contain}
            />
            <View style={styles.analyzingTextBox}>
              <AppText style={[styles.analyzingText, { color: theme.text }]}>
                Analyzing.. Preparing to log.{'\n'}This may take a minute
              </AppText>
            </View>
          </View>
        </View>
      </Modal>
    </AppView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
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
    marginTop: moderateScale(40),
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
  quantityTitle: {
    fontFamily: Fonts.SyneBold,
    fontSize: moderateScale(15),
    textAlign: 'center',
    marginBottom: moderateScale(14),
  },
  selectedFoodContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 12,
    padding: moderateScale(12),
    marginBottom: moderateScale(12),
    paddingLeft: moderateScale(2),
  },
  foodIcon: {
    backgroundColor: Colors.redDisable,
    borderRadius: 8,
    padding: moderateScale(8),
  },
  foodName: {
    fontFamily: Fonts.OutfitMedium,
    fontSize: moderateScale(15),
    marginLeft: moderateScale(20),
    width: '65%'
  },
  amountBox: {
    borderRadius: 12,
    paddingBottom: moderateScale(16),
    paddingTop: moderateScale(5),
    paddingHorizontal: moderateScale(16),
    alignItems: 'center',
  },
  amountLabel: {
    fontFamily: Fonts.OutfitSemiBold,
    fontSize: moderateScale(12),
    marginBottom: moderateScale(12),
  },
  scrollContainer: {
    position: 'relative',
    width: '100%',
    height: ITEM_HEIGHT * VISIBLE_ITEMS,
    borderRadius: moderateScale(20),
    overflow: 'hidden',
    justifyContent: 'center',
    alignItems: 'center',
  },
  digitText: {
    fontFamily: Fonts.OutfitSemiBold,
    fontSize: moderateScale(16),
    opacity: 0.6,
  },
  digitItem: {
    justifyContent: 'center',
    alignItems: 'center',
    height: ITEM_HEIGHT,
  },
  scrollWrapper: {
    width: moderateScale(40),
    height: ITEM_HEIGHT * VISIBLE_ITEMS,
    overflow: 'hidden',
    marginHorizontal: moderateScale(4),
  },
  scrollInner: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    height: '100%',
    zIndex: 1,
  },
  topGradient: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: ITEM_HEIGHT * 2,
    zIndex: 2,
  },
  bottomGradient: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    height: ITEM_HEIGHT * 2,
    zIndex: 2,
  },
  centerHighlight: {
    position: 'absolute',
    top: ITEM_HEIGHT * 2,
    left: 0,
    right: 0,
    height: ITEM_HEIGHT,
    zIndex: 0,
    borderRadius: moderateScale(20),
  },
  amountDisplay: {
    fontFamily: Fonts.OutfitSemiBold,
    fontSize: moderateScale(16),
    marginTop: moderateScale(12),
  },
  confirmButton: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: moderateScale(14),
    borderRadius: 10,
    marginTop: moderateScale(20),
  },
  confirmText: {
    fontFamily: Fonts.OutfitSemiBold,
    fontSize: moderateScale(15),
    color: Colors.white,
  },
  containerScrollView: {
    paddingBottom: moderateScale(40),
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
  modalOverlay: {
    flex: 1,
    backgroundColor: Colors.black18,
    justifyContent: 'center',
    alignItems: 'center',
  },
  analyzingModalContent: {
    width: '80%',
    borderRadius: moderateScale(16),
    padding: moderateScale(24),
    alignItems: 'center',
  },
  analyzingTextBox: {
    width: '100%',
    paddingVertical: moderateScale(16),
    paddingHorizontal: moderateScale(20),
    borderRadius: moderateScale(12),
    alignItems: 'center',
  },
  analyzingText: {
    fontFamily: Fonts.OutfitMedium,
    fontSize: moderateScale(14),
    textAlign: 'center',
    lineHeight: moderateScale(22),
  },
  loadingGif: {
    width: moderateScale(60),
    height: moderateScale(60),
    justifyContent: 'center',
  },
});
