import { teste, igual, lanca } from './ajuda.js';
import { validarIp, ipParaNumero, numeroParaIp, numeroParaBinario } from '../js/nucleo/ip.js';

teste('aceita IP válido', () => igual(validarIp('192.168.10.50').valido, true));
teste('aceita espaços nas pontas', () => igual(validarIp('  10.0.0.1 ').valido, true));
teste('rejeita vazio', () => igual(validarIp('').valido, false));
teste('rejeita menos de 4 octetos', () => igual(validarIp('192.168.1').valido, false));
teste('rejeita octeto > 255', () => igual(validarIp('192.168.1.256').valido, false));
teste('rejeita letras', () => igual(validarIp('192.168.a.1').valido, false));
teste('rejeita zero à esquerda', () => igual(validarIp('192.168.01.1').valido, false));
teste('rejeita octeto vazio', () => igual(validarIp('192..1.1').valido, false));

teste('ipParaNumero 0.0.0.0', () => igual(ipParaNumero('0.0.0.0'), 0));
teste('ipParaNumero 255.255.255.255 não fica negativo', () => igual(ipParaNumero('255.255.255.255'), 4294967295));
teste('ipParaNumero 192.168.10.50', () => igual(ipParaNumero('192.168.10.50'), 3232238130));
teste('ipParaNumero lança erro em IP inválido', () => lanca(() => ipParaNumero('300.1.1.1'), 'maior que 255'));

teste('numeroParaIp ida e volta', () => igual(numeroParaIp(ipParaNumero('172.16.5.4')), '172.16.5.4'));
teste('numeroParaIp rejeita fora de 32 bits', () => lanca(() => numeroParaIp(-1), '32 bits'));

teste('numeroParaBinario', () =>
  igual(numeroParaBinario(ipParaNumero('192.168.10.50')), '11000000.10101000.00001010.00110010'));
