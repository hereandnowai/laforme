// Firebase JS SDK ships some .cjs files — make sure Metro resolves them.
// (Package exports stay enabled: Firebase v12 declares proper "react-native"
// conditions, and disabling exports breaks other SDK 57 dependencies.)
const { getDefaultConfig } = require('expo/metro-config');

const config = getDefaultConfig(__dirname);
config.resolver.sourceExts.push('cjs');

module.exports = config;
