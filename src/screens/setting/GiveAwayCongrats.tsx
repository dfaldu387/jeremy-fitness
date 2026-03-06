import React, { useMemo, useRef, useState } from 'react';
import {
    View,
    TouchableOpacity,
    StyleSheet,
    ScrollView,
    KeyboardAvoidingView,
    Platform,
    TextInput
} from 'react-native';
import { useNavigation, NavigationProp } from '@react-navigation/native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { AppBackClose, AppInputText, AppText, AppView } from '@components/shared';
import { Colors, Fonts, Sizes } from '@styles';
import { moderateScale } from 'react-native-size-matters';
import { LocationIcon } from '@svgs/index';

type RootStackParamList = {
    Home: any;
    GiveAwayThankYou: any;
};

const GiveAwayCongrats: React.FC = () => {
    const navigation = useNavigation<NavigationProp<RootStackParamList>>();
    const insets = useSafeAreaInsets();

    const [name, setName] = useState<string>('');
    const [street, setStreet] = useState<string>('');
    const [city, setCity] = useState<string>('');
    const [state, setState] = useState<string>('');
    const [zipCode, setZipCode] = useState<string>('');
    const [country, setCountry] = useState<string>('');
    const [phone, setPhone] = useState<string>('');

    const streetRef = useRef<TextInput>(null);
    const cityRef = useRef<TextInput>(null);
    const stateRef = useRef<TextInput>(null);
    const zipRef = useRef<TextInput>(null);
    const countryRef = useRef<TextInput>(null);
    const phoneRef = useRef<TextInput>(null);

    const handleBackPress = () => navigation.goBack();
    const handleClosePress = () => navigation.goBack();
    const handleReturnHome = () => navigation.navigate('GiveAwayThankYou');

    const allFieldsFilled = useMemo(
        () =>
            Boolean(
                name.trim() &&
                street.trim() &&
                city.trim() &&
                state.trim() &&
                zipCode.trim() &&
                country.trim() &&
                phone.trim()
            ),
        [name, street, city, state, zipCode, country, phone]
    );

    return (
        <AppView style={[styles.container, { paddingTop: insets.top }]}>
            <AppBackClose onPress={handleBackPress} onClose={handleClosePress} />

            <KeyboardAvoidingView
                style={styles.keyboardView}
                behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
                <ScrollView
                    showsVerticalScrollIndicator={false}
                    contentContainerStyle={styles.scrollContent}
                    keyboardShouldPersistTaps="handled">
                    <AppText style={styles.title}>Giveaways</AppText>

                    <AppText style={styles.header}>{'Congratulations,\nDocJ!'}</AppText>

                    <AppText style={styles.topTextDetail}>
                        {`You’re a Sapien Eleven Giveaway Winner! To claim and receive the prize please fill in and complete the below fields within the next 72 hours.`}
                    </AppText>

                    <View style={styles.form}>
                        <AppInputText
                            inputStyle={styles.inputStyle}
                            value={name}
                            onChangeText={setName}
                            placeholder='Name...'
                            icon='user'
                            iconType='FontAwesome'
                            returnKeyType="next"
                            blurOnSubmit={false}
                            onSubmitEditing={() => streetRef.current?.focus()}
                        />
                        <AppInputText
                            ref={streetRef}
                            inputStyle={styles.inputStyle}
                            value={street}
                            onChangeText={setStreet}
                            placeholder='Street Address and Number'
                            isSvgImage={true}
                            IconImage={LocationIcon}
                            returnKeyType="next"
                            blurOnSubmit={false}
                            onSubmitEditing={() => cityRef.current?.focus()}
                        />
                        <AppInputText
                            ref={cityRef}
                            inputStyle={styles.inputStyle}
                            value={city}
                            onChangeText={setCity}
                            placeholder='City/Town'
                            isSvgImage={true}
                            IconImage={LocationIcon}
                            returnKeyType="next"
                            blurOnSubmit={false}
                            onSubmitEditing={() => stateRef.current?.focus()}
                        />
                        <AppInputText
                            ref={stateRef}
                            inputStyle={styles.inputStyle}
                            value={state}
                            onChangeText={setState}
                            placeholder='State/Province'
                            isSvgImage={true}
                            IconImage={LocationIcon}
                            returnKeyType="next"
                            blurOnSubmit={false}
                            onSubmitEditing={() => zipRef.current?.focus()}
                        />
                        <AppInputText
                            ref={zipRef}
                            inputStyle={styles.inputStyle}
                            value={zipCode}
                            onChangeText={setZipCode}
                            placeholder='Zip Code'
                            isSvgImage={true}
                            IconImage={LocationIcon}
                            returnKeyType="next"
                            blurOnSubmit={false}
                            onSubmitEditing={() => countryRef.current?.focus()}
                        />
                        <AppInputText
                            ref={countryRef}
                            inputStyle={styles.inputStyle}
                            value={country}
                            onChangeText={setCountry}
                            placeholder='Country'
                            icon='globe'
                            iconType='FontAwesome'
                            returnKeyType="next"
                            blurOnSubmit={false}
                            onSubmitEditing={() => phoneRef.current?.focus()}
                        />
                        <AppInputText
                            ref={phoneRef}
                            inputStyle={styles.inputStyle}
                            value={phone}
                            onChangeText={setPhone}
                            placeholder='Phone Number'
                            icon='phone-in-talk'
                            iconType='MaterialIcons'
                            returnKeyType="done"
                            onSubmitEditing={handleReturnHome}
                        />
                    </View>

                    <TouchableOpacity
                        style={[
                            styles.button,
                            { backgroundColor: allFieldsFilled ? Colors.red1 : Colors.gray }
                        ]}
                        onPress={handleReturnHome}
                        disabled={!allFieldsFilled}>
                        <AppText style={styles.buttonText}>Confirm and Submit</AppText>
                    </TouchableOpacity>

                    <AppView>
                        <AppText style={styles.bottomText}>
                            {`Please double, triple check that the information you have entered is correct. By clicking ‘Confirm and Submit’ you agree to Sapien Eleven Platforms Inc terms and conditions. Your information will never be shared or sold.`}
                        </AppText>
                    </AppView>
                </ScrollView>
            </KeyboardAvoidingView>
        </AppView>
    );
};

export default GiveAwayCongrats;

const styles = StyleSheet.create({
    container: {
        flex: 1
    },
    keyboardView: {
        flex: 1
    },
    scrollContent: {
        alignItems: 'center',
        padding: Sizes.padding1,
        paddingBottom: moderateScale(40),
    },
    title: {
        fontSize: moderateScale(22),
        fontFamily: Fonts.SyneBold,
        textAlign: 'center',
        marginBottom: Sizes.padding3,
        marginTop: Sizes.padding3,
    },
    header: {
        fontFamily: Fonts.SyneBold,
        fontSize: moderateScale(26),
        color: Colors.red1,
        textAlign: 'center',
        marginVertical: Sizes.padding1,
    },
    topTextDetail: {
        fontFamily: Fonts.SyneMedium,
        textAlign: 'center',
        fontSize: moderateScale(13),
        marginBottom: Sizes.padding4,
        letterSpacing: 1.4
    },
    form: {
        marginBottom: Sizes.padding2,
        width: '100%',
    },
    inputStyle: {
        color: Colors.gray,
        fontSize: moderateScale(13)
    },
    button: {
        paddingVertical: moderateScale(14),
        borderRadius: 10,
        marginHorizontal: Sizes.padding1,
        marginBottom: Sizes.large,
        width: '100%'
    },
    buttonText: {
        fontFamily: Fonts.OutfitBold,
        color: Colors.white,
        fontSize: moderateScale(16),
        textAlign: 'center',
    },
    bottomText: {
        textAlign: 'center',
        fontSize: moderateScale(12),
        fontFamily: Fonts.SyneMedium,
        letterSpacing: 1.4,
    }
});
