const { getDefaultConfig } = require('expo/metro-config');
const { withNativeWind } = require('nativewind/metro');

const config = getDefaultConfig(__dirname, { isCSSEnabled: true });

// Allow imports from sibling workspace package (../shared).
config.watchFolders = [__dirname, `${__dirname}/../shared`];

module.exports = withNativeWind(config, { input: './global.css' });
