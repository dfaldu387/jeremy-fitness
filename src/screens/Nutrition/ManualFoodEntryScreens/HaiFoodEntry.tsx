import CommonHeaderNewsContents from '@components/custom/CommonHeaderNewsContents';
import { AppText, AppView } from '@components/shared';
import { useNavigation } from '@react-navigation/native';
import React, { useState, useEffect, useRef, useCallback } from 'react';
import {
    StyleSheet,
    View,
    TextInput,
    TouchableOpacity,
    KeyboardAvoidingView,
    Platform,
    ScrollView,
    Animated,
    Keyboard,
    Modal,
} from 'react-native';
import gifs from '@gifs/index';
import { useTheme } from '@context/ThemeContext';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { moderateScale } from 'react-native-size-matters';
import { Colors, Fonts, screenHeight } from '@styles';
import Voice, { SpeechResultsEvent, SpeechErrorEvent } from '@react-native-voice/voice';
import ChatBubble from '@components/custom/ChatComponent';
import TypingDots from '@components/custom/TypingDots';
import { useAuthMe, useFoodEntry } from '@customHooks';
import FastImage from 'react-native-fast-image';
import { SendCross, VoiceWaves } from '@svgs/index';

interface ChatMessage {
    id: string;
    type: 'user' | 'ai';
    text: string;
}

type ConversationPhase =
    | 'initial'
    | 'asking_portion'
    | 'asking_additions'
    | 'asking_details'
    | 'ready_to_analyze';

export default function HaiFoodEntry() {
    const navigation = useNavigation<any>();
    const { theme } = useTheme();
    const insets = useSafeAreaInsets();
    const [inputText, setInputText] = useState('');
    const { analyzeFoodFromText, loading, getOpenAIFoodChatResponse } = useFoodEntry();
    const { getStoredUserData } = useAuthMe();
    const scrollViewRef = useRef<ScrollView>(null);

    const [isListening, setIsListening] = useState(false);
    const pulseAnim = useRef(new Animated.Value(1)).current;

    const [messages, setMessages] = useState<ChatMessage[]>([]);
    const [pendingFoodText, setPendingFoodText] = useState('');
    const [userName, setUserName] = useState('there');

    const [conversationPhase, setConversationPhase] = useState<ConversationPhase>('initial');
    const [conversationHistory, setConversationHistory] = useState<Array<{ role: string; content: string }>>([]);
    const [questionCount, setQuestionCount] = useState(0);
    const [isChatLoading, setIsChatLoading] = useState(false);
    const [userFoodDetails, setUserFoodDetails] = useState<string[]>([]);
    const [isKeyboardVisible, setIsKeyboardVisible] = useState(false);
    const [showAnalyzingModal, setShowAnalyzingModal] = useState(false);

    useEffect(() => {
        const keyboardDidShowListener = Keyboard.addListener(
            Platform.OS === 'ios' ? 'keyboardWillShow' : 'keyboardDidShow',
            () => setIsKeyboardVisible(true)
        );
        const keyboardDidHideListener = Keyboard.addListener(
            Platform.OS === 'ios' ? 'keyboardWillHide' : 'keyboardDidHide',
            () => setIsKeyboardVisible(false)
        );

        return () => {
            keyboardDidShowListener.remove();
            keyboardDidHideListener.remove();
        };
    }, []);

    useEffect(() => {
        const loadUserName = async () => {
            const userData = await getStoredUserData();

            if (userData?.data?.user?.name) {
                setUserName(userData.data.user.name);
            }
        };
        loadUserName();
    }, []);

    const handleBackPress = () => navigation.goBack();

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
            console.log('Error starting voice:', error);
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
        if (loading || isChatLoading) return;
        if (isListening) {
            stopListening();
        } else {
            startListening();
        }
    };

    const addUserMessage = (text: string) => {
        const userMessage: ChatMessage = {
            id: Date.now().toString(),
            type: 'user',
            text: text,
        };
        setMessages(prev => [...prev, userMessage]);
    };

    const addAiMessage = useCallback((text: string) => {
        const aiMessage: ChatMessage = {
            id: (Date.now() + 1).toString(),
            type: 'ai',
            text: text,
        };
        setMessages(prev => [...prev, aiMessage]);
        setTimeout(() => {
            scrollViewRef.current?.scrollToEnd({ animated: true });
        }, 100);
    }, []);

    const proceedToAnalysis = useCallback(async () => {
        setShowAnalyzingModal(true);
        const combinedFoodText = userFoodDetails.join('. ');
        const result = await analyzeFoodFromText(combinedFoodText, '100');
        setShowAnalyzingModal(false);

        if (result?.status === true && result?.data) {
            navigation.navigate('HaiFoodEntryConfirm', {
                foodData: result.data,
                foodName: pendingFoodText || combinedFoodText,
            });
            setMessages([]);
            setPendingFoodText('');
            setConversationPhase('initial');
            setConversationHistory([]);
            setUserFoodDetails([]);
            setQuestionCount(0);
        } else {
            addAiMessage('Sorry, I could not analyze the food. Please try again.');
            setConversationPhase('initial');
            setConversationHistory([]);
            setUserFoodDetails([]);
            setQuestionCount(0);
        }
    }, [userFoodDetails, pendingFoodText, analyzeFoodFromText, navigation, addAiMessage]);

    const handleSend = async () => {
        Keyboard.dismiss();
        if (!inputText.trim() || isChatLoading) return;

        if (isListening) {
            await stopListening();
        }

        const userText = inputText.trim();
        addUserMessage(userText);
        setInputText('');

        // First message - store as pending food text
        if (conversationPhase === 'initial' && !pendingFoodText) {
            setPendingFoodText(userText);
            setUserFoodDetails([userText]);

            // Show AI question asking for more details
            setIsChatLoading(true);
            setMessages(prev => [...prev, { id: 'chat-loading', type: 'ai', text: '' }]);

            const initialHistory = [{ role: 'user', content: userText }];
            setConversationHistory(initialHistory);

            try {
                const response = await getOpenAIFoodChatResponse(userText, initialHistory, 0, userName);
                setMessages(prev => prev.filter(msg => msg.id !== 'chat-loading'));
                setConversationHistory(prev => [...prev, { role: 'assistant', content: response.message }]);
                addAiMessage(response.message);
                setConversationPhase('asking_portion');
                setQuestionCount(0);
            } catch (err) {
                setMessages(prev => prev.filter(msg => msg.id !== 'chat-loading'));
                addAiMessage(`Thanks ${userName}! About how much of this did you eat? Any specific details to share?`);
                setConversationPhase('asking_portion');
            } finally {
                setIsChatLoading(false);
            }
            return;
        }

        // Additional details during conversation
        setUserFoodDetails(prev => [...prev, userText]);
        const updatedHistory = [...conversationHistory, { role: 'user', content: userText }];
        setConversationHistory(updatedHistory);

        if (conversationPhase === 'asking_portion') {
            setConversationPhase('asking_additions');
            const newQuestionCount = 1;
            setQuestionCount(newQuestionCount);

            setIsChatLoading(true);
            setMessages(prev => [...prev, { id: 'chat-loading', type: 'ai', text: '' }]);

            try {
                const response = await getOpenAIFoodChatResponse(userText, updatedHistory, newQuestionCount, '');
                setMessages(prev => prev.filter(msg => msg.id !== 'chat-loading'));
                setConversationHistory(prev => [...prev, { role: 'assistant', content: response.message }]);
                addAiMessage(response.message);
            } catch (err) {
                setMessages(prev => prev.filter(msg => msg.id !== 'chat-loading'));
                addAiMessage('Did you add any sauces, toppings, or seasonings?');
            } finally {
                setIsChatLoading(false);
            }
        } else if (conversationPhase === 'asking_additions') {
            setConversationPhase('asking_details');
            const newQuestionCount = 2;
            setQuestionCount(newQuestionCount);

            setIsChatLoading(true);
            setMessages(prev => [...prev, { id: 'chat-loading', type: 'ai', text: '' }]);

            try {
                const response = await getOpenAIFoodChatResponse(userText, updatedHistory, newQuestionCount, '');
                setMessages(prev => prev.filter(msg => msg.id !== 'chat-loading'));
                setConversationHistory(prev => [...prev, { role: 'assistant', content: response.message }]);
                addAiMessage(response.message);
            } catch (err) {
                setMessages(prev => prev.filter(msg => msg.id !== 'chat-loading'));
                addAiMessage('Any final details about how it was prepared?');
            } finally {
                setIsChatLoading(false);
            }
        } else if (conversationPhase === 'asking_details') {
            setConversationPhase('ready_to_analyze');

            setIsChatLoading(true);
            setMessages(prev => [...prev, { id: 'chat-loading', type: 'ai', text: '' }]);

            try {
                const response = await getOpenAIFoodChatResponse(userText, updatedHistory, 3, '');
                setMessages(prev => prev.filter(msg => msg.id !== 'chat-loading'));
                addAiMessage(response.message);
                setTimeout(() => {
                    proceedToAnalysis();
                }, 1000);
            } catch (err) {
                setMessages(prev => prev.filter(msg => msg.id !== 'chat-loading'));
                addAiMessage('Great details! Analyzing your food now...');
                setTimeout(() => {
                    proceedToAnalysis();
                }, 1000);
            } finally {
                setIsChatLoading(false);
            }
        }

        scrollViewRef.current?.scrollToEnd({ animated: true });
    };

    return (
        <AppView
            style={[
                styles.container,
                {
                    backgroundColor: theme.homeBg,
                    paddingTop: insets.top,
                    paddingBottom: screenHeight * 0.10,
                },
            ]}>
            <CommonHeaderNewsContents
                menuIconPressScreen="NutritionDashboard"
                type={'calories'}
                onBackPress={handleBackPress}
            />

            <KeyboardAvoidingView
                style={styles.keyboardView}
                behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
                keyboardVerticalOffset={Platform.OS === 'ios' ? moderateScale(10) : 0}>

                <View style={styles.titleSection}>
                    <AppText style={[styles.title, { color: theme.text }]}>
                        HAi Food Entry
                    </AppText>
                    {!isKeyboardVisible && (<AppText style={[styles.description, { color: theme.text }]}>
                        Forgot to take a picture of your meal? Don't fret, HAi can easily log
                        your previous or current food(s) or meal(s) for you. Simply type or
                        speak what you had and HAi will calculate the nutrient content.
                    </AppText>)}
                </View>


                <ScrollView
                    ref={scrollViewRef}
                    style={styles.contentArea}
                    contentContainerStyle={[
                        styles.scrollContent,
                        messages.length > 0 && !loading && styles.scrollContentWithMessages,
                    ]}
                    showsVerticalScrollIndicator={false}
                    keyboardDismissMode="on-drag"
                    onContentSizeChange={() => scrollViewRef.current?.scrollToEnd({ animated: true })}>
                    {messages.map((message) => {
                        const isLoading = message.id === 'chat-loading';
                        return (
                            <View key={message.id}>
                                {isLoading ? (
                                    <View style={styles.aiLoadingBubble}>
                                        <TypingDots />
                                    </View>
                                ) : (
                                    <ChatBubble text={message.text} type={message.type} />
                                )}
                            </View>
                        );
                    })}
                </ScrollView>

                <View style={styles.inputSection}>
                    <View style={[styles.inputWrapper, { backgroundColor: theme.textInputBg }]}>
                        <TouchableOpacity
                            onPress={toggleVoiceRecognition}
                            disabled={loading}
                            style={styles.voiceButton}>
                            <Animated.View
                                style={[
                                    styles.voiceIconContainer,
                                    isListening && {
                                        transform: [{ scale: pulseAnim }],
                                        backgroundColor: Colors.red1,
                                        borderRadius: moderateScale(25),
                                    },
                                ]}>
                                <VoiceWaves
                                    width={45}
                                    height={45}
                                    style={[
                                        styles.inputIcon,
                                        loading && styles.voiceIconDisabled,
                                    ]}
                                />
                            </Animated.View>
                        </TouchableOpacity>
                        <TextInput
                            style={[styles.textInput, { color: (loading || isChatLoading) ? Colors.gray5 : theme.text }]}
                            placeholder={isListening ? 'Listening...' : (loading || isChatLoading) ? 'Processing...' : 'AI to log foods'}
                            placeholderTextColor={Colors.gray5}
                            value={loading ? 'Calculating...' : inputText}
                            onChangeText={setInputText}
                            multiline
                            editable={!loading && !isListening && !isChatLoading && conversationPhase !== 'ready_to_analyze'}
                        />
                        <TouchableOpacity
                            style={[
                                styles.sendButton,
                                (!inputText.trim() || loading || isChatLoading) && styles.sendButtonDisabled,
                            ]}
                            onPress={handleSend}
                            disabled={!inputText.trim() || loading || isChatLoading}>
                            <SendCross />
                        </TouchableOpacity>
                    </View>
                    {!isKeyboardVisible && (
                        <AppText style={[styles.exampleText, { color: theme.text }]}>
                            (examples: three eggs and six strips of bacon; Shake Shack cheeseburger and vanilla shake; Chipotle chicken burrito with pico, corn, sour cream, cheese)
                        </AppText>
                    )}
                </View>
            </KeyboardAvoidingView>

            <Modal
                visible={showAnalyzingModal}
                transparent
                animationType="fade"
                onRequestClose={() => { }}>
                <View style={styles.modalOverlay}>
                    <View style={[styles.analyzingModalContent, { backgroundColor: theme.appBackground2 }]}>
                        <FastImage
                            source={gifs.Loading}
                            style={styles.loadingGif}
                            resizeMode={FastImage.resizeMode.contain}
                        />
                        <View style={styles.analyzingTextBox}>
                            <AppText style={[styles.analyzingText, { color: theme.text }]}>
                                Analyzing.. Preparing to log.{'\n'}This may take a minute
                            </AppText>
                        </View>
                    </View>
                </View>
            </Modal>
        </AppView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
    },
    keyboardView: {
        flex: 1,
    },
    titleSection: {
        alignItems: 'center',
        paddingHorizontal: moderateScale(20),
        marginTop: moderateScale(5),
    },
    title: {
        fontFamily: Fonts.DrukWideBold,
        fontSize: moderateScale(18),
        textAlign: 'center',
    },
    description: {
        fontFamily: Fonts.OutfitRegular,
        fontSize: moderateScale(12),
        textAlign: 'center',
        marginTop: moderateScale(10),
        lineHeight: moderateScale(18),
        opacity: 0.8,
    },
    contentArea: {
        flex: 1,
        marginHorizontal: moderateScale(15),
        marginTop: moderateScale(15),
        marginBottom: moderateScale(10),
    },
    scrollContent: {
        flexGrow: 1,
        justifyContent: 'center',
    },
    scrollContentWithMessages: {
        justifyContent: 'flex-end',
    },
    inputSection: {
        paddingHorizontal: moderateScale(15),
        paddingBottom: moderateScale(15),
    },
    inputWrapper: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: moderateScale(12),
        paddingVertical: Platform.OS === 'android' ? moderateScale(6) : moderateScale(10),
        borderRadius: moderateScale(25),
    },
    voiceButton: {
        marginRight: moderateScale(8),
    },
    voiceIconContainer: {
        justifyContent: 'center',
        alignItems: 'center',
    },
    inputIcon: {
    },
    voiceIconDisabled: {
        opacity: 0.5,
    },
    textInput: {
        flex: 1,
        fontSize: moderateScale(13),
        fontFamily: Fonts.OutfitRegular,
        maxHeight: moderateScale(80),
        paddingVertical: moderateScale(4),
    },
    sendButton: {
        padding: moderateScale(8),
        marginLeft: moderateScale(8),
    },
    sendButtonDisabled: {
        opacity: 0.5,
    },
    exampleText: {
        fontFamily: Fonts.OutfitRegular,
        fontSize: moderateScale(10),
        marginTop: moderateScale(8),
        lineHeight: moderateScale(14),
    },
    userMessageContainer: {
        alignItems: 'flex-end',
        marginBottom: moderateScale(12),
    },
    userMessageBubble: {
        maxWidth: '75%',
        paddingHorizontal: moderateScale(16),
        paddingVertical: moderateScale(12),
        borderRadius: moderateScale(16),
        borderTopRightRadius: moderateScale(4),
        borderColor: Colors.white,
        borderWidth: 1,
    },
    userMessageText: {
        fontFamily: Fonts.OutfitMedium,
        fontSize: moderateScale(13),
        lineHeight: moderateScale(20),
    },
    aiMessageContainer: {
        alignItems: 'flex-start',
        marginBottom: moderateScale(12),
    },
    aiMessageBubble: {
        maxWidth: '85%',
        paddingHorizontal: moderateScale(16),
        paddingVertical: moderateScale(12),
        borderRadius: moderateScale(16),
        borderTopLeftRadius: moderateScale(4),
        borderWidth: 1,
        borderColor: Colors.blue9361FF,
    },
    aiMessageText: {
        fontFamily: Fonts.OutfitMedium,
        fontSize: moderateScale(13),
        lineHeight: moderateScale(18),
        color: Colors.blue9361FF,
    },
    aiLoadingBubble: {
        alignSelf: 'flex-start',
        backgroundColor: Colors.gray20,
        borderRadius: moderateScale(16),
        borderTopLeftRadius: 0,
        paddingVertical: moderateScale(12),
        paddingHorizontal: moderateScale(16),
        marginBottom: moderateScale(12),
        maxWidth: '80%',
    },
    modalOverlay: {
        flex: 1,
        backgroundColor: Colors.black18,
        justifyContent: 'center',
        alignItems: 'center',
    },
    analyzingModalContent: {
        width: '80%',
        borderRadius: moderateScale(16),
        padding: moderateScale(24),
        alignItems: 'center',
    },
    analyzingTextBox: {
        width: '100%',
        paddingVertical: moderateScale(16),
        paddingHorizontal: moderateScale(20),
        borderRadius: moderateScale(12),
        alignItems: 'center',
    },
    analyzingText: {
        fontFamily: Fonts.OutfitMedium,
        fontSize: moderateScale(14),
        textAlign: 'center',
        lineHeight: moderateScale(22),
    },
    loadingGif: {
        width: moderateScale(60),
        height: moderateScale(60),
        justifyContent: 'center',
    },
});
