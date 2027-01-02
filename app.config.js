const appJson = require('./app.json');

/**
 * Dynamic Expo config wrapper around app.json:
 * - For `development` and `preview` APKs (including GitHub Actions builds with
 *   ANDROID_ARM64_ONLY=1), builds only `arm64-v8a` to cut APK size and build
 *   time roughly in half on modern Android phones.
 * - Also bakes `expo-channel-name` into `updates.requestHeaders` when running
 *   plain `expo prebuild` (e.g., GitHub Actions) so OTA updates via `eas update`
 *   work automatically on GitHub-built APKs.
 * - For `production` Play Store bundles (`.aab`), keeps all 4 Android ABIs.
 */
module.exports = () => {
  const base = appJson.expo;
  const profile = process.env.EAS_BUILD_PROFILE;
  const explicitVersionCode = Number(process.env.ANDROID_VERSION_CODE);
  const runNumber = Number(process.env.GITHUB_RUN_NUMBER);
  const baseVersionCode =
    typeof base.android?.versionCode === 'number' ? base.android.versionCode : 2;
  const androidVersionCode =
    Number.isInteger(explicitVersionCode) && explicitVersionCode > 0
      ? explicitVersionCode
      : Number.isInteger(runNumber) && runNumber > 0
        ? runNumber + 1
        : baseVersionCode;
  const android = {
    ...base.android,
    versionCode: androidVersionCode,
  };
  const isArm64Only =
    profile === 'development' ||
    profile === 'preview' ||
    process.env.ANDROID_ARM64_ONLY === '1';

  const basePlugins = Array.isArray(base.plugins) ? base.plugins : [];
  const updateChannel =
    process.env.EXPO_UPDATE_CHANNEL ||
    (profile === 'development' || profile === 'preview' || profile === 'production'
      ? profile
      : isArm64Only
        ? 'preview'
        : undefined);

  const updates = updateChannel
    ? {
        ...base.updates,
        requestHeaders: {
          ...(base.updates?.requestHeaders ?? {}),
          'expo-channel-name': updateChannel,
        },
      }
    : base.updates;

  if (!isArm64Only) {
    return {
      ...base,
      android,
      updates,
    };
  }

  return {
    ...base,
    android,
    updates,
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
