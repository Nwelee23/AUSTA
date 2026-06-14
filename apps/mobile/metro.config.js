const path = require('path');
const { getDefaultConfig } = require('expo/metro-config');
const { withNativeWind } = require('nativewind/metro');

const config = getDefaultConfig(__dirname);

// The monorepo's npm install splits "react" into two copies (a hoisted
// root copy at a newer version and this workspace's exact-pinned copy that
// react-dom and react-native's renderer are built against). Normal Metro
// resolution finds the hoisted root copy for most modules, causing an
// "Incompatible React versions" crash. Force every "react" (and its
// jsx-runtime entry points) to resolve to this workspace's pinned copy.
//
// Likewise, zustand's package "exports" map resolves "zustand/middleware" to
// its ESM build for web, which contains top-level `import.meta` references.
// Metro's web bundle isn't a real ES module, so that throws "Cannot use
// 'import.meta' outside a module" at parse time. Force resolution to the CJS
// build instead, bypassing package-exports resolution for this specifier.
const { resolveRequest: defaultResolveRequest } = config.resolver;
config.resolver.resolveRequest = (context, moduleName, platform) => {
  if (moduleName === 'zustand/middleware') {
    return {
      type: 'sourceFile',
      filePath: path.resolve(__dirname, '../../node_modules/zustand/middleware.js'),
    };
  }
  if (moduleName === 'react' || moduleName.startsWith('react/')) {
    return {
      type: 'sourceFile',
      filePath: require.resolve(moduleName, { paths: [path.resolve(__dirname, 'node_modules')] }),
    };
  }
  if (defaultResolveRequest) {
    return defaultResolveRequest(context, moduleName, platform);
  }
  return context.resolveRequest(context, moduleName, platform);
};

module.exports = withNativeWind(config, { input: './global.css' });
