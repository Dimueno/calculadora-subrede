import { teste, igual, lanca } from './ajuda.js';
import { alocarVlsm, bitsDeHostNecessarios } from '../js/nucleo/vlsm.js';

teste('bitsDeHostNecessarios', () => {
  igual(bitsDeHostNecessarios(1), 2);
  igual(bitsDeHostNecessarios(2), 2);
  igual(bitsDeHostNecessarios(3), 3);
  igual(bitsDeHostNecessarios(6), 3);
  igual(bitsDeHostNecessarios(10), 4);
  igual(bitsDeHostNecessarios(50), 6);
  igual(bitsDeHostNecessarios(62), 6);
  igual(bitsDeHostNecessarios(63), 7);
});

teste('exemplo Vendas 50, RH 20, TI 10 em 192.168.10.0/24', () => {
  const r = alocarVlsm('192.168.10.0/24', [
    { nome: 'TI', hosts: 10 },
    { nome: 'Vendas', hosts: 50 },
    { nome: 'RH', hosts: 20 },
  ]);
  igual(r.alocacoes.map((a) => a.nome), ['Vendas', 'RH', 'TI']);
  igual(r.alocacoes[0].rede, '192.168.10.0');
  igual(r.alocacoes[0].cidr, 26);
  igual(r.alocacoes[0].mascara, '255.255.255.192');
  igual(r.alocacoes[0].broadcast, '192.168.10.63');
  igual(r.alocacoes[1].rede, '192.168.10.64');
  igual(r.alocacoes[1].cidr, 27);
  igual(r.alocacoes[1].broadcast, '192.168.10.95');
  igual(r.alocacoes[2].rede, '192.168.10.96');
  igual(r.alocacoes[2].cidr, 28);
  igual(r.alocacoes[2].primeiroHost, '192.168.10.97');
  igual(r.alocacoes[2].ultimoHost, '192.168.10.110');
  igual(r.proximoLivre, '192.168.10.112');
  igual(r.enderecosUsados, 112);
  igual(r.enderecosLivres, 144);
});

teste('desperdício = disponíveis − solicitados', () => {
  const r = alocarVlsm('10.0.0.0/24', [{ nome: 'A', hosts: 50 }]);
  igual(r.alocacoes[0].hostsDisponiveis, 62);
  igual(r.alocacoes[0].desperdicio, 12);
});

teste('enlace ponto a ponto vira /30', () => {
  const r = alocarVlsm('192.168.0.0/24', [{ nome: 'WAN', hosts: 2 }, { nome: 'LAN', hosts: 100 }]);
  igual(r.alocacoes[1].cidr, 30);
  igual(r.alocacoes[1].rede, '192.168.0.128');
});

teste('rede pequena demais', () =>
  lanca(() => alocarVlsm('192.168.10.0/26', [{ nome: 'A', hosts: 50 }, { nome: 'B', hosts: 20 }]), 'Rede pequena demais para o VLSM'));
teste('um setor maior que a rede', () =>
  lanca(() => alocarVlsm('192.168.10.0/28', [{ nome: 'A', hosts: 100 }]), 'Rede pequena demais para o VLSM'));
teste('cabe exatamente', () => {
  const r = alocarVlsm('192.168.10.0/24', [{ nome: 'A', hosts: 120 }, { nome: 'B', hosts: 120 }]);
  igual(r.enderecosLivres, 0);
  igual(r.proximoLivre, null);
});
teste('hosts inválido', () => lanca(() => alocarVlsm('192.168.10.0/24', [{ nome: 'A', hosts: 0 }]), 'maior que 0'));
teste('hosts não numérico', () => lanca(() => alocarVlsm('192.168.10.0/24', [{ nome: 'A', hosts: 'abc' }]), 'maior que 0'));
teste('lista vazia', () => lanca(() => alocarVlsm('192.168.10.0/24', []), 'ao menos um setor'));
teste('nome vazio recebe nome padrão', () => igual(alocarVlsm('10.0.0.0/24', [{ nome: ' ', hosts: 5 }]).alocacoes[0].nome, 'Setor 1'));
teste('rede inválida', () => lanca(() => alocarVlsm('999.0.0.0/24', [{ nome: 'A', hosts: 5 }]), 'IP inválido'));
teste('empate mantém a ordem informada', () => {
  const r = alocarVlsm('10.0.0.0/24', [{ nome: 'X', hosts: 20 }, { nome: 'Y', hosts: 20 }]);
  igual(r.alocacoes.map((a) => a.nome), ['X', 'Y']);
});
