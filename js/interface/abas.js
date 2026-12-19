// Navegação por abas (acessível por teclado e com hash na URL).

export function iniciarAbas() {
  const botoes = [...document.querySelectorAll('[role="tab"]')];

  function selecionar(nome, foco = false) {
    const alvo = botoes.find((b) => b.dataset.aba === nome) ?? botoes[0];
    for (const botao of botoes) {
      const ativo = botao === alvo;
      botao.setAttribute('aria-selected', String(ativo));
      botao.tabIndex = ativo ? 0 : -1;
      document.getElementById(botao.getAttribute('aria-controls')).hidden = !ativo;
    }
    if (foco) alvo.focus();
    history.replaceState(null, '', `#${alvo.dataset.aba}`);
  }

  botoes.forEach((botao, i) => {
    botao.addEventListener('click', () => selecionar(botao.dataset.aba));
    botao.addEventListener('keydown', (e) => {
      const passo = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
      if (!passo) return;
      e.preventDefault();
      selecionar(botoes[(i + passo + botoes.length) % botoes.length].dataset.aba, true);
    });
  });

  selecionar(location.hash.slice(1));
}
