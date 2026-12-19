// Utilitários de interface (DOM).
import { textoDoErro } from '../i18n/i18n.js';

export const $ = (seletor, raiz = document) => raiz.querySelector(seletor);

/** Escapa texto digitado pelo usuário antes de usar em innerHTML. */
export function escaparHtml(texto) {
  return String(texto)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

/** Mostra o erro (aceita Error do núcleo, que é traduzido, ou texto simples). */
export function mostrarErro(elemento, erro) {
  elemento.textContent = typeof erro === 'string' ? erro : textoDoErro(erro);
  elemento.hidden = false;
}

export function limparErro(elemento) {
  elemento.textContent = '';
  elemento.hidden = true;
}

/** Formata número com separador de milhar (usa o idioma da página). */
export const formatarNumero = (n) => n.toLocaleString(document.documentElement.lang || 'pt-BR');
