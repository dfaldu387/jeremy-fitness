// Auth screens 
import LoadingScreen from "./auth/LoadingScreen";
import LogInScreen from "./auth/LogInScreen";
import SignUpScreen from "./auth/SignUpScreen";
import IntroScreen from "./auth/IntroScreen";
import TermsConditionsScreen from "./auth/TermsConditionsScreen";
import CookiePolicy from "./auth/CookiePolicy";
import EmailScreen from "./auth/EmailScreen";
import ForgotPassword from "./auth/ForgotPassword";
import PasswordReset from "./auth/PasswordReset";

// wallet screens 
import ConnectWallet from "./wallet/ConnectWallet";
import Connecting from "./wallet/Connecting";

// welcome screens 
import Welcome from "./welcome/Welcome";
import WelcomeIntro from "./welcome/WelcomeIntro";
import WelcomeStep from "./welcome/WelcomeStep";
import WelcomeYouSetScreen from "./welcome/WelcomeYouSetScreen";
import WelcomeAnimation from "./welcome/WelcomeAnimation";

// Home Screen UI
import Home from "./Dashboard/Home";
import HomeMenuDrawer from "./Dashboard/HomeMenuDrawer";
import WellnessOutlook from "./Dashboard/WellnessOutlook";
import NutritionDataScreen from "./Dashboard/NutritionDataScreen";
import FitnessDataScreen from "./Dashboard/FitnessDataScreen";
import Profile from "./setting/Profile";
import Notification from "./Dashboard/Notification";
import AccountInfo from "./setting/AccountInfo";
import Wallet from "./setting/Wallet";
import NotificationsSetting from "./setting/NotificationsSetting";
import PasswordSetting from "./setting/PasswordSetting";
import InviteFriends from "./setting/InviteFriends";
import Giveaways from "./setting/Giveaways";
import GiveawayDetails from "./setting/GiveawayDetails";
import GiveawaySuccess from "./setting/GiveawaySuccess";
import Reminders from "./setting/Reminders";
import Membership from "./setting/Membership";
import DeviceSync from "./setting/DeviceSync";
import LegendMP from "./setting/LegendMP";
import LegendMPCongratulations from "./setting/LegendMPCongratulations";
import GiveAwayCongrats from "./setting/GiveAwayCongrats";
import GiveAwayThankYou from "./setting/GiveAwayThankYou";

// AI Homescreen
import AiHome from "./ai/AiHome";

// news stack 
import NewsStack from "../navigation/NewsStack/NewsStack";

//Food entry - nutrition flow
import ConfirmFoodEntry from "./Nutrition/ManualFoodEntryScreens/ConfirmFoodEntry";
import AddedManualFoodWithNutritionData from "./Nutrition/ManualFoodEntryScreens/AddedManualFoodWithNutritionData";
import ManualFoodEntryNutritionDetail from "./Nutrition/ManualFoodEntryScreens/ManualFoodEntryNutritionDetail";

export {
    LoadingScreen, LogInScreen, SignUpScreen, IntroScreen, TermsConditionsScreen, EmailScreen, CookiePolicy, Welcome,
    ConnectWallet, Connecting, WelcomeIntro, ForgotPassword, PasswordReset, WelcomeStep, WelcomeAnimation, Home, Profile,
    HomeMenuDrawer, Notification, AccountInfo, Wallet, NotificationsSetting, PasswordSetting, InviteFriends, Giveaways, GiveawayDetails,
    GiveawaySuccess, Reminders, Membership, DeviceSync, LegendMP, LegendMPCongratulations, GiveAwayCongrats,
    GiveAwayThankYou, NewsStack, AiHome, ConfirmFoodEntry, AddedManualFoodWithNutritionData, ManualFoodEntryNutritionDetail,
    WelcomeYouSetScreen, WellnessOutlook, NutritionDataScreen, FitnessDataScreen,
}