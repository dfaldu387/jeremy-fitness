import React, { useEffect, useRef, useState, useCallback } from 'react';
import {
    View,
    Text,
    TouchableOpacity,
    FlatList,
    StyleSheet,
    TextInput,
    KeyboardAvoidingView,
    Platform,
    Keyboard,
    StatusBar,
    Animated,
} from 'react-native';
import { moderateScale } from 'react-native-size-matters';
import { Colors, Fonts, Sizes } from '@styles';
import { useTheme } from '@context/ThemeContext';
import { useTabBarVisibility } from '@context/TabBarVisibilityContext';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { AppIcons, AppText, AppView, CoachHeader } from '@components/shared';
import { CoachInputSection } from '@components/Nutrition';
import { useNutritionCoach, ChatMessage, S11Message } from '@customHooks';
import { CommonActions, useNavigation } from '@react-navigation/native';
import Voice, { SpeechResultsEvent, SpeechErrorEvent } from '@react-native-voice/voice';
import {
    Bell,
    Logo,
    MenuNews,
    MenuCoachingPortal,
    FitnessWaves,
} from '@svgs/index';
import FastImage from 'react-native-fast-image';
import Markdown from 'react-native-markdown-display';
import gifs from '@gifs/index';

const initialMessage: ChatMessage = {
    id: '1',
    sender: 'bot',
    text: 'Hello! How are you today? How can I help you with your fitness?',
    hasButton: false,
};

const TypingIndicator: React.FC = () => {
    const dot1 = useRef(new Animated.Value(0)).current;
    const dot2 = useRef(new Animated.Value(0)).current;
    const dot3 = useRef(new Animated.Value(0)).current;

    useEffect(() => {
        const animateDot = (dot: Animated.Value, delay: number) => {
            return Animated.loop(
                Animated.sequence([
                    Animated.delay(delay),
                    Animated.timing(dot, { toValue: 1, duration: 300, useNativeDriver: true }),
                    Animated.timing(dot, { toValue: 0, duration: 300, useNativeDriver: true }),
                ])
            );
        };
        const animation1 = animateDot(dot1, 0);
        const animation2 = animateDot(dot2, 150);
        const animation3 = animateDot(dot3, 300);
        animation1.start();
        animation2.start();
        animation3.start();
        return () => {
            animation1.stop();
            animation2.stop();
            animation3.stop();
        };
    }, [dot1, dot2, dot3]);

    const getDotStyle = (animValue: Animated.Value) => ({
        opacity: animValue.interpolate({
            inputRange: [0, 1],
            outputRange: [0.3, 1],
        }),
        transform: [
            {
                translateY: animValue.interpolate({
                    inputRange: [0, 1],
                    outputRange: [0, -4],
                }),
            },
        ],
    });

    return (
        <View style={typingStyles.container}>
            <View style={typingStyles.bubble}>
                <View style={typingStyles.dotsContainer}>
                    <Animated.View style={[typingStyles.dot, getDotStyle(dot1)]} />
                    <Animated.View style={[typingStyles.dot, getDotStyle(dot2)]} />
                    <Animated.View style={[typingStyles.dot, getDotStyle(dot3)]} />
                </View>
            </View>
        </View>
    );
};

const typingStyles = StyleSheet.create({
    container: {
        alignItems: 'flex-start',
        marginVertical: moderateScale(6),
        paddingHorizontal: moderateScale(12),
    },
    bubble: {
        backgroundColor: 'transparent',
        borderWidth: 1,
        borderColor: Colors.redFD4A5D,
        borderRadius: moderateScale(16),
        borderBottomLeftRadius: moderateScale(4),
        paddingVertical: moderateScale(14),
        paddingHorizontal: moderateScale(20),
    },
    dotsContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: moderateScale(6),
    },
    dot: {
        width: moderateScale(8),
        height: moderateScale(8),
        borderRadius: moderateScale(4),
        backgroundColor: Colors.redFD4A5D,
    },
});

const FitnessCoachHome: React.FC = () => {
    const { theme, mode } = useTheme();
    const { handleScroll: handleTabBarScroll, isTabBarVisible, setTabBarVisible } = useTabBarVisibility();
    const insets = useSafeAreaInsets();
    const [isKeyboardVisible, setIsKeyboardVisible] = useState(false);
    const [inputText, setInputText] = useState('');
    const textInputRef = useRef<TextInput>(null);
    const flatListRef = useRef<FlatList>(null);
    const navigation = useNavigation<any>();

    const [messages, setMessages] = useState<ChatMessage[]>([initialMessage]);
    const [currentPage, setCurrentPage] = useState(1);
    const [hasMoreMessages, setHasMoreMessages] = useState(false);
    const [isLoadingMore, setIsLoadingMore] = useState(false);
    const [historyLoaded, setHistoryLoaded] = useState(false);
    const [isListening, setIsListening] = useState(false);
    const pulseAnim = useRef(new Animated.Value(1)).current;

    const { askNutrition, loading, fetchLastSevenDaysConversations, getConversation, } = useNutritionCoach();

    const isSendingRef = useRef(false);
    const activeConversationIdRef = useRef<number | null>(null);

    const mapS11MessageToChatMessage = useCallback((msg: S11Message): ChatMessage => {
        return {
            id: msg.S11MessageId.toString(),
            sender: msg.role === 'user' ? 'user' : 'bot',
            text: msg.content,
            hasButton: msg.has_tool_recommendation,
            appRecommendation: msg.tool_recommendation ? { tool: msg.tool_recommendation, navigation: '' } : null,
        };
    }, []);

    useEffect(() => {
        const loadChatHistory = async () => {
            if (historyLoaded) return;

            try {
                const conversationsResponse = await fetchLastSevenDaysConversations(1, 50);

                if (conversationsResponse && conversationsResponse.S11Conversations.length > 0) {
                    const latestConversation = conversationsResponse.S11Conversations[0];
                    activeConversationIdRef.current = latestConversation.S11ConversationId;

                    const messagesResponse = await getConversation(latestConversation.S11ConversationId, 1, 20);

                    if (messagesResponse && messagesResponse.S11Messages.length > 0) {
                        const chatMessages = messagesResponse.S11Messages
                            .map(mapS11MessageToChatMessage)
                            .reverse();

                        setMessages(chatMessages);
                        setCurrentPage(1);
                        setHasMoreMessages(messagesResponse.pagination.has_next);
                    }
                }
            } catch (error) {
                console.log('Error loading chat history:', error);
            } finally {
                setHistoryLoaded(true);
            }
        };

        loadChatHistory();
    }, [historyLoaded, fetchLastSevenDaysConversations, getConversation, mapS11MessageToChatMessage]);

    const loadMoreMessages = useCallback(async () => {
        if (isLoadingMore || !hasMoreMessages || !activeConversationIdRef.current) return;

        setIsLoadingMore(true);
        try {
            const nextPage = currentPage + 1;
            const response = await getConversation(activeConversationIdRef.current, nextPage, 20);

            if (response && response.S11Messages.length > 0) {
                const olderMessages = response.S11Messages
                    .map(mapS11MessageToChatMessage)
                    .reverse();

                setMessages(prev => [...olderMessages, ...prev]);
                setCurrentPage(nextPage);
                setHasMoreMessages(response.pagination.has_next);
            }
        } catch (error) {
            console.log('Error loading more messages:', error);
        } finally {
            setIsLoadingMore(false);
        }
    }, [isLoadingMore, hasMoreMessages, currentPage, getConversation, mapS11MessageToChatMessage]);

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

    useEffect(() => {
        const keyboardShowListener = Keyboard.addListener(
            Platform.OS === 'ios' ? 'keyboardWillShow' : 'keyboardDidShow',
            () => {
                setIsKeyboardVisible(true);
                setTabBarVisible(false);
            },
        );
        const keyboardHideListener = Keyboard.addListener(
            Platform.OS === 'ios' ? 'keyboardWillHide' : 'keyboardDidHide',
            () => {
                setIsKeyboardVisible(false);
                setTabBarVisible(true);
            },
        );
        return () => {
            keyboardShowListener.remove();
            keyboardHideListener.remove();
        };
    }, []);

    const startPulseAnimation = useCallback(() => {
        Animated.loop(
            Animated.sequence([
                Animated.timing(pulseAnim, {
                    toValue: 1.3,
                    duration: 500,
                    useNativeDriver: true,
                }),
                Animated.timing(pulseAnim, {
                    toValue: 1,
                    duration: 500,
                    useNativeDriver: true,
                }),
            ])
        ).start();
    }, [pulseAnim]);

    const stopPulseAnimation = useCallback(() => {
        pulseAnim.stopAnimation();
        pulseAnim.setValue(1);
    }, [pulseAnim]);

    const onSpeechResults = useCallback((event: SpeechResultsEvent) => {
        if (isSendingRef.current) return;
        if (event.value && event.value.length > 0) {
            const transcript = event.value[0];
            setInputText(transcript);
        }
    }, []);

    const onSpeechError = useCallback((_error: SpeechErrorEvent) => {
        setIsListening(false);
        stopPulseAnimation();
    }, [stopPulseAnimation]);

    const onSpeechEnd = useCallback(() => {
        setIsListening(false);
        stopPulseAnimation();
    }, [stopPulseAnimation]);

    useEffect(() => {
        Voice.onSpeechResults = onSpeechResults;
        Voice.onSpeechError = onSpeechError;
        Voice.onSpeechEnd = onSpeechEnd;

        return () => {
            Voice.destroy().then(Voice.removeAllListeners);
        };
    }, [onSpeechResults, onSpeechError, onSpeechEnd]);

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

    useEffect(() => {
        if (messages.length > 0) {
            setTimeout(() => {
                flatListRef.current?.scrollToEnd({ animated: true });
            }, 100);
        }
    }, [messages]);

    const handlePressLogo = () => {
        navigation.reset({
            index: 0,
            routes: [{ name: 'Main' }],
        });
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
            navigation.dispatch(
                CommonActions.reset({
                    index: 0,
                    routes: [
                        {
                            name: 'Nutrition',
                            state: {
                                routes: [{ name: tabName }],
                            },
                        },
                    ],
                })
            );
        }
    }, [navigation, getTabFromNavigation]);

    const getMarkdownStyles = (isUser: boolean) => ({
        body: {
            fontSize: moderateScale(14),
            fontFamily: Fonts.OutfitMedium,
            lineHeight: moderateScale(20),
            color: isUser ? theme.text : Colors.redFD4A5D,
        },
        strong: {
            fontFamily: Fonts.OutfitBold,
        },
        em: {
            fontStyle: 'italic' as const,
        },
        bullet_list: {
            marginVertical: moderateScale(4),
        },
        ordered_list: {
            marginVertical: moderateScale(4),
        },
        list_item: {
            marginVertical: moderateScale(2),
        },
        code_inline: {
            backgroundColor: isUser ? 'rgba(255,255,255,0.2)' : 'rgba(253,74,93,0.1)',
            paddingHorizontal: moderateScale(4),
            borderRadius: moderateScale(4),
            fontFamily: Fonts.OutfitMedium,
        },
        fence: {
            backgroundColor: isUser ? 'rgba(255,255,255,0.2)' : 'rgba(253,74,93,0.1)',
            padding: moderateScale(8),
            borderRadius: moderateScale(8),
            marginVertical: moderateScale(4),
        },
        paragraph: {
            marginVertical: moderateScale(2),
        },
    });

    const renderMessage = ({ item }: { item: ChatMessage }) => (
        <View
            style={[
                styles.messageWrapper,
                item.sender === 'user' ? styles.messageWrapperUser : styles.messageWrapperBot,
            ]}>
            <View style={[styles.messageContainer, item.sender === 'user' ? styles.userMessage : styles.botMessage]}>
                <Markdown style={getMarkdownStyles(item.sender === 'user')}>
                    {item.text}
                </Markdown>
                {item.hasButton && item.appRecommendation && (
                    <TouchableOpacity
                        style={styles.navigationLink}
                        onPress={() => handleNavigateToTool(item.appRecommendation ?? null)}>
                        <AppIcons
                            type="Feather"
                            name="external-link"
                            size={14}
                            color={Colors.redFD4A5D}
                        />
                        <Text style={styles.navigationLinkText}>
                            Open {item.appRecommendation.tool}
                        </Text>
                    </TouchableOpacity>
                )}
            </View>
        </View>
    );


    const handleScroll = useCallback((event: any) => {
        handleTabBarScroll(event);
        const { contentOffset } = event.nativeEvent;
        if (contentOffset.y < 50 && hasMoreMessages && !isLoadingMore) {
            loadMoreMessages();
        }
    }, [hasMoreMessages, isLoadingMore, loadMoreMessages, handleTabBarScroll]);

    const renderLoadingHeader = () => {
        if (!isLoadingMore) return null;
        return (
            <View style={styles.loadMoreContainer}>
                <TypingIndicator />
            </View>
        );
    };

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
                    ListFooterComponent={loading ? <TypingIndicator /> : null}
                    ListHeaderComponent={renderLoadingHeader}
                    onScroll={handleScroll}
                    scrollEventThrottle={16}
                />
            </View>
        );
    };

    const renderHeader = () => {
        return (
            <View style={{ backgroundColor: theme.appBackground }}>
                <View style={styles.logoContainer}>
                    <View style={styles.logoSubContainer}>
                        <TouchableOpacity
                            style={[styles.iconContainer, { backgroundColor: mode === 'dark' ? Colors.black : theme.profileIconBg }]}
                            onPress={() => navigation.goBack()}>
                            <AppIcons
                                type="Entypo"
                                name="chevron-left"
                                size={25}
                                color={theme.appBackground10}
                            />
                        </TouchableOpacity>

                        <TouchableOpacity
                            style={[styles.iconContainer, { backgroundColor: mode === 'dark' ? Colors.black : theme.profileIconBg }]}
                            onPress={() =>
                                navigation.reset({
                                    index: 0,
                                    routes: [{ name: 'CenterDashboardStack' }],
                                })
                            }>
                            <MenuNews width={25} height={25} fill={theme.appBackground10} />
                        </TouchableOpacity>
                    </View>

                    <TouchableOpacity onPress={handlePressLogo}>
                        <Logo width={40} height={40} />
                    </TouchableOpacity>

                    <View style={styles.centerView}>
                        <TouchableOpacity style={[styles.iconContainer, { backgroundColor: mode === 'dark' ? Colors.black : theme.profileIconBg }]}>
                            <Bell fill={theme.appBackground10} height={20} width={20} />
                        </TouchableOpacity>
                        <TouchableOpacity
                            onPress={() => navigation.navigate('FitnessFavouritesAndHistory')}
                            style={[styles.iconContainer, { backgroundColor: mode === 'dark' ? Colors.black : theme.profileIconBg }]}>
                            <MenuCoachingPortal width={20} height={20} fill={theme.appBackground10} />
                        </TouchableOpacity>
                    </View>
                </View>
                <AppText style={styles.title}>Fitness Coach</AppText>
            </View>
        )
    }

    return (
        <AppView style={[styles.safeArea, {
            backgroundColor: theme.appBackground,
            paddingTop: insets.top,
            paddingBottom: !isTabBarVisible ? 0 : insets.bottom + (isKeyboardVisible ? 0 : moderateScale(20)),
        }]}>
            <StatusBar barStyle={mode === 'dark' ? 'light-content' : 'dark-content'} backgroundColor={theme.appBackground} />
            <KeyboardAvoidingView style={styles.container} behavior={Platform.OS === 'ios' ? 'padding' : 'height'} keyboardVerticalOffset={Platform.OS === 'ios' ? 0 : 0}>
                <CoachHeader
                    onBackPress={() => navigation.reset({ index: 0, routes: [{ name: 'CenterDashboardStack' }] })}
                    title="Fitness Coach"
                    historyNavigationRoute="FitnessFavouritesAndHistory" />
                {renderChatView()}
                <CoachInputSection
                    placeholder="Ask anything about fitness..."
                    inputText={inputText}
                    setInputText={setInputText}
                    loading={loading}
                    isListening={isListening}
                    isKeyboardVisible={isKeyboardVisible}
                    pulseAnim={pulseAnim}
                    onSendMessage={handleSendMessage}
                    onToggleVoice={toggleVoiceRecognition}
                    WaveIcon={FitnessWaves}
                    loadingGif={gifs.FitnessCoach}
                    activeColor={Colors.redFD4A5D}
                    textInputRef={textInputRef}
                />
            </KeyboardAvoidingView>
        </AppView>
    );
};

export default FitnessCoachHome;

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
        borderColor: Colors.redFD4A5D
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
        borderTopColor: Colors.redFD4A5D + '40',
    },
    navigationLinkText: {
        color: Colors.redFD4A5D,
        fontSize: moderateScale(13),
        fontFamily: Fonts.OutfitMedium,
        marginLeft: moderateScale(6),
        textDecorationLine: 'underline',
    },
});
