// Babel config for Expo SDK 56 + NativeWind 4.
// `jsxImportSource: "nativewind"` lets RN components accept `className`.
// `babel-preset-expo` automatically injects the react-native-worklets/reanimated
// plugin and (when enabled in app config) the React Compiler — so we don't list them.
module.exports = function (api) {
  api.cache(true);
  return {
    presets: [
      ['babel-preset-expo', { jsxImportSource: 'nativewind' }],
      'nativewind/babel',
    ],
  };
};
