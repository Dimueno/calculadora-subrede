// Cálculo principal de sub-rede: rede, broadcast, hosts, classe e tipo do endereço.
// Módulo puro: não depende do DOM.
import { ipParaNumero, numeroParaIp, numeroParaBinario } from './ip.js';
import { lerMascara, wildcard } from './mascara.js';
import { ErroCalculo, mensagemPt } from './erros.js';

/**
 * Separa a entrada "192.168.10.50/26" ou "192.168.10.50 255.255.255.192"
 * em IP e máscara (textos).
 * @param {string} texto
 * @returns {{ip: string, mascara: string}}
 */
export function separarEntrada(texto) {
  if (typeof texto !== 'string' || texto.trim() === '') {
    throw new ErroCalculo('entrada.vazia');
  }
  const t = texto.trim();

  if (t.includes('/')) {
    const posicao = t.indexOf('/');
    const ip = t.slice(0, posicao).trim();
    const mascara = t.slice(posicao).replace(/\s+/g, '');
    if (mascara === '/') throw new ErroCalculo('entrada.semBarra');
    return { ip, mascara };
  }

  const partes = t.split(/\s+/);
  if (partes.length === 2) return { ip: partes[0], mascara: partes[1] };
  throw new ErroCalculo('entrada.semMascara');
}

/** Verifica se o endereço está dentro do bloco base/cidr. */
function dentroDoBloco(numero, base, cidr) {
  const mascara = cidr === 0 ? 0 : (0xffffffff << (32 - cidr)) >>> 0;
  return ((numero & mascara) >>> 0) === ((ipParaNumero(base) & mascara) >>> 0);
}

/**
 * Classe do endereço (A–E), pelo primeiro octeto.
 * @param {number} numero
 * @returns {string}
 */
export function classeDoEndereco(numero) {
  const primeiro = numero >>> 24;
  const letra = primeiro <= 127 ? 'A' : primeiro <= 191 ? 'B' : primeiro <= 223 ? 'C' : primeiro <= 239 ? 'D' : 'E';
  return mensagemPt(`classe.${letra}`);
}

/**
 * Tipo do endereço: privado (RFC 1918), loopback, APIPA, multicast, reservado ou público.
 * @param {number} numero
 * @returns {{tipo: string, tipoChave: string, privado: boolean}}
 */
export function tipoDoEndereco(numero) {
  const resposta = (tipoChave, privado) => ({ tipo: mensagemPt(tipoChave), tipoChave, privado });
  if (dentroDoBloco(numero, '10.0.0.0', 8)) return resposta('tipo.privado', true);
  if (dentroDoBloco(numero, '172.16.0.0', 12)) return resposta('tipo.privado', true);
  if (dentroDoBloco(numero, '192.168.0.0', 16)) return resposta('tipo.privado', true);
  if (dentroDoBloco(numero, '127.0.0.0', 8)) return resposta('tipo.loopback', false);
  if (dentroDoBloco(numero, '169.254.0.0', 16)) return resposta('tipo.apipa', false);
  if (dentroDoBloco(numero, '224.0.0.0', 4)) return resposta('tipo.multicast', false);
  if (dentroDoBloco(numero, '240.0.0.0', 4)) return resposta('tipo.reservado', false);
  if (dentroDoBloco(numero, '0.0.0.0', 8)) return resposta('tipo.reservadoEsta', false);
  return resposta('tipo.publico', false);
}

/**
 * Divide o binário (com pontos) em parte de rede e parte de host.
 * Ex.: (192.168.10.50, 26) -> rede "11000000.10101000.00001010.00", host "110010"
 * @param {number} numero
 * @param {number} cidr
 * @returns {{rede: string, host: string}}
 */
export function dividirBinario(numero, cidr) {
  let rede = '';
  let host = '';
  let bits = 0;
  for (const caractere of numeroParaBinario(numero)) {
    if (caractere === '.') {
      if (bits <= cidr && cidr > 0) rede += caractere;
      else host += caractere;
    } else {
      if (bits < cidr) rede += caractere;
      else host += caractere;
      bits++;
    }
  }
  return { rede, host };
}

/**
 * Calcula tudo sobre um IP + máscara. Lança Error em português se a entrada for inválida.
 * @param {string} ipTexto ex.: "192.168.10.50"
 * @param {string} mascaraTexto ex.: "/26" ou "255.255.255.192"
 */
export function calcularSubrede(ipTexto, mascaraTexto) {
  const ipNumero = ipParaNumero(ipTexto);
  const { cidr, numero: mascaraNumero } = lerMascara(mascaraTexto);

  const wildcardNumero = wildcard(mascaraNumero);
  const redeNumero = (ipNumero & mascaraNumero) >>> 0;
  const broadcastNumero = (redeNumero | wildcardNumero) >>> 0;
  const totalEnderecos = 2 ** (32 - cidr);

  let primeiroHostNumero;
  let ultimoHostNumero;
  let hosts;
  if (cidr === 32) {
    // Host único (rota de host / loopback)
    primeiroHostNumero = ultimoHostNumero = redeNumero;
    hosts = 1;
  } else if (cidr === 31) {
    // Ponto a ponto (RFC 3021): os dois endereços são utilizáveis
    primeiroHostNumero = redeNumero;
    ultimoHostNumero = broadcastNumero;
    hosts = 2;
  } else {
    primeiroHostNumero = redeNumero + 1;
    ultimoHostNumero = broadcastNumero - 1;
    hosts = totalEnderecos - 2;
  }

  const { tipo, tipoChave, privado } = tipoDoEndereco(ipNumero);
  const classe = classeDoEndereco(ipNumero);

  return {
    ip: numeroParaIp(ipNumero),
    ipNumero,
    cidr,
    mascara: numeroParaIp(mascaraNumero),
    mascaraNumero,
    wildcard: numeroParaIp(wildcardNumero),
    rede: numeroParaIp(redeNumero),
    redeNumero,
    broadcast: numeroParaIp(broadcastNumero),
    broadcastNumero,
    primeiroHost: numeroParaIp(primeiroHostNumero),
    ultimoHost: numeroParaIp(ultimoHostNumero),
    hosts,
    totalEnderecos,
    classe,
    classeChave: `classe.${'ABCDE'[['A', 'B', 'C', 'D', 'E'].findIndex((l) => classe.startsWith(l))]}`,
    tipo,
    tipoChave,
    privado,
    binario: {
      ip: dividirBinario(ipNumero, cidr),
      mascara: dividirBinario(mascaraNumero, cidr),
      rede: dividirBinario(redeNumero, cidr),
      broadcast: dividirBinario(broadcastNumero, cidr),
    },
  };
}

/** Atalho: recebe a entrada completa ("192.168.10.50/26"). */
export function calcularDeTexto(texto) {
  const { ip, mascara } = separarEntrada(texto);
  return calcularSubrede(ip, mascara);
}
