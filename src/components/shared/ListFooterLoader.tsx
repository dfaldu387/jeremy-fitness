import React from 'react';
import { StyleProp, ViewStyle } from 'react-native';
import { ActivityIndicator } from 'react-native-paper';
import { Colors } from '../../styles';

interface Props {
    style?: StyleProp<ViewStyle>;
    size?: any;
}

const ListFooterLoader: React.FC<Props> = ({ style, size = 'small' }) => {
    return (
        <ActivityIndicator
            color={Colors.red1}
            size={size}
            style={style}
        />
    );
};

export default ListFooterLoader;
