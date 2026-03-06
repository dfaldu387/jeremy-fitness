import { StyleSheet, Dimensions, Platform } from "react-native";
import { moderateScale } from "react-native-size-matters";

const screenWidth = Dimensions.get('window').width;
const screenHeight = Dimensions.get('window').height;

const Fonts = {
    OutfitBlack: "Outfit-Black",
    OutfitBold: "Outfit-Bold",
    OutfitExtraBold: "Outfit-ExtraBold",
    OutfitLight: "Outfit-Light",
    OutfitMedium: "Outfit-Medium",
    OutfitRegular: "Outfit-Regular",
    OutfitSemiBold: "Outfit-SemiBold",
    OutfitThin: "Outfit-Thin",

    InterMidum: "Inter_18pt-Medium",
    InterSemiBold: "Outfit-SemiBold",
    InterExtraBold: "Inter_28pt-ExtraBold",
    InterExtraLight: "Inter_28pt-ExtraLight",
    InterBold: "Inter_28pt-Bold",

    SyneBold: "Syne-Bold",
    SyneExtraBold: "Syne-ExtraBold",
    SyneMedium: "Syne-Medium",
    SyneRegular: "Syne-Regular",
    SyneSemiBold: "Syne-SemiBold",

    RobotoBold: "Roboto-Bold",
    RobotoMedium: "Roboto-Medium",
    RobotoRegular: "Roboto-Regular",
    RobotoLight: "Roboto-Light",

    DrukWideBold: Platform.OS === 'ios' ? "DrukWide-Bold" : "DrukWideBold",

    PoppinsExtraBold: "Poppins-ExtraBold",
    PoppinsBold: "Poppins-Bold",
    PoppinsItalic: "Poppins-Italic",
    PoppinsLight: "Poppins-Light",
    PoppinsMedium: "Poppins-Medium",
    PoppinsRegular: "Poppins-Regular",
    PoppinsThin: "Poppins-Thin",

    Besan: "Besan",
}

const Colors = {
    appColor1: '#0000CD',
    appColor2: '#20313b',
    appColor3: '#1e3056',
    appColor4: '#212b35',
    appColor5: '#26313a',
    appColor6: '#222730',
    appColor7: '#20313b',
    appColor8: '#1A212B',
    appColor9: '#0068E929',

    primary1: '#cffafe',
    primary2: '#a5f3fc',
    primary3: '#67e8f9',
    primary4: '#22d3ee',
    primary5: '#06b6d4',
    primary6: '#0891b2',
    primary7: '#0e7490',

    blue50: '#e3f2fd',
    blue100: '#bbdefb',
    blue200: '#90caf9',
    blue300: '#64b5f6',
    blue400: '#42a5f5',
    blue500: '#2196f3',
    blue600: '#1e88e5',
    blue700: '#1976d2',
    blue800: '#1565c0',
    blue900: '#0d47a1',
    blueA100: '#82b1ff',
    blueA200: '#448aff',
    blueA400: '#2979ff',
    blueA700: '#2962ff',
    blue3E80DF: '#3E80DF',
    blue9361FF: '#9361FF',
    blue896EF4CC: '#896EF4CC',
    blue12B3A8: '#12B3A8',
    blueCD07FF: '#CD07FF',
    blue028BD0: '#028BD0',
    blue4F46E5: '#4F46E5',
    blue2BD2F3: '#2BD2F3',
    blue3077F1: '#3077F1',
    blue5714F3: '#5714F3',
    blue5916F1: '#5916F1',
    blue4A90E2: '#4A90E2',

    lightBlue50: '#e1f5fe',
    lightBlue100: '#b3e5fc',
    lightBlue200: '#81d4fa',
    lightBlue300: '#4fc3f7',
    lightBlue400: '#29b6f6',
    lightBlue500: '#03a9f4',
    lightBlue600: '#039be5',
    lightBlue700: '#0288d1',
    lightBlue800: '#0277bd',
    lightBlue900: '#01579b',
    lightBlueA100: '#80d8ff',
    lightBlueA200: '#40c4ff',
    lightBlueA400: '#00b0ff',
    lightBlueA700: '#0091ea',

    tertiary1: '#d1fae5',
    tertiary2: '#a7f3d0',
    tertiary3: '#6ee7b7',
    tertiary4: '#34d399',
    tertiary5: '#10b981',
    tertiary88: '#00FF09',

    tertiary6: '#059669',
    tertiary7: '#047857',
    tertiary8: '#12FFDF',
    tertiary9: '#19FF00',
    tertiary10: '#64FF7B',
    tertiary11: '#00C4AA',

    danger1: '#ffe4e6',
    danger2: '#fecdd3',
    danger3: '#fda4af',
    danger4: '#fb7185',
    danger5: '#f43f5e',
    danger6: '#e11d48',
    danger88: '#F00',
    danger7: '#be123c',
    danger8: '#FC3F3F',

    error1: '#fee2e2',
    error2: '#fecaca',
    error3: '#fca5a5',
    error4: '#f87171',
    error5: '#ef4444',
    error6: '#dc2626',
    error7: '#b91c1c',

    red1: '#FF0029',
    red2: '#B91C1C',
    red3: '#991B1B',
    red4: '#7F1D1D',
    red5: '#6B1A1A',
    red6: '#521616',
    red7: '#3B1212',
    red8: '#CA3C3D33',
    red9: '#CA3C3D80',
    red10: '#E55D5E',
    redDisable: '#CA3C3D66',
    redFD4A5D: '#FD4A5D',
    rede74c3c: '#e74c3c',
    rede74c3c99: '#e74c3c99',
    rede74c3c66: '#e74c3c66',
    redFF6F6F: '#FF6F6F',
    redFF4B4B: '#FF4B4B',
    red8B7355: '#8B7355',
    redFF0029: '#FF0029',
    redC42122: '#C42122',
    redbutton: '#FF0029',


    white: '#fff',
    white2: '#f2f2f2',
    white3: '#e5e5e5',
    white4: '#f4f4f4',
    white5: '#9B9A9A38',
    white6: '#f4f3f4',
    white7: '#eee',
    white8: '#C4BEBE',
    white9: '#898383',
    black: '#000000',
    blacktabtext: '#353535',
    
    graycolor: '#1F2937',
    black2: '#222222',
     ActiveTabBalck: '#404040',
    
    black3: '#333333',
    black4: '#444444',
    black5: '#334155',
    black6: '#A0A0A5',
     black66: '#707070',
    
    black7: '#1C1C1E',
    black8: '#424141',
    black9: '#2C2C2E',
    black10: '#1A1A1A',
    black11: '#3D1F1F',
    black12: '#676C75',
    black13: '#3D3D3D',
    black14: '#C9C9C900',
    black15: '#2b2b2b',
    black16: '#0000008a',
    black17: 'rgba(29, 27, 27, 0.5)',
    black18: 'rgba(0, 0, 0, 0.5)',
    black19: 'rgba(255,255,255,0.1)',
    black20: 'rgba(0,0,0,0.6)',
    black21: 'rgba(255, 255, 255, 0.11)',
    black22: 'rgba(0, 0, 0, 0.48)',
    black23: '#414141',

    gray: '#757171',
    gray2: '#F5F5F5',
    gray3: '#fefefe',
    gray4: '#ddd',
    gray5: '#999',
    gray6: '#1D1D1D',
    gray7: '#ACADB9',
    gray8: '#757474',
    gray9: '#ACB5BB',
    gray10: '#939393',
    gray11: '#999999',
    gray12: '#888',
    gray13: '#777',
    gray14: '#6A6A6B',
    gray15: '#2A2A2D',
    gray16: '#BFBFBF',
    gray17: "#3e3e3e",
    gray18: '#7A7A7AA6',
    gray19: '#585858',
    gray20: '#2D2D2D',
    gray21: '#6666669C',
    gray22: '#646464',
    gray23: '#212121',
    gray25: '#A8A8A8',


    yellowF6D42E: '#F6D42E',
    yellowFF7700: '#FF7700',
    yellowFFBA21: '#FFBA21',
    yellowFFD000: '#FFD000',
    yellowF59E0B: '#F59E0B',
    tabcolorset: '#25E9D1',
    

    lightWhite: '#f7f7f7',
    lightWhite2: '#e9e9e8',
    darkblue: '#445988',
    darkblue1: '#00008B',
    transparent: "transparent",
    transparent2: "rgba(0, 0, 0, 0.6)",
    transparent3: '#f3e8ff',
    transparent4: '#d8cfff',

    goalYellow: '#F6D42E',
    intakeGreen: '#20C277',
    greencolor: '#34D399',
    burnedOrange: '#ED7E0F',
    netRed: '#FB0F1D',
    redcolor2: '#CA3C3D',
    excessGray: '#858585',

    disabledGray: '#979797',
    placeholderGray: '#aaa',
    inputBgGray: '#3A3A3A',
    digitgray: '#6B7280',
     placeholderDrowpdown: 'rgba(255, 255, 255, 0.40)',


    modalOverlay: 'rgba(56, 51, 51, 0.5)',
    modalBgDark: '#413F3FC2',
    inputBgTransparent: '#D9D9D980',
    modalBgDarkmodal: 'rgba(65, 63, 63, 0.76)',
    calendarDisabledLight: '#ccc',
    calendarDisabledDark: '#555',

    gradientPurple: '#5714F3',
    gradientOrange: '#FEB014',
    Radiobutton: '#27FEE4',
    

    darkBg: '#1E1E1E',
    darkBg2: '#2A2A2A',
    darkBg3: '#2e2e2eff',
    borderTeal: '#25E9D1',
    textDark: '#353535',
    iconGray: '#ADADAD',

    orangeF9AB4C: '#F9AB4C',
    orangeFFD972: '#FFD972',
    orangeFEB013: '#FEB013',
    orangeFF8036: '#FF8036',
    orangeFF6B6B: '#FF6B6B',

    blackOverlay40: 'rgba(0, 0, 0, 0.4)',
    blackOverlay48: 'rgba(0, 0, 0, 0.48)',
    blackOverlay60: 'rgba(0, 0, 0, 0.6)',
    blackOverlay70: 'rgba(0, 0, 0, 0.7)',
    brownOverlay50: 'rgba(56, 51, 51, 0.5)',

    loadingOverlay1: 'rgba(138, 114, 114, 0.3)',
    loadingOverlay2: 'rgba(19, 18, 18, 0.3)',
    loadingOverlay3: 'rgba(236, 227, 227, 0.3)',

    whiteOverlay10: 'rgba(255, 255, 255, 0.10)',
    whiteOverlay20: 'rgba(255, 255, 255, 0.2)',
    whiteOverlay30: 'rgba(255, 255, 255, 0.3)',

    purpleA855F7: '#A855F7',
};

const Sizes = {
    base: moderateScale(5),
    radius: moderateScale(8),

    padding1: moderateScale(20),
    padding2: moderateScale(15),
    padding3: moderateScale(10),
    padding4: moderateScale(30),

    h1: moderateScale(38),
    h2: moderateScale(25),
    h3: moderateScale(20),
    h4: moderateScale(18),
    h5: moderateScale(16),
    h6: moderateScale(14),
    h7: moderateScale(12),

    small: moderateScale(11),
    medium: moderateScale(22),
    large: moderateScale(33),
    large2: moderateScale(40),
    large3: moderateScale(85),

    screenWidth,
    screenHeight
}

const Styles = StyleSheet.create({
    Container: {
        flex: 1,
        backgroundColor: Colors.appColor1
    },
    padding: {
        padding: Sizes.padding1
    },
    AppContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: Colors.appColor1
    },
    flex: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center'
    },
    tabBar: {
        backgroundColor: Colors.appColor2
    },
    activeBackground: {
        position: 'absolute',
    },
    tabBarContainer: {
        flexDirection: 'row',
        justifyContent: 'space-evenly'
    },
    component: {
        height: moderateScale(60),
        width: moderateScale(60),
        marginTop: -5
    },
    componentCircle: {
        flex: 1,
        borderRadius: 30,
        backgroundColor: Colors.primary2
    },
    iconContainer: {
        position: 'absolute',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        justifyContent: 'center',
        alignItems: 'center'
    },
    icon: {
        height: '60%',
        width: '60%',
        pointerEvents: 'none'
    },
    card: {
        backgroundColor: Colors.appColor5,
        borderRadius: 15,
        paddingVertical: Sizes.base,
    },
    date: {
        borderWidth: 1,
        borderRadius: Sizes.base,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingHorizontal: Sizes.base
    },
    placeholderContainer: {
        position: 'static',
        justifyContent: 'center',
    },
    placeholder: {
        fontSize: Sizes.h5,
        position: 'absolute',
        paddingHorizontal: 5,
        color: Colors.gray,
    },
    password: {
        paddingHorizontal: Sizes.padding1,
        paddingVertical: Sizes.padding3,
        marginTop: Sizes.padding2,
        backgroundColor: Colors.appColor3,
        borderRadius: Sizes.radius
    },
    inputText: {
        borderWidth: 1,
        borderRadius: Sizes.radius,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingHorizontal: Sizes.base,
        marginVertical: Sizes.padding3
    },
    swipeButton: {
        backgroundColor: Colors.appColor1,
        paddingVertical: 10,
        borderRadius: 50,
        alignItems: 'center',
        justifyContent: 'center',
        width: 60,
        height: 60,
        borderWidth: 3,
        borderColor: Colors.lightWhite2
    },
    swipeText: {
        color: 'white',
        fontSize: moderateScale(16),
        fontFamily: Fonts.OutfitBold
    },
    shadowBox: {
        shadowColor: Colors.black,
        shadowOffset: { width: 0, height: 12, },
        shadowOpacity: 0.58,
        shadowRadius: 16.00,
        elevation: 24,
    },
    shadowBox2: {
        shadowColor: Colors.black,
        shadowOffset: { width: 0, height: 5, },
        shadowOpacity: 0.34,
        shadowRadius: 6.27,
        elevation: 10,
    },
    containerSub: {
        flex: 1, flexDirection: 'row',
    },
    closeButton: {
        position: 'absolute', left: moderateScale(10), zIndex: 10, padding: moderateScale(8),
    },
    panel: {
        flex: 1, borderTopLeftRadius: moderateScale(20), borderBottomLeftRadius: moderateScale(20),
    },
});

export { Colors, Sizes, Fonts, Styles, screenHeight, screenWidth };
export { lightTheme, darkTheme } from './themes';