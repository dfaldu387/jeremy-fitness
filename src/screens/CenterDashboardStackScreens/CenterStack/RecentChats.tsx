import React, { useState } from "react";
import {
    View,
    Text,
    StyleSheet,
    FlatList,
    TouchableOpacity,
    Pressable,
    ScrollView,
} from "react-native";
import { useTheme } from "@context/ThemeContext";
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { AppIcons, AppView } from "@components/shared";
import { Colors, Fonts, screenHeight, Sizes } from "@styles";
import { moderateScale } from "react-native-size-matters";
import { useNavigation } from "@react-navigation/native";
import { Menu, Divider } from "react-native-paper";
import { MenuNews, Bell, Logo } from "@svgs/index";

const data = {
    favorites: [
        {
            id: "0",
            title: "Nutrition Coach",
            date: "12/25/2024 @ 11:00 PM",
            description: "Lorem ipsum dolor sit amet, consectetur adipiscing elit, sed do eiusmod tempo"
        },
        {
            id: "1",
            title: "Fitness Coach",
            date: "12/09/2024 @ 3:00 PM",
            description: "Lorem ipsum dolor sit amet, consectetur adipiscing elit, sed do eiusmod tempo"
        },
        {
            id: "2",
            title: "Mental Health Coach",
            date: "12/09/2024 @ 3:00 PM",
            description: "Lorem ipsum dolor sit amet, consectetur adipiscing elit, sed do eiusmod tempo"
        },
    ],
};

export default function RecentChats() {
    const insets = useSafeAreaInsets();
    const { theme } = useTheme();
    const navigation = useNavigation<any>();
    const [menuVisible, setMenuVisible] = useState(false);
    const closeMenu = () => setMenuVisible(false);

    const handlePressLogo = () => {
        navigation.reset({
            index: 0,
            routes: [{ name: 'Main' }],
        });
    }


    const ChatRow = ({ item }: any) => (
        <View style={styles.row}>
            <View style={styles.flex}>
                <View style={styles.centerView}>
                    <Text style={[styles.cardTitle, { color: theme.text }]}>{item.title}</Text>
                    <Text style={styles.cardDate}>{item.date}</Text>
                </View>
                <Text style={styles.cardSubtitle}>{item.description}</Text>
            </View>
        </View>
    );

    const HeaderCenterNewsBoard = () => {
        return (
            <View style={styles.logoContainer}>
                <View style={styles.flexRow}>

                    <TouchableOpacity
                        style={[styles.iconContainer, { backgroundColor: theme.profileIconBg }]}
                        onPress={() => navigation.goBack()}>
                        <AppIcons type="Entypo" name="chevron-left" size={25} color={Colors.red1} />
                    </TouchableOpacity>

                    <TouchableOpacity
                        style={[styles.iconContainer, { backgroundColor: theme.profileIconBg }]}
                        onPress={() =>
                            navigation.reset({
                                index: 0,
                                routes: [{ name: 'CenterDashboardStack' }],
                            })
                        }>
                        <MenuNews width={25} height={25} fill={theme.text} />
                    </TouchableOpacity>
                </View>

                <TouchableOpacity onPress={handlePressLogo}>
                    <Logo width={40} height={40} />
                </TouchableOpacity>

                <View style={styles.flexCenter}>
                    <TouchableOpacity style={[styles.iconContainer, { backgroundColor: theme.profileIconBg }]}>
                        <Bell fill={theme.menuNews} height={20} width={20} />
                    </TouchableOpacity>

                    <Menu
                        visible={menuVisible}
                        onDismiss={closeMenu}
                        anchor={
                            <Pressable onPress={() => setMenuVisible(!menuVisible)} style={[styles.iconContainer, {
                                backgroundColor: theme.profileIconBg
                            }]}>
                                <AppIcons type="Ionicons" name="ellipsis-vertical" size={20} color={Colors.red1} />
                            </Pressable>
                        }
                        contentStyle={[styles.menuContainer, { marginTop: Sizes.large2 }]}>
                        <Menu.Item
                            onPress={() => {
                                closeMenu();
                                navigation.navigate('ChatHistory')
                            }}
                            title="Favorites"
                            titleStyle={styles.menuText}
                        />
                        <Divider style={styles.divider} />
                        <Menu.Item
                            onPress={() => {
                                closeMenu();
                                navigation.navigate('Favourites')
                            }}
                            title="History"
                            titleStyle={styles.menuText}
                        />
                    </Menu>
                </View>
            </View>
        )
    }

    return (
        <AppView style={[styles.container, { backgroundColor: theme.homeBg, paddingTop: insets.top + 10 }]}>
            <HeaderCenterNewsBoard />

            <Text style={[styles.headerTitle, { color: theme.text }]}>Recent Chats</Text>

            <ScrollView
                contentContainerStyle={styles.bottomSpace}
                showsVerticalScrollIndicator={false}>

                <FlatList
                    ListHeaderComponent={
                        <>
                            <Text style={[styles.sectionTitle, { color: theme.text }]}>Recent Chats</Text>
                            <View
                                style={[styles.card, { backgroundColor: theme.appBackground3, height: screenHeight * 0.6 }]}>
                                {data.favorites.map((item, index) => (
                                    <View
                                        key={item.id}
                                        style={[
                                            styles.row,
                                            index === data.favorites.length - 1 && styles.cardBottomSpace]}>
                                        <ChatRow item={item} />
                                    </View>
                                ))}
                            </View>
                        </>
                    }
                    data={[]}
                    renderItem={null}
                />
            </ScrollView>
        </AppView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
    },
    headerTitle: {
        fontSize: moderateScale(18),
        alignSelf: "center",
        marginTop: moderateScale(13),
        fontFamily: Fonts.DrukWideBold
    },
    sectionTitle: {
        fontSize: moderateScale(15),
        fontFamily: Fonts.OutfitMedium,
        marginHorizontal: moderateScale(22),
        marginTop: moderateScale(20),
        marginBottom: moderateScale(15),
    },
    card: {
        marginHorizontal: moderateScale(15),
        borderRadius: 12,
        padding: moderateScale(10),
    },
    row: {
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "center",
        marginBottom: moderateScale(12),
    },
    cardTitle: {
        fontSize: moderateScale(14),
        fontFamily: Fonts.SyneMedium,
        marginHorizontal: moderateScale(5)
    },
    cardSubtitle: {
        color: Colors.black6,
        marginTop: moderateScale(5),
        fontSize: moderateScale(13),
        marginHorizontal: moderateScale(5)
    },
    cardDate: {
        color: Colors.red1,
        fontSize: moderateScale(13),
        fontFamily: Fonts.SyneMedium
    },
    logoContainer: {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
        paddingHorizontal: moderateScale(12),
    },
    iconContainer: {
        padding: moderateScale(6),
        borderRadius: moderateScale(8),
        marginHorizontal: moderateScale(4),
        justifyContent: "center",
        alignItems: "center",
    },
    cardBottomSpace: {
        marginBottom: moderateScale(50)
    },
    flex: {
        flex: 1,
    },
    flexRow: {
        flexDirection: "row",
    },
    bottomSpace: {
        paddingBottom: moderateScale(100),
    },
    divider: {
        height: 0.5,
        backgroundColor: Colors.gray,
    },
    centerView: {
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "center"
    },
    flexCenter: {
        flexDirection: "row",
        alignItems: "center",
    },
    menuContainer: {
        borderRadius: moderateScale(12),
        overflow: "hidden",
        marginTop: Sizes.large2,
    },
    menuText: {
        color: Colors.white,
        fontFamily: Fonts.OutfitBold,
    },
});
