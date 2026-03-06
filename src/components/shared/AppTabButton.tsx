import React from 'react'
import { StyleSheet, Text, TouchableOpacity } from 'react-native'

import { Colors, Fonts } from '@styles';
import { useTheme } from '@context/ThemeContext';
import { moderateScale } from 'react-native-size-matters';

type TabType = "history" | "favorites" | any;

const AppTabButton = ({ tab, label, icon, activeTab, onPress }: { tab: TabType; label: string; icon: React.ReactNode; activeTab: string; onPress: () => void;}) => {
  const { theme } = useTheme();
  
  return (
    <TouchableOpacity style={[styles.tabButton, activeTab === tab && { borderWidth: 2.5, borderColor: theme.text }]} onPress={onPress}>
        {icon}
        <Text style={[ styles.tabLabel, activeTab === tab && { color: theme.text, fontFamily: Fonts.OutfitExtraBold} ]}>{label}</Text>
    </TouchableOpacity>
  )
}

export default AppTabButton

const styles = StyleSheet.create({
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
});