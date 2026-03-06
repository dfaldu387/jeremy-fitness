import { ScrollView, StyleSheet, TouchableOpacity, View } from 'react-native'
import React, { useState } from 'react'
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { moderateScale } from 'react-native-size-matters';
import { Colors, Fonts, screenHeight } from '@styles';
import { useTheme } from '@context/ThemeContext';
import { useRoute } from '@react-navigation/native';
import { AppAlert, AppLoader, AppText, AppView } from '@components/shared';
import { formatThreeDividerDate, onShare } from './../../function';
import CommonHeaderNewsContents from '@components/custom/CommonHeaderNewsContents';
import { useAddToFavourites } from '@customHooks';
import { ArrowShare, Favourite } from '@svgs/index';

const NewsDetails = () => {
  const { theme } = useTheme();
  const insets = useSafeAreaInsets();
  const route = useRoute<any>();
  const { newsItem } = route.params || {};
  const [isFavourite, setIsFavourite] = useState<boolean>(newsItem?.isFavourite || false);
  const { addToFavourites, loading } = useAddToFavourites();

  const handleToggleFavourite = async () => {
    try {
      const response = await addToFavourites(
        newsItem?.user_id,
        newsItem?.id,
        "news"
      );
      AppAlert.show("Success", response?.message);
      setIsFavourite(!!response?.isFavourite);
    } catch (err: any) {
      AppAlert.show("Error", err?.message || "Something went wrong");
    }
  };

  return (
    <AppView style={[styles.container, { backgroundColor: theme.appBackground1, paddingTop: insets.top, paddingBottom: screenHeight * 0.12 }]}>
      <CommonHeaderNewsContents type={'news'} />

      <AppText style={styles.title}>News</AppText>

      <ScrollView
        style={styles.content}
        contentContainerStyle={styles.scrollView}
        showsVerticalScrollIndicator={false}>

        <View style={styles.actionsInline}>
          <TouchableOpacity
            onPress={() => handleToggleFavourite()}
            style={styles.inlineIcon}
            accessibilityRole="button"
            accessibilityLabel={'Add to favorites'}>
            <Favourite fill={!isFavourite ? theme.level4 : Colors.red1} width={20} height={20} />
          </TouchableOpacity>
          <TouchableOpacity
            onPress={() => onShare(newsItem)}
            style={styles.inlineIcon}
            accessibilityRole="button"
            accessibilityLabel="Share">
            <ArrowShare fill={theme.level4} width={20} height={20} />
          </TouchableOpacity>
        </View>

        <AppText style={styles.updateTitle}>{newsItem?.title}</AppText>

        <AppText style={styles.date}>{newsItem?.created_date ? formatThreeDividerDate(newsItem.created_date) : ""}</AppText>

        <AppText style={styles.description}>
          {newsItem?.details}
        </AppText>
        <AppLoader visible={loading} />
      </ScrollView>
    </AppView>
  )
}

export default NewsDetails;

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    paddingHorizontal: moderateScale(16),
    alignItems: "center",
  },
  title: {
    textAlign: "center",
    marginTop: moderateScale(20),
    fontSize: moderateScale(24),
    fontFamily: Fonts.SyneBold
  },
  content: {
    paddingHorizontal: 16,
  },
  updateTitle: {
    color: Colors.red1,
    fontSize: moderateScale(16),
    fontFamily: Fonts.SyneBold,
    marginBottom: moderateScale(4),
  },
  date: {
    fontSize: moderateScale(14),
    marginBottom: moderateScale(18),
    fontFamily: Fonts.OutfitRegular
  },
  description: {
    fontSize: moderateScale(14),
    fontFamily: Fonts.OutfitRegular,
    color: Colors.black6,
    lineHeight: moderateScale(18)
  },
  scrollView: {
    paddingBottom: moderateScale(100)
  },
  actionsInline: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'flex-end',
    gap: moderateScale(12),
  },
  inlineIcon: {
    padding: moderateScale(4),
  },
}); 