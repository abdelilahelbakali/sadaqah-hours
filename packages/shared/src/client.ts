import { execSync } from 'child_process';
import { writeFileSync } from 'fs';
import { join } from 'path';

export async function generateClient() {
  try {
    // Generate TypeScript client from OpenAPI spec
    const apiUrl = process.env.API_URL || 'http://localhost:3000';
    const outputPath = join(__dirname, '../dist/client.ts');
    
    const command = `npx openapi-typescript ${apiUrl}/docs-json --output ${outputPath}`;
    execSync(command, { stdio: 'inherit' });
    
    console.log('✅ Client generated successfully');
  } catch (error) {
    console.error('❌ Failed to generate client:', error);
    throw error;
  }
}
