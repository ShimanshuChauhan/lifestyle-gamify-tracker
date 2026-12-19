// PROTOTYPE - throwaway.
import type { NextConfig } from 'next';
import path from 'node:path';
const nextConfig: NextConfig = {
  turbopack: { root: path.resolve(__dirname) },
  devIndicators: false,
  // Let a phone on the same Wi-Fi load dev scripts (otherwise the page stays blank).
  allowedDevOrigins: ['192.168.*.*', '10.*.*.*', '*.local'],
};
export default nextConfig;
