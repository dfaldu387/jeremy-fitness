import { StyleSheet, View, ScrollView, TouchableOpacity, Linking } from 'react-native'
import React, { useState, useEffect } from 'react'
import { AppButton, AppText, AppAlert, AppLoader, AppView } from '../../components/shared'
import { useAddPrivacyPolicy } from '@customHooks'
import { Colors, Fonts, Sizes } from '../../styles'
import { useTheme } from '../../context/ThemeContext'
import { useNavigation } from '@react-navigation/native'
import Logo from "../../asset/svgs/LogoAuthFlow.svg"
import RightArrowPolicy from "../../asset/svgs/RightArrowPolicy.svg"
import { moderateScale } from 'react-native-size-matters'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import Icon from 'react-native-vector-icons/MaterialIcons'
import { LocalSetHelper } from '@helper'
import {
  PRIVACY_POLICY_URL,
  TERMS_AND_CONDITIONS_URL,
  COOKIE_POLICY_URL,
  RISK_DISCLOSURE_URL,
} from '../../../config'

interface CheckboxItemProps {
  label: string;
  linkText?: string;
  linkUrl?: string;
  isChecked: boolean;
  onToggle: () => void;
  theme: any;
}

const CheckboxItem = ({ label, linkText, linkUrl, isChecked, onToggle, theme }: CheckboxItemProps) => (
  <TouchableOpacity style={styles.checkboxRow} onPress={onToggle} activeOpacity={0.7}>
    <View style={[styles.checkbox, { borderColor: Colors.redcolor2 }]}>
      {isChecked && <View style={styles.checkIcon}><RightArrowPolicy width={18} height={18} /></View>}
    </View>
    <View style={styles.checkboxTextContainer}>
      <AppText style={[styles.checkboxLabel, { color: theme.text }]}>
        {label}
        {linkText && linkUrl && (
          <AppText
            style={styles.linkText}
            onPress={() => Linking.openURL(linkUrl)}>
            {'  '}{linkText}
          </AppText>
        )}
      </AppText>
    </View>
  </TouchableOpacity>
);

const BulletPoint = ({ text, theme }: { text: string; theme: any }) => (
  <View style={styles.bulletRow}>
    <AppText style={[styles.bulletDot, { color: theme.text }]}>{'\u2022'}</AppText>
    <AppText style={[styles.bulletText, { color: theme.text }]}>{text}</AppText>
  </View>
);

const WelcomeIntro = () => {
  const { theme } = useTheme();
  const navigation = useNavigation<any>();
  const insets = useSafeAreaInsets();
  const { addPrivacyPolicy, loading: consentLoading } = useAddPrivacyPolicy();

  const [expandedSections, setExpandedSections] = useState({
    health: false,
    ai: false,
    data: false,
    digital: false,
    terms: false,
  });

  const [checkedPolicies, setCheckedPolicies] = useState({
    health: false,
    ai: false,
    data: false,
    digital: false,
  });

  const [checkedTerms, setCheckedTerms] = useState({
    termsConditions: false,
    privacyPolicy: false,
    cookiePolicy: false,
    ageConfirmation: false,
  });

  const [allAgreed, setAllAgreed] = useState(false);

  const toggleSection = (section: keyof typeof expandedSections) => {
    setExpandedSections(prev => ({ ...prev, [section]: !prev[section] }));
  };

  const togglePolicy = (policy: keyof typeof checkedPolicies) => {
    setCheckedPolicies(prev => ({ ...prev, [policy]: !prev[policy] }));
  };

  const toggleTerm = (term: keyof typeof checkedTerms) => {
    setCheckedTerms(prev => ({ ...prev, [term]: !prev[term] }));
  };

  const toggleAllAgreed = () => {
    const newValue = !allAgreed;
    setAllAgreed(newValue);
    if (newValue) {
      setCheckedPolicies({
        health: true,
        ai: true,
        data: true,
        digital: true,
      });
      setCheckedTerms({
        termsConditions: true,
        privacyPolicy: true,
        cookiePolicy: true,
        ageConfirmation: true,
      });
    } else {
      setCheckedPolicies({
        health: false,
        ai: false,
        data: false,
        digital: false,
      });
      setCheckedTerms({
        termsConditions: false,
        privacyPolicy: false,
        cookiePolicy: false,
        ageConfirmation: false,
      });
    }
  };

  useEffect(() => {
    const allIndividualChecked =
      checkedPolicies.health &&
      checkedPolicies.ai &&
      checkedPolicies.data &&
      checkedPolicies.digital &&
      checkedTerms.termsConditions &&
      checkedTerms.privacyPolicy &&
      checkedTerms.cookiePolicy &&
      checkedTerms.ageConfirmation;

    if (allIndividualChecked && !allAgreed) {
      setAllAgreed(true);
    } else if (!allIndividualChecked && allAgreed) {
      setAllAgreed(false);
    }
  }, [checkedPolicies, checkedTerms, allAgreed]);

  const allChecked =
    checkedPolicies.health &&
    checkedPolicies.ai &&
    checkedPolicies.data &&
    checkedPolicies.digital &&
    checkedTerms.termsConditions &&
    checkedTerms.privacyPolicy &&
    checkedTerms.cookiePolicy &&
    checkedTerms.ageConfirmation &&
    allAgreed;

  const handleContinue = async () => {
    if (!allChecked) return;

    try {
      const payload = {
        healthAndWellnessDisclaimer: checkedPolicies.health,
        AITransparency: checkedPolicies.ai,
        dataAndPrivacy: checkedPolicies.data,
        digitalRewardsAndCollectibles: checkedPolicies.digital,
        termsAndConsentTermsAndConditions: checkedTerms.termsConditions,
        termsAndConsentPrivacyPolicy: checkedTerms.privacyPolicy,
        termsAndConsentCookiePolicy: checkedTerms.cookiePolicy,
        termsAndConsentRiskDisclosure: checkedTerms.ageConfirmation,
      };

      const response = await addPrivacyPolicy(payload);
      if (response && response.status === true) {
        await LocalSetHelper.setOnboardingScreen('WelcomeYouSetScreen');
        navigation.navigate('WelcomeYouSetScreen', { userName: response.data.user.name });
      } else {
        AppAlert.show("error", response?.message || "Failed to submit consent. Please try again.");
      }
    } catch {
      AppAlert.show("error", "Unable to submit consent. Please check your network.");
    }
  };

  return (
    <AppView style={[styles.container, {
      backgroundColor: theme.appBackground,
      paddingTop: insets.top,
      paddingBottom: insets.bottom
    }]}>
      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}>
        <View style={styles.logoContainer}>
          <Logo width={50} height={50} />
        </View>

        <View style={styles.headerContainer}>
          <AppText style={[styles.titleText, { color: theme.text }]}>Policies</AppText>
          <AppText style={[styles.subtitleText, { color: theme.text }]}>
            By continuing you agree to the following policies.
          </AppText>
          <AppText style={[styles.descriptionText, { color: theme.text }]}>
            Please review and accept the following policies.
          </AppText>
        </View>

        <View style={[styles.sectionContainer, { backgroundColor: theme.level1, borderColor: theme.level3 }]}>
          <TouchableOpacity style={styles.sectionHeader} onPress={() => toggleSection('health')} activeOpacity={0.7}>
            <AppText style={[styles.sectionTitle, { color: Colors.red1 }]}>Health & Wellness Disclaimer</AppText>
            <Icon name={expandedSections.health ? 'keyboard-arrow-up' : 'keyboard-arrow-down'} size={24} color={Colors.red1} />
          </TouchableOpacity>
          {expandedSections.health && (
            <View style={styles.expandedContent}>
              <AppText style={[styles.sectionSubtitle, { color: theme.text }]}>
                Sapien Eleven provides wellness and educational information only.
              </AppText>
              <AppText style={[styles.sectionParagraph, { color: theme.text }]}>
                This app does not provide medical advice, diagnosis, or treatment, and is not a replacement for licensed healthcare professionals.
              </AppText>
              <AppText style={[styles.sectionParagraph, { color: theme.text, marginBottom: 0 }]}>
                If you are experiencing a medical emergency, contact local emergency services immediately.
              </AppText>
            </View>
          )}
          <View style={styles.sectionContent}>
            <CheckboxItem
              label="I understand this app does not provide medical care."
              isChecked={checkedPolicies.health}
              onToggle={() => togglePolicy('health')}
              theme={theme}
            />
          </View>
        </View>

        <View style={[styles.sectionContainer, { backgroundColor: theme.level1, borderColor: theme.level3 }]}>
          <TouchableOpacity style={styles.sectionHeader} onPress={() => toggleSection('ai')} activeOpacity={0.7}>
            <AppText style={[styles.sectionTitle, { color: Colors.red1 }]}>AI Transparency</AppText>
            <Icon name={expandedSections.ai ? 'keyboard-arrow-up' : 'keyboard-arrow-down'} size={24} color={Colors.red1} />
          </TouchableOpacity>
          {expandedSections.ai && (
            <View style={styles.expandedContent}>
              <AppText style={[styles.sectionParagraph, { color: theme.text }]}>
                Sapien Eleven Platforms uses artificial intelligence (AI) to generate wellness insights based on the information you provide.
              </AppText>
              <AppText style={[styles.sectionLabel, { color: theme.text }]}>AI-generated information:</AppText>
              <View style={styles.bulletContainer}>
                <BulletPoint text="May be inaccurate" theme={theme} />
                <BulletPoint text="Is not a guarantee of outcomes" theme={theme} />
                <BulletPoint text="Should be used for informational purposes only" theme={theme} />
              </View>
              <AppText style={[styles.sectionParagraph, { color: theme.text, marginBottom: 0 }]}>
                You remain responsible for how you use these insights.
              </AppText>
            </View>
          )}
          <View style={styles.sectionContent}>
            <CheckboxItem
              label="I understand AI insights are informational only."
              isChecked={checkedPolicies.ai}
              onToggle={() => togglePolicy('ai')}
              theme={theme}
            />
          </View>
        </View>

        <View style={[styles.sectionContainer, { backgroundColor: theme.level1, borderColor: theme.level3 }]}>
          <TouchableOpacity style={styles.sectionHeader} onPress={() => toggleSection('data')} activeOpacity={0.7}>
            <AppText style={[styles.sectionTitle, { color: Colors.red1 }]}>Data & Privacy</AppText>
            <Icon name={expandedSections.data ? 'keyboard-arrow-up' : 'keyboard-arrow-down'} size={24} color={Colors.red1} />
          </TouchableOpacity>
          {expandedSections.data && (
            <View style={styles.expandedContent}>
              <AppText style={[styles.sectionLabel, { color: theme.text }]}>You own your health and wellness data.</AppText>
              <AppText style={[styles.sectionLabel, { color: theme.text, marginTop: moderateScale(8) }]}>Sapien Eleven:</AppText>
              <View style={styles.bulletContainer}>
                <BulletPoint text="Does not sell your personal health data" theme={theme} />
                <BulletPoint text="Uses your data only with your consent" theme={theme} />
                <BulletPoint text="Encrypts data in transit and at rest" theme={theme} />
              </View>
              <AppText style={[styles.sectionParagraph, { color: theme.text, marginBottom: 0 }]}>
                Some actions (such as rewards or permissions) may be recorded on a blockchain and cannot be changed or deleted. These records do not store raw health data.
              </AppText>
            </View>
          )}
          <View style={styles.sectionContent}>
            <CheckboxItem
              label="I understand how my data is used."
              isChecked={checkedPolicies.data}
              onToggle={() => togglePolicy('data')}
              theme={theme}
            />
          </View>
        </View>

        <View style={[styles.sectionContainer, { backgroundColor: theme.level1, borderColor: theme.level3 }]}>
          <TouchableOpacity style={styles.sectionHeader} onPress={() => toggleSection('digital')} activeOpacity={0.7}>
            <AppText style={[styles.sectionTitle, { color: Colors.red1 }]}>Digital Rewards & Collectibles</AppText>
            <Icon name={expandedSections.digital ? 'keyboard-arrow-up' : 'keyboard-arrow-down'} size={24} color={Colors.red1} />
          </TouchableOpacity>
          {expandedSections.digital && (
            <View style={styles.expandedContent}>
              <AppText style={[styles.sectionParagraph, { color: theme.text }]}>
                Sapien Eleven may offer optional digital rewards or collectibles for participation.
              </AppText>
              <AppText style={[styles.sectionLabel, { color: theme.text }]}>These features:</AppText>
              <View style={styles.bulletContainer}>
                <BulletPoint text="Are not financial products" theme={theme} />
                <BulletPoint text="Are not investments" theme={theme} />
                <BulletPoint text="Do not guarantee value or returns" theme={theme} />
              </View>
              <AppText style={[styles.sectionParagraph, { color: theme.text, marginBottom: 0 }]}>
                Participation is optional and availability may vary by region.
              </AppText>
            </View>
          )}
          <View style={styles.sectionContent}>
            <CheckboxItem
              label="I understand digital rewards are optional and not investments."
              isChecked={checkedPolicies.digital}
              onToggle={() => togglePolicy('digital')}
              theme={theme}
            />
          </View>
        </View>

        <View style={[styles.sectionContainer, { backgroundColor: theme.level1, borderColor: theme.level3 }]}>
          <TouchableOpacity style={styles.sectionHeader} onPress={() => toggleSection('terms')} activeOpacity={0.7}>
            <AppText style={[styles.sectionTitle, { color: Colors.red1 }]}>Terms & Consent</AppText>
            <Icon name={expandedSections.terms ? 'keyboard-arrow-up' : 'keyboard-arrow-down'} size={24} color={Colors.red1} />
          </TouchableOpacity>
          {expandedSections.terms && (
            <View style={styles.expandedContent}>
              <AppText style={[styles.sectionParagraph, { color: theme.text }]}>
                By continuing, you confirm that you have read and agree to the following:
              </AppText>
              <View style={styles.bulletContainer}>
                <BulletPoint text="Terms & Conditions" theme={theme} />
                <BulletPoint text="Privacy Policy" theme={theme} />
                <BulletPoint text="Cookie Policy" theme={theme} />
                <BulletPoint text="Risk Disclosure" theme={theme} />
              </View>
              <AppText style={[styles.sectionParagraph, { color: theme.text, marginBottom: 0 }]}>
                You may withdraw consent or delete your account at any time in Settings.
              </AppText>
            </View>
          )}
          <View style={styles.sectionContent}>
            <CheckboxItem
              label="I agree to the Terms & Conditions"
              linkText="Terms & Conditions"
              linkUrl={TERMS_AND_CONDITIONS_URL}
              isChecked={checkedTerms.termsConditions}
              onToggle={() => toggleTerm('termsConditions')}
              theme={theme}
            />
            <CheckboxItem
              label="I agree to the Privacy Policy"
              linkText="Privacy Policy"
              linkUrl={PRIVACY_POLICY_URL}
              isChecked={checkedTerms.privacyPolicy}
              onToggle={() => toggleTerm('privacyPolicy')}
              theme={theme}
            />
            <CheckboxItem
              label="I agree to the Cookie Policy"
              linkText="Cookie Policy"
              linkUrl={COOKIE_POLICY_URL}
              isChecked={checkedTerms.cookiePolicy}
              onToggle={() => toggleTerm('cookiePolicy')}
              theme={theme}
            />
            <CheckboxItem
              label="I confirm I am at least 13 years old (or the minimum age in my region)"
              linkText="Risk Disclosure"
              linkUrl={RISK_DISCLOSURE_URL}
              isChecked={checkedTerms.ageConfirmation}
              onToggle={() => toggleTerm('ageConfirmation')}
              theme={theme}
            />
          </View>
        </View>

        <View style={[styles.masterCheckboxContainer,
        {
          backgroundColor: theme.level2,
          borderColor: allChecked ? Colors.redFF0029 : 'transparent',
          borderWidth: 2
        }]}>
          <TouchableOpacity style={styles.checkboxRowAll}
            onPress={toggleAllAgreed} activeOpacity={0.7}>
            <View style={[styles.checkbox, { borderColor: theme.text1 }]}>
              {allAgreed && <View style={styles.checkIcon}><RightArrowPolicy width={20} height={20} /></View>}
            </View>
            <View style={styles.checkboxTextContainer}>
              <AppText style={[styles.checkboxLabel, { color: theme.text }]}>
                I have reviewed and agree to all policies listed above.
              </AppText>
            </View>
          </TouchableOpacity>
        </View>

        <View style={styles.buttonContainer}>
          <AppButton
            title={"Continue"}
            onPress={handleContinue}
            bgColor={allChecked ? theme.buttonBg : theme.level2}
            textColor={allChecked ? theme.text : Colors.gray22}
            disabled={!allChecked || consentLoading}
            style={allChecked ? styles.selectBorder : undefined}
          />
        </View>
      </ScrollView>
      <AppLoader visible={consentLoading} />
    </AppView>
  );
};

export default WelcomeIntro;

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: Sizes.padding1,
  },
  logoContainer: {
    paddingVertical: Sizes.padding1,
    alignItems: 'center',
  },
  headerContainer: {
    alignItems: 'center',
    marginBottom: moderateScale(20),
  },
  titleText: {
    fontSize: moderateScale(18),
    fontFamily: Fonts.DrukWideBold,
    marginBottom: moderateScale(8),
  },
  subtitleText: {
    fontSize: moderateScale(12),
    fontFamily: Fonts.SyneBold,
    textAlign: 'center',
  },
  descriptionText: {
    fontSize: moderateScale(10),
    fontFamily: Fonts.SyneRegular,
    textAlign: 'center',
  },
  sectionContainer: {
    borderRadius: moderateScale(16),
    borderWidth: 1,
    marginBottom: moderateScale(14),
    overflow: 'hidden',
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingLeft: moderateScale(52),
    paddingRight: moderateScale(20),
    paddingVertical: moderateScale(2),
  },
  sectionTitle: {
    fontSize: moderateScale(12),
    fontFamily: Fonts.RobotoMedium,
  },
  sectionContent: {
    paddingHorizontal: moderateScale(20),
    paddingBottom: moderateScale(4),
  },
  expandedContent: {
    paddingRight: moderateScale(20),
    paddingLeft: moderateScale(52),
  },
  sectionSubtitle: {
    fontSize: moderateScale(11),
    fontFamily: Fonts.OutfitRegular,
    marginBottom: moderateScale(8),
  },
  sectionParagraph: {
    fontSize: moderateScale(11),
    fontFamily: Fonts.OutfitRegular,
    lineHeight: moderateScale(18),
    marginBottom: moderateScale(12),
  },
  sectionLabel: {
    fontSize: moderateScale(12),
    fontFamily: Fonts.OutfitRegular,
    marginBottom: moderateScale(4),
  },
  bulletContainer: {
    marginBottom: moderateScale(12),
  },
  bulletRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: moderateScale(4),
  },
  bulletDot: {
    fontSize: moderateScale(12),
    marginRight: moderateScale(8),
    lineHeight: moderateScale(18),
  },
  bulletText: {
    fontSize: moderateScale(12),
    fontFamily: Fonts.RobotoRegular,
    lineHeight: moderateScale(18),
    flex: 1,
  },
  checkboxContainer: {
    marginTop: moderateScale(8),
  },
  checkboxRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginVertical: moderateScale(4),
  },
  checkboxRowAll: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  checkbox: {
    width: moderateScale(18),
    height: moderateScale(18),
    borderWidth: 2,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: moderateScale(12),
    overflow: 'visible',
    position: 'relative',
  },
  checkIcon: {
    position: 'absolute',
    top: '50%',
    left: '50%',
    transform: [{ translateX: -5 }, { translateY: -12 }],
  },
  checkboxTextContainer: {
    flex: 1,
  },
  checkboxLabel: {
    fontSize: moderateScale(12),
    fontFamily: Fonts.RobotoRegular,
    lineHeight: moderateScale(16),
  },
  linkText: {
    color: Colors.blue4A90E2,
    fontSize: moderateScale(12),
    fontFamily: Fonts.RobotoRegular,
  },
  masterCheckboxContainer: {
    borderRadius: moderateScale(12),
    borderWidth: 1,
    paddingHorizontal: moderateScale(16),
    paddingVertical: moderateScale(15),
    marginBottom: moderateScale(15),
    marginRight: moderateScale(55),
  },
  buttonContainer: {
    marginBottom: moderateScale(20),
  },
  selectBorder: {
    borderColor: Colors.redFF0029,
    borderWidth: 2
  }
});
