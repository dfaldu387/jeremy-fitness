import { StyleSheet, Text, TouchableOpacity, View } from 'react-native'
import React from 'react'
import { AppIcons } from '.'
import { Colors, Sizes } from '../../styles'
import { useTheme } from '../../context/ThemeContext'
import { moderateScale } from 'react-native-size-matters'

const AppBack = ({ onPress }: { onPress: () => void }) => {
  const { theme } = useTheme();
  return (
    <TouchableOpacity style={[styles.container, { backgroundColor: theme.profileIconBg  }]} onPress={onPress}>
      <AppIcons type="Entypo" name="chevron-left" size={25} color={Colors.red1} />
    </TouchableOpacity>
  )
}

export default AppBack;

const styles = StyleSheet.create({
  container: {
    borderRadius: Sizes.radius,
    height: moderateScale(35),
    width: moderateScale(35),
    justifyContent: 'center',
    alignItems: 'center',
    marginLeft: Sizes.padding1,
    marginTop: Sizes.small
  },
});