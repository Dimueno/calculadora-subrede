// Mini biblioteca de testes (sem dependências).
import assert from 'node:assert/strict';

export const resultados = { passou: 0, falhou: 0 };

export function teste(descricao, funcao) {
  try {
    funcao();
    resultados.passou++;
    console.log(`  ok   ${descricao}`);
  } catch (e) {
    resultados.falhou++;
    console.log(`  FALHOU ${descricao}\n         ${e.message.split('\n')[0]}`);
  }
}

export const igual = (atual, esperado) => assert.deepStrictEqual(atual, esperado);
export const lanca = (funcao, trechoMensagem) => assert.throws(funcao, (e) => e.message.includes(trechoMensagem));
