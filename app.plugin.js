const { withProjectBuildGradle, withAppBuildGradle } = require('@expo/config-plugins');

/**
 * Config plugin to fix Kotlin version compatibility issue
 * Expo SDK 54 requires Kotlin 2.0.0+ but React Native 0.76.5 uses 1.9.24
 */
const withKotlinVersionFix = (config) => {
  return withProjectBuildGradle(config, (config) => {
    const buildGradle = config.modResults.contents;
    
    // Check if kotlinVersion is already defined
    if (!buildGradle.includes('ext {') || !buildGradle.includes('kotlinVersion')) {
      // Add kotlinVersion to buildscript.ext block
      const buildscriptPattern = /(buildscript\s*\{[\s\S]*?dependencies\s*\{)/;
      if (buildscriptPattern.test(buildGradle)) {
        config.modResults.contents = buildGradle.replace(
          /(buildscript\s*\{)/,
          `$1
  ext {
    kotlinVersion = '2.0.21'
  }`
        );
      }
    }
    
    // Ensure kotlin-gradle-plugin uses the version
    if (buildGradle.includes("classpath('org.jetbrains.kotlin:kotlin-gradle-plugin')")) {
      config.modResults.contents = config.modResults.contents.replace(
        "classpath('org.jetbrains.kotlin:kotlin-gradle-plugin')",
        "classpath(\"org.jetbrains.kotlin:kotlin-gradle-plugin:\$kotlinVersion\")"
      );
    }
    
    return config;
  });
};

/**
 * Fix enableBundleCompression issue - not supported in React Native 0.76.5
 */
const withBundleCompressionFix = (config) => {
  return withAppBuildGradle(config, (config) => {
    const buildGradle = config.modResults.contents;
    
    // Remove enableBundleCompression line if it exists
    if (buildGradle.includes('enableBundleCompression')) {
      config.modResults.contents = buildGradle.replace(
        /^\s*enableBundleCompression\s*=.*$/gm,
        ''
      );
    }
    
    return config;
  });
};

const withAndroidFixes = (config) => {
  config = withKotlinVersionFix(config);
  config = withBundleCompressionFix(config);
  return config;
};

module.exports = withAndroidFixes;

