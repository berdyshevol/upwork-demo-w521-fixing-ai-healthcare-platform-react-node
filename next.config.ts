import type { NextConfig } from "next";
import path from "node:path";
import { fileURLToPath } from "node:url";

const projectRoot = path.dirname(fileURLToPath(import.meta.url));

const nextConfig: NextConfig = {
  // This folder is its own deployable root (a parent lockfile exists in the monorepo).
  turbopack: { root: projectRoot },
};

export default nextConfig;
