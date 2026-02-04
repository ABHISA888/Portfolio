/** @type {import('next').NextConfig} */
const nextConfig = {
    reactStrictMode: true,
    webpack: (config) => {
        config.externals.push({
            'three': 'three',
            'rapier3d-compat': 'rapier3d-compat',
        });
        return config;
    },
    images: {
        unoptimized: true,
    },
    turbopack: {},
};

export default nextConfig;
