// Ponto de entrada: liga os módulos de interface.
import { definirIdioma, detectarIdioma } from './i18n/i18n.js';
import { iniciarAbas } from './interface/abas.js';
import { iniciarCalculadora } from './interface/calculadora-ui.js';
import { iniciarDivisao } from './interface/divisao-ui.js';
import { iniciarVlsm } from './interface/vlsm-ui.js';
import { iniciarTreino } from './interface/treino-ui.js';
import { iniciarTema, iniciarIdioma, iniciarVoltarAoTopo } from './interface/pagina.js';

// O idioma é definido antes de desenhar os resultados, para já nascerem traduzidos.
definirIdioma(detectarIdioma(), false);

document.documentElement.setAttribute("data-pronto", "1");
iniciarIdioma();
iniciarTema();
iniciarVoltarAoTopo();
iniciarCalculadora();
iniciarDivisao();
iniciarVlsm();
iniciarTreino();
iniciarAbas();
