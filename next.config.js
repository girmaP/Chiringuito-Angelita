/** @type {import('next').NextConfig} */
const nextConfig = { images:{unoptimized:true}, outputFileTracing:false, eslint:{ignoreDuringBuilds:false}, typescript:{ignoreBuildErrors:false}, experimental:{cpus:1,workerThreads:false} };
module.exports = nextConfig;
