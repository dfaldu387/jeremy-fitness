import React, { useState, useCallback } from "react";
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
} from "react-native";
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
    Sendsvg,
} from "@svgs/index";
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

export default function HomeMenuDrawer() {
    const insets = useSafeAreaInsets();
    const { theme } = useTheme();
    const navigation = useNavigation<any>();
    const [user, setUser] = useState<any>({});
    const [walletAddress, setWalletAddress] = useState<string | null>(null);
    const [searchQuery, setSearchQuery] = useState('');
    const [logoutLoading, setLogoutLoading] = useState(false);
    const [profileImage, setProfileImage] = useState<string | null>(null);

    const { fetchProfilePicture } = useProfilePicture();

    useFocusEffect(
        useCallback(() => {
            let isMounted = true;

            const loadUserData = async () => {
                const profile = LocalGetHelper.getUserProfile();
                if (isMounted) setUser(profile);

                const savedWallet = LocalGetHelper.getWalletAddress();
                if (savedWallet && isMounted) {
                    setWalletAddress(savedWallet);
                }

                try {
                    const filename = await fetchProfilePicture();
                    if (isMounted) setProfileImage(filename);
                } catch (err) {
                    console.log('Error fetching profile picture:', err);
                }
            };

            loadUserData();

            return () => {
                isMounted = false;
            };
            // eslint-disable-next-line react-hooks/exhaustive-deps
        }, [])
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

    const handleLogout = async () => {
        setLogoutLoading(true);
        try {
            await new Promise(resolve => setTimeout(resolve, 500));
            LocalSetHelper.delete();
            navigation.reset({ index: 0, routes: [{ name: 'IntroScreen' }] });
        } catch (err) {
            console.log(err);
        } finally {
            setTimeout(() => {
                setLogoutLoading(false);
            }, 1000);
        }
    };

    const handleDisconnectWallet = async () => {
        await LocalSetHelper.walletAddress('');
        setWalletAddress(null);
    };

    // Menu items with theme-aware icon colors
    const whiteMenuItems: MenuItem[] = [
        {
            id: 1,
            title: "Account Info",
            icon: <UserProfile fill={theme.text} height={20} width={20} />,
            onPress: () => navigation.navigate("AccountInfo"),
        },
        {
            id: 2,
            title: "Person Health Information",
            icon: <Information fill={theme.text} height={20} width={20} />,
            onPress: () => { },
        },
        {
            id: 3,
            title: "Security & Privacy",
            icon: <Lock fill={theme.text} height={20} width={20} />,
            onPress: () => navigation.navigate("PasswordSetting"),
        },
        {
            id: 4,
            title: "Wallet",
            icon: <Wallet fill={theme.text} height={18} width={18} />,
            onPress: () => navigation.navigate("Wallet"),
        },
        {
            id: 5,
            title: "Notifications",
            icon: <Notification fill={theme.text} height={18} width={18} />,
            onPress: () => navigation.navigate("NotificationsSetting"),
        },
        {
            id: 6,
            title: "Invited Friends",
            icon: <Invite fill={theme.text} height={20} width={20} />,
            onPress: () => navigation.navigate("InviteFriends"),
        },
        {
            id: 7,
            title: "Giveaways",
            icon: <Giveaways fill={theme.text} height={22} width={22} />,
            onPress: () => navigation.navigate("Giveaways"),
        },
    ];

    // Additional menu items with theme-aware icon colors
    const redMenuItems: MenuItem[] = [
        {
            id: 8,
            title: "Reminders",
            icon: <Reminders fill={theme.text} height={22} width={22} />,
            onPress: () => navigation.navigate("Reminders"),
        },
        {
            id: 9,
            title: "Legend MP",
            icon: <Star fill={theme.text} height={22} width={22} />,
            onPress: () => navigation.navigate("LegendMP"),
        },
        {
            id: 10,
            title: "Membership",
            icon: <Membership fill={theme.text} height={22} width={22} />,
            onPress: () => navigation.navigate("Membership"),
        },
        {
            id: 11,
            title: "Device Sync",
            icon: <DeviceSync fill={theme.text} height={22} width={22} />,
            onPress: () => navigation.navigate("DeviceSync"),
        },
    ];

    const allMenuItems = [...whiteMenuItems, ...redMenuItems];

    const filteredMenuItems = searchQuery.trim()
        ? allMenuItems.filter(item =>
            item.title.toLowerCase().includes(searchQuery.toLowerCase())
        )
        : allMenuItems;

    const formatWalletAddress = (address: string) => {
        if (!address) return '';
        return `${address.slice(0, 4)}....${address.slice(-4)}`;
    };

    const MenuItemComponent = ({ item }: { item: MenuItem }) => (
        <TouchableOpacity
            style={styles.menuItem}
            onPress={item.onPress}>
            <View style={styles.menuItemLeft}>
                {item.icon}
                <Text style={[styles.menuItemText, { color: theme.text }]}>{item.title}</Text>
            </View>
        </TouchableOpacity>
    );

    return (
        <View style={styles.container}>
            <AppLoader visible={logoutLoading} />
            <View>
                <View style={styles.backdrop} />
            </View>

            <TouchableOpacity
                style={[styles.closeButton, { top: Platform.OS === 'android' ? insets.top + moderateScale(10) : insets.top }]}
                onPress={handleClosePanel}>
                <MenuCoaching width={20} height={20} fill={theme.text} />
            </TouchableOpacity>

            <View style={[styles.panel, { paddingTop: insets.top + 10, backgroundColor: theme.appBackground }]}>
                {/* Header with Logo and Scale icon */}
                <View style={styles.headerRow}>
                    {/* <View style={styles.headerSpacer} /> */}
                    <TouchableOpacity style={styles.logoContainer} onPress={handlePressLogo}>
                        <Logo width={16} height={28} />
                    </TouchableOpacity>
                    <View style={{ flexDirection: 'row', alignItems: 'center',}}>
                        <TouchableOpacity onPress={() => navigation.navigate('Main', { screen: 'ProfileStack' })} style={styles.scaleIconContainer}>
                            <UserProfile fill={theme.text} height={24} width={24} />
                        </TouchableOpacity>
                        <View style={styles.scaleIconContainer}>
                            <SmartScale fill={theme.text} height={20} width={20} />
                        </View>
                    </View>
                </View>
                {/* Search Bar */}
                <View style={styles.searchRow}>
                    <View style={[styles.searchContainer, { borderColor: theme.text }]}>
                        <AppIcons
                            type="Feather"
                            name="search"
                            size={18}
                            color={theme.text}
                        />
                        <TextInput
                            style={[styles.searchInput, { color: theme.text }]}
                            placeholder="Search"
                            placeholderTextColor={Colors.gray}
                            value={searchQuery}
                            onChangeText={setSearchQuery}
                            autoCapitalize="none"
                            autoCorrect={false}
                        />
                    </View>
                    <TouchableOpacity style={[styles.sendButton, { borderColor: theme.text }]}>
                        <Sendsvg width={24} height={24} fill={theme.text} />
                    </TouchableOpacity>
                </View>

                <ScrollView
                    style={styles.scrollContent}
                    showsVerticalScrollIndicator={false}
                    contentContainerStyle={styles.scrollContentContainer}>

                    {/* Menu Items */}
                    <View style={styles.menuSection}>
                        {filteredMenuItems.map((item) => (
                            <MenuItemComponent key={item.id} item={item} />
                        ))}
                    </View>

                    {/* Divider */}
                    <View style={[styles.divider, { backgroundColor: theme.text }]} />

                    {/* User Info Section */}
                    <View style={styles.userInfoSection}>
                        <View style={styles.userInfoTop}>
                            <View style={styles.userAvatarContainer}>
                                <Image
                                    source={
                                        profileImage
                                            ? { uri: PROFILE_IMAGE_PATH + profileImage }
                                            : images.profileDefault
                                    }
                                    onError={() => setProfileImage(null)}
                                    style={styles.userAvatar}
                                />
                            </View>
                            <View style={styles.userStatsContainer}>
                                <Text style={[styles.userStatsValue, { color: theme.text }]}>8,944 WP's</Text>
                                <Text style={[styles.userStatsLabel, { color: theme.text }]}>Level 3</Text>
                            </View>
                        </View>

                        <Text style={[styles.userName, { color: theme.text }]}>
                            {user?.name ? `${user.name}` : '{UserName}'}
                        </Text>

                        <View style={styles.walletInfoRow}>
                            <Text style={[styles.walletLabel, { color: theme.text }]}>Connected Wallet</Text>
                            <Text style={[styles.walletAddress, { color: theme.text }]}>
                                {walletAddress ? formatWalletAddress(walletAddress) : '0xJ8....4419'}
                            </Text>
                        </View>
                    </View>

                    {/* Action Buttons */}
                    <View style={styles.actionButtonsContainer}>
                        <TouchableOpacity
                            style={[styles.actionButton, { borderColor: theme.text }]}
                            onPress={handleLogout}>
                            <Text style={[styles.actionButtonText, { color: theme.text }]}>Sign Out</Text>
                        </TouchableOpacity>

                        <TouchableOpacity
                            style={[styles.actionButton, { borderColor: theme.text }]}
                            onPress={handleDisconnectWallet}>
                            <Text style={[styles.actionButtonText, { color: theme.text }]}>Disconnect Wallet</Text>
                        </TouchableOpacity>
                    </View>

                </ScrollView>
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
        backgroundColor: '#343434',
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
        paddingHorizontal: moderateScale(32),
        marginBottom: moderateScale(10),
        width:'100%',
    },
    headerSpacer: {
        width: moderateScale(40),
    },
    logoContainer: {
        alignItems: "center",
        width: '50%',
        // backgroundColor:'red',
        flexDirection: 'row',
        justifyContent: 'center',
        paddingLeft: moderateScale(20),
    },
    scaleIconContainer: {
        // width: moderateScale(40),
        marginLeft: moderateScale(20),
        alignItems: 'flex-end',
    },
    searchRow: {
        flexDirection: 'row',
        alignItems: 'center',
        marginHorizontal: moderateScale(20),
        marginBottom: moderateScale(15),
        gap: moderateScale(10),
        // marginRight:moderateScale(10),
    },
    searchContainer: {
        flex: 1,
        flexDirection: 'row',
        alignItems: 'center',
        borderRadius: moderateScale(14),
        borderWidth: 1,
        borderColor: '#898383',
        paddingHorizontal: moderateScale(5),
        // paddingVertical: moderateScale(10),
        height: moderateScale(40),
        gap: moderateScale(7),
    },
    searchInput: {
        flex: 1,
        fontSize: moderateScale(14),
        fontFamily: Fonts.OutfitRegular,
        padding: 0,
        color: Colors.white,
    },
    sendButton: {
        height: moderateScale(41),
        width: 45,
        borderRadius: moderateScale(14),
        borderWidth: 1,
        borderColor: '#898383',
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
    },
    scrollContent: {
        flex: 1,
    },
    scrollContentContainer: {
        paddingHorizontal: moderateScale(20),
        paddingBottom: moderateScale(100),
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
});
