// Modo treino: sorteia questões, corrige respostas e explica o passo a passo.
import { numeroParaBinario } from './ip.js';
import { calcularSubrede } from './subrede.js';
import { cidrParaDecimal } from './mascara.js';
import { mensagemPt } from './erros.js';

const binarioOcteto = (n) => n.toString(2).padStart(8, '0');

/**
 * Sorteia uma questão. `aleatorio` pode ser trocado nos testes (padrão: Math.random).
 * @param {() => number} aleatorio
 * @returns {{ip: string, cidr: number}}
 */
export function gerarQuestao(aleatorio = Math.random) {
  const entre = (min, max) => min + Math.floor(aleatorio() * (max - min + 1));
  const cidr = entre(9, 30);
  const faixa = entre(0, 3);
  let ip;
  if (faixa === 0) ip = `10.${entre(0, 255)}.${entre(0, 255)}.${entre(1, 254)}`;
  else if (faixa === 1) ip = `172.${entre(16, 31)}.${entre(0, 255)}.${entre(1, 254)}`;
  else if (faixa === 2) ip = `192.168.${entre(0, 255)}.${entre(1, 254)}`;
  else ip = `${entre(11, 126)}.${entre(0, 255)}.${entre(0, 255)}.${entre(1, 254)}`;
  return { ip, cidr };
}

/** Converte "1.022", "1 022" ou "1022" em número; devolve NaN se não for número. */
function lerInteiro(texto) {
  const limpo = String(texto ?? '').replace(/[.\s]/g, '');
  return /^\d+$/.test(limpo) ? Number(limpo) : NaN;
}

/**
 * Compara a resposta do usuário com o gabarito.
 * @param {{ip: string, cidr: number}} questao
 * @param {{rede: string, broadcast: string, hosts: string|number}} resposta
 */
export function corrigirResposta(questao, resposta) {
  const certo = calcularSubrede(questao.ip, `/${questao.cidr}`);
  const campos = {
    rede: {
      esperado: certo.rede,
      informado: String(resposta.rede ?? '').trim(),
    },
    broadcast: {
      esperado: certo.broadcast,
      informado: String(resposta.broadcast ?? '').trim(),
    },
    hosts: {
      esperado: certo.hosts,
      informado: String(resposta.hosts ?? '').trim(),
    },
  };
  campos.rede.correto = campos.rede.informado === campos.rede.esperado;
  campos.broadcast.correto = campos.broadcast.informado === campos.broadcast.esperado;
  campos.hosts.correto = lerInteiro(campos.hosts.informado) === campos.hosts.esperado;

  const acertos = Object.values(campos).filter((c) => c.correto).length;
  return { campos, acertos, total: 3 };
}

/**
 * Passo a passo da resolução (lista de frases).
 * `traduzir(chave, params)` permite gerar o texto em outro idioma; o padrão é português.
 * @param {{ip: string, cidr: number}} questao
 * @param {(chave: string, params?: object) => string} [traduzir]
 * @returns {string[]}
 */
export function gerarExplicacao(questao, traduzir = mensagemPt) {
  const r = calcularSubrede(questao.ip, `/${questao.cidr}`);
  const octetosIp = r.ip.split('.').map(Number);
  const passos = [];

  passos.push(traduzir('exp.mascara', { cidr: r.cidr, zeros: 32 - r.cidr, dec: cidrParaDecimal(r.cidr) }));

  if (r.cidr % 8 === 0) {
    passos.push(traduzir('exp.fechaOcteto', { n: r.cidr / 8 }));
    passos.push(traduzir('exp.rede', { rede: r.rede }));
    passos.push(traduzir('exp.broadcastFecha', { broadcast: r.broadcast }));
  } else {
    const indice = Math.floor(r.cidr / 8);
    const bitsNoOcteto = r.cidr % 8;
    const bloco = 2 ** (8 - bitsNoOcteto);
    const mascaraOcteto = 256 - bloco;
    const valor = octetosIp[indice];
    const redeOcteto = Math.floor(valor / bloco) * bloco;

    passos.push(traduzir('exp.octetoInteressante', { n: indice + 1, mascara: mascaraOcteto, bloco }));
    passos.push(
      traduzir('exp.redeCalculo', {
        valor,
        mascara: mascaraOcteto,
        bvalor: binarioOcteto(valor),
        bmascara: binarioOcteto(mascaraOcteto),
        bredeo: binarioOcteto(redeOcteto),
        redeo: redeOcteto,
        bloco,
        rede: r.rede,
      }),
    );
    passos.push(
      traduzir('exp.broadcastCalculo', {
        redeo: redeOcteto,
        bloco,
        fim: redeOcteto + bloco - 1,
        n: indice + 1,
        broadcast: r.broadcast,
      }),
    );
  }

  if (r.cidr === 32) passos.push(traduzir('exp.hosts32'));
  else if (r.cidr === 31) passos.push(traduzir('exp.hosts31'));
  else {
    passos.push(
      traduzir('exp.hostsCalculo', {
        bits: 32 - r.cidr,
        total: r.totalEnderecos,
        hosts: r.hosts,
        primeiro: r.primeiroHost,
        ultimo: r.ultimoHost,
      }),
    );
  }
  passos.push(traduzir('exp.conferencia', { ip: numeroParaBinario(r.ipNumero), mascara: numeroParaBinario(r.mascaraNumero) }));
  return passos;
}
