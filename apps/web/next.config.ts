import { existsSync } from 'node:fs';
import { resolve } from 'node:path';
import { loadEnvFile } from 'node:process';
import type { NextConfig } from 'next';
import createNextIntlPlugin from 'next-intl/plugin';
import { readWebEnv } from './src/env';

const envFile = resolve(process.cwd(), '../../.env');
if (existsSync(envFile)) loadEnvFile(envFile);
readWebEnv();

const config: NextConfig = {
  reactCompiler: true,
  agentRules: false,
  experimental: { agentUpgrade: false },
};

export default createNextIntlPlugin()(config);
