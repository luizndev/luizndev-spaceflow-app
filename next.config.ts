import type { NextConfig } from 'next'

const SECURITY_HEADERS = [
  { key: 'X-Content-Type-Options', value: 'nosniff' },
  { key: 'X-Frame-Options', value: 'DENY' },
  { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
  {
    key: 'Permissions-Policy',
    value: 'camera=(), microphone=(), geolocation=(), payment=(), usb=()',
  },
  { key: 'Cross-Origin-Opener-Policy', value: 'same-origin' },
  { key: 'Cross-Origin-Resource-Policy', value: 'same-origin' },
]

const nextConfig: NextConfig = {
  output: process.env.BUILD_STANDALONE === 'true' ? 'standalone' : undefined,
  outputFileTracingIncludes: {
    '/api/pedidos/pdf': ['./node_modules/pdfkit/js/**/*'],
  },
  distDir: process.env.NEXT_DIST_DIR || '.next',
  serverExternalPackages: ['pdfkit'],
  poweredByHeader: false,
  devIndicators: false,
  experimental: { serverActions: { bodySizeLimit: '6mb' } },
  headers: async () => [{ source: '/:path*', headers: SECURITY_HEADERS }],
  redirects: async () => [
    { source: '/dashboard', destination: '/', permanent: true },
    {
      source: '/reservar',
      destination: '/solicitacoes/nova',
      permanent: false,
    },
    {
      source: '/minhas-solicitacoes',
      destination: '/solicitacoes',
      permanent: false,
    },
    { source: '/sucess', destination: '/solicitacoes', permanent: false },
  ],
}

export default nextConfig
