import React, { useEffect, useState } from 'react';
import { useNavigation } from '@react-navigation/native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { View, Image, TouchableOpacity, FlatList, StyleSheet, ActivityIndicator, RefreshControl } from 'react-native';
import { Colors, Fonts, Sizes } from '@styles';
import images from '@images/index';
import { useTheme } from '@context/ThemeContext';
import { AppBackClose, AppLoader, AppText, AppView, ListFooterLoader } from '@components/shared';
import { useGiveaways } from '@customHooks';

const Giveaways = () => {
  const [selectedTab, setSelectedTab] = useState(0);
  const [page, setPage] = useState(1);
  const [loadingMore, setLoadingMore] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const insets = useSafeAreaInsets();
  const navigation = useNavigation<any>();
  const { theme } = useTheme();

  const { getGiveaways, activeGiveaways, inactiveGiveaways, pagination, loading } = useGiveaways();

  useEffect(() => {
    setPage(1);
    getGiveaways(1, 10);
  }, []);

  const displayData = selectedTab === 0 ? activeGiveaways : inactiveGiveaways;

  const handleLoadMore = async () => {
    if (loadingMore || !pagination?.hasNextPage) return;

    setLoadingMore(true);
    const nextPage = page + 1;
    await getGiveaways(nextPage, 10, true);
    setPage(nextPage);
    setLoadingMore(false);
  };

  const handleRefresh = async () => {
    setRefreshing(true);
    setPage(1);
    await getGiveaways(1, 10);
    setRefreshing(false);
  };

  const handleBackPress = () => {
    navigation.goBack();
  }

  const getTimeRemaining = (endDate: string) => {
    const now = new Date();
    const end = new Date(endDate);
    let diff = end.getTime() - now.getTime();

    if (diff <= 0) return "Expired";

    const days = Math.floor(diff / (1000 * 60 * 60 * 24));
    diff -= days * (1000 * 60 * 60 * 24);

    const hours = Math.floor(diff / (1000 * 60 * 60));
    diff -= hours * (1000 * 60 * 60);


    const minutes = Math.floor(diff / (1000 * 60));

    return `${days} days, ${hours} hours, ${minutes} minutes`;
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      day: '2-digit',
      month: 'long',
      year: 'numeric'
    });
  };

  const GiveawayItem = ({ item, onEnter }: any) => {
    const [imageError, setImageError] = useState(false);

    return (
      <View style={[styles.giveawayItem, { backgroundColor: theme.appBackground3 }]}>
        <Image
          source={imageError ? images.TShirt : { uri: item.image_url }}
          style={styles.image}
          resizeMode='cover'
          onError={() => setImageError(true)}
        />
        <View style={styles.itemContentContainer}>
          <AppText style={styles.title}>{item.product_name}</AppText>
          <AppText style={styles.subtitle}>Giveaway #{item.id}</AppText>
          <AppText style={styles.expiry}>
            {selectedTab === 0
              ? `Expires: ${getTimeRemaining(item.end_date)}`
              : `Expired: ${formatDate(item.end_date)}`}
          </AppText>
          <TouchableOpacity
            style={[styles.button, item.status !== 'active' && styles.buttonDisabled]}
            onPress={onEnter}
            disabled={item.status !== 'active'}>
            <AppText style={styles.buttonText}>{item.status === 'active' ? "ENTER GIVEAWAY" : "CLOSED"}</AppText>
          </TouchableOpacity>
        </View>
      </View>
    )
  }

  const handleClosePress = () => {
    navigation.goBack();
  }

  const renderItem = ({ item }: any) => (
    <GiveawayItem
      item={item}
      onEnter={() => navigation.navigate('GiveawayDetails', { giveaway: item })}
    />
  );

  const renderHeader = () => (
    <>
      <AppText style={styles.header}>Giveaways</AppText>

      <View style={[styles.tabContainer, styles.tabContainerPadding, { backgroundColor: theme.appBackground3 }]}>
        <TouchableOpacity style={[styles.tab, selectedTab === 0 && styles.activeTab]} onPress={() => setSelectedTab(0)} >
          <AppText style={[styles.tabText, { color: selectedTab === 0 ? Colors.white : theme.text }]}>Active Giveaways</AppText>
        </TouchableOpacity>
        <TouchableOpacity style={[styles.tab, selectedTab === 1 && styles.activeTab]} onPress={() => setSelectedTab(1)} >
          <AppText style={[styles.tabText, { color: selectedTab === 1 ? Colors.white : theme.text }]}>Past Giveaways</AppText>
        </TouchableOpacity>
      </View>

      <AppText style={styles.description}>
        {selectedTab === 0
          ? "Active giveaways are listed below. Tap the giveaway you wish to enter and complete the necessary steps to apply."
          : "Past Giveaways are listed below. If you have won please see notification to claim."}
      </AppText>
    </>
  );

  const renderFooter = () => {
    if (!loadingMore) return <View style={styles.footerSpacing} />;
    return (
      <View style={styles.footerLoader}>
        <ListFooterLoader />
      </View>
    );
  };

  return (
    <AppView style={[styles.container, { paddingTop: insets.top }]}>
      <AppLoader visible={loading && page === 1} />
      <AppBackClose onPress={handleBackPress} onClose={handleClosePress} />
      <FlatList
        data={displayData}
        renderItem={renderItem}
        keyExtractor={(item, index) => item.id?.toString() || index.toString()}
        ListHeaderComponent={renderHeader}
        ListFooterComponent={renderFooter}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.listContent}
        onEndReached={handleLoadMore}
        onEndReachedThreshold={0.5}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={handleRefresh}
            tintColor={Colors.red1}
            colors={[Colors.red1]}
          />
        }
      />
    </AppView>
  );
};

export default Giveaways;

const styles = StyleSheet.create({
  container: {
    flex: 1
  },
  header: {
    fontSize: 22,
    fontFamily: Fonts.SyneBold,
    textAlign: 'center',
    marginBottom: Sizes.padding1,
    marginTop: Sizes.padding3
  },
  tabContainer: {
    flexDirection: 'row',
    marginBottom: 12,
    borderRadius: 12
  },
  tab: {
    flex: 1,
    paddingVertical: 12,
    alignItems: 'center',
    borderRadius: 8
  },
  activeTab: {
    backgroundColor: Colors.red1
  },
  tabText: {
    fontSize: 16,
    fontWeight: '500',
    fontFamily: Fonts.OutfitBold
  },
  description: {
    fontFamily: Fonts.SyneBold,
    fontSize: 13, textAlign: 'center',
    marginBottom: 30,
    marginTop: Sizes.base,
    maxWidth: '85%',
    alignSelf: 'center'
  },
  giveawayItem: {
    borderRadius: 12,
    padding: 12,
    marginBottom: 14
  },
  image: {
    width: '100%',
    height: 150,
    borderRadius: 8
  },
  title: {
    fontFamily: Fonts.SyneBold,
    fontSize: 20,
    textAlign: 'center',
    paddingVertical: 17
  },
  subtitle: {
    fontSize: 12,
    fontFamily: Fonts.SyneBold
  },
  expiry: {
    marginBottom: 17,
    fontSize: 12,
    fontFamily: Fonts.SyneBold
  },
  button: {
    backgroundColor: Colors.red1,
    paddingVertical: Sizes.padding2,
    borderRadius: 7,
    width: '100%'
  },
  buttonDisabled: {
    opacity: 0.5
  },
  buttonText: {
    fontFamily: Fonts.OutfitBold,
    fontWeight: '600',
    fontSize: 15,
    textAlign: 'center',
    color: Colors.white
  },
  footerLoader: {
    paddingVertical: 20,
    alignItems: 'center',
    marginBottom: Sizes.large2
  },
  itemContentContainer: {
    flex: 1,
    alignItems: 'center'
  },
  tabContainerPadding: {
    padding: Sizes.base
  },
  footerSpacing: {
    marginBottom: Sizes.large2
  },
  listContent: {
    paddingHorizontal: Sizes.padding1
  }
});
