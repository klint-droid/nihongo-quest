const appJson = require('./app.json');

/**
 * Dynamic Expo config wrapper around app.json:
 * - For `development` and `preview` APKs, builds only `arm64-v8a` to cut APK
 *   size and EAS build time roughly in half on modern Android phones.
 * - For `production` Play Store bundles (`.aab`), keeps all 4 Android ABIs.
 */
module.exports = () => {
  const base = appJson.expo;
  const profile = process.env.EAS_BUILD_PROFILE;
  const isArm64Only =
    profile === 'development' ||
    profile === 'preview' ||
    process.env.ANDROID_ARM64_ONLY === '1';

  const basePlugins = Array.isArray(base.plugins) ? base.plugins : [];

  if (!isArm64Only) {
    return base;
  }

  return {
    ...base,
    plugins: [
      ...basePlugins,
      [
        'expo-build-properties',
        {
          android: {
            buildArchs: ['arm64-v8a'],
          },
        },
      ],
    ],
  };
};
