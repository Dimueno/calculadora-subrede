// VLSM: sub-redes de tamanhos diferentes, alocadas da maior para a menor.
import { numeroParaIp } from './ip.js';
import { calcularSubrede, separarEntrada } from './subrede.js';
import { ErroCalculo } from './erros.js';

/**
 * Menor quantidade de bits de host que comporta `hosts` hosts utilizáveis
 * (precisa de 2 endereços a mais: rede e broadcast). Mínimo 2 bits (/30).
 * @param {number} hosts
 * @returns {number}
 */
export function bitsDeHostNecessarios(hosts) {
  let bits = 2;
  while (2 ** bits - 2 < hosts) bits++;
  return bits;
}

/**
 * @param {string} redeTexto ex.: "192.168.10.0/24"
 * @param {{nome: string, hosts: number}[]} setores
 */
export function alocarVlsm(redeTexto, setores) {
  const { ip, mascara } = separarEntrada(redeTexto);
  const base = calcularSubrede(ip, mascara);

  if (!Array.isArray(setores) || setores.length === 0) {
    throw new ErroCalculo('vlsm.vazio');
  }

  const pedidos = setores.map((s, i) => {
    const nome = String(s.nome ?? '').trim() || `Setor ${i + 1}`;
    const hosts = Number(s.hosts);
    if (!Number.isInteger(hosts) || hosts < 1) {
      throw new ErroCalculo('vlsm.hostsInvalido', { nome });
    }
    const bits = bitsDeHostNecessarios(hosts);
    return { nome, hosts, bits, tamanho: 2 ** bits, ordem: i };
  });

  // Maior para a menor; empate mantém a ordem informada.
  pedidos.sort((a, b) => b.tamanho - a.tamanho || a.ordem - b.ordem);

  const necessarios = pedidos.reduce((soma, p) => soma + p.tamanho, 0);
  if (necessarios > base.totalEnderecos) {
    throw new ErroCalculo('vlsm.pequena', { necessarios, rede: base.rede, cidr: base.cidr, total: base.totalEnderecos });
  }

  let cursor = base.redeNumero;
  const alocacoes = pedidos.map((p) => {
    // Alinha o início ao tamanho do bloco (já alinhado quando ordenado do maior pro menor).
    if (cursor % p.tamanho !== 0) cursor += p.tamanho - (cursor % p.tamanho);
    const sub = calcularSubrede(numeroParaIp(cursor), `/${32 - p.bits}`);
    cursor += p.tamanho;
    return {
      nome: p.nome,
      hostsSolicitados: p.hosts,
      hostsDisponiveis: sub.hosts,
      desperdicio: sub.hosts - p.hosts,
      rede: sub.rede,
      cidr: sub.cidr,
      mascara: sub.mascara,
      wildcard: sub.wildcard,
      primeiroHost: sub.primeiroHost,
      ultimoHost: sub.ultimoHost,
      broadcast: sub.broadcast,
    };
  });

  if (cursor > base.broadcastNumero + 1) {
    throw new ErroCalculo('vlsm.semEspaco');
  }

  const livres = base.broadcastNumero + 1 - cursor;
  return {
    redeOriginal: `${base.rede}/${base.cidr}`,
    entradaFoiNormalizada: base.ip !== base.rede,
    alocacoes,
    enderecosUsados: base.totalEnderecos - livres,
    enderecosLivres: livres,
    proximoLivre: livres > 0 ? numeroParaIp(cursor) : null,
    totalEnderecos: base.totalEnderecos,
  };
}
