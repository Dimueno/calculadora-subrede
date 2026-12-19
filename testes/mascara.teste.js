import { teste, igual, lanca } from './ajuda.js';
import { numeroParaIp } from '../js/nucleo/ip.js';
import {
  cidrParaNumero, numeroParaCidr, wildcard, validarMascara, lerMascara, cidrParaDecimal, decimalParaCidr,
} from '../js/nucleo/mascara.js';

teste('cidrParaNumero /0 é zero', () => igual(cidrParaNumero(0), 0));
teste('cidrParaNumero /32 é todos os bits', () => igual(cidrParaNumero(32), 0xffffffff));
teste('cidrParaNumero /26', () => igual(numeroParaIp(cidrParaNumero(26)), '255.255.255.192'));
teste('cidrParaNumero rejeita 33', () => lanca(() => cidrParaNumero(33), 'entre 0 e 32'));
teste('cidrParaNumero rejeita negativo', () => lanca(() => cidrParaNumero(-1), 'entre 0 e 32'));

teste('cidrParaDecimal para todos os prefixos clássicos', () => {
  igual(cidrParaDecimal(8), '255.0.0.0');
  igual(cidrParaDecimal(16), '255.255.0.0');
  igual(cidrParaDecimal(24), '255.255.255.0');
  igual(cidrParaDecimal(30), '255.255.255.252');
});
teste('ida e volta CIDR <-> número para 0..32', () => {
  for (let c = 0; c <= 32; c++) igual(numeroParaCidr(cidrParaNumero(c)), c);
});
teste('numeroParaCidr rejeita máscara não contígua', () =>
  lanca(() => numeroParaCidr(0xff00ff00), 'contínuos'));

teste('wildcard de /26', () => igual(numeroParaIp(wildcard(cidrParaNumero(26))), '0.0.0.63'));
teste('wildcard de /0 e /32', () => {
  igual(wildcard(cidrParaNumero(0)), 0xffffffff);
  igual(wildcard(cidrParaNumero(32)), 0);
});

teste('validarMascara aceita "/26"', () => igual(validarMascara('/26').cidr, 26));
teste('validarMascara aceita "26"', () => igual(validarMascara('26').cidr, 26));
teste('validarMascara aceita decimal', () => igual(validarMascara('255.255.255.192').cidr, 26));
teste('validarMascara aceita espaços', () => igual(validarMascara(' /24 ').cidr, 24));
teste('validarMascara rejeita vazio', () => igual(validarMascara('').valido, false));
teste('validarMascara rejeita /33', () => igual(validarMascara('/33').valido, false));
teste('validarMascara rejeita texto', () => igual(validarMascara('/abc').valido, false));
teste('validarMascara rejeita decimal não contíguo', () => {
  const r = validarMascara('255.0.255.0');
  igual(r.valido, false);
  igual(r.erro.includes('contínuos'), true);
});
teste('validarMascara rejeita 255.255.255.193', () => igual(validarMascara('255.255.255.193').valido, false));
teste('validarMascara troca "IP" por "Máscara" na mensagem', () =>
  igual(validarMascara('255.255.256.0').erro.startsWith('Máscara inválida'), true));

teste('lerMascara devolve cidr e número', () => igual(lerMascara('/30'), { cidr: 30, numero: 0xfffffffc }));
teste('lerMascara lança erro em máscara inválida', () => lanca(() => lerMascara('/40'), 'Máscara inválida'));
teste('decimalParaCidr', () => igual(decimalParaCidr('255.255.240.0'), 20));
