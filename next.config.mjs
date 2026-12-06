/** @type {import('next').NextConfig} */
const nextConfig = {
  // Keep `next dev` from writing its own agent instructions into AGENTS.md.
  agentRules: false,
  experimental: {
    agentUpgrade: false,
  },
};

export default nextConfig;
