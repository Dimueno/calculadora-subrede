// Aba "Dividir rede".
import { dividirRede } from '../nucleo/divisao.js';
import { t, aoTrocarIdioma } from '../i18n/i18n.js';
import { $, escaparHtml, mostrarErro, limparErro, formatarNumero } from './util.js';

function desenharResultado(r) {
  const avisos = [];
  if (r.entradaFoiNormalizada) avisos.push(t('div.avisoNormalizada', { rede: r.redeOriginal }));
  if (r.geradas !== r.solicitadas) {
    avisos.push(t('div.avisoPotencia', { pedidas: r.solicitadas, geradas: r.geradas, bits: r.bitsEmprestados }));
  }

  const linhas = r.subredes.map((s) => `
    <tr>
      <td>${s.indice}</td>
      <td class="mono">${escaparHtml(s.rede)}/${s.cidr}</td>
      <td class="mono">${escaparHtml(s.primeiroHost)} – ${escaparHtml(s.ultimoHost)}</td>
      <td class="mono">${escaparHtml(s.broadcast)}</td>
    </tr>`).join('');

  $('#resultado-dividir').innerHTML = `
    <h3>${escaparHtml(t('div.resultado', { n: r.geradas, rede: r.redeOriginal }))}</h3>
    <p>${escaparHtml(t('div.novaMascara', { cidr: r.novoCidr, mascara: r.novaMascara, hosts: formatarNumero(r.hostsPorSubrede) }))}</p>
    ${avisos.map((a) => `<p class="aviso">${escaparHtml(a)}</p>`).join('')}
    <div class="tabela-rolavel">
      <table>
        <thead><tr><th>${escaparHtml(t('tab.num'))}</th><th>${escaparHtml(t('tab.rede'))}</th><th>${escaparHtml(t('tab.faixa'))}</th><th>${escaparHtml(t('tab.broadcast'))}</th></tr></thead>
        <tbody>${linhas}</tbody>
      </table>
    </div>`;
}

export function iniciarDivisao() {
  const form = $('#form-dividir');
  const erro = $('#erro-dividir');
  const resultado = $('#resultado-dividir');
  let ultimo = null;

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

  function dividir() {
    try {
      ultimo = { dados: dividirRede($('#entrada-rede-dividir').value, Number($('#entrada-quantidade').value)) };
    } catch (e) {
      ultimo = { erro: e };
    }
    desenhar();
  }

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    dividir();
  });
  aoTrocarIdioma(desenhar);
  dividir();
}
