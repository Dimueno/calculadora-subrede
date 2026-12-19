// Botões do cabeçalho (idioma e modo escuro) e botão "voltar ao topo".
import { $ } from './util.js';
import { IDIOMAS, idiomaAtual, definirIdioma, t, aoTrocarIdioma } from '../i18n/i18n.js';
import { bandeira } from '../i18n/bandeiras.js';

const CHAVE_TEMA = 'subrede:tema';

export function iniciarTema() {
  const botao = $('#bt-tema');

  function atualizarRotulos() {
    const escuro = document.documentElement.getAttribute('data-tema') === 'escuro';
    botao.textContent = escuro ? '☀️' : '🌙';
    botao.setAttribute('aria-pressed', String(escuro));
    botao.setAttribute('aria-label', t('tema.alternar'));
    botao.title = escuro ? t('tema.paraClaro') : t('tema.paraEscuro');
  }

  function aplicar(tema, salvar) {
    document.documentElement.setAttribute('data-tema', tema);
    if (salvar) {
      try { localStorage.setItem(CHAVE_TEMA, tema); } catch { /* armazenamento indisponível */ }
    }
    atualizarRotulos();
  }

  aplicar(document.documentElement.getAttribute('data-tema') === 'escuro' ? 'escuro' : 'claro', false);
  botao.addEventListener('click', () => {
    aplicar(document.documentElement.getAttribute('data-tema') === 'escuro' ? 'claro' : 'escuro', true);
  });
  aoTrocarIdioma(atualizarRotulos);
}

/** Seletor de idioma: botão "bandeira / SIGLA" que abre a lista de idiomas. */
export function iniciarIdioma() {
  const botao = $('#bt-idioma');
  const menu = $('#menu-idioma');

  const rotulo = (idioma) => `${bandeira(idioma.pais)}<span class="sep" aria-hidden="true">/</span><span class="sigla">${idioma.pais}</span>`;

  menu.innerHTML = IDIOMAS.map((i) => `
    <li role="presentation">
      <button type="button" role="option" class="opcao-idioma" data-codigo="${i.codigo}" lang="${i.codigo}">
        ${rotulo(i)}<span class="nome-idioma">${i.nome}</span>
      </button>
    </li>`).join('');

  const opcoes = [...menu.querySelectorAll('.opcao-idioma')];

  function atualizar() {
    const atual = idiomaAtual();
    botao.innerHTML = rotulo(atual);
    for (const opcao of opcoes) opcao.setAttribute('aria-selected', String(opcao.dataset.codigo === atual.codigo));
  }

  function abrir() {
    menu.hidden = false;
    botao.setAttribute('aria-expanded', 'true');
    (opcoes.find((o) => o.getAttribute('aria-selected') === 'true') ?? opcoes[0]).focus();
  }

  function fechar(devolverFoco = false) {
    menu.hidden = true;
    botao.setAttribute('aria-expanded', 'false');
    if (devolverFoco) botao.focus();
  }

  botao.addEventListener('click', () => (menu.hidden ? abrir() : fechar()));

  for (const opcao of opcoes) {
    opcao.addEventListener('click', () => {
      definirIdioma(opcao.dataset.codigo);
      fechar(true);
    });
  }

  menu.addEventListener('keydown', (e) => {
    const i = opcoes.indexOf(document.activeElement);
    if (e.key === 'ArrowDown') { e.preventDefault(); opcoes[(i + 1) % opcoes.length].focus(); }
    else if (e.key === 'ArrowUp') { e.preventDefault(); opcoes[(i - 1 + opcoes.length) % opcoes.length].focus(); }
    else if (e.key === 'Home') { e.preventDefault(); opcoes[0].focus(); }
    else if (e.key === 'End') { e.preventDefault(); opcoes.at(-1).focus(); }
    else if (e.key === 'Escape') { e.preventDefault(); fechar(true); }
    else if (e.key === 'Tab') fechar();
  });

  document.addEventListener('click', (e) => {
    if (!menu.hidden && !e.target.closest('.seletor-idioma')) fechar();
  });

  aoTrocarIdioma(atualizar);
  atualizar();
}

export function iniciarVoltarAoTopo() {
  const botao = $('#bt-topo');
  const atualizar = () => { botao.hidden = window.scrollY < 300; };
  window.addEventListener('scroll', atualizar, { passive: true });
  botao.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));
  atualizar();
}
