import { teste, igual } from './ajuda.js';
import ptBR from '../js/i18n/idiomas/pt-BR.js';
import en from '../js/i18n/idiomas/en.js';
import es from '../js/i18n/idiomas/es.js';
import fr from '../js/i18n/idiomas/fr.js';
import de from '../js/i18n/idiomas/de.js';
import ja from '../js/i18n/idiomas/ja.js';
import zh from '../js/i18n/idiomas/zh.js';
import hi from '../js/i18n/idiomas/hi.js';
import { formatar, mensagemPt, ErroCalculo } from '../js/nucleo/erros.js';
import { calcularSubrede } from '../js/nucleo/subrede.js';
import { gerarExplicacao } from '../js/nucleo/treino.js';

const idiomas = { en, es, fr, de, ja, zh, hi };
const variaveis = (texto) => [...texto.matchAll(/\{(\w+)\}/g)].map((m) => m[1]).sort();
const chavesMestre = Object.keys(ptBR);

for (const [nome, dic] of Object.entries(idiomas)) {
  teste(`${nome}: tem exatamente as mesmas chaves do português`, () => {
    igual(Object.keys(dic).sort(), [...chavesMestre].sort());
  });
  teste(`${nome}: usa as mesmas variáveis {x} em todas as frases`, () => {
    const diferentes = chavesMestre.filter((k) => JSON.stringify(variaveis(dic[k])) !== JSON.stringify(variaveis(ptBR[k])));
    igual(diferentes, []);
  });
  teste(`${nome}: nenhuma tradução está vazia`, () => {
    igual(chavesMestre.filter((k) => !String(dic[k]).trim()), []);
  });
}

teste('formatar troca variáveis e preserva as desconhecidas', () => igual(formatar('a {x} b {y}', { x: 1 }), 'a 1 b {y}'));
teste('ErroCalculo guarda chave, params e mensagem em português', () => {
  const e = new ErroCalculo('ip.maior255', { parte: '300' });
  igual(e.chave, 'ip.maior255');
  igual(e.params, { parte: '300' });
  igual(e.message, 'IP inválido: "300" é maior que 255.');
});
teste('mensagemPt para chave inexistente devolve a chave', () => igual(mensagemPt('nao.existe'), 'nao.existe'));
teste('subrede devolve tipoChave e classeChave', () => {
  const r = calcularSubrede('192.168.10.50', '/26');
  igual(r.tipoChave, 'tipo.privado');
  igual(r.classeChave, 'classe.C');
  igual(calcularSubrede('230.1.1.1', '/24').classeChave, 'classe.D');
});
teste('gerarExplicacao aceita função de tradução', () => {
  const frases = gerarExplicacao({ ip: '192.168.10.50', cidr: 26 }, (chave) => chave);
  igual(frases[0], 'exp.mascara');
  igual(frases.includes('exp.hostsCalculo'), true);
});
