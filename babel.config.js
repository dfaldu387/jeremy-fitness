module.exports = (api) => {
  api.cache(true);
  return {
    presets: ['module:@react-native/babel-preset'],
    plugins: [
      'react-native-reanimated/plugin',
      [
        'module:react-native-dotenv',
        { moduleName: '@env', path: '.env', blacklist: null, whitelist: null, safe: false, allowUndefined: true, verbose: false, },
      ],
      [
        'module-resolver',
        {
          root: ['./src'],
          alias: {
            '@svgs': './src/asset/svgs',
            '@icons': './src/asset/icons',
            '@images': './src/asset/images',
            '@gifs': './src/asset/gifs',
            '@components': './src/components',
            '@constants': './src/constants',
            '@context': './src/context',
            '@functions': './src/functions',
            '@helper': './src/helper',
            '@hooks': './src/hooks',
            '@navigation': './src/navigation',
            '@screens': './src/screens',
            '@styles': './src/styles',
            '@types': './src/types',
            '@utility': './src/utility',
            '@customHooks': './src/customHooks',
            '@services': './src/services',
          },
        },
      ],
    ],
  };
};