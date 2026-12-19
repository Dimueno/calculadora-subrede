// Motor de tradução: idioma atual, t(), aplicação no DOM e preferência salva.
import ptBR from './idiomas/pt-BR.js';
import en from './idiomas/en.js';
import es from './idiomas/es.js';
import fr from './idiomas/fr.js';
import de from './idiomas/de.js';
import ja from './idiomas/ja.js';
import zh from './idiomas/zh.js';
import hi from './idiomas/hi.js';
import { formatar } from '../nucleo/erros.js';

/** Ordem do menu: inglês, português (BR), espanhol, francês, alemão, japonês, chinês, hindi. */
export const IDIOMAS = [
  { codigo: 'en', pais: 'US', nome: 'English', dicionario: en },
  { codigo: 'pt-BR', pais: 'BR', nome: 'Português (BR)', dicionario: ptBR },
  { codigo: 'es', pais: 'ES', nome: 'Español', dicionario: es },
  { codigo: 'fr', pais: 'FR', nome: 'Français', dicionario: fr },
  { codigo: 'de', pais: 'DE', nome: 'Deutsch', dicionario: de },
  { codigo: 'ja', pais: 'JP', nome: '日本語', dicionario: ja },
  { codigo: 'zh', pais: 'CN', nome: '中文', dicionario: zh },
  { codigo: 'hi', pais: 'IN', nome: 'हिन्दी', dicionario: hi },
];

const CHAVE_IDIOMA = 'subrede:idioma';
const PADRAO = 'pt-BR';

let atual = IDIOMAS.find((i) => i.codigo === PADRAO);
const ouvintes = new Set();

export const idiomaAtual = () => atual;

/** Traduz uma chave; cai para português se faltar e para a própria chave em último caso. */
export function t(chave, params) {
  return formatar(atual.dicionario[chave] ?? ptBR[chave] ?? chave, params);
}

/** Traduz o erro lançado pelo núcleo (tem chave/params) ou devolve a mensagem original. */
export function textoDoErro(erro) {
  return erro && erro.chave ? t(erro.chave, erro.params) : String(erro?.message ?? erro);
}

/** Escolhe o idioma inicial: preferência salva, depois idioma do navegador, depois português. */
export function detectarIdioma() {
  let salvo = null;
  try { salvo = localStorage.getItem(CHAVE_IDIOMA); } catch { /* sem armazenamento */ }
  if (IDIOMAS.some((i) => i.codigo === salvo)) return salvo;

  for (const preferido of navigator.languages ?? [navigator.language]) {
    const minusculo = String(preferido).toLowerCase();
    if (minusculo.startsWith('pt')) return 'pt-BR';
    const achado = IDIOMAS.find((i) => minusculo.startsWith(i.codigo.toLowerCase()));
    if (achado) return achado.codigo;
  }
  return PADRAO;
}

/**
 * Aplica as traduções marcadas no HTML:
 *  data-i18n="chave"        -> textContent
 *  data-i18n-html="chave"   -> innerHTML (texto nosso, confiável)
 *  data-i18n-attr="placeholder:chave;aria-label:chave"
 */
export function aplicarTraducoes(raiz = document) {
  for (const el of raiz.querySelectorAll('[data-i18n]')) el.textContent = t(el.dataset.i18n);
  for (const el of raiz.querySelectorAll('[data-i18n-html]')) el.innerHTML = t(el.dataset.i18nHtml);
  for (const el of raiz.querySelectorAll('[data-i18n-attr]')) {
    for (const par of el.dataset.i18nAttr.split(';')) {
      const [atributo, chave] = par.split(':').map((s) => s.trim());
      if (atributo && chave) el.setAttribute(atributo, t(chave));
    }
  }
}

/** Registra uma função chamada sempre que o idioma mudar (para redesenhar resultados). */
export function aoTrocarIdioma(funcao) {
  ouvintes.add(funcao);
}

export function definirIdioma(codigo, salvar = true) {
  atual = IDIOMAS.find((i) => i.codigo === codigo) ?? atual;
  document.documentElement.lang = atual.codigo;
  document.title = t('meta.titulo');
  document.querySelector('meta[name="description"]')?.setAttribute('content', t('meta.descricao'));
  if (salvar) {
    try { localStorage.setItem(CHAVE_IDIOMA, atual.codigo); } catch { /* sem armazenamento */ }
  }
  aplicarTraducoes();
  for (const funcao of ouvintes) funcao(atual);
}
