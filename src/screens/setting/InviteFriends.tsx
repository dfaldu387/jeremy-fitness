import { Image, Modal, Pressable, ScrollView, StyleSheet, TouchableOpacity, View, Animated, Easing } from 'react-native'
import React, { useEffect, useState } from 'react'
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import { useTheme } from '@context/ThemeContext';
import { AppAlert, AppBackClose, AppIcons, AppLoader, AppText, AppView } from '@components/shared';
import { Colors, Fonts, Sizes } from '@styles';
import images from '@images/index';
import { formatDateDayAndMonth, shareViaEmail, shareViaSMS, shareViaSocials } from '../../function';
import Clipboard from '@react-native-clipboard/clipboard';
import { moderateScale } from 'react-native-size-matters';
import { useReferralData } from '@customHooks';
import { Coin, InviteSvg } from '@svgs/index';

const InviteFriends = () => {
  const spinAnim = useState(new Animated.Value(0))[0];
  const insets = useSafeAreaInsets();
  const navigation = useNavigation<any>();
  const { theme } = useTheme();
  const [shareModalVisible, setShareModalVisible] = useState(false);

  const { getReferralData, data, loading, error } = useReferralData();

  useEffect(() => {
    getReferralData();

    Animated.loop(
      Animated.timing(spinAnim, {
        toValue: 1,
        duration: 10000,
        easing: Easing.linear,
        useNativeDriver: true,
      })
    ).start();
  }, []);

  const spin = spinAnim.interpolate({
    inputRange: [0, 1],
    outputRange: ['0deg', '360deg'],
  });

  const handleBackPress = () => navigation.goBack();
  const handleClosePress = () => navigation.goBack();

  if (loading) {
    return <AppLoader visible={true} />;
  }

  if (error) { AppAlert.show("error", error?.message || error); }

  if (!data) {
    return (
      <AppView style={[styles.container, styles.centeredContainer, { paddingTop: insets.top }]}>
        <AppText style={styles.noDataText}>No referral data available.</AppText>
      </AppView>
    );
  }

  return (
    <AppView style={[styles.container, { paddingTop: insets.top }]}>
      <AppLoader visible={loading} />
      <AppBackClose onPress={handleBackPress} onClose={handleClosePress} />
      <ScrollView showsVerticalScrollIndicator={false}>
        <AppText style={styles.title}>Invite Friends</AppText>
        <View style={styles.centeredView}>
          <Animated.View style={[styles.animatedView, { transform: [{ rotate: spin }] }]}>
            <InviteSvg fill={theme.appBackground3} />
          </Animated.View>
        </View>

        <View>
          <AppText style={[styles.sectionTitle, styles.paddingBottom3]}>Refer A Friend</AppText>
          <AppText style={[styles.subText, styles.centerText]}>Share Your Invite Code and earn S11 Points</AppText>
        </View>

        <View style={[styles.card, { backgroundColor: theme.level2 }]}>
          <AppText style={[styles.sectionTitle, styles.paddingBottom3]}>Refer A Friend</AppText>
          <AppText style={styles.subText}>Share Your Invite Code and earn S11 Points</AppText>

          <AppText style={styles.labelText}>Total Referrals</AppText>
          <View style={[styles.linkContainer, { backgroundColor: theme.appBackground4 }]}>
            <AppIcons name='user' size={25} color={Colors.red1} type='FontAwesome' />
            <AppText style={styles.valueText}>{data?.totalCompletedReferrals}</AppText>
          </View>

          <AppText style={styles.labelText}>Total Earned</AppText>
          <View style={[styles.linkContainer, { backgroundColor: theme.appBackground4 }]}>
            <Coin />
            <AppText style={styles.valueText}>{data?.totalPoints}</AppText>
          </View>

          <AppText style={styles.labelText}>Your Referral Link</AppText>
          <TouchableOpacity
            onPress={() => {
              if (data?.referralLink) {
                Clipboard.setString(data.referralLink);
                AppAlert.show("success", 'Link copied to clipboard!');
              }
            }}
            style={[styles.linkContainer, styles.linkContainerSpaceBetween, { backgroundColor: theme.appBackground4 }]}>
            <AppText style={styles.valueText}>{data?.referralCode}</AppText>

            <AppIcons type='Ionicons' name='copy' size={25} color={Colors.red1} />
          </TouchableOpacity>

          <AppText style={styles.miniNote}>Get 50 Wellness Points for each invited user!</AppText>
        </View>

        <TouchableOpacity style={styles.shareBtn1} onPress={() => setShareModalVisible(true)}>
          <AppText style={styles.shareText}>Share Via Email / Text</AppText>
        </TouchableOpacity>
        <TouchableOpacity style={styles.shareBtn2} onPress={() => shareViaSocials(data?.referralLink)}>
          <AppText style={styles.shareText}>Share Via Socials</AppText>
        </TouchableOpacity>

        {data?.referrals?.length > 0 && (
          <View style={styles.referralView}>
            <View style={styles.tableHeader}>
              <AppText style={[styles.headerText, styles.headerDate]}>Date</AppText>
              <AppText style={[styles.headerText, styles.headerUser]}>User</AppText>
              <AppText style={[styles.headerText, styles.headerReferrals]}>Referrals</AppText>
              <AppText style={[styles.headerText, styles.headerPoints]}>Points</AppText>
            </View>

            {data.referrals.map((item: any, idx: any) => (
              <View key={idx} style={[styles.referralRowBox, { backgroundColor: theme.level3 }]}>
                <View style={styles.referralCellDate}>
                  <AppText style={styles.cellText}>{formatDateDayAndMonth(item.joinedAt)}</AppText>
                </View>

                <View style={styles.referralCellUser}>
                  <AppIcons name='user' size={20} color={Colors.red1} type='FontAwesome' />
                  <AppText
                    style={styles.cellTextWithMargin}
                    numberOfLines={1}
                    ellipsizeMode="tail">
                    {item?.name || ""}
                  </AppText>
                </View>

                <View style={styles.referralCellReferrals}>
                  <AppIcons name='users' size={20} color={Colors.red1} type='FontAwesome' />
                  <AppText style={styles.cellTextWithMargin}>{item.referralCount}</AppText>
                </View>

                <View style={styles.referralCellPoints}>
                  <Coin width={20} height={20} />
                  <AppText style={styles.cellTextWithMargin}>{item.points}</AppText>
                </View>
              </View>
            ))}
          </View>
        )}

        <View style={[styles.howItWorks, styles.howItWorksPadding, { backgroundColor: theme.level2 }]}>
          <AppText style={styles.sectionTitle}>Refer friends and earn. How it works?</AppText>
          <AppText style={styles.subText}>Earn rewards when your specific referral link is used to signup. WP's can be earned per referral up to two degrees of separation. In the example shown, User A's referral link was used by User B and User C to sign up. This is one degree of separation. User B's referral link was used by User D and User E to sign up. User D and User E are two degrees of separation of User A. User A earns 50 WP's per every User one degree of separation and 10 WP's for every User two degrees away. User E will not earn points for User A because it is three degrees of separation away.</AppText>

          <View style={styles.imageWrapper}>
            <Image source={images.HowItWorks} style={styles.howItWorksImage} />
          </View>
        </View>

        <View style={styles.bottomPadding} />
      </ScrollView>
      <Modal
        animationType="slide"
        transparent={true}
        visible={shareModalVisible}
        onRequestClose={() => setShareModalVisible(false)}>
        <View style={styles.modalOverlay}>
          <View style={[styles.modalContent, { backgroundColor: theme.level2 }]}>
            <AppText style={styles.modalTitle}>
              Share Invite
            </AppText>

            <TouchableOpacity
              style={styles.modalShareButton}
              onPress={() => { shareViaEmail(data?.referralLink); setShareModalVisible(false) }}>
              <AppIcons name="mail" type="MaterialIcons" size={20} color={Colors.white} />
              <AppText style={styles.modalShareButtonText}>Email</AppText>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.modalShareButton}
              onPress={() => { shareViaSMS(data?.referralLink); setShareModalVisible(false) }}>
              <AppIcons name="sms" type="MaterialIcons" size={20} color={Colors.white} />
              <AppText style={styles.modalShareButtonText}>SMS</AppText>
            </TouchableOpacity>

            <Pressable
              style={styles.modalCancelButton}
              onPress={() => setShareModalVisible(false)}>
              <AppText style={styles.modalCancelText}>Cancel</AppText>
            </Pressable>
          </View>
        </View>
      </Modal>
    </AppView>
  )
}

export default InviteFriends

const styles = StyleSheet.create({
  container: { flex: 1 },
  title: {
    fontSize: 20,
    fontFamily: Fonts.SyneBold,
    textAlign: 'center',
    marginTop: Sizes.padding2
  },
  btn: {
    borderWidth: 2.3,
    borderColor: Colors.red1,
    borderRadius: 13,
    padding: Sizes.padding2,
    margin: Sizes.padding1
  },
  card: {
    borderRadius: 12,
    padding: Sizes.padding2,
    margin: Sizes.padding1,
  },
  sectionTitle: {
    fontSize: 20,
    fontFamily: Fonts.SyneBold,
    textAlign: 'center',
  },
  subText: {
    fontSize: 13,
    fontFamily: Fonts.SyneBold,
    textAlign: 'center',
    marginVertical: Sizes.padding3
  },
  tableHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: Sizes.padding2,
    paddingHorizontal: Sizes.padding1,
  },
  headerText: {
    flex: 1,
    fontSize: 15,
    fontWeight: '600',
    textAlign: 'center',
    fontFamily: Fonts.SyneBold,
  },
  referralRowBox: {
    borderRadius: 15,
    flexDirection: 'row',
    alignItems: 'center',
    padding: Sizes.padding1,
    marginBottom: Sizes.padding1,
  },
  cellText: {
    fontSize: 15,
    textAlign: 'center',
    fontFamily: Fonts.OutfitBold,
  },
  cellContent: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: Sizes.base
  },
  linkContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: Sizes.padding2,
    paddingHorizontal: Sizes.padding2,
    paddingVertical: 13,
    marginBottom: Sizes.padding1,
    gap: Sizes.padding3,
    marginTop: Sizes.padding3
  },
  linkInput: {
    flex: 1,
    paddingVertical: Sizes.padding1,
    color: Colors.white,
  },
  miniNote: {
    fontSize: 13,
    fontFamily: Fonts.SyneBold,
    textAlign: 'center',
  },
  shareBtn1: {
    backgroundColor: Colors.red8,
    padding: Sizes.padding2,
    borderRadius: 10,
    margin: Sizes.padding1,
  },
  shareBtn2: {
    backgroundColor: Colors.red8,
    padding: Sizes.padding2,
    borderRadius: 10,
    marginHorizontal: Sizes.padding1
  },
  shareText: {
    textAlign: 'center',
    color: Colors.white,
    fontFamily: Fonts.SyneBold,
    fontSize: moderateScale(15)
  },
  referralCard: {
    backgroundColor: Colors.black,
    borderRadius: 17,
    padding: Sizes.padding2,
    margin: Sizes.padding1,
    marginTop: Sizes.large
  },
  referralCell: {
    width: '25%',
    textAlign: 'center',
  },
  howItWorks: {
    marginHorizontal: Sizes.padding1,
    marginTop: Sizes.padding2,
    padding: Sizes.padding2,
    borderRadius: 12,
  },
  referralCellDate: {
    flex: 0.2,
    justifyContent: 'center',
    alignItems: 'center'
  },
  referralCellUser: {
    flex: 0.4,
    flexDirection: 'row',
    alignItems: 'center',
    marginHorizontal: 2
  },
  referralCellReferrals: {
    flex: 0.2,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center'
  },
  referralCellPoints: {
    flex: 0.2,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'flex-end'
  },
  cellTextWithMargin: {
    marginLeft: 6
  },
  referralView: {
    marginHorizontal: Sizes.padding1,
  },
  animatedView: {
  },
  paddingBottom3: {
    paddingBottom: Sizes.padding3
  },
  centerText: {
    textAlign: 'center'
  },
  linkContainerSpaceBetween: {
    justifyContent: 'space-between'
  },
  centeredContainer: {
    justifyContent: 'center',
    alignItems: 'center'
  },
  noDataText: {
    fontSize: 16,
    fontFamily: Fonts.SyneRegular,
    textAlign: 'center'
  },
  centeredView: {
    alignItems: 'center',
    justifyContent: 'center'
  },
  howItWorksPadding: {
    paddingBottom: Sizes.padding4
  },
  imageWrapper: {
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: Sizes.padding2
  },
  howItWorksImage: {
    width: '100%',
    height: undefined,
    aspectRatio: 1
  },
  bottomPadding: {
    paddingBottom: 70
  },
  modalOverlay: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: Colors.black18
  },
  modalContent: {
    width: '80%',
    borderRadius: 12,
    padding: Sizes.padding3,
    alignItems: 'center'
  },
  modalTitle: {
    fontSize: 20,
    fontFamily: Fonts.SyneBold,
    marginBottom: Sizes.padding2
  },
  modalShareButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.red1,
    padding: Sizes.padding2,
    borderRadius: 10,
    marginVertical: Sizes.padding1,
    width: '100%',
    justifyContent: 'center',
    gap: Sizes.padding1
  },
  modalShareButtonText: {
    color: Colors.white,
    fontFamily: Fonts.SyneBold,
    fontSize: 16
  },
  modalCancelButton: {
    marginTop: Sizes.padding1,
    padding: Sizes.padding2
  },
  modalCancelText: {
    color: Colors.red1,
    fontFamily: Fonts.SyneBold,
    fontSize: 16
  },
  headerDate: {
    flex: 0.2
  },
  headerUser: {
    flex: 0.4
  },
  headerReferrals: {
    flex: 0.2
  },
  headerPoints: {
    flex: 0.2
  },
  labelText: {
    fontFamily: Fonts.SyneBold,
    fontSize: moderateScale(12),
  },
  valueText: {
    fontFamily: Fonts.OutfitMedium,
    fontSize: moderateScale(15),
  }
});