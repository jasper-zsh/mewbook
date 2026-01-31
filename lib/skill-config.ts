// Simple configuration for skill template generation
// Only baseUrl needs to be replaced in templates

const baseUrl = process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000';

export const skillConfig = {
  // Base URL for the app (e.g., https://www.mewbook.com)
  // Used for both homepage and API endpoints
  baseUrl: baseUrl,
} as const;
