import React, { useState, useRef } from "react";
import {
    View,
    Text,
    StyleSheet,
    TouchableOpacity,
    FlatList,
    TextInput,
    Animated,
    Dimensions,
    Platform,
} from "react-native";
import { Swipeable } from "react-native-gesture-handler";
import { useTheme } from "@context/ThemeContext";
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { AppIcons, AppTabButton, DeleteConfirmationModal } from "@components/shared";
import { Colors, Fonts } from "@styles";
import { moderateScale } from "react-native-size-matters";
import { useNavigation } from "@react-navigation/native";
import { Logo, PlusChat, DeleteIcon, MenuCoaching } from "@svgs/index";
import { COMMON_STRINGS } from "@constants/strings";

const { width: SCREEN_WIDTH } = Dimensions.get('window');
const PANEL_WIDTH = SCREEN_WIDTH * 0.83;

const coachingData = [
    {
        id: "1",
        title: "Daily Wellness Check-in",
        date: "12/02/2024 @ 11:45 AM",
        description: "Lorem ipsum dolor sit amet, consectetur adipiscing elit, sed do eiusmod tempo",
        isFavorite: false,
    },
    {
        id: "2",
        title: "Daily Wellness Check-in",
        date: "12/02/2024 @ 11:45 AM",
        description: "Lorem ipsum dolor sit amet, consectetur adipiscing elit, sed do eiusmod tempo",
        isFavorite: true,
    },
    {
        id: "3",
        title: "Daily Wellness Check-in",
        date: "12/02/2024 @ 11:45 AM",
        description: "Lorem ipsum dolor sit amet, consectetur adipiscing elit, sed do eiusmod tempo",
        isFavorite: true,
    },
    {
        id: "4",
        title: "Daily Wellness Check-in",
        date: "12/02/2024 @ 11:45 AM",
        description: "Lorem ipsum dolor sit amet, consectetur adipiscing elit, sed do eiusmod tempo",
        isFavorite: false,
    },
    {
        id: "5",
        title: "Daily Wellness Check-in",
        date: "12/02/2024 @ 11:45 AM",
        description: "Lorem ipsum dolor sit amet, consectetur adipiscing elit, sed do eiusmod tempo",
        isFavorite: false,
    },
    {
        id: "6",
        title: "Daily Wellness Check-in",
        date: "12/02/2024 @ 11:45 AM",
        description: "Lorem ipsum dolor sit amet, consectetur adipiscing elit, sed do eiusmod tempo",
        isFavorite: false,
    },
];

type TabType = "history" | "favorites";

export default function DairyWellnessFavouritesAndHistory() {
    const insets = useSafeAreaInsets();
    const { theme } = useTheme();
    const navigation = useNavigation<any>();
    const [activeTab, setActiveTab] = useState<TabType>("history");
    const [searchText, setSearchText] = useState("");
    const [deleteModalVisible, setDeleteModalVisible] = useState(false);
    const [selectedItemToDelete, setSelectedItemToDelete] = useState<typeof coachingData[0] | null>(null);
    const swipeableRefs = useRef<{ [key: string]: Swipeable | null }>({});
    const currentlyOpenSwipeable = useRef<string | null>(null);

    const handlePressLogo = () => {
        navigation.reset({
            index: 0,
            routes: [{ name: 'Main' }],
        });
    };

    const toggleFavorite = (_itemId: string) => {
    };

    const closeAllSwipeables = (exceptItemId?: string) => {
        Object.keys(swipeableRefs.current).forEach((key) => {
            if (key !== exceptItemId && swipeableRefs.current[key]) {
                swipeableRefs.current[key]?.close();
            }
        });
    };

    const onSwipeableWillOpen = (itemId: string) => {
        closeAllSwipeables(itemId);
        currentlyOpenSwipeable.current = itemId;
    };

    const handleDeletePress = (item: typeof coachingData[0]) => {
        closeAllSwipeables();
        setSelectedItemToDelete(item);
        setDeleteModalVisible(true);
    };

    const handleConfirmDelete = () => {
        if (selectedItemToDelete) { }
        setDeleteModalVisible(false);
        setSelectedItemToDelete(null);
    };

    const renderRightActions = (
        _progress: Animated.AnimatedInterpolation<number>,
        dragX: Animated.AnimatedInterpolation<number>,
        item: typeof coachingData[0]
    ) => {
        const scale = dragX.interpolate({
            inputRange: [-100, 0],
            outputRange: [1, 0],
            extrapolate: 'clamp',
        });

        return (
            <TouchableOpacity
                style={styles.deleteAction}
                onPress={() => handleDeletePress(item)}>
                <Animated.View style={[styles.deleteIconContainer, { transform: [{ scale }] }]}>
                    <DeleteIcon width={35} height={35} color={Colors.white} />
                </Animated.View>
            </TouchableOpacity>
        );
    };

    const getFilteredData = () => {
        let filteredData = coachingData;

        if (activeTab === "favorites") {
            filteredData = coachingData.filter(item => item.isFavorite);
        }

        if (searchText.trim()) {
            filteredData = filteredData.filter(item =>
                item.title.toLowerCase().includes(searchText.toLowerCase()) ||
                item.description.toLowerCase().includes(searchText.toLowerCase())
            );
        }

        return filteredData;
    };

    const getDateColor = (title: string) => {
        const lowerTitle = title.toLowerCase();
        if (lowerTitle.includes("fitness")) return Colors.redFD4A5D;
        if (lowerTitle.includes("nutrition")) return Colors.yellowFFBA21;
        return Colors.tertiary8;
    };

    const CoachingCard = ({ item }: { item: typeof coachingData[0] }) => (
        <View style={[styles.coachingCard, { backgroundColor: theme.appBackground3 }]}>
            <View style={styles.cardContent}>
                <Text style={[styles.cardTitle, { color: theme.text }]}>{item.title}</Text>
                <Text style={[styles.cardDate, { color: getDateColor(item.title) }]}>{item.date}</Text>
                <Text style={styles.cardDescription} numberOfLines={2}>
                    {item.description}
                </Text>
            </View>
            <View style={styles.cardActions}>
                <TouchableOpacity
                    style={styles.actionButton}
                    onPress={() => toggleFavorite(item.id)}>
                    <AppIcons
                        type="AntDesign"
                        name={"heart"}
                        size={18}
                        color={item.isFavorite ? Colors.red1 : Colors.gray}
                    />
                </TouchableOpacity>
                <TouchableOpacity style={styles.actionButton}>
                    <AppIcons
                        type="Entypo"
                        name="share"
                        size={20}
                        color={Colors.gray}
                    />
                </TouchableOpacity>
            </View>
        </View>
    );

    const HeaderCenterNewsBoard = () => {
        return (
            <TouchableOpacity style={styles.logoContainer} onPress={handlePressLogo}>
                <Logo width={40} height={40} />
            </TouchableOpacity>
        );
    };

    const handleClosePanel = () => {
        navigation.goBack();
    };

    return (
        <View style={styles.container}>
            <View>
                <View style={styles.backdrop} />
            </View>

            <TouchableOpacity style={[styles.closeButton, { top: Platform.OS === 'android' ? insets.top + moderateScale(10) : insets.top }]} onPress={handleClosePanel}>
                <MenuCoaching width={20} height={20} fill={theme.appBackground10} />
            </TouchableOpacity>

            <View style={[styles.panel, {
                backgroundColor: theme.appBackground3,
                paddingTop: insets.top + 10,
            }]}>
                <HeaderCenterNewsBoard />
                <View style={styles.searchSection}>
                    <View style={styles.searchContainer}>
                        <AppIcons type="Feather" name="search" size={19} color={Colors.gray} />
                        <TextInput
                            placeholder={COMMON_STRINGS.SEARCH}
                            placeholderTextColor={Colors.gray}
                            value={searchText}
                            onChangeText={setSearchText}
                            style={[styles.searchInput, { color: theme.text }]}
                        />
                    </View>
                    <TouchableOpacity style={[styles.filterButton, { borderColor: theme.text }]}>
                        <PlusChat height={20} width={20} color={theme.text} />
                    </TouchableOpacity>
                </View>

                <View style={styles.tabContainer}>
                    <AppTabButton
                        tab="history"
                        label={COMMON_STRINGS.HISTORY}
                        icon={<AppIcons type="Octicons" name="history" size={18} color={activeTab === "history" ? theme.text : Colors.gray} />}
                        activeTab={activeTab}
                        onPress={() => setActiveTab("history")}
                    />
                    <AppTabButton
                        tab="favorites"
                        label={COMMON_STRINGS.FAVORITES}
                        icon={<AppIcons type="AntDesign" name="heart" size={18} color={activeTab === "favorites" ? theme.text : Colors.gray} />}
                        activeTab={activeTab}
                        onPress={() => setActiveTab("favorites")}
                    />
                </View>

                <FlatList
                    data={getFilteredData()}
                    keyExtractor={(item) => item.id}
                    renderItem={({ item }) => (
                        <View style={styles.swipeableWrapper}>
                            <Swipeable
                                ref={(ref) => { swipeableRefs.current[item.id] = ref; }}
                                renderRightActions={(_progress, dragX) => renderRightActions(_progress, dragX, item)}
                                overshootRight={false}
                                friction={2}
                                onSwipeableWillOpen={() => onSwipeableWillOpen(item.id)}>
                                <CoachingCard item={item} />
                            </Swipeable>
                        </View>
                    )}
                    contentContainerStyle={styles.bottomSpace}
                    showsVerticalScrollIndicator={false}
                />

                <DeleteConfirmationModal
                    visible={deleteModalVisible}
                    onClose={() => {
                        setDeleteModalVisible(false);
                        setSelectedItemToDelete(null);
                    }}
                    onConfirm={handleConfirmDelete}
                    title={COMMON_STRINGS.DELETE_CHAT}
                    message={COMMON_STRINGS.DELETE_CHAT_MESSAGE}
                    confirmButtonText={COMMON_STRINGS.CONFIRM_DELETE}
                />
            </View>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        flexDirection: 'row',
    },
    backdrop: {
        width: SCREEN_WIDTH - PANEL_WIDTH,
        height: '100%',
        backgroundColor: 'transparent',
    },
    closeButton: {
        position: 'absolute',
        left: moderateScale(10),
        zIndex: 10,
        padding: moderateScale(8),
    },
    panel: {
        flex: 1,
        width: PANEL_WIDTH,
        borderTopLeftRadius: moderateScale(20),
        borderBottomLeftRadius: moderateScale(20),
    },
    headerTitle: {
        fontSize: moderateScale(18),
        alignSelf: "center",
        marginTop: moderateScale(13),
        fontFamily: Fonts.DrukWideBold,
    },
    logoContainer: {
        alignItems: "center",
    },
    iconContainer: {
        padding: moderateScale(6),
        borderRadius: moderateScale(8),
        marginHorizontal: moderateScale(4),
        justifyContent: "center",
        alignItems: "center",
    },
    menuRow: {
        flexDirection: "row",
        alignItems: "center",
        gap: moderateScale(10)
    },
    menuTitle: {
        color: Colors.white,
        fontFamily: Fonts.OutfitBold,
    },
    flexRow: {
        flexDirection: "row",
    },
    divider: {
        height: 0.5,
        backgroundColor: Colors.gray,
    },
    searchSection: {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "center",
        marginTop: moderateScale(20),
        gap: moderateScale(10),
    },
    searchContainer: {
        width: "65%",
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "center",
        borderRadius: 15,
        paddingHorizontal: moderateScale(12),
        paddingVertical: moderateScale(12),
        borderWidth: 1,
        borderColor: Colors.gray,
    },
    searchInput: {
        flex: 1,
        fontFamily: Fonts.OutfitRegular,
        fontSize: moderateScale(15),
        marginLeft: moderateScale(8),
        paddingVertical: 0,
        textAlign: "left",
    },
    filterButton: {
        width: moderateScale(40),
        height: moderateScale(40),
        borderRadius: 15,
        justifyContent: "center",
        alignItems: "center",
        borderWidth: 1,
    },
    tabContainer: {
        flexDirection: "row",
        paddingHorizontal: moderateScale(35),
        marginTop: moderateScale(20),
        justifyContent: "space-between",
        alignItems: "center",
    },
    tabButton: {
        flex: 1,
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "center",
        paddingVertical: moderateScale(7),
        borderRadius: moderateScale(25),
        borderWidth: 1,
        borderColor: Colors.gray,
        marginHorizontal: moderateScale(5),
        gap: moderateScale(6),
    },
    tabLabel: {
        fontFamily: Fonts.OutfitMedium,
        fontSize: moderateScale(13),
        color: Colors.gray,
    },
    swipeableWrapper: {
        marginHorizontal: moderateScale(15),
        marginTop: moderateScale(15),
    },
    coachingCard: {
        flexDirection: "row",
        borderRadius: moderateScale(12),
        padding: moderateScale(15),
    },
    cardContent: {
        flex: 1,
    },
    cardTitle: {
        fontSize: moderateScale(15),
        fontFamily: Fonts.SyneMedium,
        marginBottom: moderateScale(2),
    },
    cardDate: {
        color: Colors.red1,
        fontSize: moderateScale(12),
        fontFamily: Fonts.OutfitRegular,
        textAlign: "left",
        marginBottom: moderateScale(4),
    },
    cardDescription: {
        color: Colors.gray,
        fontSize: moderateScale(13),
        fontFamily: Fonts.OutfitRegular,
        paddingRight: moderateScale(15),
    },
    cardActions: {
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "flex-end",
        gap: moderateScale(2),
    },
    actionButton: {
        padding: moderateScale(3),
    },
    bottomSpace: {
        paddingBottom: moderateScale(100),
    },
    deleteAction: {
        backgroundColor: Colors.red1,
        justifyContent: 'center',
        alignItems: 'center',
        width: moderateScale(70),
        borderTopLeftRadius: moderateScale(15),
        borderBottomLeftRadius: moderateScale(15),
    },
    deleteIconContainer: {
        justifyContent: 'center',
        alignItems: 'center',
    },
});
