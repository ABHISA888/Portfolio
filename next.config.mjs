/** @type {import('next').NextConfig} */
const nextConfig = {
    reactStrictMode: true,
    webpack: (config, { isServer }) => {
        // Enable async WebAssembly for Rapier physics
        config.experiments = {
            ...config.experiments,
            asyncWebAssembly: true,
        };

        // Add rule for WASM files
        config.module.rules.push({
            test: /\.wasm$/,
            type: 'webassembly/async',
        });

        // Suppress source-map-loader warnings for WASM files
        config.ignoreWarnings = [
            { module: /node_modules\/@dimforge\/rapier3d-compat/ },
        ];

        return config;
    },
    images: {
        unoptimized: true,
    },
    turbopack: {},
};

export default nextConfig;
