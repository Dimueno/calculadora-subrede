// Divisão de uma rede em sub-redes de mesmo tamanho.
import { numeroParaIp } from './ip.js';
import { calcularSubrede, separarEntrada } from './subrede.js';
import { ErroCalculo } from './erros.js';

export const MAXIMO_SUBREDES = 4096;

/**
 * Divide uma rede em pelo menos `quantidade` sub-redes iguais.
 * Como o número de sub-redes é potência de 2, pode gerar mais que o pedido
 * (ex.: pedir 5 gera 8). O resultado informa os dois valores.
 *
 * @param {string} redeTexto ex.: "192.168.10.0/24"
 * @param {number} quantidade
 */
export function dividirRede(redeTexto, quantidade) {
  const { ip, mascara } = separarEntrada(redeTexto);
  const base = calcularSubrede(ip, mascara);

  if (!Number.isInteger(quantidade) || quantidade < 2) {
    throw new ErroCalculo('div.qtdInvalida');
  }
  if (quantidade > MAXIMO_SUBREDES) {
    throw new ErroCalculo('div.qtdGrande', { max: MAXIMO_SUBREDES });
  }

  let bitsEmprestados = 0;
  while (2 ** bitsEmprestados < quantidade) bitsEmprestados++;

  const novoCidr = base.cidr + bitsEmprestados;
  if (novoCidr > 32) {
    throw new ErroCalculo('div.pequena', { rede: base.rede, cidr: base.cidr, qtd: quantidade, novo: novoCidr });
  }

  const tamanho = 2 ** (32 - novoCidr);
  const total = 2 ** bitsEmprestados;
  const subredes = [];
  for (let i = 0; i < total; i++) {
    const enderecoRede = numeroParaIp(base.redeNumero + i * tamanho);
    subredes.push({ indice: i + 1, ...calcularSubrede(enderecoRede, `/${novoCidr}`) });
  }

  return {
    redeOriginal: `${base.rede}/${base.cidr}`,
    entradaFoiNormalizada: base.ip !== base.rede,
    solicitadas: quantidade,
    geradas: total,
    bitsEmprestados,
    novoCidr,
    novaMascara: subredes[0].mascara,
    hostsPorSubrede: subredes[0].hosts,
    subredes,
  };
}
