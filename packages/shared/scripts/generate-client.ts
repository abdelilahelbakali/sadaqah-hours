import { generateClient } from '../src/client';

async function main() {
  await generateClient();
}

main().catch(console.error);
