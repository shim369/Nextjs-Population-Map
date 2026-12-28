/** @type {import('next').NextConfig} */
const nextConfig = {
  // three.js は ESM なので Next でトランスパイルする
  transpilePackages: ['three'],
}

module.exports = nextConfig
