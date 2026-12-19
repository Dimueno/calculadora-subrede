import { teste, igual, lanca } from './ajuda.js';
import { dividirRede } from '../js/nucleo/divisao.js';

teste('dividir /24 em 4 gera 4 sub-redes /26', () => {
  const r = dividirRede('192.168.10.0/24', 4);
  igual(r.geradas, 4);
  igual(r.novoCidr, 26);
  igual(r.novaMascara, '255.255.255.192');
  igual(r.hostsPorSubrede, 62);
  igual(r.subredes.map((s) => s.rede), ['192.168.10.0', '192.168.10.64', '192.168.10.128', '192.168.10.192']);
  igual(r.subredes[1].primeiroHost, '192.168.10.65');
  igual(r.subredes[1].ultimoHost, '192.168.10.126');
  igual(r.subredes[1].broadcast, '192.168.10.127');
});
teste('pedir 5 gera 8 (arredonda para potência de 2)', () => {
  const r = dividirRede('192.168.10.0/24', 5);
  igual(r.solicitadas, 5);
  igual(r.geradas, 8);
  igual(r.novoCidr, 27);
});
teste('dividir em 2', () => igual(dividirRede('10.0.0.0/8', 2).novoCidr, 9));
teste('IP dentro da rede é normalizado', () => {
  const r = dividirRede('192.168.10.77/24', 2);
  igual(r.redeOriginal, '192.168.10.0/24');
  igual(r.entradaFoiNormalizada, true);
});
teste('rede pequena demais', () => lanca(() => dividirRede('192.168.10.0/30', 8), 'Rede pequena demais'));
teste('quantidade inválida', () => lanca(() => dividirRede('192.168.10.0/24', 1), 'Quantidade inválida'));
teste('quantidade não inteira', () => lanca(() => dividirRede('192.168.10.0/24', 2.5), 'Quantidade inválida'));
teste('quantidade enorme', () => lanca(() => dividirRede('10.0.0.0/8', 100000), 'muito grande'));
teste('máscara ausente', () => lanca(() => dividirRede('192.168.10.0', 4), 'Máscara não informada'));
teste('sub-redes não se sobrepõem e cobrem tudo', () => {
  const r = dividirRede('172.16.0.0/16', 16);
  for (let i = 1; i < r.subredes.length; i++) {
    igual(r.subredes[i].redeNumero, r.subredes[i - 1].broadcastNumero + 1);
  }
  igual(r.subredes.at(-1).broadcast, '172.16.255.255');
});
