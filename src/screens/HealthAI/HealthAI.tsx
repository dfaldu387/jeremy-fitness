import { Animated, FlatList, Keyboard, KeyboardAvoidingView, Platform, StatusBar, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native'
import React, { useCallback, useRef, useState } from 'react'
import { AppIcons, AppView, CoachHeader } from '@components/shared'
import { Colors, Fonts, Sizes, Styles } from '@styles'
import { HealthAIIcon } from '@svgs/index';
import gifs from '@gifs/index';
import { useTheme } from '@context/ThemeContext'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { moderateScale } from 'react-native-size-matters'
import { CommonActions, useNavigation } from '@react-navigation/native'
import { CoachInputSection } from '@components/Nutrition'
import { ChatMessage, useAiChat, useNutritionCoach } from '@customHooks'
import Voice from '@react-native-voice/voice';
import { TypingIndicator } from '@components/core';
import ChatBubble from '@components/custom/ChatComponent';

const initialMessage: ChatMessage = {
	id: '1', sender: 'bot', text: 'Hello! How are you today? How can I help you with your Health Ai?', hasButton: false,
};

const HealthAI = () => {
	const { theme, mode } = useTheme();
	const isSendingRef = useRef(false);
	const insets = useSafeAreaInsets();
	const {
		askNutrition,
		loading,
		fetchLastSevenDaysConversations,
		getConversation,
	} = useNutritionCoach();

	const navigation = useNavigation<any>();
	const textInputRef = useRef<TextInput>(null);
	const flatListRef = useRef<FlatList>(null);

	const [isKeyboardVisible, setIsKeyboardVisible] = useState(false);
	const [inputText, setInputText] = useState('');
	const [messages, setMessages] = useState<ChatMessage[]>([initialMessage]);
	const [isLoadingMore, setIsLoadingMore] = useState(false);
	const [isListening, setIsListening] = useState(false);

	const pulseAnim = useRef(new Animated.Value(1)).current;
	const activeConversationIdRef = useRef<number | null>(null);

	const renderChatView = () => {
		return (
			<View style={styles.chatWrapper}>
				<FlatList
					ref={flatListRef}
					data={messages}
					keyExtractor={item => item.id}
					renderItem={renderMessage}
					contentContainerStyle={styles.messageListContainer}
					showsVerticalScrollIndicator={false}
					onContentSizeChange={() => flatListRef.current?.scrollToEnd({ animated: true })}
					ListFooterComponent={loading ? <TypingIndicator color={Colors.blue9361FF} /> : null}
					ListHeaderComponent={renderLoadingHeader}
					scrollEventThrottle={16}
				/>
			</View>
		);
	};

	const renderLoadingHeader = () => {
		if (!isLoadingMore) return null;
		return (
			<View style={styles.loadMoreContainer}>
				<TypingIndicator />
			</View>
		);
	};

	const getTabFromNavigation = useCallback((navigationPath: any) => {
		const navigationMap: { [key: string]: string } = {
			"/app/recipes": 'Recipe',
			"/app/nutrition/meal-planner": 'MealPlanningStack',
			'/app/nutrition/food-analysis': 'Food',
			'/app/nutrition/food-entry': 'Food',
			"/app/nutrition/grocery-list": 'Grocery',
			"/app/nutrition/dashboard": 'FoodLog',
		};
		return navigationMap[navigationPath] || null;
	}, []);

	const handleNavigateToTool = useCallback((appRecommendation: any) => {
		if (!appRecommendation || !(appRecommendation.length > 0)) return;
		const tabName = getTabFromNavigation(appRecommendation[0]?.navigation);
		if (tabName) {
			navigation.dispatch(CommonActions.reset({ index: 0, routes: [{ name: 'Nutrition', state: { routes: [{ name: tabName }] } }] }));
		}
	}, [navigation, getTabFromNavigation]);

	const renderMessage = ({ item }: { item: ChatMessage }) =>
		<ChatBubble
			text={item.text}
			bgColor={theme.appBackground}
			type={item.sender === 'user' ? 'user' : 'ai'}
			color={Colors.blue9361FF} />

	const stopPulseAnimation = useCallback(() => {
		pulseAnim.stopAnimation();
		pulseAnim.setValue(1);
	}, [pulseAnim]);

	const handleSendMessage = async () => {
		if (!inputText.trim() || loading) return;

		isSendingRef.current = true;
		const userMessage: ChatMessage = {
			id: Date.now().toString(),
			sender: 'user',
			text: inputText.trim(),
			hasButton: false,
		};

		setMessages(prev => [...prev, userMessage]);
		const questionText = inputText.trim();
		setInputText('');
		Keyboard.dismiss();

		try {
			const response = await askNutrition(questionText);

			if (response) {
				if (response.S11ConversationId) {
					activeConversationIdRef.current = response.S11ConversationId;
				}

				const botMessage: ChatMessage = {
					id: (Date.now() + 1).toString(),
					sender: 'bot',
					text: response.answer,
					hasButton: !!response.appRecommendation,
					appRecommendation: response.appRecommendation,
					earnedWP: response.earnedWP,
				};
				setMessages(prev => [...prev, botMessage]);
			}
		} catch (error) {
			const errorMessage: ChatMessage = {
				id: (Date.now() + 1).toString(),
				sender: 'bot',
				text: 'Sorry, I encountered an error. Please try again.',
				hasButton: false,
			};
			setMessages(prev => [...prev, errorMessage]);
		} finally {
			isSendingRef.current = false;
		}
	};

	const startPulseAnimation = useCallback(() => {
		Animated.loop(
			Animated.sequence([
				Animated.timing(pulseAnim, { toValue: 1.3, duration: 500, useNativeDriver: true }),
				Animated.timing(pulseAnim, { toValue: 1, duration: 500, useNativeDriver: true }),
			])
		).start();
	}, [pulseAnim]);

	const startListening = async () => {
		try {
			setIsListening(true);
			startPulseAnimation();
			await Voice.start('en-US');
		} catch (error) {
			setIsListening(false);
			stopPulseAnimation();
		}
	};

	const stopListening = async () => {
		try {
			await Voice.stop();
			setIsListening(false);
			stopPulseAnimation();
		} catch (error) {
			console.log('Error stopping voice:', error);
		}
	};

	const toggleVoiceRecognition = () => {
		if (isListening) {
			stopListening();
		} else {
			startListening();
		}
	};

	return (
		<AppView style={[Styles.Container, { backgroundColor: theme.appBackground, paddingTop: insets.top, paddingBottom: (isKeyboardVisible ? 0 : moderateScale(20)) }]}>
			<StatusBar barStyle={mode === 'dark' ? 'light-content' : 'dark-content'} backgroundColor={theme.appBackground} />
			<KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : 'height'} keyboardVerticalOffset={Platform.OS === 'ios' ? -30 : 0}>
				<CoachHeader onBackPress={() => navigation.goBack()} title="Health Ai" onDashboardPress={() => navigation.goBack()} historyNavigationRoute='HealthAIHistory' />
				{renderChatView()}
				<CoachInputSection
					placeholder="Ask anything wellness related"
					inputText={inputText}
					setInputText={setInputText}
					loading={loading}
					isListening={isListening}
					isKeyboardVisible={isKeyboardVisible}
					pulseAnim={pulseAnim}
					onSendMessage={handleSendMessage}
					onToggleVoice={toggleVoiceRecognition}
					WaveIcon={HealthAIIcon}
					iconFills={true}
					loadingGif={gifs.AI_HAI}
					activeColor={Colors.tertiary8}
					textInputRef={textInputRef}
				/>
			</KeyboardAvoidingView>
		</AppView>
	)
}

export default HealthAI

const styles = StyleSheet.create({
	container: {
		flex: 1,
	},
	safeArea: {
		flex: 1,
		backgroundColor: Colors.white,
	},
	chatWrapper: {
		flex: 1,
		marginHorizontal: moderateScale(15),
	},
	messageListContainer: {
		paddingVertical: moderateScale(10),
		paddingHorizontal: moderateScale(12),
		paddingBottom: moderateScale(20),
	},
	messageWrapper: {
		width: '100%',
		marginVertical: moderateScale(6),
	},
	messageContainer: {
		paddingVertical: moderateScale(12),
		paddingHorizontal: moderateScale(16),
		maxWidth: '80%',
		minWidth: moderateScale(80),
	},
	userMessage: {
		alignSelf: 'flex-end',
		backgroundColor: 'transparent',
		borderWidth: 1,
		borderColor: Colors.white,
		borderRadius: moderateScale(16),
		borderBottomRightRadius: moderateScale(4),
	},
	botMessage: {
		alignSelf: 'flex-start',
		borderRadius: moderateScale(16),
		borderBottomLeftRadius: moderateScale(4),
		borderWidth: 1,
		borderColor: Colors.blue9361FF
	},
	messageText: {
		fontSize: moderateScale(14),
		fontFamily: Fonts.OutfitMedium,
		lineHeight: moderateScale(20),
	},
	userText: {
		textAlign: 'left',
	},
	botText: {
		textAlign: 'left',
	},
	logoContainer: {
		flexDirection: 'row',
		alignItems: 'center',
		justifyContent: 'space-between',
		paddingHorizontal: moderateScale(12),
		paddingVertical: moderateScale(8),
	},
	iconContainer: {
		padding: moderateScale(6),
		borderRadius: moderateScale(8),
		marginHorizontal: moderateScale(4),
		justifyContent: 'center',
		alignItems: 'center',
	},
	logoSubContainer: {
		flexDirection: 'row'
	},
	centerView: {
		flexDirection: 'row',
		alignItems: 'center'
	},
	menuContentStyle: {
		borderRadius: moderateScale(12),
		overflow: 'hidden',
		marginTop: Sizes.large2,
	},
	menuTitle: {
		color: Colors.white,
		fontFamily: Fonts.OutfitBold
	},
	divider: {
		height: 0.5,
		backgroundColor: Colors.gray
	},
	title: {
		fontFamily: Fonts.DrukWideBold,
		fontSize: moderateScale(18),
		textAlign: 'center',
		marginTop: moderateScale(10),
		marginBottom: moderateScale(8),
	},
	messageWrapperUser: {
		alignItems: 'flex-end',
	},
	messageWrapperBot: {
		alignItems: 'flex-start',
	},
	loadMoreContainer: {
		alignItems: 'center',
		paddingVertical: moderateScale(10),
	},
	navigationLink: {
		flexDirection: 'row',
		alignItems: 'center',
		marginTop: moderateScale(10),
		paddingTop: moderateScale(8),
		borderTopWidth: 0.5,
		borderTopColor: Colors.blue9361FF + '40',
	},
	navigationLinkText: {
		color: Colors.blue9361FF,
		fontSize: moderateScale(13),
		fontFamily: Fonts.OutfitMedium,
		marginLeft: moderateScale(6),
		textDecorationLine: 'underline',
	},
});
