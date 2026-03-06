import React from 'react'
import { ScrollView, StyleSheet, TouchableOpacity, View } from 'react-native'
import { useTheme } from '@context/ThemeContext';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { AppBack, AppIcons } from '@components/shared';
import { Colors, Sizes } from '@styles';
import { useNavigation } from '@react-navigation/native';
import { Logo } from '@svgs/index';

const Notification = () => {
	const { theme } = useTheme();
	const insets = useSafeAreaInsets();
	const navigation = useNavigation<any>();

	return (
		<View style={[styles.container, { backgroundColor: theme.appBackground1, paddingTop: insets.top }]}>
			<View style={styles.headerContainer}>
				<AppBack onPress={() => navigation.goBack()} />
				<Logo width={40} height={40} />
				<TouchableOpacity style={[styles.backButton, { backgroundColor: theme.profileIconBg }]} onPress={() => navigation.goBack()}>
					<AppIcons type="Entypo" name="chevron-left" size={25} color={Colors.red1} />
				</TouchableOpacity>
			</View>

			<ScrollView style={styles.scrollView}>

			</ScrollView>
		</View>
	)
}

export default Notification

const styles = StyleSheet.create({
	container: {
		flex: 1,
	},
	headerContainer: {
		flexDirection: 'row',
		justifyContent: 'space-between',
		alignItems: 'center',
		paddingHorizontal: 20,
		paddingVertical: 10,
	},
	backButton: {
		borderRadius: Sizes.radius,
		height: 35,
		width: 35,
		justifyContent: 'center',
		alignItems: 'center',
		marginLeft: Sizes.padding1,
	},
	scrollView: {
		flex: 1,
	},
});