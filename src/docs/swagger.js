import path from 'node:path';
import { fileURLToPath } from 'node:url';
import YAML from 'yamljs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const openapiPath = path.join(__dirname, 'openapi.yaml');

export const swaggerDocument = YAML.load(openapiPath);