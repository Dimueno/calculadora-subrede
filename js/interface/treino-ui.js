// Aba "Treino".
import { gerarQuestao, corrigirResposta, gerarExplicacao } from '../nucleo/treino.js';
import { t, aoTrocarIdioma } from '../i18n/i18n.js';
import { $, escaparHtml, mostrarErro, limparErro } from './util.js';

export function iniciarTreino() {
  const campos = { rede: $('#resp-rede'), broadcast: $('#resp-broadcast'), hosts: $('#resp-hosts') };
  const erro = $('#erro-treino');
  const resultado = $('#resultado-treino');
  const botaoCorrigir = $('#botao-corrigir');
  const rotulos = { rede: 'res.rede', broadcast: 'res.broadcast', hosts: 'res.hosts' };

  let questao;
  let correcao = null; // resultado da última correção (para redesenhar ao trocar de idioma)
  let temErroPreencher = false;
  let totalQuestoes = 0;
  let totalAcertos = 0; // questões 100% corretas

  function atualizarPlacar() {
    $('#placar-treino').textContent = t('treino.placar', { q: totalQuestoes, a: totalAcertos });
  }

  function desenharCorrecao() {
    if (!correcao) {
      resultado.hidden = true;
      return;
    }
    const r = correcao;
    const itens = Object.entries(r.campos).map(([nome, c]) => c.correto
      ? `<li class="ok">✔ ${escaparHtml(t('treino.certo', { campo: t(rotulos[nome]), esperado: c.esperado }))}</li>`
      : `<li class="errado">✘ ${escaparHtml(t('treino.errado', { campo: t(rotulos[nome]), informado: c.informado, esperado: c.esperado }))}</li>`).join('');

    const classe = r.acertos === r.total ? 'ok' : r.acertos === 0 ? 'ruim' : 'parcial';
    const titulo = r.acertos === r.total ? t('treino.perfeito') : t('treino.acertou', { a: r.acertos, t: r.total });

    resultado.innerHTML = `
      <p class="veredito ${classe}">${escaparHtml(titulo)}</p>
      <ul class="correcao">${itens}</ul>
      <h3>${escaparHtml(t('treino.passos'))}</h3>
      <ol class="passos">${gerarExplicacao(questao, t).map((p) => `<li>${escaparHtml(p)}</li>`).join('')}</ol>`;
    resultado.hidden = false;
  }

  function novaQuestao() {
    questao = gerarQuestao();
    correcao = null;
    temErroPreencher = false;
    $('#questao-treino').textContent = `${questao.ip}/${questao.cidr}`;
    for (const campo of Object.values(campos)) {
      campo.value = '';
      campo.classList.remove('certo', 'invalido');
    }
    botaoCorrigir.disabled = false;
    resultado.hidden = true;
    limparErro(erro);
    campos.rede.focus({ preventScroll: true });
  }

  function corrigir() {
    if (correcao) return;
    const resposta = {
      rede: campos.rede.value,
      broadcast: campos.broadcast.value,
      hosts: campos.hosts.value,
    };
    if (!resposta.rede.trim() || !resposta.broadcast.trim() || !resposta.hosts.trim()) {
      temErroPreencher = true;
      mostrarErro(erro, t('treino.preencha'));
      return;
    }
    temErroPreencher = false;
    limparErro(erro);

    correcao = corrigirResposta(questao, resposta);
    botaoCorrigir.disabled = true;
    totalQuestoes++;
    if (correcao.acertos === correcao.total) totalAcertos++;
    atualizarPlacar();

    for (const [nome, campo] of Object.entries(campos)) {
      campo.classList.toggle('certo', correcao.campos[nome].correto);
      campo.classList.toggle('invalido', !correcao.campos[nome].correto);
    }
    desenharCorrecao();
  }

  $('#form-treino').addEventListener('submit', (e) => {
    e.preventDefault();
    corrigir();
  });
  $('#botao-nova').addEventListener('click', novaQuestao);

  aoTrocarIdioma(() => {
    atualizarPlacar();
    desenharCorrecao();
    if (temErroPreencher) mostrarErro(erro, t('treino.preencha'));
  });

  atualizarPlacar();
  novaQuestao();
}
