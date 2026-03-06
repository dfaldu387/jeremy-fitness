import NewsStackHeader from "@components/custom/NewsStackHeader";
import { useTheme } from "@context/ThemeContext";
import { useNavigation } from "@react-navigation/native";
import { Colors, Fonts, Sizes, screenHeight } from "@styles";
import React, { useCallback, useEffect, useState } from "react";
import {
    View,
    Text,
    StyleSheet,
    TouchableOpacity,
    ScrollView,
    RefreshControl,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { moderateVerticalScale } from "react-native-size-matters";

import { AppLoader, AppView } from "@components/shared";
import { useFetchContent } from "@customHooks";
import { DocumentList, MuteList, NewspaperList } from "@svgs/index";

export default function CenterNewsScreen() {
    const { theme } = useTheme();
    const insets = useSafeAreaInsets();
    const navigation = useNavigation<any>();
    const { fetchContent, data, loading } = useFetchContent();
    const [refreshing, setRefreshing] = useState(false);

    useEffect(() => {
        fetchContent("", 1, 10);
    }, []);

    const onRefresh = useCallback(async () => {
        try {
            setRefreshing(true);
            await fetchContent("", 1, 10);
        } finally {
            setRefreshing(false);
        }
    }, [fetchContent]);

    const dataArray = Array.isArray(data) ? data : [];
    const updateItem = dataArray.find((item) => item.type === "update");
    const newsItem = dataArray.find((item) => item.type === "news");
    const wellnessItem = dataArray.find((item) => item.type === "wellness");

    const noData = !loading && !updateItem && !newsItem && !wellnessItem;

    return (
        <AppView
            style={[
                styles.container,
                {
                    backgroundColor: theme.appBackground1,
                    paddingTop: insets.top,
                    paddingBottom: screenHeight * 0.12,
                },
            ]}>

            <NewsStackHeader
                onPress={() => navigation.goBack()} />

            {loading && !refreshing ? (
                <AppLoader visible={true} />
            ) : noData ? (
                <View style={styles.noDataContainer}>
                    <Text style={[styles.noDataText, { color: theme.text }]}>
                        No Data Found
                    </Text>
                </View>
            ) : (
                <ScrollView
                    contentContainerStyle={styles.scrollContent}
                    showsVerticalScrollIndicator={false}
                    refreshControl={
                        <RefreshControl
                            refreshing={refreshing}
                            onRefresh={onRefresh}
                            colors={[Colors.red1]}
                            tintColor={Colors.red1}
                        />
                    }>

                    {updateItem && (
                        <View style={styles.section}>
                            <View style={styles.sectionHeader}>
                                <Text style={[styles.sectionTitle, { color: theme.text }]}>
                                    Updates
                                </Text>
                                <TouchableOpacity>
                                    <Text style={styles.editText}>Edit</Text>
                                </TouchableOpacity>
                            </View>
                            <TouchableOpacity
                                onPress={() => navigation.navigate('NewsStack', { screen: 'UpdatesLaunchScreen', params: { updateItem } })}
                                style={[
                                    styles.cardVertical,
                                    { backgroundColor: theme.appBackground3 },
                                ]}>
                                <DocumentList fill={Colors.red1} />
                                <Text style={[styles.cardTextCentered, { color: theme.text }]}>
                                    {updateItem.title}
                                </Text>
                            </TouchableOpacity>
                        </View>
                    )}

                    {newsItem && (
                        <View style={styles.section}>
                            <Text style={[styles.sectionTitle, { color: theme.text }]}>
                                News
                            </Text>
                            <TouchableOpacity
                                onPress={() => navigation.navigate('NewsHomeStack', { screen: 'NewsDetails', params: { newsItem } })}
                                style={[
                                    styles.cardVertical,
                                    { backgroundColor: theme.appBackground3 },
                                ]}>
                                <NewspaperList fill={Colors.red1} />
                                <Text style={[styles.cardTextCentered, { color: theme.text }]}>{newsItem.title}</Text>
                            </TouchableOpacity>
                        </View>
                    )}

                    {wellnessItem && (
                        <View style={styles.section}>
                            <Text style={[styles.sectionTitle, { color: theme.text }]}>
                                Wellness3.0 Podcast
                            </Text>
                            <TouchableOpacity
                                onPress={() => navigation.navigate('Categories', { screen: 'PodcastMusicScreen', params: { episode: wellnessItem } })}
                                style={[
                                    styles.cardVertical,
                                    { backgroundColor: theme.appBackground3 },
                                ]}>
                                <MuteList fill={Colors.red1} />
                                <Text style={[styles.cardTextCentered, { color: theme.text }]}>
                                    {wellnessItem.title}
                                </Text>
                            </TouchableOpacity>
                        </View>
                    )}
                </ScrollView>
            )}
        </AppView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: Colors.black,
    },
    section: {
        marginTop: moderateVerticalScale(20),
    },
    scrollContent: {
        paddingHorizontal: Sizes.padding1,
        paddingBottom: Sizes.large2,
    },
    sectionHeader: {
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "center",
    },
    sectionTitle: {
        fontSize: moderateVerticalScale(20),
        marginBottom: moderateVerticalScale(4),
        fontFamily: Fonts.PoppinsMedium,
    },
    editText: {
        color: Colors.red1,
        fontSize: moderateVerticalScale(16),
        fontFamily: Fonts.PoppinsMedium,
    },
    cardVertical: {
        borderRadius: 12,
        paddingVertical: moderateVerticalScale(20),
        paddingHorizontal: moderateVerticalScale(16),
        justifyContent: "center",
        alignItems: "center",
    },
    cardTextCentered: {
        fontSize: moderateVerticalScale(14),
        textAlign: "center",
        fontFamily: Fonts.PoppinsMedium,
        marginTop: moderateVerticalScale(20),
    },
    noDataContainer: {
        flex: 1,
        justifyContent: "center",
        alignItems: "center",
    },
    noDataText: {
        fontSize: moderateVerticalScale(16),
        fontFamily: Fonts.PoppinsMedium,
    },
});
