import { teste, igual, lanca } from './ajuda.js';
import { separarEntrada, calcularSubrede, calcularDeTexto, classeDoEndereco, tipoDoEndereco, dividirBinario } from '../js/nucleo/subrede.js';
import { ipParaNumero } from '../js/nucleo/ip.js';

teste('separarEntrada com CIDR', () => igual(separarEntrada('192.168.10.50/26'), { ip: '192.168.10.50', mascara: '/26' }));
teste('separarEntrada com máscara decimal e espaço', () =>
  igual(separarEntrada('192.168.10.50 255.255.255.192'), { ip: '192.168.10.50', mascara: '255.255.255.192' }));
teste('separarEntrada com espaços ao redor da barra', () =>
  igual(separarEntrada(' 10.0.0.1 / 8 '), { ip: '10.0.0.1', mascara: '/8' }));
teste('separarEntrada sem máscara lança erro', () => lanca(() => separarEntrada('10.0.0.1'), 'Máscara não informada'));
teste('separarEntrada vazio lança erro', () => lanca(() => separarEntrada('  '), 'Informe'));
teste('separarEntrada "/" sem número', () => lanca(() => separarEntrada('10.0.0.1/'), 'Máscara não informada'));

teste('192.168.10.50/26 (exemplo clássico)', () => {
  const r = calcularSubrede('192.168.10.50', '/26');
  igual(r.rede, '192.168.10.0');
  igual(r.broadcast, '192.168.10.63');
  igual(r.primeiroHost, '192.168.10.1');
  igual(r.ultimoHost, '192.168.10.62');
  igual(r.hosts, 62);
  igual(r.mascara, '255.255.255.192');
  igual(r.wildcard, '0.0.0.63');
  igual(r.classe, 'C');
  igual(r.privado, true);
});
teste('máscara decimal dá o mesmo resultado que CIDR', () => {
  const a = calcularSubrede('192.168.10.50', '255.255.255.192');
  const b = calcularSubrede('192.168.10.50', '/26');
  igual(a.rede, b.rede);
  igual(a.cidr, 26);
});
teste('172.16.45.200/20', () => {
  const r = calcularSubrede('172.16.45.200', '/20');
  igual(r.rede, '172.16.32.0');
  igual(r.broadcast, '172.16.47.255');
  igual(r.hosts, 4094);
  igual(r.classe, 'B');
});
teste('10.1.2.3/8', () => {
  const r = calcularSubrede('10.1.2.3', '/8');
  igual(r.rede, '10.0.0.0');
  igual(r.broadcast, '10.255.255.255');
  igual(r.hosts, 16777214);
  igual(r.classe, 'A');
});
teste('/30 tem 2 hosts', () => {
  const r = calcularSubrede('192.168.1.5', '/30');
  igual(r.rede, '192.168.1.4');
  igual(r.hosts, 2);
  igual(r.primeiroHost, '192.168.1.5');
  igual(r.ultimoHost, '192.168.1.6');
  igual(r.broadcast, '192.168.1.7');
});
teste('/31 ponto a ponto (RFC 3021)', () => {
  const r = calcularSubrede('192.168.1.5', '/31');
  igual(r.hosts, 2);
  igual(r.primeiroHost, '192.168.1.4');
  igual(r.ultimoHost, '192.168.1.5');
});
teste('/32 host único', () => {
  const r = calcularSubrede('8.8.8.8', '/32');
  igual(r.hosts, 1);
  igual(r.primeiroHost, '8.8.8.8');
  igual(r.ultimoHost, '8.8.8.8');
});
teste('/0 cobre tudo', () => {
  const r = calcularSubrede('200.1.1.1', '/0');
  igual(r.rede, '0.0.0.0');
  igual(r.broadcast, '255.255.255.255');
  igual(r.hosts, 4294967294);
});
teste('calcularDeTexto', () => igual(calcularDeTexto('192.168.10.50/26').rede, '192.168.10.0'));
teste('IP inválido lança erro claro', () => lanca(() => calcularSubrede('192.168.10.300', '/24'), 'IP inválido'));
teste('máscara inválida lança erro claro', () => lanca(() => calcularSubrede('192.168.10.1', '255.0.255.0'), 'Máscara inválida'));

teste('classes', () => {
  igual(classeDoEndereco(ipParaNumero('1.1.1.1')), 'A');
  igual(classeDoEndereco(ipParaNumero('128.0.0.1')), 'B');
  igual(classeDoEndereco(ipParaNumero('223.255.255.1')), 'C');
  igual(classeDoEndereco(ipParaNumero('224.0.0.5')).startsWith('D'), true);
  igual(classeDoEndereco(ipParaNumero('240.0.0.1')).startsWith('E'), true);
});
teste('privado: limites de 172.16.0.0/12', () => {
  igual(tipoDoEndereco(ipParaNumero('172.15.255.255')).privado, false);
  igual(tipoDoEndereco(ipParaNumero('172.16.0.0')).privado, true);
  igual(tipoDoEndereco(ipParaNumero('172.31.255.255')).privado, true);
  igual(tipoDoEndereco(ipParaNumero('172.32.0.0')).privado, false);
});
teste('tipos especiais', () => {
  igual(tipoDoEndereco(ipParaNumero('10.0.0.1')).privado, true);
  igual(tipoDoEndereco(ipParaNumero('192.168.0.1')).privado, true);
  igual(tipoDoEndereco(ipParaNumero('127.0.0.1')).tipo, 'Loopback');
  igual(tipoDoEndereco(ipParaNumero('169.254.1.1')).tipo, 'APIPA (link-local)');
  igual(tipoDoEndereco(ipParaNumero('8.8.8.8')).tipo, 'Público');
});

teste('dividirBinario /26', () => {
  const d = dividirBinario(ipParaNumero('192.168.10.50'), 26);
  igual(d.rede, '11000000.10101000.00001010.00');
  igual(d.host, '110010');
});
teste('dividirBinario /24 (fronteira de octeto)', () => {
  const d = dividirBinario(ipParaNumero('192.168.10.50'), 24);
  igual(d.rede, '11000000.10101000.00001010.');
  igual(d.host, '00110010');
});
teste('dividirBinario /0 e /32', () => {
  igual(dividirBinario(0xffffffff, 0).rede, '');
  igual(dividirBinario(0xffffffff, 32).host, '');
});
