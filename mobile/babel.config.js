module.exports = function (api) {
  api.cache.using(() => process.env.NODE_ENV);
  const isTest = process.env.NODE_ENV === 'test';
  return {
    presets: [
      ['babel-preset-expo', { jsxImportSource: 'nativewind' }],
      // nativewind/babel is not needed in test env and causes transform issues
      ...(!isTest ? ['nativewind/babel'] : []),
    ],
    plugins: [
      [
        'module-resolver',
        {
          alias: {
            '@': './src',
            '@wtm/shared': '../shared/src',
          },
        },
      ],
      // reanimated/plugin requires react-native-worklets-core; skip in test env
      ...(!isTest ? ['react-native-reanimated/plugin'] : []),
    ],
  };
};
