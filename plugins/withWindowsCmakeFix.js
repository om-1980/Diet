const { withAppBuildGradle } = require('expo/config-plugins');

/**
 * Config plugin to prevent Windows MAX_PATH (260-char) Ninja mkdir errors
 * when compiling React Native New Architecture C++ codegen modules.
 */
module.exports = function withWindowsCmakeFix(config) {
  return withAppBuildGradle(config, (mod) => {
    if (mod.modResults.language !== 'groovy') return mod;
    let contents = mod.modResults.contents;

    if (!contents.includes('CMAKE_OBJECT_PATH_MAX')) {
      contents = contents.replace(
        'buildConfigField "String", "REACT_NATIVE_RELEASE_LEVEL"',
        `externalNativeBuild {\n            cmake {\n                arguments "-DCMAKE_OBJECT_PATH_MAX=120"\n            }\n        }\n\n        buildConfigField "String", "REACT_NATIVE_RELEASE_LEVEL"`
      );
    }

    if (!contents.includes('buildStagingDirectory')) {
      contents = contents.replace(
        '    signingConfigs {',
        `    externalNativeBuild {\n        cmake {\n            version "3.31.1"\n            buildStagingDirectory file("D:/c")\n        }\n    }\n    signingConfigs {`
      );
    }

    mod.modResults.contents = contents;
    return mod;
  });
};
