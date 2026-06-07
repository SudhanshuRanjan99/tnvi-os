/** @type {import('next').NextConfig} */
const nextConfig = {
  env: {
    NEXT_PUBLIC_API_URL: process.env.NEXT_PUBLIC_API_URL,
    NEXT_PUBLIC_SHELL_URL: process.env.NEXT_PUBLIC_SHELL_URL,
    NEXT_PUBLIC_ADMIN_URL: process.env.NEXT_PUBLIC_ADMIN_URL,
    NEXT_PUBLIC_CRM_URL: process.env.NEXT_PUBLIC_CRM_URL,
    NEXT_PUBLIC_INVENTORY_URL: process.env.NEXT_PUBLIC_INVENTORY_URL,
    NEXT_PUBLIC_FINANCE_URL: process.env.NEXT_PUBLIC_FINANCE_URL,
    NEXT_PUBLIC_DOCUMENTS_URL: process.env.NEXT_PUBLIC_DOCUMENTS_URL,
  },
};

module.exports = nextConfig;