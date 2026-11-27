import { defineConfig } from 'vitest/config';
import dotenv from 'dotenv';

dotenv.config();

export default defineConfig({
  test: {
    include: ['api/**/*.test.js', 'security/**/*.test.js'],
    testTimeout: 15000,
    hookTimeout: 15000,
    fileParallelism: false,
    reporters: [
      'verbose',
      ['json', { outputFile: '../03_Test_Execution/raw/vitest.json' }]
    ]
  }
});
