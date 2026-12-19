// Executa todos os arquivos *.teste.js desta pasta. Uso: node testes/executar.js
import { readdirSync } from 'node:fs';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { dirname, join } from 'node:path';
import { resultados } from './ajuda.js';

const pasta = dirname(fileURLToPath(import.meta.url));
const arquivos = readdirSync(pasta).filter((f) => f.endsWith('.teste.js')).sort();

for (const arquivo of arquivos) {
  console.log(`\n${arquivo}`);
  await import(pathToFileURL(join(pasta, arquivo)).href);
}

console.log(`\n${resultados.passou} passaram, ${resultados.falhou} falharam.`);
process.exit(resultados.falhou > 0 ? 1 : 0);
