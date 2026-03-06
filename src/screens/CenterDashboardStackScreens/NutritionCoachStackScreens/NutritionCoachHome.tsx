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
    Modal,
} from 'react-native';
import { moderateScale } from 'react-native-size-matters';
import { Colors, Fonts, Sizes } from '@styles';
import { useTheme } from '@context/ThemeContext';
import { useTabBarVisibility } from '@context/TabBarVisibilityContext';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { AppIcons, AppText, AppView, CoachHeader } from '@components/shared';
import { CoachInputSection } from '@components/Nutrition';
import { useNutritionCoach, ChatMessage, QnAPair, MessageLimit, ConversationTokenLimit, AskNutritionResponse, ChatHistoryMessage, ChatHistoryResponse } from '@customHooks';
import { useNavigation, useRoute, useFocusEffect } from '@react-navigation/native';
import Voice, { SpeechResultsEvent, SpeechErrorEvent } from '@react-native-voice/voice';
import {
    Bell,
    Logo,
    MenuNews,
    MenuCoachingPortal,
    NutritionCoachWave,    
    NutritionCoachWaveVoice
} from '@svgs/index';
import gifs from '@gifs/index';
import Markdown from 'react-native-markdown-display';

const TypingIndicator: React.FC = () => {
    const dot1 = useRef(new Animated.Value(0)).current;
    const dot2 = useRef(new Animated.Value(0)).current;
    const dot3 = useRef(new Animated.Value(0)).current;

    useEffect(() => {
        const animateDot = (dot: Animated.Value, delay: number) => {
            return Animated.loop(
                Animated.sequence([
                    Animated.delay(delay),
                    Animated.timing(dot, {
                        toValue: 1,
                        duration: 300,
                        useNativeDriver: true,
                    }),
                    Animated.timing(dot, {
                        toValue: 0,
                        duration: 300,
                        useNativeDriver: true,
                    }),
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
        borderColor: Colors.yellowFFBA21,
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
        backgroundColor: Colors.yellowFFBA21,
    },
});

interface RouteParams {
    conversationId?: string;
    conversationTitle?: string;
    startNewChat?: boolean;
    projectId?: string;
    projectName?: string;
}

const NutritionCoachHome: React.FC = () => {
    const { theme, mode } = useTheme();
    const { handleScroll: handleTabBarScroll, isTabBarVisible } = useTabBarVisibility();
    const insets = useSafeAreaInsets();
    const [isKeyboardVisible, setIsKeyboardVisible] = useState(false);
    const [inputText, setInputText] = useState('');
    const textInputRef = useRef<TextInput>(null);
    const flatListRef = useRef<FlatList>(null);
    const initialScrollDone = useRef(false);
    const navigation = useNavigation<any>();
    const route = useRoute<any>();

    const routeParams = route.params as RouteParams | undefined;

    const [messages, setMessages] = useState<ChatMessage[]>([]);
    const [currentPage, setCurrentPage] = useState(1);
    const [hasMoreMessages, setHasMoreMessages] = useState(false);
    const [isLoadingMore, setIsLoadingMore] = useState(false);
    const [historyLoaded, setHistoryLoaded] = useState(false);
    const [isListening, setIsListening] = useState(false);
    const pulseAnim = useRef(new Animated.Value(1)).current;

    const {
        askNutrition,
        loading,
        fetchLastSevenDaysConversations,
        getChatHistory,
        getChatRooms,
        messageLimit,
        tokenLimit,
        requiresNewChat,
        startNewConversation,
        conversationId,
    } = useNutritionCoach();

    const isSendingRef = useRef(false);
    const activeConversationIdRef = useRef<string | null>(null);
    const [currentMessageLimit, setCurrentMessageLimit] = useState<MessageLimit | null>(null);
    const [currentTokenLimit, setCurrentTokenLimit] = useState<ConversationTokenLimit | null>(null);
    const [tokenUsagePercent, setTokenUsagePercent] = useState<number | null>(null);
    const [showLimitReachedModal, setShowLimitReachedModal] = useState(false);
    const [conversationTitle, setConversationTitle] = useState<string | null>(null);
    const [limitErrorMessage, setLimitErrorMessage] = useState<string | null>(null);

    useEffect(() => {
        if (routeParams?.projectName) {
            setConversationTitle(routeParams.projectName);
        }
    }, [routeParams?.projectName]);

    const mapQnAPairToChatMessages = useCallback((qnaPair: QnAPair): ChatMessage[] => {
        const messages: ChatMessage[] = [];

        messages.push({
            id: qnaPair.question.S11MessageId.toString(),
            sender: 'user',
            text: qnaPair.question.content,
            hasButton: false,
        });

        const toolRecs = qnaPair.answer.tool_recommendation;
        const firstRec = toolRecs && toolRecs.length > 0 ? toolRecs[0] : null;
        messages.push({
            id: qnaPair.answer.S11MessageId.toString(),
            sender: 'bot',
            text: qnaPair.answer.content,
            hasButton: qnaPair.answer.has_tool_recommendation,
            appRecommendation: firstRec ? {
                tool: firstRec.tool_name,
                navigation: firstRec.tool_link,
            } : null,
        });

        return messages;
    }, []);

    const mapChatHistoryMessageToChatMessage = useCallback((msg: ChatHistoryMessage): ChatMessage => {
        const isUser = msg.role === 'user';
        const firstRec = msg.tool_recommendation && msg.tool_recommendation.length > 0 ? msg.tool_recommendation[0] : null;

        return {
            id: msg.S11MessageId.toString(),
            sender: isUser ? 'user' : 'bot',
            text: msg.content,
            hasButton: msg.has_tool_recommendation,
            appRecommendation: firstRec ? {
                tool: firstRec.tool_name,
                navigation: firstRec.tool_link,
            } : null,
        };
    }, []);

    useEffect(() => {
        const handleRouteParams = async () => {
            if (routeParams?.startNewChat) {
                startNewConversation();
                activeConversationIdRef.current = null;
                initialScrollDone.current = false;
                setMessages([]);
                setCurrentMessageLimit(null);
                setHistoryLoaded(true);
                navigation.setParams({ startNewChat: undefined, conversationId: undefined });
                return;
            }

            if (routeParams?.conversationId) {
                initialScrollDone.current = false;
                setHistoryLoaded(false);
                try {
                    const response = await getChatHistory(routeParams.conversationId);
                    if (response && 'conversation' in response && 'messages' in response) {
                        const chatHistoryResponse = response as ChatHistoryResponse;
                        activeConversationIdRef.current = chatHistoryResponse.conversation.S11ConversationId;

                        const chatMessages = chatHistoryResponse.messages.map(mapChatHistoryMessageToChatMessage);
                        setMessages(chatMessages);

                        if (chatHistoryResponse.messageLimit) {
                            setCurrentMessageLimit(chatHistoryResponse.messageLimit);
                        }

                        if (chatHistoryResponse.tokenUsagePercent !== undefined) {
                            setTokenUsagePercent(chatHistoryResponse.tokenUsagePercent);
                        }
                    }
                } catch (error) {
                    console.log('Error loading conversation:', error);
                } finally {
                    setHistoryLoaded(true);
                }
                return;
            }
        };

        handleRouteParams();
    }, [routeParams?.conversationId, routeParams?.startNewChat, getChatHistory, startNewConversation, navigation, mapChatHistoryMessageToChatMessage]);

    useEffect(() => {
        const loadLastChatRoom = async () => {
            if (historyLoaded || routeParams?.conversationId || routeParams?.startNewChat) return;

            initialScrollDone.current = false;

            try {
                // Get list of chat rooms
                const chatRoomsResponse = await getChatRooms(1, 1);

                if (chatRoomsResponse && chatRoomsResponse.chatRooms && chatRoomsResponse.chatRooms.length > 0) {
                    // Get the most recent chat room
                    const lastChatRoom = chatRoomsResponse.chatRooms[0];

                    // Load messages from the last chat room
                    const response = await getChatHistory(lastChatRoom.S11ConversationId);

                    if (response && 'conversation' in response && 'messages' in response) {
                        const chatHistoryResponse = response as ChatHistoryResponse;
                        activeConversationIdRef.current = chatHistoryResponse.conversation.S11ConversationId;

                        const chatMessages = chatHistoryResponse.messages.map(mapChatHistoryMessageToChatMessage);
                        setMessages(chatMessages);

                        if (chatHistoryResponse.messageLimit) {
                            setCurrentMessageLimit(chatHistoryResponse.messageLimit);
                        }

                        if (chatHistoryResponse.tokenUsagePercent !== undefined) {
                            setTokenUsagePercent(chatHistoryResponse.tokenUsagePercent);
                        }
                    }
                }
            } catch (error) {
                console.log('Error loading last chat room:', error);
            } finally {
                setHistoryLoaded(true);
            }
        };

        loadLastChatRoom();
    }, [historyLoaded, getChatRooms, getChatHistory, mapChatHistoryMessageToChatMessage, routeParams?.conversationId, routeParams?.startNewChat]);

    const loadMoreMessages = useCallback(async () => {
        if (isLoadingMore || !hasMoreMessages) return;

        setIsLoadingMore(true);
        try {
            const nextPage = currentPage + 1;
            const response = await fetchLastSevenDaysConversations(nextPage, 50);

            if (response && response.qna_pairs && response.qna_pairs.length > 0) {
                const olderMessages: ChatMessage[] = [];
                const reversedPairs = [...response.qna_pairs].reverse();

                reversedPairs.forEach((qnaPair) => {
                    const chatMessages = mapQnAPairToChatMessages(qnaPair);
                    olderMessages.push(...chatMessages);
                });

                setMessages(prev => [...olderMessages, ...prev]);
                setCurrentPage(nextPage);
                setHasMoreMessages(response.pagination.has_next);
            }
        } catch (error) {
            console.log('Error loading more messages:', error);
        } finally {
            setIsLoadingMore(false);
        }
    }, [isLoadingMore, hasMoreMessages, currentPage, fetchLastSevenDaysConversations, mapQnAPairToChatMessages]);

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
            const titleToSend = !activeConversationIdRef.current ? conversationTitle : null;
            const response = await askNutrition(questionText, activeConversationIdRef.current, titleToSend);

            if (response) {

                if ('requiresNewChat' in response && response.requiresNewChat) {
                    setLimitErrorMessage(response.message || "You have reached the token limit for this conversation.");
                    if ('conversationTokenLimit' in response && response.conversationTokenLimit) {
                        setCurrentTokenLimit(response.conversationTokenLimit);
                        // Update tokenUsagePercent from conversationTokenLimit
                        if (response.conversationTokenLimit.percentUsed !== undefined) {
                            setTokenUsagePercent(response.conversationTokenLimit.percentUsed);
                        }
                    }
                    setShowLimitReachedModal(true);
                    setMessages(prev => prev.slice(0, -1));
                    return;
                }

                const successResponse = response as AskNutritionResponse;

                if (successResponse.S11ConversationId) {
                    activeConversationIdRef.current = successResponse.S11ConversationId;
                    setConversationTitle(null);
                }

                if (successResponse.conversationTokenLimit) {
                    setCurrentTokenLimit(successResponse.conversationTokenLimit);
                    // Update tokenUsagePercent from conversationTokenLimit
                    if (successResponse.conversationTokenLimit.percentUsed !== undefined) {
                        setTokenUsagePercent(successResponse.conversationTokenLimit.percentUsed);
                    }
                }

                if (successResponse.messageLimit) {
                    setCurrentMessageLimit(successResponse.messageLimit);
                }

                const botMessage: ChatMessage = {
                    id: (Date.now() + 1).toString(),
                    sender: 'bot',
                    text: successResponse.answer,
                    hasButton: !!successResponse.appRecommendation && successResponse.appRecommendation.length > 0,
                    appRecommendation: successResponse.appRecommendation && successResponse.appRecommendation.length > 0
                        ? { tool: successResponse.appRecommendation[0].tool, navigation: successResponse.appRecommendation[0].navigation }
                        : null,
                    earnedWP: successResponse.earnedWP,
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

    const handleStartNewChat = useCallback(() => {
        setShowLimitReachedModal(false);
        startNewConversation();
        activeConversationIdRef.current = null;
        initialScrollDone.current = false;
        setMessages([]);
        setCurrentMessageLimit(null);
        setCurrentTokenLimit(null);
        setTokenUsagePercent(null);
        setConversationTitle(null);
        setLimitErrorMessage(null);
        setHistoryLoaded(true);
    }, [startNewConversation]);

    useEffect(() => {
        const keyboardShowListener = Keyboard.addListener(
            Platform.OS === 'ios' ? 'keyboardWillShow' : 'keyboardDidShow',
            () => {
                setIsKeyboardVisible(true);
            },
        );
        const keyboardHideListener = Keyboard.addListener(
            Platform.OS === 'ios' ? 'keyboardWillHide' : 'keyboardDidHide',
            () => {
                setIsKeyboardVisible(false);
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
        if (messages.length > 0 && !initialScrollDone.current) {
            setTimeout(() => {
                flatListRef.current?.scrollToEnd({ animated: false });
                initialScrollDone.current = true;
            }, 300);
        }
    }, [messages.length]);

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

    const getMarkdownStyles = (isUser: boolean) => ({
        body: {
            fontSize: moderateScale(14),
            fontFamily: Fonts.OutfitMedium,
            color: isUser ? theme.text : Colors.yellowFFBA21,
        },
        strong: {
            fontFamily: Fonts.OutfitBold,
        },
        em: {
            fontStyle: 'italic' as const,
        },
        bullet_list: {
            marginVertical: moderateScale(0),
        },
        ordered_list: {
            marginVertical: moderateScale(0),
        },
        list_item: {
            marginVertical: moderateScale(0),
        },
        code_inline: {
            backgroundColor: isUser ? 'rgba(255,255,255,0.2)' : 'rgba(253,74,93,0.1)',
            paddingHorizontal: moderateScale(0),
            borderRadius: moderateScale(4),
            fontFamily: Fonts.OutfitMedium,
        },
        fence: {
            backgroundColor: isUser ? 'rgba(255,255,255,0.2)' : 'rgba(253,74,93,0.1)',
            borderRadius: moderateScale(8),
        },
        paragraph: {
            marginVertical: moderateScale(0),
        },
    });

    const handleNavigateToTool = useCallback((appRecommendation: { tool: string; navigation: string } | null) => {
        if (!appRecommendation || !appRecommendation.navigation) return;

        const tabName = getTabFromNavigation(appRecommendation.navigation);
        if (tabName) {
            navigation.navigate('Nutrition', {
                screen: tabName,
                params: {
                    fromNutritionCoach: true,
                },
                fromNutritionCoach: true,
            });
        }
    }, [navigation, getTabFromNavigation]);

    const renderMessage = ({ item }: { item: ChatMessage }) => (
        <View
            style={[
                styles.messageWrapper,
                item.sender === 'user' ? styles.messageWrapperUser : styles.messageWrapperBot,
            ]}>
            <View
                style={[
                    styles.messageContainer,
                    item.sender === 'user'
                        ? styles.userMessage
                        : styles.botMessage,
                ]}>
                <Markdown
                    style={getMarkdownStyles(item.sender === 'user')}>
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
                            color={Colors.yellowFFBA21}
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

    const renderEmptyState = () => {
        return (
            <View style={styles.emptyStateContainer}>
                <Text style={[styles.emptyStateText, { color: Colors.yellowFFBA21 }]}>
                    Hello! How are you today? How can I help you with your nutrition?
                </Text>
            </View>
        );
    };

    const renderMessageLimitIndicator = () => {
        if (tokenUsagePercent === null) return null;

        const isWarning = tokenUsagePercent >= 80;

        return (
            <View style={[styles.messageLimitContainer, isWarning && styles.messageLimitWarning]}>
                <AppIcons
                    type="MaterialCommunityIcons"
                    name="message-text-outline"
                    size={14}
                    color={isWarning ? Colors.red1 : Colors.gray}
                />
                <Text style={[styles.messageLimitText, isWarning && styles.messageLimitTextWarning]}>
                    {tokenUsagePercent}% used
                </Text>
            </View>
        );
    };

    const renderLimitReachedModal = () => (
        <Modal
            visible={showLimitReachedModal}
            transparent
            animationType="fade"
            onRequestClose={() => setShowLimitReachedModal(false)}>
            <View style={styles.modalOverlay}>
                <View style={[styles.modalContent, { backgroundColor: theme.appBackground3 }]}>
                    <View style={styles.modalIconContainer}>
                        <AppIcons
                            type="MaterialCommunityIcons"
                            name="message-alert-outline"
                            size={50}
                            color={Colors.yellowFFBA21}
                        />
                    </View>
                    <Text style={[styles.modalTitle, { color: theme.text }]}>
                        Token Limit Reached
                    </Text>
                    <Text style={[styles.modalMessage, { color: Colors.gray }]}>
                        {limitErrorMessage || "You have reached the token limit for this conversation. Please start a new chat to continue your conversation with the Nutrition Coach."}
                    </Text>
                    <TouchableOpacity
                        style={styles.newChatButton}
                        onPress={handleStartNewChat}>
                        <AppIcons
                            type="Feather"
                            name="plus"
                            size={18}
                            color={Colors.black}
                        />
                        <Text style={styles.newChatButtonText}>Start New Chat</Text>
                    </TouchableOpacity>
                    <TouchableOpacity
                        style={styles.cancelButton}
                        onPress={() => setShowLimitReachedModal(false)}>
                        <Text style={[styles.cancelButtonText, { color: theme.text }]}>Cancel</Text>
                    </TouchableOpacity>
                </View>
            </View>
        </Modal>
    );

    const renderChatView = () => {
        if (messages.length === 0) {
            return renderEmptyState();
        }

        return (
            <View style={styles.chatWrapper}>
                {renderMessageLimitIndicator()}
                <FlatList
                    ref={flatListRef}
                    data={messages}
                    keyExtractor={item => item.id}
                    renderItem={renderMessage}
                    contentContainerStyle={styles.messageListContainer}
                    showsVerticalScrollIndicator={false}
                    onContentSizeChange={() => {
                        if (initialScrollDone.current) {
                            // For new messages, scroll with animation
                            setTimeout(() => {
                                flatListRef.current?.scrollToEnd({ animated: true });
                            }, 100);
                        }
                    }}
                    onLayout={() => {
                        if (!initialScrollDone.current && messages.length > 0) {
                            // Initial scroll without animation
                            setTimeout(() => {
                                flatListRef.current?.scrollToEnd({ animated: false });
                                initialScrollDone.current = true;
                            }, 200);
                        }
                    }}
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
                            onPress={() => navigation.navigate('NutritionFavouritesAndHistory')}
                            style={[styles.iconContainer, { backgroundColor: mode === 'dark' ? Colors.black : theme.profileIconBg }]}>
                            <MenuCoachingPortal width={20} height={20} fill={theme.appBackground10} />
                        </TouchableOpacity>
                    </View>
                </View>
                <AppText style={styles.title}>Nutrition Coach</AppText>
            </View>
        )
    }

    return (
        <AppView style={[styles.safeArea, {
            backgroundColor: theme.appBackground,
            paddingTop: insets.top,
            paddingBottom: insets.bottom + (isKeyboardVisible ? 0 : moderateScale(20)),
        }]}>
            <StatusBar barStyle={mode === 'dark' ? 'light-content' : 'dark-content'} backgroundColor={theme.appBackground} />
            <KeyboardAvoidingView style={styles.container} behavior={Platform.OS === 'ios' ? 'padding' : 'height'} keyboardVerticalOffset={Platform.OS === 'ios' ? 0 : 0}>
                <CoachHeader
                    onBackPress={() => navigation.reset({ index: 0, routes: [{ name: 'CenterDashboardStack' }] })}
                    title="Nutrition Coach"
                    historyNavigationRoute="NutritionFavouritesAndHistory"
                />
                {renderChatView()}
                <CoachInputSection
                    placeholder="Ask anything about nutrition..."
                    inputText={inputText}
                    setInputText={setInputText}
                    loading={loading}
                    isListening={isListening}
                    isKeyboardVisible={isKeyboardVisible}
                    pulseAnim={pulseAnim}
                    onSendMessage={handleSendMessage}
                    onToggleVoice={toggleVoiceRecognition}
                    WaveIcon={NutritionCoachWaveVoice}
                    loadingGif={gifs.NutritionCoach}
                    activeColor={Colors.yellowFFBA21}
                    textInputRef={textInputRef}
                />
            </KeyboardAvoidingView>
            {renderLimitReachedModal()}
        </AppView>
    );
};

export default NutritionCoachHome;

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
        paddingVertical: moderateScale(6),
        paddingHorizontal: moderateScale(12),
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
        borderColor: Colors.yellowFFBA21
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
        borderTopColor: Colors.yellowFFBA21 + '40',
    },
    navigationLinkText: {
        color: Colors.yellowFFBA21,
        fontSize: moderateScale(13),
        fontFamily: Fonts.OutfitMedium,
        marginLeft: moderateScale(6),
        textDecorationLine: 'underline',
    },
    emptyStateContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        paddingHorizontal: moderateScale(20),
    },
    emptyStateText: {
        fontSize: moderateScale(18),
        fontFamily: Fonts.OutfitMedium,
        textAlign: 'center',
    },
    messageLimitContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        paddingVertical: moderateScale(6),
        paddingHorizontal: moderateScale(12),
        backgroundColor: Colors.gray + '20',
        borderRadius: moderateScale(12),
        alignSelf: 'center',
        marginBottom: moderateScale(8),
        gap: moderateScale(6),
    },
    messageLimitWarning: {
        backgroundColor: Colors.red1 + '20',
    },
    messageLimitText: {
        fontSize: moderateScale(12),
        fontFamily: Fonts.OutfitMedium,
        color: Colors.gray,
    },
    messageLimitTextWarning: {
        color: Colors.red1,
    },
    modalOverlay: {
        flex: 1,
        backgroundColor: 'rgba(0, 0, 0, 0.7)',
        justifyContent: 'center',
        alignItems: 'center',
        paddingHorizontal: moderateScale(20),
    },
    modalContent: {
        width: '100%',
        borderRadius: moderateScale(20),
        padding: moderateScale(24),
        alignItems: 'center',
    },
    modalIconContainer: {
        marginBottom: moderateScale(16),
    },
    modalTitle: {
        fontSize: moderateScale(20),
        fontFamily: Fonts.OutfitBold,
        marginBottom: moderateScale(12),
        textAlign: 'center',
    },
    modalMessage: {
        fontSize: moderateScale(14),
        fontFamily: Fonts.OutfitRegular,
        textAlign: 'center',
        marginBottom: moderateScale(24),
        lineHeight: moderateScale(20),
    },
    newChatButton: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: Colors.yellowFFBA21,
        paddingVertical: moderateScale(14),
        paddingHorizontal: moderateScale(24),
        borderRadius: moderateScale(12),
        width: '100%',
        gap: moderateScale(8),
    },
    newChatButtonText: {
        fontSize: moderateScale(16),
        fontFamily: Fonts.OutfitBold,
        color: Colors.black,
    },
    cancelButton: {
        marginTop: moderateScale(12),
        paddingVertical: moderateScale(10),
    },
    cancelButtonText: {
        fontSize: moderateScale(14),
        fontFamily: Fonts.OutfitMedium,
    },
});
