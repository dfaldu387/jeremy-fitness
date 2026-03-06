import { View, Modal, StyleSheet } from 'react-native'
import React from 'react'
import { Colors } from '../../styles'
import { moderateScale } from 'react-native-size-matters'
import gifs from '@gifs/index'
import FastImage from 'react-native-fast-image'

interface Props {
  visible: boolean
}

const AppLoader: React.FC<Props> = ({ visible }) => {
  return (
    <Modal visible={visible} transparent>
      <View style={styles.container}>
        <FastImage
          source={gifs.Loading}
          style={styles.loadingGif}
          resizeMode={FastImage.resizeMode.contain}
        />
      </View>
    </Modal>
  )
}

export default AppLoader

const styles = StyleSheet.create({
  container: {
    backgroundColor: Colors.black20,
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingGif: {
    width: moderateScale(60),
    height: moderateScale(60),
  },
})
