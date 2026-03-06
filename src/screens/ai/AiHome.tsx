import React, { useEffect, useRef, useState } from 'react';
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
  PermissionsAndroid,
  Alert,
  StatusBar,
  Image,
} from 'react-native';
import { moderateScale } from 'react-native-size-matters';
import { Colors, Fonts } from '@styles';
import { useTheme } from '@context/ThemeContext';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { LocalGetHelper, LocalSetHelper } from '@helper';
import moment from 'moment';
import VoiceToText from '@appcitor/react-native-voice-to-text';
import { AppAlert, AppView } from '@components/shared';
import { useNavigation } from '@react-navigation/native';
import gifs from '@gifs/index';
import { useAiChat } from '@customHooks';
import {
  Logo,
  History,
  VoiceWaves,
  KeyboardIconAi,
  FoodEntry,
  Glass,
  DirectedTo,
  CourseOfDiabities,
  HaiColor,
} from '@svgs/index';

interface Message {
  id: string;
  text: string;
  sender: 'user' | 'bot';
  hasButton?: boolean;
}

const AiHomeScreen: React.FC = () => {
  const { theme, mode } = useTheme();
  const insets = useSafeAreaInsets();
  const [messages, setMessages] = useState<Message[]>([]);
  const [dayWiseHistory, setDayWiseHistory] = useState<any[]>([]);
  const [showKeyboard, setShowKeyboard] = useState(false);
  const [inputText, setInputText] = useState('');
  const [showHistory, setShowHistory] = useState(false);
  const [loadingHistory, setLoadingHistory] = useState(true);
  const [isListening, setIsListening] = useState(false);
  const [partialText, setPartialText] = useState('');
  const [hasMicPermission, setHasMicPermission] = useState(false);
  const manualStopRef = useRef(false);
  const isListeningRef = useRef(false);
  const textInputRef = useRef<TextInput>(null);
  const flatListRef = useRef<FlatList>(null);
  const { sendToAI, loading } = useAiChat();
  const navigation = useNavigation<any>();

  useEffect(() => {
    if (messages.length > 0 && !loadingHistory && !showHistory) {
      setTimeout(() => {
        flatListRef.current?.scrollToEnd({ animated: true });
      }, 100);
    }
  }, [messages, loadingHistory, showHistory]);

  useEffect(() => {
    const loadHistory = async () => {
      setLoadingHistory(true);
      try {
        const allMessages = LocalGetHelper.getMessages();
        const today = moment();
        const todayStr = today.format('YYYY-MM-DD');
        const todayMessages: Message[] = allMessages[todayStr] || [];

        if (todayMessages.length > 0) {
          todayMessages.sort((a, b) => Number(a.id) - Number(b.id));
          setMessages(todayMessages);
        }

        const dayWiseArr: any[] = [];
        for (let i = 0; i < 7; i++) {
          const date = today.clone().subtract(i, 'days');
          const dateStr = date.format('YYYY-MM-DD');
          const messagesForDay: Message[] = allMessages[dateStr] || [];

          if (messagesForDay.length > 0) {
            messagesForDay.sort((a, b) => Number(a.id) - Number(b.id));
            dayWiseArr.push({
              day: date.format('DD MMM, YYYY'),
              latestMessage: messagesForDay[0],
              allMessages: messagesForDay,
            });
          }
        }
        setDayWiseHistory(dayWiseArr);
      } catch (err) {
        console.error('Error loading history:', err);
      } finally {
        setLoadingHistory(false);
      }
    };

    loadHistory();
  }, []);

  useEffect(() => {
    const initVoice = async () => {
      const available = await VoiceToText.isRecognitionAvailable();
      if (!available) {
        Alert.alert('Error', 'Voice recognition not available on this device');
        return;
      }

      const getEventText = (event: any) => {
        if (!event?.value) return '';
        if (Array.isArray(event.value)) return event.value.join(' ');
        return String(event.value);
      };

      const partialListener = VoiceToText.addEventListener(
        VoiceToText.PARTIAL_RESULTS,
        (event: any) => {
          const text = getEventText(event);
          setPartialText(text);
        },
      );

      const finalListener = VoiceToText.addEventListener(
        VoiceToText.RESULTS,
        (event: any) => {
          const text = getEventText(event);
          if (text.trim())
            setInputText(prev => (prev ? `${prev} ${text}` : text));
          setPartialText('');
        },
      );

      const errorListener = VoiceToText.addEventListener(
        VoiceToText.ERROR,
        (event: any) => {
          console.log('Voice Error:', event);
        },
      );

      return () => {
        partialListener.remove();
        finalListener.remove();
        errorListener.remove();
        VoiceToText.stopListening().catch(() => { });
      };
    };

    initVoice();
  }, []);

  useEffect(() => {
    const keyboardDidShowListener = Keyboard.addListener(
      'keyboardDidShow',
      (e) => {
        setShowKeyboard(true);
      },
    );
    const keyboardDidHideListener = Keyboard.addListener(
      'keyboardDidHide',
      () => {
        setShowKeyboard(false);
      },
    );
    return () => {
      keyboardDidShowListener.remove();
      keyboardDidHideListener.remove();
    };
  }, []);

  const requestMicPermission = async (): Promise<boolean> => {
    if (Platform.OS === 'android') {
      try {
        const granted = await PermissionsAndroid.request(
          PermissionsAndroid.PERMISSIONS.RECORD_AUDIO,
          {
            title: 'Microphone Permission',
            message: 'This app needs microphone access for voice recognition',
            buttonNegative: 'Cancel',
            buttonPositive: 'OK',
          },
        );
        const result = granted === PermissionsAndroid.RESULTS.GRANTED;
        setHasMicPermission(result);
        return result;
      } catch (err) {
        return false;
      }
    }
    setHasMicPermission(true);
    return true;
  };

  const toggleVoiceCapture = async () => {
    try {
      if (!hasMicPermission) {
        const granted = await requestMicPermission();
        if (!granted) return;
      }
      if (!isListening) {
        setPartialText('');
        setIsListening(true);
        isListeningRef.current = true;
        manualStopRef.current = false;

        await VoiceToText.startListening();
      } else {
        manualStopRef.current = true;
        isListeningRef.current = false;
        await VoiceToText.stopListening();
        if (partialText.trim()) {
          setInputText(prev => {
            const combined = prev ? `${prev} ${partialText}` : partialText;
            return combined;
          });
        }
        setPartialText('');
        setIsListening(false);
        setShowKeyboard(true);
        setTimeout(() => textInputRef.current?.focus(), 100);
      }
    } catch (err: any) {
      setIsListening(false);
      isListeningRef.current = false;
      AppAlert.show('Error', 'Failed to start voice recognition');
    }
  };

  const handleSend = async () => {
    if (!inputText.trim()) return;

    if (isListening) {
      manualStopRef.current = true;
      isListeningRef.current = false;
      setIsListening(false);
      VoiceToText.stopListening().catch(() => { });
    }

    const userMsg: Message = {
      id: Date.now().toString(),
      text: inputText,
      sender: 'user',
    };
    setMessages(prev => [...prev, userMsg]);
    setInputText('');
    setPartialText('');

    await LocalSetHelper.addMessageAi(userMsg);

    try {
      const historyForApi = [...messages, userMsg].map(m => ({
        role: m.sender === 'user' ? 'user' : 'assistant',
        content: m.text,
      }));

      const aiResponse = await sendToAI(historyForApi, userMsg.text);
      const botMsg: Message = {
        id: Date.now().toString() + '_bot',
        text: aiResponse,
        sender: 'bot',
      };

      setMessages(prev => [...prev, botMsg]);
      await LocalSetHelper.addMessageAi(botMsg);

      setTimeout(() => {
        flatListRef.current?.scrollToEnd({ animated: true });
      }, 100);
    } catch (err) {
      Alert.alert('Error', 'Failed to get AI response');
    }
  };

  const onHistoryPress = (item: any) => {
    setMessages(item.allMessages);
    setShowHistory(false);
    setShowKeyboard(true);
  };

  const stopVoiceCapture = async () => {
    if (isListening) {
      try {
        manualStopRef.current = true;
        isListeningRef.current = false;
        setIsListening(false);

        await VoiceToText.stopListening();
        if (partialText.trim()) {
          setInputText(prev => (prev ? `${prev} ${partialText}` : partialText));
        }
        setPartialText('');
        setShowKeyboard(true);
        setTimeout(() => textInputRef.current?.focus(), 100);
      } catch (err) {
        Alert.alert('Error', 'Failed to stop voice recognition');
      }
    }
  };

  const renderMessage = ({ item }: { item: Message }) => (
    <View
      style={[
        styles.messageWrapper,
        { alignItems: item.sender === 'user' ? 'flex-end' : 'flex-start' },
      ]}>
      <View
        style={[
          styles.messageContainer,
          item.sender === 'user'
            ? styles.userMessage
            : styles.botMessage,
        ]}>
        <Text
          style={[
            styles.messageText,
            item.sender === 'user'
              ? [styles.userText, { color: theme.text }]
              : [styles.botText, { color: Colors.blue9361FF }],
          ]}>
          {item.text}
        </Text>
        {item.hasButton && (
          <View style={styles.botButton}>
            <FoodEntry height={25} width={25} />
            <Text style={styles.botButtonText}>Nutrition: Food Entry</Text>
          </View>
        )}
      </View>
    </View>
  );


  const renderHistoryItem = ({ item, index }: { item: any; index: number }) => {
    const iconsArray = [
      <FoodEntry
        key="foodEntry"
        width={25}
        height={25}
        fill={theme.appBackground2}
      />,
      <Glass key="glass" width={25} height={25} fill={theme.appBackground2} />,
      <DirectedTo
        key="directedTo"
        width={25}
        height={25}
        fill={theme.appBackground2}
      />,
      <CourseOfDiabities
        key="courseOfDiabities"
        width={25}
        height={25}
        fill={theme.appBackground2}
      />,
      <FoodEntry
        key="foodEntry2"
        width={25}
        height={25}
        fill={theme.appBackground2}
      />,
      <Glass key="glass2" width={25} height={25} fill={theme.appBackground2} />,
      <DirectedTo
        key="directedTo2"
        width={25}
        height={25}
        fill={theme.appBackground2}
      />,
    ];

    const icon = iconsArray[index % iconsArray.length];
    const text = item.latestMessage.text;

    return (
      <TouchableOpacity
        onPress={() => onHistoryPress(item)}
        style={styles.historyContain}>
        <View style={styles.icons}>
          {icon}
          <Text
            numberOfLines={1}
            ellipsizeMode="tail"
            style={[styles.historyTitle, { color: theme.text }]}>
            {text.length > 40 ? text.slice(0, 40) + '...' : text}
          </Text>
        </View>
        <Text style={styles.date}>{item.day}</Text>

      </TouchableOpacity>
    );
  };

  const renderEmptyChat = () => (
    <View style={styles.emptyChatContainer}>
      <HaiColor width={50} height={50} style={styles.welcomeText} />
      <Text style={[styles.emptyChatTitle, { color: theme.text }]}>Welcome to Hai!</Text>
      <Text style={[styles.emptyChatSubtitle, { color: theme.text + 'AA' }]}>
        Start a conversation and get personalized guidance!!
      </Text>
      <TouchableOpacity
        style={[styles.startChatButton, { backgroundColor: theme.level2 }]}
        onPress={() => setShowKeyboard(true)}>
        <Text style={[styles.startChatButtonText, { color: Colors.white }]}>
          Start Chat
        </Text>
      </TouchableOpacity>
    </View>
  );

  const renderMessageList = () => (
    <FlatList
      ref={flatListRef}
      data={messages}
      keyExtractor={item => item.id}
      renderItem={renderMessage}
      contentContainerStyle={[
        styles.messageListContainer,
        { flexGrow: 1, paddingBottom: moderateScale(120) },
      ]}
      showsVerticalScrollIndicator={false}
      onContentSizeChange={() => flatListRef.current?.scrollToEnd({ animated: true })}
    />
  );

  const renderEmptyHistory = () => (
    <View
      style={[
        styles.chatWrapper,
        {
          backgroundColor: theme.appBackground3,
          marginBottom: moderateScale(8),
        },
      ]}>
      <View style={styles.emptyChatContainer}>
        <HaiColor width={50} height={50} style={styles.welcomeText} />
        <Text style={[styles.emptyChatTitle, { color: theme.text }]}>No History Found!</Text>
        <Text style={[styles.emptyChatSubtitle, { color: theme.text + 'AA' }]}>
          Start chatting with the AI and your conversation history will appear here,
        </Text>
        <TouchableOpacity
          style={[styles.startChatButton, { backgroundColor: theme.level2 }]}
          onPress={() => setShowKeyboard(true)}>
          <Text style={[styles.startChatButtonText, { color: Colors.white }]}>
            Start Chat
          </Text>
        </TouchableOpacity>
      </View>
    </View>
  );

  const renderBottomIcons = () => (
    <View style={styles.bottomTabWrapper}>
      <View style={styles.bottomIconContainer}>
        <TouchableOpacity
          style={styles.keyboardIconWrapper}
          onPress={() => {
            setShowKeyboard(true);
            setTimeout(() => textInputRef.current?.focus(), 100);
          }}>
          <KeyboardIconAi width={30} height={40} fill={theme.level5} />
        </TouchableOpacity>

        <TouchableOpacity
          onPress={toggleVoiceCapture}
          style={[
            styles.voiceWavesWrapper,
            isListening && styles.voiceWrapperActive,
          ]}>
          {isListening ? (
            <Image
              source={gifs.AI_HAI}
              style={styles.voiceGif}
              resizeMode="contain"
            />
          ) : (
            <VoiceWaves width={80} height={80} />
          )}
        </TouchableOpacity>
      </View>
    </View>
  );

  const renderHistoryList = () => {
    return dayWiseHistory.length > 0 ? (
      <View
        style={[
          styles.chatWrapper,
          {
            backgroundColor: theme.appBackground3,
            marginBottom: moderateScale(8),
          },
        ]}>
        <FlatList
          data={dayWiseHistory}
          keyExtractor={item => item.day}
          renderItem={renderHistoryItem}
          contentContainerStyle={[
            styles.historyContainer,
            { backgroundColor: theme.appBackground3 },
          ]}
        />
      </View>
    ) : (
      renderEmptyHistory()
    );
  };

  const renderInputSection = () => (
    <View
      style={[
        styles.inputWrapper,
        {
          backgroundColor: theme.level2,
          marginBottom: Platform.OS === 'ios' ? moderateScale(8) : moderateScale(6),
        },
      ]}>
      <TextInput
        ref={textInputRef}
        style={[styles.textInput, { color: theme.text }]}
        placeholder="How can I assist you?"
        placeholderTextColor={theme.text + '99'}
        value={inputText}
        onChangeText={setInputText}
        multiline
        autoFocus
      />
      <TouchableOpacity
        style={[
          styles.sendButton,
          (!inputText.trim() || loading) && styles.sendButtonDisabled,
        ]}
        disabled={loading || !inputText.trim()}
        onPress={handleSend}>
        <Text style={[styles.sendText, { color: Colors.white }]}>
          {loading ? '...' : 'Send'}
        </Text>
      </TouchableOpacity>
    </View>
  );

  const renderChatView = () => {
    return (
      <View
        style={[
          styles.chatWrapper,
          {
            backgroundColor: theme.appBackground3,
            marginBottom: moderateScale(8),
          },
        ]}>
        {messages.length === 0 ? renderEmptyChat() : renderMessageList()}
      </View>
    );
  };

  return (
    <AppView style={[styles.safeArea, { backgroundColor: theme.appBackground, paddingTop: insets.top }]}>
      <StatusBar
        barStyle={mode === 'dark' ? 'light-content' : 'dark-content'}
        backgroundColor={theme.appBackground}
      />
      <KeyboardAvoidingView
        style={styles.container}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        keyboardVerticalOffset={Platform.OS === 'ios' ? moderateScale(10) : 0}>
        <View style={[styles.container, { backgroundColor: theme.appBackground }]}>
          <View style={styles.header}>
            <View style={styles.headerTitleContainer}>
              <HaiColor height={38} width={38} />
              {showHistory && (
                <Text style={[styles.headerTitle, { color: theme.text }]}>
                  History
                </Text>
              )}
            </View>

            <TouchableOpacity style={styles.headerLogo} onPress={() =>
              navigation.reset({ index: 0, routes: [{ name: 'Main' }] })}>
              <Logo width={50} height={50} />
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.iconButton, { backgroundColor: theme.profileIconBg }]}
              onPress={() => {
                setShowHistory(!showHistory);
                Keyboard.dismiss();
                setShowKeyboard(false);
              }}>
              <History
                width={20}
                height={20}
                fill={showHistory ? Colors.blue9361FF : theme.iconHistory}
              />
            </TouchableOpacity>
          </View>

          <View style={styles.container}>
            {showHistory ? (
              renderHistoryList()
            ) : (
              renderChatView()
            )}
          </View>
          {isListening && (
            <View style={styles.listeningStatusContainer}>
              <View>
                <Text style={styles.listeningStatusText}>🎤 I'm Listening...</Text>
                {partialText ? (
                  <Text
                    style={styles.partialText}
                    numberOfLines={1}
                    ellipsizeMode="tail"
                  >
                    {partialText}
                  </Text>
                ) : (
                  <Text style={[styles.partialHint, { color: theme.text1 }]}>💬 Just a moment...</Text>
                )}
              </View>
            </View>
          )}
          {showKeyboard ? renderInputSection() : renderBottomIcons()}
        </View>
      </KeyboardAvoidingView>
    </AppView>
  );
};

export default AiHomeScreen;

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  safeArea: {
    flex: 1,
    backgroundColor: Colors.white,
  },
  headerTitle: {
    fontSize: moderateScale(20),
    fontFamily: Fonts.SyneBold,
    width: moderateScale(100),
    marginLeft: moderateScale(10),
    top: 13,
    marginBottom: moderateScale(6),
  },
  iconButton: {
    padding: moderateScale(9),
    borderRadius: 8,
    zIndex: 1,
  },
  botButton: {
    marginTop: moderateScale(10),
    borderWidth: 1,
    borderColor: Colors.blue3E80DF,
    padding: moderateScale(12),
    borderRadius: 15,
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
  },
  botButtonText: {
    color: Colors.blue3E80DF,
    marginLeft: moderateScale(4),
    fontFamily: Fonts.OutfitMedium,
  },
  historyContainer: {
    flexGrow: 1,
    padding: moderateScale(12),
    marginTop: moderateScale(10),
    borderRadius: 12,
    marginBottom: moderateScale(140),
  },
  voiceWrapperActive: {
    opacity: 0.8,
  },
  textInput: {
    flex: 1,
    paddingVertical: moderateScale(10),
    paddingHorizontal: moderateScale(12),
    fontSize: moderateScale(13),
    fontFamily: Fonts.SyneSemiBold,
    maxHeight: moderateScale(100),
  },
  sendText: {
    fontFamily: Fonts.SyneSemiBold,
    fontSize: moderateScale(13),
  },
  chatWrapper: {
    flex: 1,
    marginHorizontal: moderateScale(15),
    marginTop: moderateScale(10),
    borderRadius: 12,
    overflow: 'hidden',
  },
  emptyChatContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: moderateScale(20),
  },
  emptyChatTitle: {
    fontSize: moderateScale(18),
    fontFamily: Fonts.PoppinsMedium,
    marginBottom: moderateScale(6),
    textAlign: 'center',
  },
  emptyChatSubtitle: {
    fontSize: moderateScale(14),
    textAlign: 'center',
    lineHeight: 20,
    marginBottom: moderateScale(20),
  },
  startChatButton: {
    paddingVertical: moderateScale(10),
    paddingHorizontal: moderateScale(24),
    borderRadius: 25,
  },
  startChatButtonText: {
    fontSize: moderateScale(14),
    textAlign: 'center',
    fontFamily: Fonts.PoppinsMedium,
  },
  logoWrapper: {
    left: moderateScale(-35),
  },
  welcomeText: {
    marginBottom: moderateScale(10),
  },
  inputWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: moderateScale(12),
    paddingVertical: moderateScale(8),
    borderRadius: 50,
    marginHorizontal: moderateScale(12),
    marginBottom: moderateScale(8),
    shadowColor: Colors.black,
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 3,
  },
  sendButton: {
    backgroundColor: Colors.blue896EF4CC,
    paddingVertical: moderateScale(8),
    paddingHorizontal: moderateScale(16),
    borderRadius: 25,
    marginLeft: moderateScale(8),
  },
  sendButtonDisabled: {
    opacity: 0.5,
  },
  bottomTabWrapper: {
    width: '100%',
    alignItems: 'center',
    justifyContent: 'flex-end',
    paddingBottom: moderateScale(20),
  },
  bottomIconContainer: {
    width: '100%',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
    marginBottom: moderateScale(55),
  },
  keyboardIconWrapper: {
    position: 'absolute',
    left: moderateScale(20),
    bottom: 0,
    alignItems: 'center',
    justifyContent: 'center',
  },
  voiceWavesWrapper: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  historyContain: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: Colors.blue3E80DF,
    borderRadius: 10,
    padding: moderateScale(12),
    marginBottom: moderateScale(14),
  },
  icons: {
    flexDirection: 'row',
    alignItems: 'center',
    flexShrink: 1,
    flex: 1,
  },
  historyTitle: {
    flexShrink: 1,
    marginLeft: moderateScale(10),
    fontFamily: Fonts.OutfitMedium,
    fontSize: moderateScale(13),
    color: Colors.black,
  },
  date: {
    flexShrink: 0,
    marginLeft: moderateScale(10),
    color: Colors.blue9361FF,
    fontSize: moderateScale(13),
    fontFamily: Fonts.OutfitMedium,
    textAlign: 'right',
  },
  headerTitleContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginLeft: moderateScale(10),
    zIndex: 1,
  },
  messageListContainer: {
    paddingVertical: moderateScale(10),
    paddingHorizontal: moderateScale(12),
  },
  bottomBg: {
    position: 'absolute',
    bottom: 0
  },
  messageWrapper: {
    width: '100%',
    marginVertical: moderateScale(2),
  },
  messageContainer: {
    padding: moderateScale(8),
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
  },
  userText: {
    textAlign: 'right',
  },
  botText: {
    textAlign: 'left',
  },
  listeningStatusContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'flex-start',
    marginLeft: moderateScale(20),
    marginBottom: moderateScale(4),
  },
  listeningStatusText: {
    fontSize: moderateScale(13),
    fontFamily: Fonts.OutfitMedium,
    color: Colors.blue9361FF
  },
  partialText: {
    fontSize: moderateScale(13),
    color: Colors.blue9361FF,
    fontFamily: Fonts.OutfitRegular,
    marginTop: moderateScale(2),
    opacity: 0.8,
    width: '90%',
  },
  partialHint: {
    fontSize: moderateScale(12),
    fontFamily: Fonts.OutfitRegular,
    marginTop: moderateScale(2),
    opacity: 0.6,
  },
  voiceGif: {
    width: moderateScale(80),
    height: moderateScale(80),
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: moderateScale(16),
    paddingVertical: moderateScale(12),
    minHeight: moderateScale(50),
  },
  headerLogo: {
    position: 'absolute',
    left: 0,
    right: 0,
    top: 0,
    bottom: 0,
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 0,
  },
});