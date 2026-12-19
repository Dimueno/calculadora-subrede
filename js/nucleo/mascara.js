// Funções de máscara de sub-rede: CIDR <-> decimal, wildcard e validação.
// Módulo puro: não depende do DOM.
import { validarIp, ipParaNumero, numeroParaIp } from './ip.js';
import { ErroCalculo, mensagemPt } from './erros.js';

/**
 * Converte prefixo CIDR (0 a 32) em máscara de 32 bits.
 * Ex.: 26 -> 0xFFFFFFC0 (255.255.255.192)
 * @param {number} cidr
 * @returns {number}
 */
export function cidrParaNumero(cidr) {
  if (!Number.isInteger(cidr) || cidr < 0 || cidr > 32) {
    throw new ErroCalculo('mascara.cidrFaixa');
  }
  // Deslocar por 32 não funciona em JS (vira deslocamento 0), por isso o caso especial.
  return cidr === 0 ? 0 : (0xffffffff << (32 - cidr)) >>> 0;
}

/**
 * Verifica se a máscara é contígua (1s seguidos de 0s) e devolve o CIDR.
 * Lança erro se não for (ex.: 255.0.255.0).
 * @param {number} mascara
 * @returns {number}
 */
export function numeroParaCidr(mascara) {
  const invertida = (~mascara) >>> 0;
  // Máscara válida => invertida é do tipo 0...01...1, então invertida + 1 é potência de 2.
  if (((invertida + 1) & invertida) !== 0) {
    throw new ErroCalculo('mascara.contigua');
  }
  return 32 - invertida.toString(2).replace(/^0+/, '').length;
}

/**
 * Wildcard = máscara invertida (usada em ACLs e OSPF no Cisco).
 * @param {number} mascara
 * @returns {number}
 */
export function wildcard(mascara) {
  return (~mascara) >>> 0;
}

/**
 * Interpreta o texto digitado pelo usuário: "/26", "26" ou "255.255.255.192".
 * @param {string} texto
 * @returns {{valido: boolean, erro: string|null, erroChave?: string, erroParams?: object, cidr?: number, numero?: number}}
 */
export function validarMascara(texto) {
  if (typeof texto !== 'string' || texto.trim() === '') {
    return { valido: false, erro: mensagemPt('mascara.vazia'), erroChave: 'mascara.vazia', erroParams: {} };
  }
  const t = texto.trim();

  try {
    if (t.includes('.')) {
      const ip = validarIp(t, true);
      if (!ip.valido) return ip;
      const numero = ipParaNumero(t);
      return { valido: true, erro: null, cidr: numeroParaCidr(numero), numero };
    }

    const semBarra = t.startsWith('/') ? t.slice(1) : t;
    if (!/^\d{1,2}$/.test(semBarra)) {
      return { valido: false, erro: mensagemPt('mascara.formato'), erroChave: 'mascara.formato', erroParams: {} };
    }
    const cidr = Number(semBarra);
    return { valido: true, erro: null, cidr, numero: cidrParaNumero(cidr) };
  } catch (e) {
    return { valido: false, erro: e.message, erroChave: e.chave, erroParams: e.params };
  }
}

/**
 * Atalho que lança erro quando a máscara é inválida.
 * @param {string} texto
 * @returns {{cidr: number, numero: number}}
 */
export function lerMascara(texto) {
  const r = validarMascara(texto);
  if (!r.valido) throw new ErroCalculo(r.erroChave, r.erroParams);
  return { cidr: r.cidr, numero: r.numero };
}

/** Ex.: 26 -> "255.255.255.192" */
export function cidrParaDecimal(cidr) {
  return numeroParaIp(cidrParaNumero(cidr));
}

/** Ex.: "255.255.255.192" -> 26 */
export function decimalParaCidr(texto) {
  return lerMascara(texto).cidr;
}
