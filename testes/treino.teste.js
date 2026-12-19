import { teste, igual } from './ajuda.js';
import { gerarQuestao, corrigirResposta, gerarExplicacao } from '../js/nucleo/treino.js';
import { validarIp } from '../js/nucleo/ip.js';

// Gerador pseudoaleatório determinístico para os testes (mulberry32)
function semente(s) {
  return () => {
    s |= 0; s = (s + 0x6d2b79f5) | 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

teste('gerarQuestao sempre devolve IP válido e CIDR entre 9 e 30', () => {
  const aleatorio = semente(42);
  for (let i = 0; i < 500; i++) {
    const q = gerarQuestao(aleatorio);
    igual(validarIp(q.ip).valido, true);
    igual(q.cidr >= 9 && q.cidr <= 30, true);
  }
});
teste('gerarQuestao é reproduzível com a mesma semente', () => igual(gerarQuestao(semente(7)), gerarQuestao(semente(7))));

const questao = { ip: '192.168.10.50', cidr: 26 };

teste('corrigirResposta: tudo certo', () => {
  const r = corrigirResposta(questao, { rede: '192.168.10.0', broadcast: '192.168.10.63', hosts: '62' });
  igual(r.acertos, 3);
});
teste('corrigirResposta: tudo errado', () => {
  const r = corrigirResposta(questao, { rede: '192.168.10.50', broadcast: '192.168.10.64', hosts: '64' });
  igual(r.acertos, 0);
  igual(r.campos.rede.esperado, '192.168.10.0');
  igual(r.campos.hosts.esperado, 62);
});
teste('corrigirResposta: parcial', () => {
  const r = corrigirResposta(questao, { rede: '192.168.10.0', broadcast: 'x', hosts: 62 });
  igual(r.acertos, 2);
  igual(r.campos.broadcast.correto, false);
});
teste('corrigirResposta: tolera espaços e separador de milhar', () => {
  const r = corrigirResposta({ ip: '10.1.2.3', cidr: 16 }, { rede: ' 10.1.0.0 ', broadcast: '10.1.255.255', hosts: '65.534' });
  igual(r.acertos, 3);
});
teste('corrigirResposta: campos vazios não quebram', () => igual(corrigirResposta(questao, {}).acertos, 0));
teste('corrigirResposta: "62abc" não conta como 62', () =>
  igual(corrigirResposta(questao, { hosts: '62abc' }).campos.hosts.correto, false));

teste('gerarExplicacao /26 menciona bloco 64 e resultados', () => {
  const texto = gerarExplicacao(questao).join('\n');
  igual(texto.includes('256 − 192 = 64'), true);
  igual(texto.includes('192.168.10.0'), true);
  igual(texto.includes('192.168.10.63'), true);
  igual(texto.includes('62'), true);
});
teste('gerarExplicacao /16 (fronteira de octeto)', () => {
  const texto = gerarExplicacao({ ip: '172.16.5.9', cidr: 16 }).join('\n');
  igual(texto.includes('172.16.255.255'), true);
});
teste('gerarExplicacao funciona para todas as questões sorteadas', () => {
  const aleatorio = semente(1);
  for (let i = 0; i < 200; i++) igual(gerarExplicacao(gerarQuestao(aleatorio)).length >= 4, true);
});
