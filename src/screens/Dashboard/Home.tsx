import React, { useEffect, useState } from 'react';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { View, StyleSheet, TouchableOpacity, ScrollView, FlatList } from 'react-native';
import { Colors, Fonts, screenWidth, Sizes } from '@styles';
import { AppText, AppView } from '@components/shared';
import { useTheme } from '@context/ThemeContext';
import HomeHeader from '../../components/custom/HomeScreenHeader';
import { SUGGESTIONS } from '../../constants';
import { ProviderType, useAppContext } from '@context/index';
import { moderateScale } from 'react-native-size-matters';
import { LocalGetHelper, LocalSetHelper } from '@helper';
import {
  Platform,
  Chat,
  Book,
  Twitter,
  Calendar,
  Earth,
} from '@svgs/index';

const Home = () => {
  const insets = useSafeAreaInsets();
  const { appState, dispatch } = useAppContext();
  const { theme } = useTheme();
  const [suggestionVisible, setSuggestionVisible] = useState(false);
  const [currentSuggestion, setCurrentSuggestion] = useState<string | any>(null);
  const suggestionKey: any = LocalGetHelper.suggestionKey();

  useEffect(() => {
    Suggestion()
    const time = setTimeout(() => {
      if (!suggestionKey) {
        showSuggestion(appState.currentSuggestion);
      }
    }, 1000);
    if (appState.suggestionVisible === false) {
      setSuggestionVisible(false);
    }
    return () => clearTimeout(time)
  }, [appState.currentSuggestion, appState.suggestionVisible]);

  const showSuggestion = (suggestionId: any) => {
    const suggestion = SUGGESTIONS[suggestionId];
    if (suggestion) {
      LocalSetHelper.suggestionKey(suggestionId);
      setSuggestionVisible(true);
      setCurrentSuggestion(suggestion);
    }
  };

  const Suggestion = () => {
    dispatch({ type: ProviderType.SuggestionVisible, payload: false });
    setCurrentSuggestion(null);
  }

  const favoritesData = [
    { id: "1", title: "Macros" },
    { id: "2", title: "Meals" },
    { id: "3", title: "Community Map" },
  ];

  return (
    <AppView style={[styles.container, { backgroundColor: theme.homeBg, paddingTop: insets.top }]}>
      <HomeHeader />
      <ScrollView
        contentContainerStyle={[
          styles.scrollContent,
          { paddingBottom: insets.bottom + Sizes.large3 },
        ]}
        showsVerticalScrollIndicator={false}>

        <View style={styles.sectionRow}>
          <AppText style={[styles.sectionTitle, { color: theme.homeTitle }]}>Tasks</AppText>
          <TouchableOpacity style={styles.editButtonPosition}>
            <AppText style={styles.editText}>Edit</AppText>
          </TouchableOpacity>
        </View>

        <View style={styles.favoritesGrid}>
          <TouchableOpacity style={[styles.favoriteCard, styles.favoriteCardGap, { backgroundColor: theme.homeSubBg }]}>
            <Platform fill={Colors.red1} />
            <AppText style={styles.cardText}>{`Platform\nNavigation`}</AppText>
          </TouchableOpacity>
          <TouchableOpacity style={[styles.favoriteCard, { backgroundColor: theme.homeSubBg }]}>
            <Chat fill={Colors.red1} />
            <AppText style={styles.cardText}>{`Learn About\nHai`}</AppText>
          </TouchableOpacity>
          <TouchableOpacity style={[styles.favoriteCard, { backgroundColor: theme.homeSubBg }]}>
            <Book fill={Colors.red1} />
            <AppText style={styles.cardText}>{`Teach Hai\nAbout You`}</AppText>
          </TouchableOpacity>
          <TouchableOpacity style={[styles.favoriteCard, { backgroundColor: theme.homeSubBg }]}>
            <Twitter fill={Colors.red1} />
            <AppText style={styles.cardText}>{`Follow Sapien\nEleven on X/Twitter`}</AppText>
          </TouchableOpacity>
        </View>

        <AppText style={[styles.sectionTitle, { color: theme.homeTitle }]}>Updates</AppText>
        <View style={[styles.updateCard, { backgroundColor: theme.homeSubBg }]}>
          <Calendar fill={Colors.red1} />
          <AppText style={styles.cardText}>Mobile App Launch Date</AppText>
        </View>

        <AppText style={[styles.sectionTitle, { color: theme.homeTitle }]}>News</AppText>
        <View style={[styles.updateCard, { backgroundColor: theme.homeSubBg }]}>
          <Earth fill={Colors.red1} />
          <AppText style={styles.cardText}>S11 Takes On Chicago Marathon</AppText>
        </View>
        <View style={[styles.updateCard, { backgroundColor: theme.homeSubBg }]}>
          <Earth fill={Colors.red1} />
          <AppText style={styles.cardText}>AI + Healthcare, the future!</AppText>
        </View>
        <AppText style={[styles.sectionTitle, { color: theme.homeTitle }]}>Favourites</AppText>
        <FlatList
          data={favoritesData}
          numColumns={3}
          scrollEnabled={false}
          contentContainerStyle={styles.flatListContent}
          showsVerticalScrollIndicator={false}
          keyExtractor={(item) => item.id}
          columnWrapperStyle={styles.flatListColumnWrapper}
          renderItem={({ item }) => (
            <TouchableOpacity
              style={[styles.card, styles.cardWidth, { backgroundColor: theme?.homeSubBg }]}>
              <Earth fill={Colors.red1} width={24} height={24} />
              <AppText style={[styles.cardTextFav, styles.cardTextFavStyle]}
                numberOfLines={2}
                ellipsizeMode="tail" >{item.title}</AppText>
            </TouchableOpacity>
          )}
        />

      </ScrollView>
      {/* {suggestionVisible && <SuggestionsModal visible={suggestionVisible} suggestion={currentSuggestion} />} */}
    </AppView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: Sizes.padding1,
    flexGrow: 1
  },
  titleRow: {
    marginTop: Sizes.padding3,
  },
  homeTitle: {
    fontSize: 32,
    fontFamily: Fonts.DrukWideBold,
    textAlign: 'center',
    alignSelf: 'center',
    fontWeight: '900'
  },
  editText: {
    color: Colors.red1,
    fontSize: moderateScale(16),
    fontFamily: Fonts.OutfitSemiBold
  },
  editButtonPosition: {
    position: 'absolute',
    right: 0,
    top: Sizes.padding2
  },
  sectionTitle: {
    fontFamily: Fonts.OutfitSemiBold,
    fontSize: Sizes.h3,
    marginTop: Sizes.padding3,
    marginBottom: moderateScale(10),
  },
  favoritesGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    gap: 12,
    marginBottom: Sizes.padding2
  },
  favoriteCard: {
    borderRadius: 14,
    width: '48%',
    alignItems: 'center',
    justifyContent: 'center',
    gap: Sizes.padding3,
    padding: Sizes.padding2
  },
  favoriteCardGap: {
    gap: Sizes.padding3
  },
  cardText: {
    fontSize: Sizes.h5,
    fontFamily: Fonts.OutfitMedium,
    textAlign: 'center',
    color: Colors.white,
    lineHeight: 25,
    letterSpacing: 0.18
  },
  updateCard: {
    borderRadius: 14,
    alignItems: 'center',
    marginBottom: Sizes.padding2,
    gap: Sizes.padding3,
    paddingVertical: Sizes.padding2
  },
  sectionRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  flatListContent: {
    paddingBottom: Sizes.padding3
  },
  flatListColumnWrapper: {
    justifyContent: "space-between",
    marginBottom: Sizes.padding2
  },
  card: {
    aspectRatio: 1,
    borderRadius: moderateScale(15),
    justifyContent: "center",
    alignItems: "center",
  },
  cardWidth: {
    width: screenWidth / 3 - Sizes.padding2 * 1.6
  },
  cardTextFav: {
    fontSize: Sizes.h5,
    fontFamily: Fonts.OutfitRegular,
    textAlign: 'center',
    flexShrink: 1,
    flexWrap: "wrap",
    width: "80%",
  },
  cardTextFavStyle: {
    paddingTop: Sizes.padding3,
    color: Colors.white
  },
});

export default Home;