import { Platform, StyleSheet, TouchableOpacity, View } from 'react-native'
import React from 'react'
import AppIcons from './AppIcons'
import { useTheme } from '@context/ThemeContext';
import { Colors, Sizes } from '@styles';
import { useNavigation } from '@react-navigation/native';
import { Logo } from '@svgs/index';

interface AppBackCloseProps {
	onPress: () => void;
	onClose: () => void;
	isclose?: boolean;
}

const AppBackClose: React.FC<AppBackCloseProps> = ({ onPress, onClose, isclose = false }) => {
	const { theme } = useTheme();
	const navigation = useNavigation<any>();

	const handlePressLogo = () => {
		navigation.reset({
			index: 0,
			routes: [{ name: 'Main' }],
		});
	}

	return (
		<View style={[styles.titleRow, { paddingTop: Platform.OS === 'android' ? 15 : 0 }]}>
			<TouchableOpacity
				style={[styles.container, { backgroundColor: theme.profileIconBg }]}
				onPress={onPress}>
				<AppIcons type="Entypo" name="chevron-left" size={25} color={Colors.red1} />
			</TouchableOpacity>

			<TouchableOpacity onPress={() => handlePressLogo()}>
				<Logo width={50} height={50} />
			</TouchableOpacity>

			{isclose ? (
				<TouchableOpacity
					style={[styles.closeButton, { backgroundColor: theme.profileIconBg }]}
					onPress={onClose}>
					<AppIcons type="AntDesign" name="close" size={23} color={Colors.red1} />
				</TouchableOpacity>
			) : (
				<View style={styles.closeButtonPlaceholder} />
			)}
		</View>
	)
}

export default AppBackClose

const styles = StyleSheet.create({
	titleRow: {
		flexDirection: 'row',
		justifyContent: 'space-between',
		alignItems: 'center',
		marginBottom: 10
	},
	closeButton: {
		borderRadius: Sizes.radius,
		height: 35,
		width: 35,
		justifyContent: 'center',
		alignItems: 'center',
		marginRight: Sizes.padding1
	},
	closeButtonPlaceholder: {
		height: 35,
		width: 35,
		marginRight: Sizes.padding1
	},
	container: {
		borderRadius: Sizes.radius,
		height: 35,
		width: 35,
		justifyContent: 'center',
		alignItems: 'center',
		marginLeft: Sizes.padding1
	},
})
