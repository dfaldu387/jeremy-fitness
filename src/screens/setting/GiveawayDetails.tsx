import React, { useState, useEffect } from 'react';
import { View, Image, TouchableOpacity, ScrollView, StyleSheet, Linking, Modal, Pressable, TextInput, Alert } from 'react-native';
import { useFocusEffect, useNavigation, useRoute } from '@react-navigation/native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import images from '@images/index';
import { Colors, Fonts, Sizes } from '@styles';
import { useTheme } from '@context/ThemeContext';
import { AppBackClose, AppLoader, AppText, AppView } from '@components/shared';

import { LocalGetHelper } from '@helper';
import { useGiveaways, useMetaMaskHandle } from '@customHooks';
import { BitcoinIcon, DiscordIcon, XIcon } from '@svgs/index';

type TaskItem = {
  label: string;
  completed: boolean;
  icon: any;
  isCritical?: boolean;
  onPress?: () => void;
};

const GiveawayDetails = () => {
  const insets = useSafeAreaInsets();
  const navigation = useNavigation<any>();
  const route = useRoute<any>();
  const giveaway = route.params?.giveaway;

  const [showLevelModal, setShowLevelModal] = useState(false);
  const [showBTCModal, setShowBTCModal] = useState(false);
  const [showWalletModal, setShowWalletModal] = useState(false);
  const [showEntryModal, setShowEntryModal] = useState(false);
  const [showTwitterModal, setShowTwitterModal] = useState(false);
  const [showDiscordModal, setShowDiscordModal] = useState(false);
  const [twitterUsername, setTwitterUsername] = useState('');
  const [discordUsername, setDiscordUsername] = useState('');
  const [walletId, setWalletId] = useState('');
  const [currentTwitterLabel, setCurrentTwitterLabel] = useState('');
  const [currentTwitterType, setCurrentTwitterType] = useState<'sapien' | 'jeremy' | null>(null);
  const [followSapien, setFollowSapien] = useState(false);
  const [followJeremy, setFollowJeremy] = useState(false);
  const [discordConnected, setDiscordConnected] = useState(false);
  const [walletConnected, setWalletConnected] = useState(false);

  const { theme } = useTheme();
  const { checkAndUpdateFollow, loading } = useGiveaways();

  const { walletAddress, connecting, connectWallet } = useMetaMaskHandle(() => {
    setWalletConnected(true);
  });

  useFocusEffect(
    React.useCallback(() => {
      try {
        const savedAddress = LocalGetHelper.getWalletAddress();
        if (savedAddress && savedAddress.length > 0) {
          setWalletId(savedAddress);
          setWalletConnected(true);
        }
      } catch (error) {
        console.log('Error loading wallet:', error);
      }
    }, [])
  );

  useEffect(() => {
    if (walletAddress) {
      setWalletId(walletAddress);
      setWalletConnected(true);
    }
  }, [walletAddress]);

  const hasWallet = walletConnected || walletId.trim().length > 0;
  const allTasksCompleted = followSapien && followJeremy && discordConnected && hasWallet;

  const openLinkAndShowModal = (url: string, modalType: 'twitter' | 'discord', label?: string, twitterType?: 'sapien' | 'jeremy') => {
    Linking.openURL(url).then(() => {
      if (modalType === 'twitter') {
        setCurrentTwitterLabel(label || '');
        setCurrentTwitterType(twitterType || null);
        setShowTwitterModal(true);
      } else if (modalType === 'discord') {
        setShowDiscordModal(true);
      }
    }).catch(() => {
      console.warn("Could not open link:", url);
    });
  };

  const tasks: TaskItem[] = [
    { label: 'Follow @SapienEleven', completed: followSapien, icon: XIcon, onPress: () => openLinkAndShowModal('https://twitter.com/SAPIENELEVEN', 'twitter', '@SapienEleven', 'sapien') },
    { label: 'Follow @jeremy3pt0', completed: followJeremy, icon: XIcon, onPress: () => openLinkAndShowModal('https://twitter.com/DeSciJeremy', 'twitter', '@jeremy3pt0', 'jeremy') },
    { label: 'Connect Discord', completed: discordConnected, icon: DiscordIcon, onPress: () => openLinkAndShowModal('https://discord.gg/NgfVKGaWw', 'discord') },
    { label: 'Connect BTC Wallet', completed: hasWallet, icon: BitcoinIcon, onPress: () => setShowBTCModal(true) },
  ];

  const handleBackPress = () => navigation.goBack();
  const handleClosePress = () => navigation.goBack();

  const handleEnterGiveaway = () => {
    setShowEntryModal(true);
  };

  const handleSubmitEntry = async () => {
    if (!twitterUsername.trim() || !discordUsername.trim()) {
      Alert.alert('Error', 'Please enter both Twitter and Discord usernames');
      return;
    }

    try {
      const payload = {
        product_id: giveaway?.id || 1,
        twitterUsername: twitterUsername.trim(),
        wallet_id: walletId.trim() || '0x0',
        discord_username: discordUsername.trim(),
      };

      const response = await checkAndUpdateFollow(payload);
      if (response?.status) {
        setShowEntryModal(false);
        setTwitterUsername('');
        setDiscordUsername('');
        setWalletId('');
        navigation.navigate('GiveawaySuccess');
      } else {
        Alert.alert('Error', response?.message || 'Failed to enter giveaway');
      }
    } catch (err: any) {
      Alert.alert('Error', err?.message || 'Failed to enter giveaway');
    }
  };

  const getTimeRemaining = (endDate: string) => {
    const now = new Date();
    const end = new Date(endDate);
    let diff = end.getTime() - now.getTime();
    if (diff <= 0) return "Expired";
    const days = Math.floor(diff / (1000 * 60 * 60 * 24));
    diff -= days * (1000 * 60 * 60 * 24);
    const hours = Math.floor(diff / (1000 * 60 * 60));
    diff -= hours * (1000 * 60 * 60);
    const minutes = Math.floor(diff / (1000 * 60));
    return `${days} days, ${hours} hours, ${minutes} minutes`;
  };

  return (
    <AppView style={[styles.container, { paddingTop: insets.top }]}>
      <AppLoader visible={loading} />
      <AppBackClose onPress={handleBackPress} onClose={handleClosePress} />

      <ScrollView showsVerticalScrollIndicator={false} style={styles.scrollView}>
        <AppText style={styles.header}>Giveaways #{giveaway?.id || '0'}</AppText>
        <Image source={giveaway?.image_url ? { uri: giveaway.image_url } : images.TShirt} style={styles.image} resizeMode="cover" />
        <AppText style={styles.title}>{giveaway?.product_name || 'Giveaway Product'}</AppText>
        <AppText style={styles.expiry}>Expires: {giveaway?.end_date ? getTimeRemaining(giveaway.end_date) : 'N/A'}</AppText>
        <AppText style={styles.taskHeader}>Tasks</AppText>

        <View style={styles.tasksContainer}>
          {tasks.map((task, index) => {
            const TaskWrapper = task.onPress ? TouchableOpacity : View;
            return (
              <TaskWrapper
                key={index}
                style={[
                  styles.taskItem,
                  { backgroundColor: task.completed ? Colors.intakeGreen : (task.isCritical ? Colors.red1 : theme.appBackground3) },
                ]}
                onPress={task.onPress}
                activeOpacity={task.onPress ? 0.7 : 1}>
                <AppText style={[styles.taskText, { color: task.completed ? Colors.white : theme.text }]}>{task.label}</AppText>
                <View style={styles.taskStatus}>
                  {task.completed ? (
                    <AppText style={styles.checkMark}>✓</AppText>
                  ) : (
                    task.icon && <task.icon width={20} height={20} fill={Colors.iconGray} />
                  )}
                </View>
              </TaskWrapper>
            );
          })}
        </View>

        <AppText style={styles.note}>Winners will be notified via in-app notifications</AppText>
        <TouchableOpacity
          style={[styles.enterButton, !allTasksCompleted && styles.enterButtonDisabled]}
          onPress={handleEnterGiveaway}
          disabled={!allTasksCompleted}>
          <AppText style={styles.enterText}>Enter Giveaway</AppText>
        </TouchableOpacity>

        <View style={styles.bottomPadding} />
      </ScrollView>

      <Modal
        transparent
        visible={showEntryModal}
        animationType="fade"
        onRequestClose={() => setShowEntryModal(false)}>
        <View style={styles.modalOverlay}>
          <View style={[styles.modalContent, { backgroundColor: theme.appBackground1 }]}>
            <AppText style={styles.modalTitle}>Enter Giveaway</AppText>
            <AppText style={styles.modalText}>
              Please enter your Twitter and Discord usernames to participate.
            </AppText>

            <TextInput
              style={[styles.input, { backgroundColor: theme.appBackground3, color: theme.text }]}
              placeholder="Twitter Username"
              placeholderTextColor={Colors.gray12}
              value={twitterUsername}
              onChangeText={setTwitterUsername}
              autoCapitalize="none"
            />

            <TextInput
              style={[styles.input, { backgroundColor: theme.appBackground3, color: theme.text }]}
              placeholder="Discord Username"
              placeholderTextColor={Colors.gray12}
              value={discordUsername}
              onChangeText={setDiscordUsername}
              autoCapitalize="none"
            />

            <TextInput
              style={[styles.input, { backgroundColor: theme.appBackground3, color: theme.text }]}
              placeholder="Wallet ID (Optional)"
              placeholderTextColor={Colors.gray12}
              value={walletId}
              onChangeText={setWalletId}
              autoCapitalize="none"
            />

            <View style={styles.modalButtonRow}>
              <Pressable
                style={[styles.modalButton, styles.cancelButton]}
                onPress={() => setShowEntryModal(false)}>
                <AppText style={styles.modalButtonText}>Cancel</AppText>
              </Pressable>

              <Pressable style={styles.modalButton} onPress={handleSubmitEntry}>
                <AppText style={styles.modalButtonText}>Submit</AppText>
              </Pressable>
            </View>
          </View>
        </View>
      </Modal>

      <Modal
        transparent
        visible={showTwitterModal}
        animationType="fade"
        onRequestClose={() => setShowTwitterModal(false)}>
        <View style={styles.modalOverlay}>
          <View style={[styles.modalContent, { backgroundColor: theme.appBackground1 }]}>
            <XIcon width={40} height={40} fill={Colors.white} />
            <AppText style={[styles.modalTitle, styles.marginTop15]}>Twitter Username</AppText>
            <AppText style={styles.modalText}>
              Enter your Twitter username to verify you followed {currentTwitterLabel}
            </AppText>

            <TextInput
              style={[styles.input, { backgroundColor: theme.appBackground3, color: theme.text }]}
              placeholder="@username"
              placeholderTextColor={Colors.gray13}
              value={twitterUsername}
              onChangeText={setTwitterUsername}
              autoCapitalize="none"
            />

            <View style={styles.modalButtonRow}>
              <Pressable
                style={[styles.modalButton, styles.cancelButton]}
                onPress={() => setShowTwitterModal(false)}>
                <AppText style={styles.modalButtonText}>Cancel</AppText>
              </Pressable>
              <Pressable
                style={styles.modalButton}
                onPress={() => {
                  if (twitterUsername.trim()) {
                    if (currentTwitterType === 'sapien') {
                      setFollowSapien(true);
                    } else if (currentTwitterType === 'jeremy') {
                      setFollowJeremy(true);
                    }
                  }
                  setShowTwitterModal(false);
                }}>
                <AppText style={styles.modalButtonText}>Save</AppText>
              </Pressable>
            </View>
          </View>
        </View>
      </Modal>

      <Modal
        transparent
        visible={showDiscordModal}
        animationType="fade"
        onRequestClose={() => setShowDiscordModal(false)}>
        <View style={styles.modalOverlay}>
          <View style={[styles.modalContent, { backgroundColor: theme.appBackground1 }]}>
            <DiscordIcon width={40} height={40} fill={Colors.white} />
            <AppText style={[styles.modalTitle, styles.marginTop15]}>Discord Username</AppText>
            <AppText style={styles.modalText}>
              Enter your Discord username to verify you joined the server
            </AppText>

            <TextInput
              style={[styles.input, { backgroundColor: theme.appBackground3, color: theme.text }]}
              placeholder="username#0000"
              placeholderTextColor={Colors.gray12}
              value={discordUsername}
              onChangeText={setDiscordUsername}
              autoCapitalize="none"
            />

            <View style={styles.modalButtonRow}>
              <Pressable
                style={[styles.modalButton, styles.cancelButton]}
                onPress={() => setShowDiscordModal(false)}>
                <AppText style={styles.modalButtonText}>Cancel</AppText>
              </Pressable>
              <Pressable
                style={styles.modalButton}
                onPress={() => {
                  if (discordUsername.trim()) {
                    setDiscordConnected(true);
                  }
                  setShowDiscordModal(false);
                }}>
                <AppText style={styles.modalButtonText}>Save</AppText>
              </Pressable>
            </View>
          </View>
        </View>
      </Modal>

      <Modal
        transparent
        visible={showLevelModal}
        animationType="fade"
        onRequestClose={() => setShowLevelModal(false)}>
        <View style={styles.modalOverlay}>
          <View style={[
            styles.modalContent,
            { backgroundColor: theme.appBackground1 }
          ]}>
            <Image source={images.HexagonIcon} style={styles.modalIcon} />

            <AppText style={styles.modalTitle}>Level Requirement</AppText>
            <AppText style={styles.modalText}>
              This giveaway requires that you have earned enough WPs (Wellness Points) to achieve Level 4.
            </AppText>
            <AppText style={[styles.modalText, styles.marginTop10]}>
              If you have not achieved Level 4, complete any active exercises that you can to be eligible for this giveaway.
            </AppText>

            <Pressable style={styles.modalButton} onPress={() => {
              setShowLevelModal(false);
            }}>
              <AppText style={styles.modalButtonText}>EARN WPs</AppText>
            </Pressable>
          </View>
        </View>
      </Modal>

      <Modal
        transparent
        visible={showBTCModal}
        animationType="fade"
        onRequestClose={() => setShowBTCModal(false)}>
        <View style={styles.modalOverlay}>
          <View style={[
            styles.modalContent,
            { backgroundColor: theme.appBackground1 }
          ]}>
            <Image source={images.bitcoinIcon} style={styles.modalIcon} />
            <AppText style={styles.modalTitle}>Connect to Wallet</AppText>

            {walletId ? (
              <>
                <AppText style={styles.modalText}>Wallet Connected</AppText>
                <AppText style={[styles.walletAddressText, { color: theme.text }]} numberOfLines={1}>
                  {walletId.length > 20 ? `${walletId.slice(0, 10)}...${walletId.slice(-10)}` : walletId}
                </AppText>
                <Pressable
                  style={[styles.connectWalletButton, styles.marginTop15]}
                  onPress={() => setShowBTCModal(false)}>
                  <AppText style={styles.modalButtonText}>Done</AppText>
                </Pressable>
              </>
            ) : (
              <>
                <AppText style={styles.modalText}>
                  This giveaway requires that you connect your wallet.
                </AppText>
                <AppText style={[styles.modalText, styles.marginTop8]}>
                  Click below to connect wallet.
                </AppText>

                <Pressable
                  style={styles.connectWalletButton}
                  disabled={connecting}
                  onPress={() => {
                    setShowBTCModal(false);
                    connectWallet();
                  }}>
                  <AppText style={styles.connectButtonText}>
                    {connecting ? 'Connecting...' : 'Connect to Wallet'}
                  </AppText>
                </Pressable>
              </>
            )}
          </View>
        </View>
      </Modal>

      <Modal
        transparent
        visible={showWalletModal}
        animationType="fade"
        onRequestClose={() => setShowWalletModal(false)}>
        <View style={styles.modalOverlay}>
          <View style={[
            styles.modalContent,
            { backgroundColor: theme.appBackground1 }
          ]}>
            <Image source={images.bitcoinIcon} style={styles.modalIcon} />
            <AppText style={styles.modalTitle}>Connect Wallet</AppText>

            {walletId ? (
              <>
                <AppText style={styles.modalText}>Wallet Connected</AppText>
                <AppText style={[styles.walletAddressText, { color: theme.text }]} numberOfLines={1}>
                  {walletId.length > 20 ? `${walletId.slice(0, 10)}...${walletId.slice(-10)}` : walletId}
                </AppText>
                <Pressable
                  style={[styles.connectWalletButton, styles.marginTop15]}
                  onPress={() => setShowWalletModal(false)}>
                  <AppText style={styles.walletButtonText}>Done</AppText>
                </Pressable>
              </>
            ) : (
              <>
                <AppText style={styles.modalText}>
                  This giveaway requires that you connect your wallet.
                </AppText>
                <AppText style={[styles.modalText, styles.marginTop8]}>
                  Click below to connect wallet.
                </AppText>

                <Pressable
                  style={[
                    styles.walletButton,
                    { backgroundColor: theme.appBackground3, borderColor: Colors.red8, borderWidth: 1 },
                  ]}
                  disabled={connecting}
                  onPress={() => {
                    setShowWalletModal(false);
                    connectWallet();
                  }}>
                  <AppText style={styles.walletButtonText}>
                    {connecting ? 'Connecting...' : '🦊  Connect with MetaMask'}
                  </AppText>
                </Pressable>
              </>
            )}
          </View>
        </View>
      </Modal>
    </AppView>
  );
};

export default GiveawayDetails;

const styles = StyleSheet.create({
  container: {
    flex: 1
  },
  header: {
    fontSize: 20,
    fontFamily: Fonts.SyneBold,
    textAlign: 'center',
    marginVertical: Sizes.padding2
  },
  image: {
    width: '100%',
    height: 200,
    borderRadius: 10,
    marginBottom: 16
  },
  title: {
    fontSize: 20,
    fontFamily: Fonts.SyneBold,
    textAlign: 'center',
    marginBottom: 8
  },
  expiry: {
    fontSize: 12,
    fontFamily: Fonts.OutfitBold,
    textAlign: 'center',
    marginBottom: Sizes.padding1
  },
  taskHeader: {
    fontSize: 20,
    fontFamily: Fonts.SyneBold,
    marginBottom: 12,
    textAlign: 'center',
    color: Colors.red1
  },
  taskItem: {
    borderRadius: 15,
    padding: 15,
    paddingVertical: Sizes.padding1,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  taskText: {
    fontFamily: Fonts.OutfitBold
  },
  taskStatus: {
    marginLeft: 8
  },
  note: {
    fontSize: 12,
    fontFamily: Fonts.SyneBold,
    textAlign: 'center',
    marginBottom: 20,
    marginTop: Sizes.padding2,
    maxWidth: '85%',
    alignSelf: 'center',
  },
  enterButton: {
    backgroundColor: Colors.red8,
    borderRadius: 13,
    paddingVertical: Sizes.padding1,
    alignItems: 'center',
  },
  enterButtonDisabled: {
    opacity: 0.5,
  },
  enterText: {
    fontFamily: Fonts.SyneBold,
    color: Colors.white,
    fontSize: 16,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: Colors.black20,
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalContent: {
    width: '85%',
    backgroundColor: Colors.black7,
    borderRadius: 20,
    padding: 20,
    alignItems: 'center',
  },
  modalIcon: {
    width: 50,
    height: 50,
    marginBottom: 15,
  },
  modalTitle: {
    fontSize: 18,
    fontFamily: Fonts.SyneBold,
    color: Colors.white,
    marginBottom: 10,
  },
  modalText: {
    fontSize: 13,
    fontFamily: Fonts.OutfitRegular,
    color: Colors.gray16,
    textAlign: 'center',
    lineHeight: 18,
  },
  modalButton: {
    flex: 1,
    backgroundColor: Colors.red1,
    paddingVertical: 12,
    paddingHorizontal: 20,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center'
  },
  modalButtonText: {
    color: Colors.white,
    fontFamily: Fonts.OutfitBold,
    fontSize: 16,
  },
  walletButton: {
    width: '100%',
    backgroundColor: Colors.gray15,
    borderRadius: 10,
    paddingVertical: 12,
    marginTop: 10,
    alignItems: 'center',
  },
  walletButtonText: {
    color: Colors.white,
    fontFamily: Fonts.OutfitBold,
    fontSize: 14,
  },
  walletAddressText: {
    fontSize: 14,
    fontFamily: Fonts.OutfitRegular,
    marginTop: 10,
    paddingHorizontal: 15,
    paddingVertical: 10,
    backgroundColor: Colors.black19,
    borderRadius: 8,
    overflow: 'hidden',
  },
  input: {
    width: '100%',
    borderRadius: 10,
    paddingHorizontal: 15,
    paddingVertical: 12,
    marginTop: 12,
    fontSize: 14,
    fontFamily: Fonts.OutfitRegular,
  },
  modalButtonRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    width: '100%',
    marginTop: 20,
    gap: 10,
  },
  cancelButton: {
    backgroundColor: Colors.calendarDisabledDark,
  },
  connectWalletButton: {
    backgroundColor: Colors.red1,
    paddingVertical: 8,
    paddingHorizontal: 20,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 10
  },
  scrollView: {
    paddingHorizontal: Sizes.padding1
  },
  tasksContainer: {
    gap: Sizes.padding2,
    marginBottom: Sizes.padding1
  },
  checkMark: {
    color: Colors.white,
    fontSize: 18
  },
  bottomPadding: {
    paddingBottom: 50
  },
  marginTop15: {
    marginTop: 15
  },
  marginTop10: {
    marginTop: 10
  },
  marginTop8: {
    marginTop: 8
  },
  connectButtonText: {
    color: Colors.white,
    fontSize: 14
  }
});
