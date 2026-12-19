[![English](https://img.shields.io/badge/Read_in-English-009C3B?style=flat)](README.en.md)

# Calculadora de Sub-rede IPv4

Ferramenta web para **estudar endereçamento IPv4** (base do CCNA): calcula sub-redes, mostra o binário, divide redes, monta planos VLSM e tem um modo treino com correção e passo a passo.

HTML, CSS e JavaScript puro, **sem backend e sem dependências**. Roda direto no navegador e publica no GitHub Pages.

🔗 **Demo online:** <https://dimueno.github.io/calculadora-subrede/>

![Cálculo de sub-rede](docs/prints/calcular.png)

## Sumário

- [Funcionalidades](#funcionalidades)
- [Prints](#prints)
- [Como usar](#como-usar)
- [Como rodar os testes](#como-rodar-os-testes)
- [Idiomas](#idiomas)
- [Estrutura](#estrutura)
- [Conceitos úteis para a CCNA](#conceitos-úteis-para-a-ccna)
- [Contato do desenvolvedor](#contato-do-desenvolvedor)

## Funcionalidades

| Aba | O que faz |
|---|---|
| **Calcular** | Recebe IP com máscara em CIDR (`192.168.10.50/26`) ou decimal (`192.168.10.50 255.255.255.192`). Mostra rede, broadcast, primeiro e último host, quantidade de hosts, máscara (decimal e CIDR), wildcard, classe e se é privado ou público. |
| **Visão em binário** | Na mesma aba: IP, máscara, rede e broadcast em binário, com a **parte de rede** e a **parte de host** em cores diferentes. |
| **Dividir rede** | Informe a rede e quantas sub-redes quer; lista todas com rede, faixa de hosts e broadcast. Se o número não for potência de 2, avisa quantas foram realmente geradas. |
| **VLSM** | Informe a rede e os setores com a quantidade de hosts (ex.: Vendas 50, RH 20, TI 10). Aloca da maior para a menor, com máscara, faixa e sobra de cada uma. |
| **Treino** | Sorteia um IP com máscara; você responde rede, broadcast e hosts. O sistema corrige e explica o passo a passo. |

Também tem: **8 idiomas** (seletor no cabeçalho com bandeira e sigla), **cabeçalho e rodapé fixos**, **modo claro/escuro** (botão no cabeçalho; lembra a escolha e, na primeira visita, segue o sistema), botão de **voltar ao topo** nas páginas longas e contato do desenvolvedor no rodapé.

Casos especiais tratados: `/31` (ponto a ponto, RFC 3021), `/32` (host único), `/0`, máscaras não contíguas (`255.0.255.0`), IP com zero à esquerda, rede pequena demais para a divisão ou para o VLSM. Os erros aparecem com mensagens claras, no idioma escolhido.

## Prints

| Dividir rede | VLSM |
|---|---|
| ![Dividir rede](docs/prints/dividir.png) | ![VLSM](docs/prints/vlsm.png) |

| Modo treino | Tablet (inglês) | Celular (japonês) |
|---|---|---|
| ![Modo treino](docs/prints/treino.png) | ![Layout no tablet](docs/prints/tablet.png) | ![Layout no celular](docs/prints/celular.png) |

## Como usar

Os módulos ES (`import`) não funcionam abrindo o `index.html` com duplo clique (`file://`). Use o servidor local incluído (precisa do [Node.js](https://nodejs.org) 18 ou superior):

```bash
git clone https://github.com/Dimueno/calculadora-subrede.git
cd calculadora-subrede
npm start
```

Abra <http://localhost:8080>. Qualquer outro servidor estático também serve (por exemplo `python -m http.server`).

**No dia a dia:**

1. Na aba **Calcular**, digite `192.168.10.50/26` (ou `192.168.10.50 255.255.255.192`) e clique em **Calcular**. Os botões de exemplo preenchem o campo para você.
2. Na aba **Dividir rede**, informe a rede (`192.168.10.0/24`) e quantas sub-redes quer.
3. Na aba **VLSM**, informe a rede e adicione os setores com a quantidade de hosts de cada um.
4. Na aba **Treino**, calcule rede, broadcast e hosts da questão sorteada e clique em **Corrigir** para ver o passo a passo.

### Publicar no GitHub Pages

1. Envie o projeto para um repositório no GitHub.
2. Em **Settings → Pages**, escolha a branch `main` e a pasta `/ (root)`.
3. O site fica disponível em `https://<seu-usuario>.github.io/calculadora-subrede/`.

## Como rodar os testes

Sem instalar nada (usa só o Node.js):

```bash
npm test
```

Ou, direto: `node testes/executar.js`. O runner executa todos os arquivos `*.teste.js` da pasta `testes/` e retorna código de saída diferente de zero se algo falhar (útil em CI).

Os testes cobrem validação de IP e máscara, conversões, cálculo de sub-rede (incluindo `/0`, `/31` e `/32`), divisão, VLSM, a correção do modo treino e a consistência das traduções.

## Idiomas

O botão ao lado do modo escuro mostra a bandeira e a sigla do país (por exemplo, bandeira do Brasil / BR) e abre a lista: **English (US)**, **Português (BR)**, **Español (ES)**, **Français (FR)**, **Deutsch (DE)**, **日本語 (JP)**, **中文 (CN)** e **हिन्दी (IN)**.

- Tudo é traduzido: interface, mensagens de erro, tipos de endereço e o passo a passo do modo treino.
- Na primeira visita usa o idioma do navegador (padrão: português); depois lembra a escolha.
- Trocar o idioma redesenha na hora os resultados que estão na tela.
- Para **adicionar um idioma**: copie `js/i18n/idiomas/en.js`, traduza os valores, registre em `js/i18n/i18n.js` (lista `IDIOMAS`) e crie a bandeira em `js/i18n/bandeiras.js`. O teste `testes/i18n.teste.js` garante que não falta nenhuma chave nem variável `{x}`.

## Estrutura

```
calculadora-subrede/
├── index.html
├── servidor.js              # servidor estático local (npm start)
├── css/                     # base, layout e componentes
├── js/
│   ├── nucleo/              # cálculos puros, sem DOM
│   │   ├── ip.js            # validar IP, IP <-> número, binário
│   │   ├── mascara.js       # CIDR <-> decimal, wildcard, validação
│   │   ├── subrede.js       # rede, broadcast, hosts, classe, tipo
│   │   ├── divisao.js       # dividir em N sub-redes
│   │   ├── vlsm.js          # alocação VLSM
│   │   ├── treino.js        # sorteio, correção e explicação
│   │   └── erros.js         # erros com chave traduzível
│   ├── i18n/                # idiomas (en, pt-BR, es, fr, de, ja, zh, hi) e bandeiras
│   ├── interface/           # tudo que mexe no DOM
│   └── principal.js         # ponto de entrada
├── testes/                  # testes unitários (Node, sem dependências)
└── docs/prints/             # capturas de tela
```

**Decisão de projeto:** a pasta `js/nucleo/` nunca toca no DOM. Por isso os mesmos arquivos rodam no navegador e nos testes com Node, e a interface só chama funções e desenha o resultado. Os erros do núcleo carregam uma `chave` e `params`; a mensagem padrão é em português e a interface a traduz para o idioma escolhido.

## Conceitos úteis para a CCNA

- **Tamanho do bloco** = 256 − valor da máscara no octeto "interessante". Para `/26` (`...192`): 256 − 192 = 64.
- **Hosts válidos** = 2^(bits de host) − 2 (tira rede e broadcast).
- **Wildcard** = máscara invertida (`0.0.0.63` para `/26`), usada em ACLs e OSPF.
- **VLSM**: aloque sempre do maior setor para o menor para manter os blocos alinhados e sem sobreposição.

## Licença

MIT.

## Contato do desenvolvedor

[![WhatsApp](https://img.shields.io/badge/WhatsApp-25D366?style=flat&logo=whatsapp&logoColor=white)](https://wa.me/5531999791000)
[![LinkedIn](https://img.shields.io/badge/LinkedIn-0A66C2?style=flat&logo=linkedin&logoColor=white)](https://linkedin.com/in/nanndocruz)
[![Gmail](https://img.shields.io/badge/Gmail-EA4335?style=flat&logo=gmail&logoColor=white)](mailto:fernandocruzreis@gmail.com)
[![GitHub](https://img.shields.io/badge/GitHub-181717?style=flat&logo=github&logoColor=white)](https://github.com/Dimueno)

---

© 2026 Fernando Cruz · [GitHub](https://github.com/Dimueno)
