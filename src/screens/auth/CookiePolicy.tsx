import { SafeAreaView, ScrollView, StyleSheet, View } from 'react-native'
import React from 'react'
import { AppButton, AppText } from '../../components/shared'
import { useTheme } from '../../context/ThemeContext'
import { useNavigation } from '@react-navigation/native'
import { Colors, Fonts, Sizes } from '../../styles'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { CookieIcon } from '@svgs/index'

const CookiePolicy = () => {
	const { theme } = useTheme();
	const navigation = useNavigation<any>();
	const instate = useSafeAreaInsets();

	const handleAcceptAll = () => {
		navigation.navigate('Welcome');
	}

	return (
		<SafeAreaView style={[styles.container, { backgroundColor: theme.appBackground, paddingTop: instate.top }]}>
			<View style={styles.iconContainer}>
				<CookieIcon width={80} height={80} />
			</View>
			<View style={styles.textContainer}>
				<AppText style={[styles.descriptionText, { color: theme.text }]}>Sapien Eleven uses cookies to ensure you have the best experience while on our platform.</AppText>
			</View>
			<ScrollView style={[styles.scrollView, { backgroundColor: theme.appBackground2 }]} indicatorStyle='white'>
			</ScrollView>
			<View style={styles.buttonContainer}>
				<AppButton title="Reject All"
					onPress={handleAcceptAll}
					bgColor={theme.appBackground2}
					textColor={theme.text} />
				<View style={styles.buttonSpacer} />
				<AppButton title="Accept All" onPress={handleAcceptAll} bgColor={Colors.red1} />
			</View>
		</SafeAreaView>
	)
}

export default CookiePolicy

const styles = StyleSheet.create({
	container: {
		flex: 1,
	},
	iconContainer: {
		alignItems: 'center',
		marginVertical: Sizes.padding3,
	},
	textContainer: {
		paddingHorizontal: Sizes.padding1,
		paddingTop: Sizes.padding3,
	},
	descriptionText: {
		marginVertical: 10,
		fontSize: Sizes.h6,
		fontFamily: Fonts.SyneBold,
	},
	scrollView: {
		marginHorizontal: Sizes.padding1,
		marginTop: Sizes.padding1,
		borderRadius: 14,
		padding: Sizes.padding1,
		flex: 1,
		marginBottom: 20
	},
	buttonContainer: {
		marginBottom: 20,
		flexDirection: 'row',
		justifyContent: 'space-between',
		marginHorizontal: Sizes.padding1,
		width: '43%',
	},
	buttonSpacer: {
		width: 10,
	},
});