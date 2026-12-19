[![Português](https://img.shields.io/badge/Leia_em-Português_(BR)-009C3B?style=flat)](README.md)

# IPv4 Subnet Calculator

A web tool for **studying IPv4 addressing** (CCNA foundations): it calculates subnets, shows the binary view, splits networks, builds VLSM plans and has a practice mode with answer checking and step-by-step explanations.

Plain HTML, CSS and JavaScript, **no backend and no dependencies**. It runs straight in the browser and can be published on GitHub Pages.

🔗 **Live demo:** <https://dimueno.github.io/calculadora-subrede/>

![Subnet calculation](docs/prints/calcular.png)

## Table of contents

- [Features](#features)
- [Screenshots](#screenshots)
- [How to use](#how-to-use)
- [Running the tests](#running-the-tests)
- [Languages](#languages)
- [Project structure](#project-structure)
- [Handy CCNA concepts](#handy-ccna-concepts)
- [Developer contact](#developer-contact)

## Features

| Tab | What it does |
|---|---|
| **Calculate** | Takes an IP with a mask in CIDR (`192.168.10.50/26`) or dotted decimal (`192.168.10.50 255.255.255.192`). Shows network address, broadcast, first and last usable host, number of hosts, mask (decimal and CIDR), wildcard, address class and whether it is private or public. |
| **Binary view** | On the same tab: IP, mask, network and broadcast in binary, with the **network part** and the **host part** in different colors. |
| **Split network** | Enter a network and how many subnets you want; lists all of them with network, host range and broadcast. If the number is not a power of 2, it tells you how many were actually generated. |
| **VLSM** | Enter a network and the departments with their number of hosts (e.g. Sales 50, HR 20, IT 10). Allocates from largest to smallest, showing the mask, range and spare addresses of each one. |
| **Practice** | Draws a random IP with a mask; you answer network, broadcast and hosts. The app checks your answers and explains the solution step by step. |

Also included: **8 languages** (selector in the header with flag and country code), **fixed header and footer**, **light/dark mode** (header button; remembers your choice and follows the system on the first visit), a **back-to-top** button on long pages and the developer's contact details in the footer.

Special cases handled: `/31` (point-to-point, RFC 3021), `/32` (single host), `/0`, non-contiguous masks (`255.0.255.0`), IPs with leading zeros, and networks too small for splitting or VLSM. Errors are shown with clear messages in the selected language.

## Screenshots

| Split network | VLSM |
|---|---|
| ![Split network](docs/prints/dividir.png) | ![VLSM](docs/prints/vlsm.png) |

| Practice mode | Tablet (English) | Phone (Japanese) |
|---|---|---|
| ![Practice mode](docs/prints/treino.png) | ![Tablet layout](docs/prints/tablet.png) | ![Phone layout](docs/prints/celular.png) |

> The screenshots of the Portuguese tabs show the default language; the tablet and phone captures show the language selector in action.

## How to use

ES modules (`import`) do not work when you open `index.html` by double-clicking it (`file://`). Use the bundled local server (requires [Node.js](https://nodejs.org) 18 or newer):

```bash
git clone https://github.com/Dimueno/calculadora-subrede.git
cd calculadora-subrede
npm start
```

Open <http://localhost:8080>. Any other static server works too (for example `python -m http.server`).

**Day to day:**

1. On the **Calculate** tab, type `192.168.10.50/26` (or `192.168.10.50 255.255.255.192`) and click **Calculate**. The example buttons fill in the field for you.
2. On the **Split network** tab, enter the network (`192.168.10.0/24`) and how many subnets you want.
3. On the **VLSM** tab, enter the network and add the departments with the number of hosts each one needs.
4. On the **Practice** tab, work out the network, broadcast and hosts for the question and click **Check answers** to see the step-by-step solution.

### Publishing on GitHub Pages

1. Push the project to a GitHub repository.
2. Under **Settings → Pages**, choose the `main` branch and the `/ (root)` folder.
3. The site will be available at `https://<your-user>.github.io/calculadora-subrede/`.

## Running the tests

No installation needed (only Node.js):

```bash
npm test
```

Or directly: `node testes/executar.js`. The runner executes every `*.teste.js` file in the `testes/` folder and exits with a non-zero code if anything fails (handy for CI).

The tests cover IP and mask validation, conversions, subnet calculation (including `/0`, `/31` and `/32`), splitting, VLSM, the practice-mode answer checking and the consistency of the translations.

## Languages

The button next to the dark-mode toggle shows the flag and country code (for example, the US flag / US) and opens the list: **Português (BR)**, **English (US)**, **Español (ES)**, **Français (FR)**, **Deutsch (DE)**, **日本語 (JP)**, **中文 (CN)** and **हिन्दी (IN)**.

- Everything is translated: the interface, error messages, address types and the practice-mode step-by-step explanation.
- On the first visit it uses the browser language (default: Portuguese); afterwards it remembers your choice.
- Changing the language instantly redraws any results on screen.
- To **add a language**: copy `js/i18n/idiomas/en.js`, translate the values, register it in `js/i18n/i18n.js` (the `IDIOMAS` list) and add its flag in `js/i18n/bandeiras.js`. The `testes/i18n.teste.js` test makes sure no key or `{x}` placeholder is missing.

## Project structure

```
calculadora-subrede/
├── index.html
├── servidor.js              # local static server (npm start)
├── css/                     # base, layout and components
├── js/
│   ├── nucleo/              # pure calculations, no DOM
│   │   ├── ip.js            # IP validation, IP <-> number, binary
│   │   ├── mascara.js       # CIDR <-> decimal, wildcard, validation
│   │   ├── subrede.js       # network, broadcast, hosts, class, type
│   │   ├── divisao.js       # split into N subnets
│   │   ├── vlsm.js          # VLSM allocation
│   │   ├── treino.js        # question draw, checking and explanation
│   │   └── erros.js         # errors carrying a translatable key
│   ├── i18n/                # languages (en, pt-BR, es, fr, de, ja, zh, hi) and flags
│   ├── interface/           # everything that touches the DOM
│   └── principal.js         # entry point
├── testes/                  # unit tests (Node, no dependencies)
└── docs/prints/             # screenshots
```

Folder and file names are in Portuguese (the project's source language); the user interface is available in all eight languages.

**Design decision:** the `js/nucleo/` folder never touches the DOM. The same files therefore run in the browser and in the Node tests, and the interface only calls functions and draws the result. Core errors carry a `chave` (key) and `params`; the default message is in Portuguese and the interface translates it into the selected language.

## Handy CCNA concepts

- **Block size** = 256 − the mask value in the "interesting" octet. For `/26` (`...192`): 256 − 192 = 64.
- **Usable hosts** = 2^(host bits) − 2 (minus the network and broadcast addresses).
- **Wildcard** = inverted mask (`0.0.0.63` for `/26`), used in ACLs and OSPF.
- **VLSM**: always allocate from the largest department to the smallest to keep blocks aligned and non-overlapping.

## License

MIT.

## Developer contact

[![WhatsApp](https://img.shields.io/badge/WhatsApp-25D366?style=flat&logo=whatsapp&logoColor=white)](https://wa.me/5531999791000)
[![LinkedIn](https://img.shields.io/badge/LinkedIn-0A66C2?style=flat&logo=linkedin&logoColor=white)](https://linkedin.com/in/nanndocruz)
[![Gmail](https://img.shields.io/badge/Gmail-EA4335?style=flat&logo=gmail&logoColor=white)](mailto:fernandocruzreis@gmail.com)
[![GitHub](https://img.shields.io/badge/GitHub-181717?style=flat&logo=github&logoColor=white)](https://github.com/Dimueno)

---

© 2026 Fernando Cruz · [GitHub](https://github.com/Dimueno)
