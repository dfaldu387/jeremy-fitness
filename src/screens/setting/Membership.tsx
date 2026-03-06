import React, { useState } from 'react';
import { useNavigation } from '@react-navigation/native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Alert, FlatList, StyleSheet, TouchableOpacity } from 'react-native';
import { Colors, Fonts, Sizes } from '@styles';
import { useTheme } from '@context/ThemeContext';
import { AppAlert, AppBackClose, AppLoader, AppText, AppView } from '@components/shared';
import { moderateScale } from 'react-native-size-matters';
import { useStripe } from '@stripe/stripe-react-native';
import { useMemberships } from '@customHooks';

const Membership: React.FC = () => {
    const insets = useSafeAreaInsets();
    const navigation = useNavigation();
    const { theme } = useTheme();
    const { initPaymentSheet, presentPaymentSheet } = useStripe();
    const [clientSecret, setClientSecret] = useState<string | null>(null);
    const [loadingPayment, setLoadingPayment] = useState(false);
    const [selectedCurrentPlanId, setSelectedCurrentPlanId] = useState<string | null>(null);
    const [selectedUpgradePlanId, setSelectedUpgradePlanId] = useState<string | null>(null);

    const { data,
        loading,
        error,
        cancelMembership,
        canceling,
        cancelError,
        addUserMembership,
        addError,
        createPaymentIntent,
        fetchMemberships,
        fetchStripeProduct,
        verifyPaymentIntent
    } = useMemberships();

    const handleBackPress = () => navigation.goBack();
    const handleClosePress = () => navigation.goBack();

    const handleCancelMembership = async (selectedCurrentPlanId: any) => {
        if (!selectedCurrentPlanId) return;
        const response = await cancelMembership(Number(selectedCurrentPlanId));
        if (response?.status) {
            AppAlert.show("Success", "Membership cancelled successfully!");
            setSelectedCurrentPlanId(null);
        } else {
            AppAlert.show("Error", cancelError || "Failed to cancel membership.");
        }
    };

    const isUpgradeButtonEnabled = Boolean(selectedUpgradePlanId) && data.activeMemberships.length === 0;
    const isCancelButtonEnabled = Boolean(selectedCurrentPlanId);

    const handleUpgradeWithPayment = async () => {
        if (!selectedUpgradePlanId) return;

        try {
            setLoadingPayment(true);

            const selectedMembership = data.allMemberships.find(
                (item: any) => item.id === selectedUpgradePlanId
            );

            if (!selectedMembership || !selectedMembership.stripeProductId) {
                AppAlert.show("Error", "Stripe product ID not found for this membership.");
                return;
            }

            const productData = await fetchStripeProduct(selectedMembership.stripeProductId);

            if (!productData?.product || !productData?.prices?.data?.length) {
                AppAlert.show("Error", "Failed to fetch product price from Stripe.");
                return;
            }

            const priceObj = productData.prices.data[0];
            const amount = priceObj.unit_amount;
            const currency = priceObj.currency;

            const paymentData = await createPaymentIntent(amount, currency);
            if (!paymentData?.payment_id || !paymentData?.clientSecret) {
                AppAlert.show("Error", "Failed to get payment info from server.");
                return;
            }

            setClientSecret(paymentData.clientSecret);

            const { error: initError } = await initPaymentSheet({
                paymentIntentClientSecret: paymentData.clientSecret,
                merchantDisplayName: "Fitness App",
                allowsDelayedPaymentMethods: true,
            });

            if (initError) {
                AppAlert.show("Error", initError.message);
                return;
            }

            const { error: paymentError } = await presentPaymentSheet();
            if (paymentError) {
                AppAlert.show("Payment Failed", paymentError.message);
                return;
            }

            const paymentStatus = await verifyPaymentIntent(paymentData.payment_id);

            if (paymentStatus.status === "succeeded") {
                const response = await addUserMembership(
                    Number(selectedUpgradePlanId),
                    paymentData.payment_id,
                    amount / 100,
                    selectedMembership.planType
                );

                if (response?.status) {
                    AppAlert.show("Success", "Membership added successfully!");
                    setSelectedUpgradePlanId(null);
                    fetchMemberships();
                } else {
                    AppAlert.show("Error", addError || "Failed to add membership.");
                }
            } else {
                AppAlert.show("Payment Pending/Failed", "Payment is not completed yet. Please try again or contact support.");
            }

        } catch (err) {
            AppAlert.show("Error", "Something went wrong during payment.");
        } finally {
            setLoadingPayment(false);
        }
    };

    const MembershipCard: React.FC<{ item: any; type: any }> = ({ item, type }) => {
        const membership = item.MembershipContent || item;
        const membershipId = membership.id;

        const isSelected = type === 'current'
            ? selectedCurrentPlanId === membershipId
            : selectedUpgradePlanId === membershipId;

        const handlePress = () => {
            if (type === 'current') {
                setSelectedCurrentPlanId(isSelected ? null : membershipId);
                setSelectedUpgradePlanId(null);
            } else {
                if (data.activeMemberships.length > 0) {
                    AppAlert.show(
                        "Cannot Change Membership",
                        "You need to cancel your current membership first before changing or upgrading other membership"
                    );
                    return;
                }
                setSelectedUpgradePlanId(isSelected ? null : membershipId);
                setSelectedCurrentPlanId(null);
            }
        };

        const formatFeatures = (features: string | string[]) => {
            if (Array.isArray(features)) return features;
            return features
                ? features.split(/,|\r\n/).map((f) => f.trim()).filter(Boolean)
                : [];
        };

        return (
            <TouchableOpacity activeOpacity={0.8} onPress={handlePress} style={styles.card}>
                <AppView style={styles.headerRow}>
                    <AppView style={[styles.radioOuter, { borderColor: theme.text }]}>
                        {isSelected && <AppView style={styles.radioInner} />}
                    </AppView>
                    <AppText style={styles.planTitle}>{membership?.title}</AppText>
                </AppView>

                {formatFeatures(membership.features).map((feature, idx) => (
                    <AppText key={idx} style={styles.feature}>
                        - {feature}
                    </AppText>
                ))}

                <AppText style={styles.price}>$ {membership?.amount} / {membership?.planType}</AppText>
            </TouchableOpacity>
        );
    };

    return (
        <AppView style={[styles.container, { paddingTop: insets.top }]}>
            <AppLoader visible={loading} />
            <AppBackClose onPress={handleBackPress} onClose={handleClosePress} />

            <AppText style={styles.title}>Membership</AppText>
            <AppText style={styles.subTitle}>Manage Membership / Subscription</AppText>

            <FlatList
                data={[]}
                renderItem={null}
                showsVerticalScrollIndicator={false}
                contentContainerStyle={styles.flatListContent}
                ListHeaderComponent={
                    <>
                        <AppView style={styles.containerCard}>
                            <AppText style={styles.titleCard}>Current Membership</AppText>
                            <FlatList
                                data={data.activeMemberships}
                                renderItem={({ item }) => <MembershipCard item={item} type="current" />}
                                keyExtractor={(item) => item.id}
                                scrollEnabled={false}
                                showsVerticalScrollIndicator={false}
                                ListEmptyComponent={() => {
                                    if (loading) return null;
                                    return (
                                        <AppText style={styles.noMembershipText}>
                                            No current membership available.
                                        </AppText>
                                    );
                                }}
                            />
                        </AppView>

                        <AppView style={styles.divider} />

                        <AppView style={styles.upgradeContainer}>
                            <AppText style={styles.titleCard}>Change or Upgrade Membership</AppText>
                            <FlatList
                                data={(data.allMemberships || []).filter(
                                    (item: any) => !data.activeMemberships.some(
                                        (active: any) => active.MembershipContent?.id === item.id || active.id === item.id
                                    )
                                )}
                                renderItem={({ item }) => <MembershipCard item={item} type="upgrade" />}
                                keyExtractor={(item) => item.id}
                                scrollEnabled={false}
                                showsVerticalScrollIndicator={false}
                                ListEmptyComponent={() => {
                                    if (loading) return null;
                                    return (
                                        <AppText style={styles.noMembershipText}>
                                            No plans of membership available.
                                        </AppText>
                                    );
                                }}
                            />
                        </AppView>


                        <AppText style={styles.allMembershipText}>
                            All memberships automatically renew monthly/yearly. Can cancel at any time.
                        </AppText>
                        <TouchableOpacity
                            onPress={handleUpgradeWithPayment}
                            disabled={!isUpgradeButtonEnabled || loadingPayment}
                            style={[
                                styles.btn,
                                (!isUpgradeButtonEnabled || loadingPayment) ? styles.btnDisabled : styles.btnEnabled
                            ]}>
                            <AppText style={styles.saveText}>
                                {loadingPayment ? "Processing..." : "Save Changes & Agree to Terms"}
                            </AppText>
                        </TouchableOpacity>

                        <TouchableOpacity
                            disabled={!isCancelButtonEnabled || canceling}
                            onPress={() => selectedCurrentPlanId && handleCancelMembership(selectedCurrentPlanId)}
                            style={[
                                styles.btn,
                                styles.cancelBtn,
                                (!isCancelButtonEnabled || canceling) ? styles.btnDisabled : styles.btnEnabled
                            ]}>
                            <AppText style={styles.saveText}>
                                {canceling ? "Cancelling..." : "Cancel Membership"}
                            </AppText>
                        </TouchableOpacity>

                    </>
                }
                ListFooterComponent={<AppView style={styles.footerPadding} />}
            />
        </AppView>
    );
};

export default Membership;

const styles = StyleSheet.create({
    container: {
        flex: 1
    },
    title: {
        fontSize: moderateScale(22),
        fontFamily: Fonts.SyneBold,
        textAlign: 'center',
        marginTop: Sizes.padding2,
        marginBottom: moderateScale(15)
    },
    btn: {
        borderWidth: 2.3,
        borderColor: Colors.red1,
        borderRadius: moderateScale(13),
        padding: Sizes.padding2,
        marginBottom: Sizes.padding1
    },
    saveText: {
        textAlign: 'center',
        fontFamily: Fonts.SyneBold,
        fontSize: moderateScale(16),
        color: Colors.white
    },
    containerCard: {
        flex: 1
    },
    titleCard: {
        fontSize: moderateScale(20),
        marginBottom: moderateScale(13),
        fontFamily: Fonts.SyneBold,
        paddingLeft: moderateScale(12)
    },
    card: {
        borderWidth: 0.5,
        borderColor: Colors.red1,
        borderRadius: 12,
        padding: moderateScale(10),
        marginBottom: moderateScale(20)
    },
    headerRow: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: moderateScale(8)
    },
    planTitle: {
        fontSize: moderateScale(14),
        marginLeft: moderateScale(10),
        fontFamily: Fonts.SyneRegular
    },
    features: {
        marginBottom: moderateScale(10),
    },
    feature: {
        fontSize: moderateScale(12),
        marginBottom: moderateScale(4),
        marginLeft: moderateScale(21),
        fontFamily: Fonts.SyneRegular
    },
    price: {
        fontSize: moderateScale(12),
        textAlign: 'right',
        fontFamily: Fonts.SyneRegular
    },
    radioOuter: {
        width: moderateScale(20),
        height: moderateScale(20),
        borderRadius: 13,
        borderWidth: 1,
        justifyContent: 'center',
        alignItems: 'center'
    },
    radioInner: {
        width: moderateScale(12),
        height: moderateScale(12),
        borderRadius: 5,
        backgroundColor: Colors.red1
    },
    subTitle: {
        textAlign: 'center',
        marginBottom: moderateScale(22),
        color: Colors.gray7,
        fontFamily: Fonts.RobotoMedium,
        fontSize: moderateScale(14)
    },
    allMembershipText: {
        fontFamily: Fonts.RobotoMedium,
        fontSize: moderateScale(9),
        color: Colors.gray7,
        textAlign: 'center',
        marginTop: moderateScale(55),
        marginBottom: moderateScale(10)
    },
    divider: {
        height: 1,
        backgroundColor: Colors.gray7,
        marginTop: moderateScale(28),
        marginBottom: moderateScale(8)
    },
    loaderContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center'
    },
    noMembershipText: {
        textAlign: 'center',
        fontSize: moderateScale(14),
    },
    flatListContent: {
        paddingHorizontal: Sizes.padding1
    },
    upgradeContainer: {
        marginTop: 20
    },
    btnDisabled: {
        backgroundColor: 'transparent',
        borderColor: Colors.red1
    },
    btnEnabled: {
        backgroundColor: Colors.red1,
        borderColor: 'transparent'
    },
    cancelBtn: {
        marginBottom: 30
    },
    footerPadding: {
        paddingBottom: 70
    }
});