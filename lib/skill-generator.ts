import { readFileSync } from 'fs';
import { join } from 'path';
import { skillConfig } from './skill-config';

// Replace only the baseUrl variable in templates
function replaceVariables(template: string): string {
  return template.replaceAll('{{BASE_URL}}', skillConfig.baseUrl);
}

// Generate content from template
export async function generateSkillContent(templateName: string): Promise<string> {
  // Read template file from filesystem
  const templatePath = join(process.cwd(), 'skill-templates', `${templateName}.template`);
  const templateContent = readFileSync(templatePath, 'utf-8');

  // Apply variable replacement (only baseUrl)
  return replaceVariables(templateContent);
}

// In-memory cache
const cache = new Map<string, { content: string; timestamp: number }>();
const CACHE_TTL = 5 * 60 * 1000; // 5 minutes

export async function getCachedSkillContent(templateName: string): Promise<string> {
  const cached = cache.get(templateName);
  const now = Date.now();

  if (cached && (now - cached.timestamp) < CACHE_TTL) {
    return cached.content;
  }

  // Generate fresh content
  const content = await generateSkillContent(templateName);
  cache.set(templateName, { content, timestamp: now });

  return content;
}

// Clear cache (for testing or config updates)
export function clearSkillCache(): void {
  cache.clear();
}
