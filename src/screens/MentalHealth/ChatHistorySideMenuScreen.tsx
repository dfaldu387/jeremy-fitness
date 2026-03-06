import React, { useState, useCallback, useRef } from "react";
import {
    View,
    Text,
    StyleSheet,
    TouchableOpacity,
    Dimensions,
    Platform,
    ScrollView,
    TextInput,
    Image,
    Modal,
    Animated,
} from "react-native";
import { Swipeable } from 'react-native-gesture-handler';
import { useTheme } from "@context/ThemeContext";
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { AppIcons, AppLoader } from "@components/shared";
import { Colors, Fonts } from "@styles";
import { moderateScale } from "react-native-size-matters";
import { useNavigation, useFocusEffect } from "@react-navigation/native";
import {
    Logo,
    MenuCoaching,
    SmartScale,
    UserProfile,
    Information,
    Lock,
    Wallet,
    Notification,
    Giveaways,
    Invite,
    Reminders,
    Membership,
    DeviceSync,
    Star,
    OutdoorRun,
    OutdoorCycle,
    Walkingpeopel,
    Yogaflow,
    InputSideMenu,
} from "@svgs/index";
import LinearGradient from 'react-native-linear-gradient';
import { LocalGetHelper, LocalSetHelper } from "@helper";
import images from '@images/index';
import { PROFILE_IMAGE_PATH } from '../../../config';
import { useProfilePicture } from '@customHooks';

const { width: SCREEN_WIDTH } = Dimensions.get('window');
const PANEL_WIDTH = SCREEN_WIDTH * 0.83;

interface MenuItem {
    id: number;
    title: string;
    icon: React.ReactNode;
    onPress: () => void;
}

interface ChatHistoryItem {
    id: string;
    title: string;
    dateTime: string;
    preview: string;
    isFavorite: boolean;
    isShared: boolean;
}

export default function ChatHistorySideMenuScreen() {
    const insets = useSafeAreaInsets();
    const { theme, mode } = useTheme();
    const navigation = useNavigation<any>();
    const [searchQuery, setSearchQuery] = useState('');
    const [activeTab, setActiveTab] = useState<'history' | 'favorites'>('history');
    const [showDeleteModal, setShowDeleteModal] = useState(false);
    const [selectedItem, setSelectedItem] = useState<ChatHistoryItem | null>(null);
    const swipeableRefs = useRef<{ [key: string]: Swipeable | null }>({});

    // Theme-aware colors
    const isLightMode = mode === 'light';
    const containerBg = isLightMode ? '#F1F5F9' : '#000000';
    const backdropBg = isLightMode ? '#E2E8F0' : '#343434';
    const panelBg = isLightMode ? '#FFFFFF' : Colors.black;
    const textColor = isLightMode ? '#1F2937' : Colors.white;
    const subtextColor = isLightMode ? '#6B7280' : '#9CA3AF';
    const borderColor = isLightMode ? 'rgba(0, 0, 0, 0.15)' : '#898383';
    const cardGradient = isLightMode
        ? ['rgba(241, 245, 249, 0.90)', 'rgba(226, 232, 240, 0.90)']
        : ['rgba(36, 36, 36, 0.50)', 'rgba(95, 83, 104, 0.50)'];
    const tabBg = isLightMode ? 'rgba(0, 0, 0, 0.08)' : 'rgba(255, 255, 255, 0.1)';
    const tabActiveBg = isLightMode ? '#1F2937' : 'rgba(255, 255, 255, 0.2)';
    const modalBg = isLightMode ? 'rgba(255, 255, 255, 0.98)' : 'rgba(36, 36, 36, 0.98)';
    const modalTextColor = isLightMode ? '#1F2937' : Colors.white;
    const searchBorderColor = isLightMode ? 'rgba(0, 0, 0, 0.15)' : '#898383';

    const [chatHistory, setChatHistory] = useState<ChatHistoryItem[]>([
        { id: '1', title: 'Sleep Coach', dateTime: '12/02/2024 @ 11:45 AM', preview: 'Lorem ipsum dolor sit amet, consectetur adipiscing elit, sed do eiusmod tempo', isFavorite: true, isShared: false },
        { id: '2', title: 'Sleep Coach', dateTime: '12/02/2024 @ 11:45 AM', preview: 'Lorem ipsum dolor sit amet, consectetur adipiscing elit, sed do eiusmod tempo', isFavorite: false, isShared: false },
        { id: '3', title: 'Sleep Coach', dateTime: '12/02/2024 @ 11:45 AM', preview: 'Lorem ipsum dolor sit amet, consectetur adipiscing elit, sed do eiusmod tempo', isFavorite: false, isShared: false },
    ]);

    const handleDeletePress = (item: ChatHistoryItem) => {
        setSelectedItem(item);
        setShowDeleteModal(true);
        if (swipeableRefs.current[item.id]) {
            swipeableRefs.current[item.id]?.close();
        }
    };

    const handleConfirmDelete = () => {
        if (selectedItem) {
            setChatHistory(prev => prev.filter(item => item.id !== selectedItem.id));
        }
        setShowDeleteModal(false);
        setSelectedItem(null);
    };

    const handleCancelDelete = () => {
        setShowDeleteModal(false);
        setSelectedItem(null);
    };

    const toggleFavorite = (itemId: string) => {
        setChatHistory(prev => prev.map(item =>
            item.id === itemId ? { ...item, isFavorite: !item.isFavorite } : item
        ));
    };

    const toggleShare = (itemId: string) => {
        setChatHistory(prev => prev.map(item =>
            item.id === itemId ? { ...item, isShared: !item.isShared } : item
        ));
    };

    const renderRightActions = (item: ChatHistoryItem) => {
        return (
            <TouchableOpacity
                style={styles.deleteButton}
                onPress={() => handleDeletePress(item)}
            >
                <AppIcons name="trash-2" type="Feather" size={20} color={Colors.white} />
            </TouchableOpacity>
        );
    };

    // Both tabs show the same data
    const filteredHistory = chatHistory;



    const renderChatHistoryCard = (item: ChatHistoryItem) => (
        <Swipeable
            key={item.id}
            ref={(ref) => { swipeableRefs.current[item.id] = ref; }}
            renderRightActions={() => renderRightActions(item)}
            overshootRight={false}
        >
            <View style={styles.chatCard}>
                <LinearGradient
                    colors={cardGradient}
                    start={{ x: 0, y: 0.5 }}
                    end={{ x: 1, y: 0.5 }}
                    style={StyleSheet.absoluteFillObject}
                />
                <View style={styles.chatCardContent}>
                    <View style={styles.chatCardLeft}>
                        <Text style={[styles.chatCardTitle, { color: textColor }]}>{item.title}</Text>
                        <View style={{ flexDirection: 'row', justifyContent: 'space-between', paddingTop: 3, paddingLeft: 30, }}>
                            <View>
                                <Text style={[styles.chatCardDateTime, { color: '#6C62F5' }]}>{item.dateTime}</Text>
                            </View>
                            <TouchableOpacity onPress={() => toggleFavorite(item.id)}>
                                <AppIcons
                                    name={item.isFavorite ? "heart" : "heart"}
                                    type="MaterialCommunityIcons"
                                    size={22}
                                    color={item.isFavorite ? '#CA3C3D' : subtextColor}
                                />
                            </TouchableOpacity>
                        </View>
                        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
                            <View style={{width:'90%'}}>
                                <Text style={[styles.chatCardPreview, { color: subtextColor }]} numberOfLines={2}>
                                    {item.preview}
                                </Text>
                            </View>
                            <TouchableOpacity style={styles.shareButton} onPress={() => toggleShare(item.id)}>
                                <AppIcons name="share-2" type="Feather" size={18} color={item.isShared ? '#CA3C3D' : subtextColor} />
                            </TouchableOpacity>
                        </View>
                    </View>
                </View>
            </View>
        </Swipeable>
    );

    const handlePressLogo = () => {
        navigation.reset({
            index: 0,
            routes: [{ name: 'Main' }],
        });
    };

    const handleClosePanel = () => {
        navigation.goBack();
    };

    const handleExercisePress = (exerciseName: string, exerciseTime: string, gradientColors: string[]) => {
        navigation.navigate('ExerciseProgressScreen', {
            exerciseName,
            exerciseTime,
            gradientColors,
        });
    };


    return (
        <View style={[styles.container, { backgroundColor: containerBg }]}>
            <View>
                <View style={[styles.backdrop, { backgroundColor: backdropBg }]} />
            </View>
            <TouchableOpacity
                style={[styles.closeButton, { top: Platform.OS === 'android' ? insets.top + moderateScale(10) : insets.top }]}
                onPress={handleClosePanel}>
                <MenuCoaching width={20} height={20} fill={textColor} />
            </TouchableOpacity>

            <View style={[styles.panel, { paddingTop: insets.top + 10, backgroundColor: panelBg }]}>
                {/* Header with Logo and Scale icon */}
                <View style={styles.headerRow}>
                    <View style={styles.headerSpacer} />
                    <TouchableOpacity style={styles.logoContainer} onPress={handlePressLogo}>
                        <Logo width={30} height={30} />
                    </TouchableOpacity>
                    <View style={styles.scaleIconContainer}>
                        {/* <SmartScale fill={textColor} height={20} width={20} /> */}
                    </View>
                </View>

                {/* Search Bar */}
                <View style={styles.searchRow}>
                    <View style={[styles.searchContainer, { borderColor: searchBorderColor, backgroundColor: isLightMode ? 'rgba(0, 0, 0, 0.03)' : 'transparent' }]}>
                        <AppIcons
                            type="Feather"
                            name="search"
                            size={18}
                            color={textColor}
                        />
                        <TextInput
                            style={[styles.searchInput, { color: textColor }]}
                            placeholder="Search"
                            placeholderTextColor={subtextColor}
                            value={searchQuery}
                            onChangeText={setSearchQuery}
                            autoCapitalize="none"
                            autoCorrect={false}
                        />
                    </View>
                    <InputSideMenu width={43} height={43} color={textColor}  />
                </View>
                <View style={styles.tabsContainer}>
                    <TouchableOpacity
                        style={[
                            styles.tab,
                            activeTab === 'history'
                                ? [styles.tabActive, { borderColor: isLightMode ? '#1F2937' : Colors.white, backgroundColor: isLightMode ? 'rgba(31, 41, 55, 0.08)' : 'transparent' }]
                                : [styles.tabInactive, { borderColor: isLightMode ? '#6B7280' : '#898383' }]
                        ]}
                        onPress={() => setActiveTab('history')}>
                        <AppIcons
                            name="history"
                            type="MaterialCommunityIcons"
                            size={25}
                            color={activeTab === 'history' ? (isLightMode ? '#1F2937' : Colors.white) : (isLightMode ? '#6B7280' : '#898383')}
                        />
                        <Text style={[
                            activeTab === 'history' ? styles.tabText : styles.tabInText,
                            { color: activeTab === 'history' ? (isLightMode ? '#1F2937' : Colors.white) : (isLightMode ? '#6B7280' : '#898383') }
                        ]}>History</Text>
                    </TouchableOpacity>
                    <TouchableOpacity
                        style={[
                            styles.tab,
                            activeTab === 'favorites'
                                ? [styles.tabActive, { borderColor: isLightMode ? '#1F2937' : Colors.white, backgroundColor: isLightMode ? 'rgba(31, 41, 55, 0.08)' : 'transparent' }]
                                : [styles.tabInactive, { borderColor: isLightMode ? '#6B7280' : '#898383' }]
                        ]}
                        onPress={() => setActiveTab('favorites')}>
                        <AppIcons
                            name="heart"
                            type="MaterialCommunityIcons"
                            size={16}
                            color={activeTab === 'favorites' ? (isLightMode ? '#1F2937' : Colors.white) : (isLightMode ? '#6B7280' : '#898383')}
                        />
                        <Text style={[
                            activeTab === 'favorites' ? styles.tabText : styles.tabInText,
                            { color: activeTab === 'favorites' ? (isLightMode ? '#1F2937' : Colors.white) : (isLightMode ? '#6B7280' : '#898383') }
                        ]}>Favorites</Text>
                    </TouchableOpacity>
                </View>

                <ScrollView
                    style={styles.scrollContent}
                    showsVerticalScrollIndicator={false}
                    contentContainerStyle={styles.scrollContentContainer}>
                    {filteredHistory.map(renderChatHistoryCard)}
                </ScrollView>
            </View>

            {/* Delete Confirmation Modal */}
            <Modal
                visible={showDeleteModal}
                transparent
                animationType="fade"
                onRequestClose={handleCancelDelete}
            >
                <View style={styles.modalOverlay}>
                    <View style={[styles.modalContainer, { backgroundColor: modalBg, borderColor: isLightMode ? 'rgba(0, 0, 0, 0.1)' : 'rgba(55, 65, 81, 0.50)' }]}>
                        <View style={styles.modalHeader}>
                            <TouchableOpacity
                                style={styles.modalBackButton}
                                onPress={handleCancelDelete}
                            >
                                <AppIcons name="chevron-left" type="Feather" size={24} color={modalTextColor} />
                            </TouchableOpacity>
                            <Text style={[styles.modalTitle, { color: modalTextColor }]}>Delete Chat?</Text>
                            <View style={styles.modalHeaderSpacer} />
                        </View>
                        <View style={styles.CenterText}>
                        <Text style={[styles.modalMessage, { color: modalTextColor }]}>
                            You will no longer be able to view this chat thread.
                        </Text>
                        </View>
                        <View style={styles.ButtonCenter}>
                            <TouchableOpacity
                                style={styles.confirmDeleteButton}
                                onPress={handleConfirmDelete}
                            >
                                <Text style={styles.confirmDeleteButtonText}>Confirm Delete</Text>
                            </TouchableOpacity>
                        </View>
                    </View>
                </View>
            </Modal>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        flexDirection: 'row',
        backgroundColor: '#000000',
        borderTopLeftRadius: moderateScale(30),
        borderTopRightRadius: moderateScale(30),
        overflow: 'hidden',
    },
    backdrop: {
        width: SCREEN_WIDTH - PANEL_WIDTH,
        height: '100%',
        backgroundColor: '#343434',
        borderTopRightRadius: moderateScale(30),
        borderBottomRightRadius: moderateScale(30),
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
        backgroundColor: Colors.black,
        borderTopLeftRadius: moderateScale(20),
        borderBottomLeftRadius: moderateScale(20),
    },
    headerRow: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingHorizontal: moderateScale(20),
        marginBottom: moderateScale(15),
    },
    headerSpacer: {
        width: moderateScale(40),
    },
    logoContainer: {
        alignItems: "center",
        right: moderateScale(40),
    },
    scaleIconContainer: {
        width: moderateScale(40),
        alignItems: 'flex-end',
    },
    searchRow: {
        flexDirection: 'row',
        alignItems: 'center',
        marginHorizontal: moderateScale(20),
        marginBottom: moderateScale(15),
        gap: moderateScale(10),
    },
    searchContainer: {
        flex: 1,
        flexDirection: 'row',
        alignItems: 'center',
        borderRadius: moderateScale(14),
        borderWidth: 1,
        borderColor: '#898383',
        paddingHorizontal: moderateScale(15),
        paddingVertical: moderateScale(10),
        gap: moderateScale(10),
    },
    searchInput: {
        flex: 1,
        fontSize: moderateScale(14),
        fontFamily: Fonts.OutfitRegular,
        padding: 0,
        color: Colors.white,
    },
    sendButton: {
        padding: moderateScale(12),
        borderRadius: moderateScale(14),
        borderWidth: 1,
        borderColor: '#898383',
    },
    tabsContainer: {
        flexDirection: 'row',
        justifyContent: 'center',
        paddingLeft: moderateScale(7),
        marginBottom: moderateScale(30),
        paddingRight:moderateScale(11),
        
        gap: moderateScale(10),
    },
    tab: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingVertical: moderateScale(3),
        paddingLeft: moderateScale(7),
        paddingRight:moderateScale(22),
        borderRadius: moderateScale(50),
        gap: moderateScale(8),
    },
    tabActive: {
        backgroundColor: 'transparent',
        borderWidth: 1,
        borderColor: Colors.white,
    },
    tabInactive: {
        backgroundColor: 'transparent',
        borderWidth: 1,
        borderColor: '#898383',
    },
    tabText: {
        fontSize: moderateScale(14),
        fontFamily: Fonts.OutfitMedium,
        color: Colors.white,
    },
    tabInText: {
        fontSize: moderateScale(14),
        fontFamily: Fonts.OutfitMedium,
        color: '#898383',
    },
    scrollContent: {
        flex: 1,
    },
    scrollContentContainer: {
        paddingHorizontal: moderateScale(20),
        paddingBottom: moderateScale(100),
        gap: moderateScale(12),
    },
    chatCard: {
        borderRadius: moderateScale(11),
        overflow: 'hidden',
        padding: moderateScale(14),
        marginBottom: moderateScale(2),
        paddingTop: moderateScale(8),
        paddingRight: moderateScale(0),
        paddingBottom: 10,
    },
    chatCardContent: {
        flexDirection: 'row',
        justifyContent: 'space-between',
    },
    chatCardLeft: {
        flex: 1,
        paddingRight: moderateScale(10),
    },
    chatCardTitle: {
        fontSize: moderateScale(13),
        fontFamily: Fonts.SyneMedium,
        marginBottom: moderateScale(4),
    },
    chatCardDateTime: {
        fontSize: moderateScale(12),
        fontFamily: Fonts.SyneMedium,

    },
    chatCardPreview: {
        fontSize: moderateScale(12),
        fontFamily: Fonts.OutfitMedium,
        lineHeight: moderateScale(18),
    },
    chatCardRight: {
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingVertical: moderateScale(4),
    },
    shareButton: {
        marginTop: moderateScale(8),
    },
    menuSection: {
        marginBottom: moderateScale(10),
    },
    menuItem: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingVertical: moderateScale(12),
    },
    menuItemLeft: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: moderateScale(12),
    },
    menuItemText: {
        fontSize: moderateScale(15),
        fontFamily: Fonts.OutfitRegular,
        color: Colors.white,
    },
    divider: {
        height: 1,
        backgroundColor: '#898383',
        marginVertical: moderateScale(10),

    },
    userInfoSection: {
        marginTop: moderateScale(5),
    },
    userInfoTop: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        marginBottom: moderateScale(10),
    },
    userAvatarContainer: {
        width: moderateScale(45),
        height: moderateScale(45),
        borderRadius: moderateScale(22.5),
        overflow: 'hidden',
        backgroundColor: Colors.gray,
    },
    userAvatar: {
        width: '100%',
        height: '100%',
    },
    userStatsContainer: {
        alignItems: 'flex-end',
    },
    userStatsValue: {
        fontSize: moderateScale(14),
        fontFamily: Fonts.OutfitBold,
        color: Colors.white,
    },
    userStatsLabel: {
        fontSize: moderateScale(12),
        fontFamily: Fonts.OutfitRegular,
        color: Colors.gray,
    },
    userName: {
        fontSize: moderateScale(14),
        fontFamily: Fonts.OutfitMedium,
        color: Colors.white,
        marginBottom: moderateScale(8),
    },
    walletInfoRow: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
    },
    walletLabel: {
        fontSize: moderateScale(13),
        fontFamily: Fonts.OutfitRegular,
        color: Colors.white,
    },
    walletAddress: {
        fontSize: moderateScale(13),
        fontFamily: Fonts.OutfitRegular,
        color: Colors.gray,
    },
    actionButtonsContainer: {
        flexDirection: 'row',
        gap: moderateScale(10),
        marginTop: moderateScale(20),
    },
    actionButton: {
        paddingVertical: moderateScale(10),
        paddingHorizontal: moderateScale(16),
        borderRadius: moderateScale(20),
        borderWidth: 1,
        borderColor: '#898383',
    },
    actionButtonText: {
        fontSize: moderateScale(13),
        fontFamily: Fonts.OutfitMedium,
        color: Colors.white,
    },
    // New Exercise Section Styles
    sectionTitle: {
        fontSize: moderateScale(14),
        fontFamily: Fonts.InterBold,
        fontWeight: '600',
        marginBottom: moderateScale(12),
        color: Colors.white,
    },
    newExerciseRow: {
        flexDirection: 'row',
        gap: moderateScale(10),
        marginBottom: moderateScale(24),
    },
    newExerciseCard: {
        width: moderateScale(70),
        height: moderateScale(70),
        borderRadius: moderateScale(7.193),
        borderWidth: 0,
        borderColor: '#E5E7EB',
        alignItems: 'center',
        justifyContent: 'center',
        paddingVertical: moderateScale(8),
    },
    newExerciseLabel: {
        fontSize: moderateScale(8),
        fontFamily: Fonts.InterBold,
        color: Colors.white,
        marginTop: moderateScale(8),
        textAlign: 'center',
    },
    // Exercise History Section Styles
    historyHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: moderateScale(14),
    },
    viewAllText: {
        fontSize: moderateScale(12),
        fontFamily: Fonts.InterMidum,
        color: '#9CA3AF',
    },
    historyList: {
        gap: moderateScale(10),
    },
    historyRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingVertical: moderateScale(12),
        paddingHorizontal: moderateScale(14),
        borderRadius: moderateScale(16),
        borderWidth: 0.33,
        borderColor: 'rgba(55, 65, 81, 0.30)',
    },
    historyLeft: {
        flexDirection: 'row',
        alignItems: 'center',
        flex: 1,
    },
    historyIconContainer: {
        width: moderateScale(28),
        height: moderateScale(26),
        borderRadius: moderateScale(4),
        justifyContent: 'center',
        alignItems: 'center',
        marginRight: moderateScale(12),
    },
    historyTextContainer: {
        flex: 1,
    },
    historyTitle: {
        fontSize: moderateScale(15),
        fontFamily: Fonts.InterBold,
        fontWeight: '600',
        marginBottom: moderateScale(2),
        color: Colors.white,
    },
    historySubtitle: {
        fontSize: moderateScale(14),
        fontFamily: Fonts.InterMidum,
        color: '#9CA3AF',
    },
    historyChevron: {
        backgroundColor: 'rgba(75, 85, 99, 0.3)',
        borderRadius: moderateScale(250),
        width: moderateScale(32),
        height: moderateScale(32),
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
    },
    // Delete Button Styles
    deleteButton: {
        backgroundColor: '#C42122',
        justifyContent: 'center',
        alignItems: 'center',
        width: moderateScale(47),
        height: '100%',
        borderTopLeftRadius: moderateScale(14),
        borderBottomLeftRadius: moderateScale(14),
    },
    // Modal Styles
    modalOverlay: {
        flex: 1,
        backgroundColor: 'rgba(0, 0, 0, 0.75)',
        // justifyContent: 'center',
        // alignItems: 'center',
        paddingTop: moderateScale(200),
        paddingHorizontal: moderateScale(30),
    },
    modalContainer: {
        backgroundColor: 'rgba(31, 41, 55, 0.75)',
        borderRadius: moderateScale(20),
        paddingVertical: moderateScale(24),
        paddingHorizontal: moderateScale(20),
        width: '100%',
        borderWidth: 1,
        borderColor: 'rgba(55, 65, 81, 0.50)',
        paddingTop:10,
    },
    modalHeader: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        marginBottom: moderateScale(16),
    },
    modalBackButton: {
        width: moderateScale(32),
        height: moderateScale(32),
        justifyContent: 'center',
        alignItems: 'flex-start',
    },
    modalHeaderSpacer: {
        width: moderateScale(32),
    },
    modalTitle: {
        fontSize: moderateScale(18),
        fontFamily: Fonts.InterBold,
        color: Colors.white,
        textAlign: 'center',
    },
    modalMessage: {
        fontSize: moderateScale(15),
        fontFamily: Fonts.OutfitRegular,
        color: Colors.white,
        marginBottom: moderateScale(24),
        lineHeight: moderateScale(22),
    },
    CenterText: {
        flexDirection:'row',
        alignItems:'center',
        justifyContent:'center',
        paddingHorizontal:moderateScale(50),
    },
    confirmDeleteButton: {
        width: moderateScale(190),
        paddingVertical: moderateScale(15),
        borderRadius: moderateScale(15),
        backgroundColor: '#C42122',
        alignItems: 'center',
    },
    ButtonCenter: {
        flexDirection: 'row',
        justifyContent: 'center',
    },
    confirmDeleteButtonText: {
        fontSize: moderateScale(16),
        fontFamily: Fonts.InterBold,
        color: Colors.white,
    },
});
