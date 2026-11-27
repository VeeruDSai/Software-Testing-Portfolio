export default {
  packageManager: 'npm',
  testRunner: 'vitest',
  mutate: ['mutation/bankingLogic.js'],
  vitest: {
    configFile: 'mutation/vitest.mutation.config.js'
  },
  reporters: ['clear-text', 'json'],
  jsonReporter: {
    fileName: '../03_Test_Execution/raw/mutation.json'
  },
  coverageAnalysis: 'perTest',
  tempDirName: '.stryker-tmp'
};
