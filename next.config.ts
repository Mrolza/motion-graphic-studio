import path from 'node:path';
import type { NextConfig } from 'next';

const rootNodeModules = path.resolve(process.cwd(), 'node_modules');

const nextConfig: NextConfig = {
  serverExternalPackages: [
    '@remotion/bundler',
    '@remotion/renderer',
    'esbuild',
    '@ffmpeg-installer/ffmpeg',
    '@ffprobe-installer/ffprobe',
    'fluent-ffmpeg',
    'msedge-tts',
  ],
  webpack: (config, { isServer }) => {
    config.resolve.alias = {
      ...config.resolve.alias,
      three: path.join(rootNodeModules, 'three'),
      '@react-three/fiber': path.join(rootNodeModules, '@react-three/fiber'),
      remotion: path.join(rootNodeModules, 'remotion'),
      '@remotion/three': path.join(rootNodeModules, '@remotion/three'),
      ...(isServer
        ? {}
        : {
            react: path.join(rootNodeModules, 'react'),
            'react-dom': path.join(rootNodeModules, 'react-dom'),
          }),
    };
    return config;
  },
};

export default nextConfig;
