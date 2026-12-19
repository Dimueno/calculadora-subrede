// Aba "Calcular": resultado + visão em binário.
import { calcularDeTexto } from '../nucleo/subrede.js';
import { t, aoTrocarIdioma } from '../i18n/i18n.js';
import { $, escaparHtml, mostrarErro, limparErro, formatarNumero } from './util.js';

function item(rotulo, valor) {
  return `<div><dt>${escaparHtml(rotulo)}</dt><dd>${escaparHtml(valor)}</dd></div>`;
}

function celulaBinaria(parte) {
  return `<span class="bin-rede">${escaparHtml(parte.rede)}</span><span class="bin-host">${escaparHtml(parte.host)}</span>`;
}

function desenharResultado(r) {
  $('#grade-calcular').innerHTML = [
    item(t('res.rede'), `${r.rede}/${r.cidr}`),
    item(t('res.broadcast'), r.broadcast),
    item(t('res.primeiro'), r.primeiroHost),
    item(t('res.ultimo'), r.ultimoHost),
    item(t('res.hosts'), formatarNumero(r.hosts)),
    item(t('res.total'), formatarNumero(r.totalEnderecos)),
    item(t('res.mascaraDec'), r.mascara),
    item(t('res.mascaraCidr'), `/${r.cidr}`),
    item(t('res.wildcard'), r.wildcard),
    item(t('res.classe'), t(r.classeChave)),
    item(t('res.tipo'), t(r.tipoChave)),
    item(t('res.ip'), r.ip),
  ].join('');

  const linhas = [
    ['bin.ip', r.binario.ip],
    ['bin.mascara', r.binario.mascara],
    ['bin.rede', r.binario.rede],
    ['bin.broadcast', r.binario.broadcast],
  ];
  $('#tabela-binario').innerHTML = `<tbody>${linhas
    .map(([chave, parte]) => `<tr><th scope="row">${escaparHtml(t(chave))}</th><td>${celulaBinaria(parte)}</td></tr>`)
    .join('')}</tbody>`;
}

export function iniciarCalculadora() {
  const form = $('#form-calcular');
  const entrada = $('#entrada-calcular');
  const erro = $('#erro-calcular');
  const resultado = $('#resultado-calcular');

  // Guarda o último resultado (ou erro) para redesenhar quando o idioma mudar.
  let ultimo = null;

  function desenhar() {
    if (!ultimo) return;
    if (ultimo.erro) {
      mostrarErro(erro, ultimo.erro);
      entrada.classList.add('invalido');
      resultado.hidden = true;
    } else {
      desenharResultado(ultimo.dados);
      limparErro(erro);
      entrada.classList.remove('invalido');
      resultado.hidden = false;
    }
  }

  function calcular() {
    try {
      ultimo = { dados: calcularDeTexto(entrada.value) };
    } catch (e) {
      ultimo = { erro: e };
    }
    desenhar();
  }

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    calcular();
  });

  for (const chip of document.querySelectorAll('[data-exemplo]')) {
    chip.addEventListener('click', () => {
      entrada.value = chip.dataset.exemplo;
      calcular();
    });
  }

  aoTrocarIdioma(desenhar);
  calcular();
}
