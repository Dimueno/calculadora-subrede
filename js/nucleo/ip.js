// Funções básicas de endereço IPv4: validar, converter texto <-> número de 32 bits.
// Módulo puro: não depende do DOM, roda no navegador e no Node.
import { ErroCalculo, mensagemPt } from './erros.js';

/**
 * Descobre o problema de um IP; devolve null se estiver válido.
 * `comoMascara` troca as mensagens para "Máscara inválida" (máscara em decimal).
 */
function problemaDoIp(texto, comoMascara) {
  const prefixo = comoMascara ? 'mascara.dec.' : 'ip.';
  if (typeof texto !== 'string' || texto.trim() === '') return { chave: 'ip.vazio', params: {} };

  const partes = texto.trim().split('.');
  if (partes.length !== 4) return { chave: `${prefixo}formato`, params: {} };

  for (const parte of partes) {
    if (!/^\d+$/.test(parte)) return { chave: `${prefixo}naoNumero`, params: { parte } };
    if (parte.length > 1 && parte.startsWith('0')) return { chave: `${prefixo}zeroEsq`, params: { parte } };
    if (Number(parte) > 255) return { chave: `${prefixo}maior255`, params: { parte } };
  }
  return null;
}

/**
 * Valida um IPv4 em notação decimal pontuada (ex.: "192.168.10.50").
 * @param {string} texto
 * @param {boolean} [comoMascara=false]
 * @returns {{valido: boolean, erro: string|null, erroChave?: string, erroParams?: object}}
 */
export function validarIp(texto, comoMascara = false) {
  const problema = problemaDoIp(texto, comoMascara);
  if (!problema) return { valido: true, erro: null };
  return {
    valido: false,
    erro: mensagemPt(problema.chave, problema.params),
    erroChave: problema.chave,
    erroParams: problema.params,
  };
}

/**
 * Converte "192.168.10.50" em número inteiro sem sinal de 32 bits.
 * Lança ErroCalculo (mensagem em português) se o IP for inválido.
 * @param {string} texto
 * @returns {number}
 */
export function ipParaNumero(texto) {
  const problema = problemaDoIp(texto, false);
  if (problema) throw new ErroCalculo(problema.chave, problema.params);

  return texto
    .trim()
    .split('.')
    .reduce((acc, octeto) => ((acc << 8) | Number(octeto)) >>> 0, 0);
}

/**
 * Converte número de 32 bits em "a.b.c.d".
 * @param {number} numero
 * @returns {string}
 */
export function numeroParaIp(numero) {
  if (!Number.isInteger(numero) || numero < 0 || numero > 0xffffffff) {
    throw new ErroCalculo('num.fora32');
  }
  return [24, 16, 8, 0].map((deslocamento) => (numero >>> deslocamento) & 255).join('.');
}

/**
 * Converte número de 32 bits em binário com pontos entre octetos.
 * Ex.: 3232238130 -> "11000000.10101000.00001010.00110010"
 * @param {number} numero
 * @returns {string}
 */
export function numeroParaBinario(numero) {
  return numeroParaIp(numero)
    .split('.')
    .map((octeto) => Number(octeto).toString(2).padStart(8, '0'))
    .join('.');
}
