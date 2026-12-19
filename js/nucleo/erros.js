// Erros e mensagens do núcleo. O texto padrão (message) é em português; a interface
// traduz usando `chave` e `params` quando o usuário escolhe outro idioma.
import ptBR from '../i18n/idiomas/pt-BR.js';

/** Troca {nome} pelos valores de params. */
export function formatar(modelo, params = {}) {
  return String(modelo).replace(/\{(\w+)\}/g, (_, k) => (params[k] !== undefined ? params[k] : `{${k}}`));
}

/** Mensagem em português para uma chave. */
export const mensagemPt = (chave, params) => formatar(ptBR[chave] ?? chave, params);

export class ErroCalculo extends Error {
  constructor(chave, params = {}) {
    super(mensagemPt(chave, params));
    this.name = 'ErroCalculo';
    this.chave = chave;
    this.params = params;
  }
}
