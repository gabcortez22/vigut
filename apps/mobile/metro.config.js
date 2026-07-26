const { getDefaultConfig } = require("expo/metro-config");
const { withNativeWind } = require("nativewind/metro");

const config = getDefaultConfig(__dirname);

// pnpm usa node_modules simbolicos (no un arbol plano): Metro necesita esto
// explicito para resolver dependencias transitivas como react-native-css-interop
// (una dependencia de nativewind, no de apps/mobile directamente).
config.resolver.unstable_enableSymlinks = true;
config.resolver.unstable_enablePackageExports = true;

module.exports = withNativeWind(config, { input: "./global.css" });
