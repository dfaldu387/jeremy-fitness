import React from 'react'
import { View as DefaultView } from 'react-native';
import { useTheme } from '../../context/ThemeContext';

type ViewProps = DefaultView['props'];

const AppView = ( props: ViewProps) => {
    const { theme } = useTheme();
    const { style, ...otherProps } = props;
    return <DefaultView style={[{ backgroundColor: theme.appBackground1}, style]} {...otherProps} />
}

export default AppView