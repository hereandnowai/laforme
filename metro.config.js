// Firebase JS SDK ships .cjs files and its package exports still confuse Metro.
// Workaround recommended by Expo docs ("Using Firebase").
const { getDefaultConfig } = require('expo/metro-config');

const config = getDefaultConfig(__dirname);
config.resolver.sourceExts.push('cjs');
config.resolver.unstable_enablePackageExports = false;

module.exports = config;
