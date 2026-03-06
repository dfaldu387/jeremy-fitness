import { useState, useEffect } from 'react';
import { Alert, Linking, Platform } from 'react-native';
import { ethers } from 'ethers';
import { UniversalProvider } from '@walletconnect/universal-provider';
import HttpUtility from "../utils";
import ENDPOINTS from "../utils/endpoints";
import { BASE_URL, PROJECT_ID, RPC_URL } from "../../config";
import { LocalGetHelper, Storage, StorageAuthKey } from "@helper";

let universalProvider: UniversalProvider | null = null;

const getProvider = async (): Promise<UniversalProvider> => {
    if (!universalProvider) {
        universalProvider = await UniversalProvider.init({
            projectId: PROJECT_ID,
            relayUrl: 'wss://relay.walletconnect.com',
            metadata: {
                name: 'React Native DApp',
                description: 'Demo WalletConnect app',
                url: 'https://myapp.com',
                icons: ['https://walletconnect.com/walletconnect-logo.png'],
            },
        });

        universalProvider.on('display_uri', async (wcUri: string) => {
            try {
                const encoded = encodeURIComponent(wcUri);
                const metamaskUniversal = `https://metamask.app.link/wc?uri=${encoded}`;
                await Linking.openURL(metamaskUniversal);
            } catch {
                const storeUrl = Platform.select({
                    ios: 'itms-apps://itunes.apple.com/app/id1438144202',
                    android: 'market://details?id=io.metamask',
                });
                if (storeUrl) await Linking.openURL(storeUrl);
                Alert.alert(
                    'Wallet Not Found',
                    'Please install MetaMask or another WalletConnect-compatible wallet.'
                );
            }
        });
    }
    return universalProvider;
};

export const useUpdateProfileSettings = () => {
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);
    const [data, setData] = useState(null);

    const updateSettings = async (settings) => {
        setLoading(true);
        setError(null);

        try {
            const response = await HttpUtility.putRequest(BASE_URL + ENDPOINTS.PROFILE.UPDATE_PROFILE_SETTING,
                settings
            );

            setData(response);
            return response;
        } catch (err: any) {
            setError(err);
            return null;
        } finally {
            setLoading(false);
        }
    };

    return { updateSettings, loading, error, data };
};

export const useProfileSetting = () => {
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [data, setData] = useState<any>(null);

    const getProfileSetting = () => {
        setLoading(true);
        setError(null);

        return HttpUtility.getRequest(
            BASE_URL + ENDPOINTS.PROFILE.GET_PROFILE_SETTING)
            .then((response: any) => {
                setData(response);
                return response;
            })
            .catch((err: any) => {
                setError(err?.message || "Something went wrong");
                throw err;
            })
            .finally(() => {
                setLoading(false);
            });
    };

    return { getProfileSetting, loading, error, data };
};

export const useChangePassword = () => {
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [successMessage, setSuccessMessage] = useState<string | null>(null);
    const [data, setData] = useState<any>(null);

    const updatePassword = async (email: string, oldPassword: string, newPassword: string) => {
        setLoading(true);
        setError(null);
        setSuccessMessage(null);

        try {
            const token = LocalGetHelper.loginKey();
            if (!token) throw new Error("User not logged in");

            const payload = { email, oldPassword, newPassword };

            const response = await HttpUtility.postRequest(
                BASE_URL + ENDPOINTS.AUTH.UPDATE_PASSWORD,
                payload,
                true
            );

            setData(response);

            if (response?.status === true) {
                setSuccessMessage(response?.message || "Password updated successfully");
            } else {
                setError(response);
            }

            return response;

        } catch (err: any) {
            setError(err?.message || "Failed to update password");
            throw err;
        } finally {
            setLoading(false);
        }
    };

    return { updatePassword, loading, error, successMessage, data };
};

export const useReferralData = () => {
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [data, setData] = useState<any>(null);

    const getReferralData = () => {
        setLoading(true);
        setError(null);

        return HttpUtility.getRequest(
            BASE_URL + ENDPOINTS.REFERRALS.GET_REFERRAL_DATA,
        )
            .then((response: any) => {
                setData(response);
                return response;
            })
            .catch((err: any) => {
                setError(err?.message || "Something went wrong");
                throw err;
            })
            .finally(() => {
                setLoading(false);
            });
    };

    return { getReferralData, loading, error, data };
};

export const useGiveaways = () => {
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [data, setData] = useState<any[]>([]);
    const [activeGiveaways, setActiveGiveaways] = useState<any[]>([]);
    const [inactiveGiveaways, setInactiveGiveaways] = useState<any[]>([]);
    const [pagination, setPagination] = useState<any>(null);

    const getActiveGiveaways = (status: 'active' | 'inactive' = 'active') => {
        setLoading(true);
        setError(null);

        const query = HttpUtility.queryStringBuilder({ status });
        const url = `${BASE_URL}${ENDPOINTS.GIVEAWAYS.GET_STATUS}${query}`;

        return HttpUtility.getRequest(url)
            .then((response: any) => {
                setData(response);
                return response;
            })
            .catch((err: any) => {
                setError(err?.message || 'Something went wrong');
                throw err;
            })
            .finally(() => setLoading(false));
    };

    const getGiveaways = async (page: number = 1, limit: number = 10, loadMore: boolean = false) => {
        setLoading(true);
        setError(null);

        try {
            const query = HttpUtility.queryStringBuilder({ page, limit });
            const url = `${BASE_URL}${ENDPOINTS.GIVEAWAYS.GET_MEMBERSHIP}${query}`;
            const response = await HttpUtility.getRequest(url);

            const responseData = response?.data || response;
            if (loadMore) {
                setActiveGiveaways(prev => [...prev, ...(responseData?.active || [])]);
                setInactiveGiveaways(prev => [...prev, ...(responseData?.inactive || [])]);
            } else {
                setActiveGiveaways(responseData?.active || []);
                setInactiveGiveaways(responseData?.inactive || []);
            }
            setPagination(responseData?.pagination || null);
            return response;
        } catch (err: any) {
            setError(err?.message || String(err) || 'Something went wrong');
        } finally {
            setLoading(false);
        }
    };

    const submitGiveawayAddress = async (payload: any) => {
        setLoading(true);
        setError(null);

        try {
            const url = `${BASE_URL}${ENDPOINTS.GIVEAWAYS.ADD_ADDRESS_FOR_GIVEAWAY}`;
            const response = await HttpUtility.postRequest(url, payload);

            return response;
        } catch (err: any) {
            console.error('Address submission error:', err?.message || err);
            setError(err?.message || String(err) || 'Failed to submit address');
            throw err;
        } finally {
            setLoading(false);
        }
    };

    const checkAndUpdateFollow = async (payload: {
        product_id: number;
        twitterUsername: string;
        wallet_id: string;
        discord_username: string;
    }) => {
        setLoading(true);
        setError(null);

        try {
            const url = `${BASE_URL}${ENDPOINTS.GIVEAWAYS.CHECK_AND_UPDATE_FOLLOW}`;
            const requestPayload = {
                ...payload,
                discord_username: 'heenaparmar2001',
            };
            const response = await HttpUtility.postRequest(url, requestPayload);
            return response;
        } catch (err: any) {
            setError(err?.message || String(err) || 'Failed to check and update follow');
            throw err;
        } finally {
            setLoading(false);
        }
    };

    return {
        getActiveGiveaways,
        getGiveaways,
        submitGiveawayAddress,
        checkAndUpdateFollow,
        data,
        activeGiveaways,
        inactiveGiveaways,
        pagination,
        loading,
        error,
    };
};

export const useCheckUserMintPass = () => {
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [data, setData] = useState<any>(null);

    const checkMintPass = (mpcode: string) => {
        setLoading(true);
        setError(null);

        return HttpUtility.postRequest(
            BASE_URL + ENDPOINTS.USERMP.CHECK_USER_MINTPASS, { mpcode })
            .then((response: any) => {
                setData(response);
                return response;
            })
            .catch((err: any) => {
                setError(err?.message || "Something went wrong");
                throw err;
            })
            .finally(() => {
                setLoading(false);
            });
    };

    return { checkMintPass, loading, error, data };
};

export const useMemberships = () => {
    const [data, setData] = useState<any>({
        activeMemberships: [],
        allMemberships: [],
    });
    const [loading, setLoading] = useState<boolean>(true);
    const [error, setError] = useState<string | null>(null);
    const [canceling, setCanceling] = useState<boolean>(false);
    const [cancelError, setCancelError] = useState<string | null>(null);
    const [adding, setAdding] = useState<boolean>(false);
    const [addError, setAddError] = useState<string | null>(null);

    useEffect(() => {
        fetchMemberships();
    }, []);

    const fetchMemberships = async () => {
        try {
            setLoading(true);
            const response = await HttpUtility.getRequest(BASE_URL + ENDPOINTS.MEMBERSHIP.GET_ALL_MEMBERSHIPS);

            setData(response?.data || { activeMemberships: [], allMemberships: [] });
            setError(null);
        } catch (err: any) {
            setError(err.message || "Something went wrong");
        } finally {
            setLoading(false);
        }
    };

    const addUserMembership = async (
        membershipId: number,
        paymentId: string,
        paymentAmount: number,
        planType: string
    ) => {

        try {
            setAdding(true);

            const response = await HttpUtility.postRequest(
                BASE_URL + ENDPOINTS.MEMBERSHIP.ADD_USER_MEMBERSHIP,
                {
                    membershipId,
                    paymentId,
                    paymentAmount,
                    planType,
                },
            );
            if (response?.data) {
                setData((prev: any) => ({
                    ...prev,
                    activeMemberships: [...prev.activeMemberships, response.data],
                }));
            }

            setAddError(null);
            return response;
        } catch (err: any) {
            setAddError(err.message || "Failed to add membership");
            return null;
        } finally {
            setAdding(false);
        }
    };

    const cancelMembership = async (membershipId: number) => {
        try {
            setCanceling(true);
            const response = await HttpUtility.postRequest(BASE_URL + ENDPOINTS.MEMBERSHIP.CANCEL_USER_MEMBERSHIP,
                { membershipId });

            setData((prev: any) => ({
                ...prev,
                activeMemberships: prev.activeMemberships.filter(
                    (m: any) => m.MembershipContent?.id !== membershipId && m.id !== membershipId
                ),
            }));

            setCancelError(null);
            return response;
        } catch (err: any) {
            setCancelError(err.message || "Failed to cancel membership");
            return null;
        } finally {
            setCanceling(false);
        }
    };

    const fetchStripeProduct = async (productId: string) => {
        try {
            const response = await HttpUtility.getRequest(`${BASE_URL}${ENDPOINTS.STRIPE.PRODUCTDATA}/${productId}`);
            return response?.data;
        } catch (error: any) {
            return error.message || error;
        }
    };

    const createPaymentIntent = async (amount: number, currency: string) => {
        try {
            const response = await HttpUtility.postRequest(
                BASE_URL + ENDPOINTS.STRIPE.CREATE_PAYMENT_INTENT,
                { amount, currency }
            );
            return response?.data;
        } catch (error: any) {
            return error.message || error;
        }
    };

    const verifyPaymentIntent = async (paymentIntentId: string) => {
        try {
            const response = await HttpUtility.postRequest(
                BASE_URL + ENDPOINTS.STRIPE.RETRIEVE_PAYMENT_INTENT,
                { paymentIntentId }
            );
            return response?.data;
        } catch (err: any) {
            return err.message || err;
        }
    };

    return {
        data,
        loading,
        error,
        cancelMembership,
        canceling,
        cancelError,
        addUserMembership,
        adding,
        addError,
        createPaymentIntent,
        fetchMemberships,
        fetchStripeProduct,
        verifyPaymentIntent
    };
};

export const usePasswordReset = () => {
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const resetPassword = async (email: string, newPassword: string) => {
        setLoading(true);
        setError(null);

        try {
            const payload = {
                email: email.trim(),
                newPassword: newPassword.trim(),
            };

            const response = await HttpUtility.postRequest(
                BASE_URL + ENDPOINTS.AUTH.RESET_PASSWORD,
                payload,
                false
            );

            if (response?.error) {
                setError(response.error);
            }

            return response;
        } catch (err: any) {
            setError("Network error. Please try again later.");
            throw err;
        } finally {
            setLoading(false);
        }
    };

    return { resetPassword, loading, error };
};

export const useProfilePicture = () => {
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const fetchProfilePicture = async () => {
        setLoading(true);
        setError(null);
        try {
            const response = await HttpUtility.getRequest(
                BASE_URL + ENDPOINTS.AUTH.GET_PROFILE_PICTURE
            );

            if (response?.status === false || !response?.data?.filename) {
                return null;
            }

            return response.data.filename;
        } catch (err: any) {
            setError(err?.message || "Failed to fetch profile picture");
            throw err;
        } finally {
            setLoading(false);
        }
    };

    const uploadProfilePicture = async (image: any) => {
        if (!image) return;

        setLoading(true);
        setError(null);
        try {
            const formData = new FormData();

            let uri = image.path;
            if (Platform.OS === 'android') {
                uri = uri.startsWith('file://') ? uri : `file://${uri}`;
            } else {
                uri = uri.startsWith('file://') ? uri : `file://${uri}`;
            }

            const fileName = image.filename || uri.split('/').pop() || `photo_${Date.now()}.jpg`;

            formData.append('profile_picture', {
                uri,
                type: image.mime || 'image/jpeg',
                name: fileName,
            } as any);

            const response = await HttpUtility.postMultipart(
                BASE_URL + ENDPOINTS.AUTH.UPLOAD_PROFILE_PICTURE,
                formData
            );

            if (response?.error || response?.status === false) {
                throw new Error(response?.message || 'Upload failed');
            }

            return response;
        } catch (err: any) {
            setError(err?.message || 'Failed to upload profile picture');
            throw err;
        } finally {
            setLoading(false);
        }
    };

    return {
        loading,
        error,
        fetchProfilePicture,
        uploadProfilePicture
    };
};

export const useUpdateNameOrEmail = () => {
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [data, setData] = useState<any>(null);

    const updateNameOrEmail = (payload: { name?: string; email?: string }) => {
        setLoading(true);
        setError(null);

        const trimmedPayload = {
            name: payload.name?.trim(),
            email: payload.email?.trim(),
        };
        return HttpUtility.putRequest(
            BASE_URL + ENDPOINTS.AUTH.UPDATE_NAME_OR_EMAIL,
            trimmedPayload,
        )
            .then((response: any) => {
                setData(response);
                return response;
            })
            .catch((err: any) => {
                setError(err?.message || "Something went wrong");
                throw err;
            })
            .finally(() => {
                setLoading(false);
            });
    };

    return { updateNameOrEmail, loading, error, data };
};

export const useMetaMaskHandle = (onConnectSuccess?: () => void) => {
    const [walletAddress, setWalletAddress] = useState<string | null>(null);
    const [balance, setBalance] = useState<string | null>(null);
    const [connecting, setConnecting] = useState(false);

    const fetchBalance = async (addr: string) => {
        try {
            const rpcProvider = new ethers.JsonRpcProvider(RPC_URL);
            const bal = await rpcProvider.getBalance(addr);
            setBalance(ethers.formatEther(bal));
        } catch (err) {
            console.error('Balance fetch error:', err);
        }
    };

    const connectWallet = async () => {
        setConnecting(true);
        try {
            const provider = await getProvider();
            await provider.connect({
                namespaces: {
                    eip155: {
                        methods: ['eth_sendTransaction', 'personal_sign', 'eth_signTypedData'],
                        chains: ['eip155:1'],
                        events: ['accountsChanged', 'chainChanged'],
                        rpcMap: { 1: RPC_URL },
                    },
                },
            });

            const accounts: string[] = await provider.request({ method: 'eth_accounts' });
            if (!accounts || accounts.length === 0) throw new Error('No accounts found');

            const addr = accounts[0];
            setWalletAddress(addr);
            Storage.set(StorageAuthKey.WalletAddress, addr);

            fetchBalance(addr);

            if (onConnectSuccess) onConnectSuccess();
        } catch (err: any) {
            Alert.alert('Connection Error', err.message || 'Failed to connect wallet');
        } finally {
            setConnecting(false);
        }
    };

    const disconnectWallet = async () => {
        try {
            if (universalProvider?.session) await universalProvider.disconnect();
        } catch (err) {
            console.error('Disconnect error:', err);
        }
        setWalletAddress(null);
        setBalance(null);
        Storage.delete(StorageAuthKey.WalletAddress);
    };

    return { walletAddress, balance, connecting, connectWallet, disconnectWallet };
};
