import React, { useState } from 'react';
import {
  TextInput,
  StyleSheet,
  TouchableOpacity,
  View,
  StyleProp,
  ViewStyle,
  TextStyle,
  Platform,
} from 'react-native';
import AppIcons from './AppIcons';
import { Colors, Fonts, Sizes } from '../../styles';
import { useTheme } from '../../context/ThemeContext';
import { moderateScale } from 'react-native-size-matters';
import AppText from './AppText';

type IconTypes =
  | 'MaterialIcons'
  | 'Entypo'
  | 'Ionicons'
  | 'AntDesign'
  | 'EvilIcons'
  | 'Feather'
  | 'FontAwesome'
  | 'Fontisto'
  | 'Foundation'
  | 'SimpleLineIcons'
  | 'MaterialCommunityIcons'
  | 'Octicons'
  | 'Zocial';

type Props = {
  iconType?: IconTypes;
  icon?: string;
  iconSize?: number;
  placeholder: string;
  value: string;
  isPassword?: boolean;
  isDate?: boolean;
  editable?: boolean;
  iconColor?: string;
  style?: StyleProp<ViewStyle>;
  inputStyle?: StyleProp<TextStyle>;
  onChangeText: (text: string) => void;
  onPressDate?: () => void;
  onEdit?: () => void;
  keyboardType?: 'default' | 'email-address' | 'numeric' | 'phone-pad';
  IconImage?: React.ComponentType<any>;
  isSvgImage?: boolean;
  returnKeyType?: any;
  blurOnSubmit?: any;
  onSubmitEditing?: any;
  ref?: any;
  autoCapitalize?: any;
  error?: string;
  placeholderTextColor?: string;
};

const AppInputText: React.FC<Props> = ({
  isSvgImage = false,
  icon,
  iconType,
  iconColor,
  iconSize,
  placeholder,
  value,
  onChangeText,
  onEdit,
  isPassword = false,
  isDate = false,
  onPressDate,
  editable = true,
  keyboardType = 'default',
  style,
  inputStyle,
  IconImage,
  returnKeyType,
  blurOnSubmit,
  onSubmitEditing,
  ref,
  autoCapitalize,
  error,
  placeholderTextColor
}) => {
  const { theme } = useTheme();
  const [secure, setSecure] = useState(isPassword);
  const [isFocused, setIsFocused] = useState(false);

  return (
    <>
      <TouchableOpacity
        style={[
          styles.container,
          { backgroundColor: theme.textInputBgColoe },
          style,
          error && { borderWidth: 1.5, borderColor: Colors.redcolor2 },
          isFocused && { borderWidth: 1.5, borderColor: Colors.redcolor2 },
        ]}
        activeOpacity={isDate ? 0.7 : 1}
        onPress={isDate && onPressDate ? onPressDate : undefined}
        disabled={!isDate}>
        <View style={styles.iconContainer}>
          {isSvgImage && IconImage ? (
            <IconImage height={moderateScale(18)} width={moderateScale(18)} />
          ) : icon ? (
            <AppIcons
              type={iconType || 'MaterialIcons'}
              name={icon}
              size={iconSize || moderateScale(18)}
              color={iconColor || Colors.red1}
            />
          ) : null}
        </View>

        <TextInput
          placeholder={placeholder}
          placeholderTextColor={placeholderTextColor || Colors.gray5}
          style={[styles.input, { color: theme.text }, inputStyle]}
          value={value}
          onChangeText={onChangeText}
          secureTextEntry={secure}
          editable={!isDate && editable}
          keyboardType={keyboardType}
          onFocus={() => setIsFocused(true)}
          onBlur={() => setIsFocused(false)}
          returnKeyType={returnKeyType}
          blurOnSubmit={blurOnSubmit}
          onSubmitEditing={onSubmitEditing}
          ref={ref}
          autoCapitalize={autoCapitalize}
        />

        {isPassword && (
          <TouchableOpacity onPress={() => setSecure(!secure)}>
            <AppIcons
              type="Entypo"
              name={secure ? 'eye-with-line' : 'eye'}
              size={20}
              color={Colors.gray12}
            />
          </TouchableOpacity>
        )}

        {onEdit && (
          <TouchableOpacity onPress={onEdit}>
            <AppIcons type="FontAwesome" name={'edit'} size={20} color={Colors.red1} />
          </TouchableOpacity>
        )}
      </TouchableOpacity>

      {error ? (
        <AppText style={styles.errorText}>{error}</AppText>
      ) : null}
    </>
  );
};

const styles = StyleSheet.create({
  container: {
    borderRadius: 15,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: moderateScale(15),
    paddingVertical: Platform.OS === 'android' ? moderateScale(5) : moderateScale(15),
    marginBottom: moderateScale(15),
  },
  iconContainer: {
    marginRight: moderateScale(10),
  },
  input: {
    flex: 1,
    color: Colors.white,
    fontSize: Sizes.h6,
    fontFamily: Fonts.OutfitBold,
  },
  errorText: {
    color: Colors.red1,
    fontSize: Sizes.h6,
    marginTop: moderateScale(-10),
    marginBottom: moderateScale(10),
    fontFamily: Fonts.OutfitRegular,
  },
});

export default AppInputText;
