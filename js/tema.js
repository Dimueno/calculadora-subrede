/* Aplica o tema (claro/escuro) antes de a página aparecer, para não piscar. */
(function () {
  'use strict';
  var t = null;
  try { t = localStorage.getItem('subrede:tema'); } catch (_) { /* ignora */ }
  if (t !== 'claro' && t !== 'escuro') t = (window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches) ? 'escuro' : 'claro';
  document.documentElement.setAttribute('data-tema', t);
})();

/* Aviso quando o JavaScript da página não consegue iniciar.
   Caso típico: abrir o index.html com duplo clique (file://), onde o navegador bloqueia módulos ES. */
(function () {
  'use strict';
  var URL_SITE = 'https://dimueno.github.io/calculadora-subrede/';
  var local = location.protocol === 'file:';
  var pt = String(navigator.language || '').toLowerCase().indexOf('pt') === 0;

  function mostrar() {
    if (document.documentElement.getAttribute('data-pronto') || document.getElementById('aviso-js')) return;
    var texto;
    if (local) {
      texto = pt
        ? 'Esta página não funciona aberta direto do arquivo (file://), porque o navegador bloqueia os módulos JavaScript. Use o site: '
        : 'This page does not work when opened straight from the file (file://), because the browser blocks JavaScript modules. Use the website: ';
    } else {
      texto = pt
        ? 'Não foi possível carregar todos os arquivos da página. Recarregue com Ctrl+F5 ou acesse: '
        : 'Could not load all the page files. Reload with Ctrl+F5 or visit: ';
    }
    var aviso = document.createElement('div');
    aviso.id = 'aviso-js';
    aviso.setAttribute('role', 'alert');
    aviso.className = 'aviso-js';
    aviso.appendChild(document.createTextNode(texto));
    var link = document.createElement('a');
    link.href = URL_SITE;
    link.textContent = URL_SITE;
    aviso.appendChild(link);
    if (local) {
      aviso.appendChild(document.createTextNode(pt ? ' (ou rode npm start e abra http://localhost:8080)' : ' (or run npm start and open http://localhost:8080)'));
    }
    document.body.insertBefore(aviso, document.body.firstChild);
  }

  window.addEventListener('load', function () {
    setTimeout(mostrar, local ? 600 : 8000);
  });
})();
