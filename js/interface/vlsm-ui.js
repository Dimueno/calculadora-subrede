// Aba "VLSM".
import { alocarVlsm } from '../nucleo/vlsm.js';
import { t, aoTrocarIdioma, aplicarTraducoes } from '../i18n/i18n.js';
import { $, escaparHtml, mostrarErro, limparErro, formatarNumero } from './util.js';

// Exemplo inicial (Vendas 50, RH 20, TI 10), com os nomes no idioma atual.
const SETORES_INICIAIS = [
  { chave: 'vlsm.ex1', hosts: 50 },
  { chave: 'vlsm.ex2', hosts: 20 },
  { chave: 'vlsm.ex3', hosts: 10 },
];

function criarLinhaSetor(nome = '', hosts = '') {
  const linha = document.createElement('div');
  linha.className = 'linha-setor';
  linha.innerHTML = `
    <input type="text" class="setor-nome" autocomplete="off" data-i18n-attr="aria-label:vlsm.nomeAria;placeholder:vlsm.nomePlaceholder">
    <input type="number" class="setor-hosts" min="1" inputmode="numeric" data-i18n-attr="aria-label:vlsm.hostsAria;placeholder:vlsm.hostsPlaceholder">
    <button type="button" class="botao-remover" data-i18n-attr="aria-label:vlsm.remover;title:vlsm.remover">×</button>`;
  linha.querySelector('.setor-nome').value = nome;
  linha.querySelector('.setor-hosts').value = hosts;
  linha.querySelector('.botao-remover').addEventListener('click', () => linha.remove());
  aplicarTraducoes(linha);
  return linha;
}

function lerSetores() {
  return [...document.querySelectorAll('.linha-setor')].map((linha, i) => {
    const hosts = linha.querySelector('.setor-hosts').value;
    return {
      // Nome em branco recebe um nome padrão no idioma atual.
      nome: linha.querySelector('.setor-nome').value.trim() || t('vlsm.setorN', { n: i + 1 }),
      hosts: hosts === '' ? NaN : Number(hosts),
    };
  });
}

function desenharResultado(r) {
  const aviso = r.entradaFoiNormalizada
    ? `<p class="aviso">${escaparHtml(t('div.avisoNormalizada', { rede: r.redeOriginal }))}</p>`
    : '';

  const linhas = r.alocacoes.map((a) => `
    <tr>
      <td><strong>${escaparHtml(a.nome)}</strong></td>
      <td>${formatarNumero(a.hostsSolicitados)}</td>
      <td class="mono">${escaparHtml(a.rede)}/${a.cidr}</td>
      <td class="mono">${escaparHtml(a.mascara)}</td>
      <td class="mono">${escaparHtml(a.primeiroHost)} – ${escaparHtml(a.ultimoHost)}</td>
      <td class="mono">${escaparHtml(a.broadcast)}</td>
      <td>${formatarNumero(a.hostsDisponiveis)} <small>${escaparHtml(t('vlsm.sobra', { n: formatarNumero(a.desperdicio) }))}</small></td>
    </tr>`).join('');

  const livre = r.proximoLivre
    ? t('vlsm.proximo', { ip: r.proximoLivre, livres: formatarNumero(r.enderecosLivres) })
    : t('vlsm.cheia');

  $('#resultado-vlsm').innerHTML = `
    <h3>${escaparHtml(t('vlsm.plano', { rede: r.redeOriginal }))}</h3>
    <p>${escaparHtml(t('vlsm.usados', { usados: formatarNumero(r.enderecosUsados), total: formatarNumero(r.totalEnderecos) }))} ${escaparHtml(livre)}</p>
    ${aviso}
    <div class="tabela-rolavel">
      <table>
        <thead><tr>
          <th>${escaparHtml(t('vlsm.thSetor'))}</th><th>${escaparHtml(t('vlsm.thPedido'))}</th><th>${escaparHtml(t('tab.rede'))}</th>
          <th>${escaparHtml(t('bin.mascara'))}</th><th>${escaparHtml(t('tab.faixa'))}</th><th>${escaparHtml(t('tab.broadcast'))}</th>
          <th>${escaparHtml(t('vlsm.thDisponiveis'))}</th>
        </tr></thead>
        <tbody>${linhas}</tbody>
      </table>
    </div>
    <p class="ajuda">${escaparHtml(t('vlsm.ordem'))}</p>`;
}

export function iniciarVlsm() {
  const lista = $('#lista-setores');
  const erro = $('#erro-vlsm');
  const resultado = $('#resultado-vlsm');
  let ultimo = null;

  for (const s of SETORES_INICIAIS) lista.append(criarLinhaSetor(t(s.chave), s.hosts));

  $('#botao-add-setor').addEventListener('click', () => {
    const linha = criarLinhaSetor();
    lista.append(linha);
    linha.querySelector('.setor-nome').focus();
  });

  function desenhar() {
    if (!ultimo) return;
    if (ultimo.erro) {
      mostrarErro(erro, ultimo.erro);
      resultado.hidden = true;
    } else {
      desenharResultado(ultimo.dados);
      limparErro(erro);
      resultado.hidden = false;
    }
  }

  function calcular() {
    try {
      ultimo = { dados: alocarVlsm($('#entrada-rede-vlsm').value, lerSetores()) };
    } catch (e) {
      ultimo = { erro: e };
    }
    desenhar();
  }

  $('#form-vlsm').addEventListener('submit', (e) => {
    e.preventDefault();
    calcular();
  });
  aoTrocarIdioma(desenhar);
  calcular();
}
