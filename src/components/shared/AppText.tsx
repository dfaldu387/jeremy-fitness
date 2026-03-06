import React from 'react'
import { Text as DefaultText } from 'react-native';
import { Fonts } from '../../styles';
import { useTheme } from '../../context/ThemeContext';

type TextProps = DefaultText['props'];

const AppText = (props: TextProps) => {
    const { theme } = useTheme();
    const { style, ...otherProps } = props;
    return <DefaultText style={[{ fontFamily: Fonts.OutfitMedium, color: theme.text }, style]} {...otherProps} />;
}

export default AppText