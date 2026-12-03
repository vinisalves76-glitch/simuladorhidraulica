# HidroLab — V0.15

Simulador didático independente de hidráulica e pneumática, em HTML/CSS/JavaScript. A entrada é `dist/index.html`.

## Recursos
Montagem livre, biblioteca de componentes, válvulas configuráveis, acionamentos, linhas editáveis e piloto, junções, propriedades, simulação, projetos JSON, zoom, bancada infinita, Delete, Ctrl+Z/Ctrl+Y e tela cheia com biblioteca lateral.

## Versão anterior
`dist/legado.html` mantém o protótipo original, incluindo leitura local de PDF e esquema SY750H. O circuito genérico não representa uma topologia validada da máquina. PDFs e PNG existentes permanecem no repositório e na saída pública.

## Publicação
Vercel vinculada a `vinisalves76-glitch/simuladorhidraulica`, preset Other, raiz do repositório, saída `dist`, sem instalação/build ou variáveis de ambiente. Executar localmente: `python3 -m http.server 8080 --directory dist`.

## Limitações
Motor didático aproximado, não adequado a dimensionamento de circuitos reais. Componentes avançados e combinações não validados integralmente. Não há backend nem rede elétrica completa. Consulte `docs/HANDOFF.md`.
