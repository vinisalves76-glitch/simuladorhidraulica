# HidroLab — V0.16

Simulador didático independente de hidráulica e pneumática, em HTML/CSS/JavaScript. A entrada é `dist/index.html`.

## Recursos
Montagem livre, biblioteca de componentes, válvulas configuráveis, acionamentos, linhas editáveis e piloto, junções, propriedades, simulação, projetos JSON, zoom, bancada infinita, Delete, Ctrl+Z/Ctrl+Y e tela cheia com biblioteca lateral.

## Versão anterior
`dist/legado.html` mantém o protótipo original, incluindo leitura local de PDF e esquema SY750H. O circuito genérico não representa uma topologia validada da máquina. PDFs e PNG existentes permanecem no repositório e na saída pública.

## Publicação
Vercel vinculada a `vinisalves76-glitch/simuladorhidraulica`, preset Other, raiz do repositório, saída `dist`, sem instalação/build ou variáveis de ambiente. Executar localmente: `python3 -m http.server 8080 --directory dist`.

## Limitações
Motor didático aproximado, não adequado a dimensionamento de circuitos reais. Componentes avançados e combinações não validados integralmente. Não há backend nem rede elétrica completa. Consulte `docs/HANDOFF.md`.

## V0.16 — Atuadores
Hidráulica: nove tipos, incluindo simples ação por carga, haste passante, tandem e telescópicos de 2/3/4 estágios. Pneumática: cinco tipos, incluindo haste passante e tandem. Propriedades individuais; telescópicos de simples ação com diâmetro e curso por estágio. Modelo idealizado, sem cálculo de estabilidade, geometria do basculamento ou proteção contra queda.

## V1.0 — Estúdio de circuitos (preview)
Interface compacta inspirada no fluxo de trabalho do FluidSIM: menus, barra de ícones, biblioteca recolhível com categorias, propriedades em abas, menu contextual e atalhos CAD. Seleção múltipla, movimentação em grupo, cópia de componentes e redes internas com junções, colagem com identificadores novos, alinhamento, exclusão em grupo e prévia de conexão. Motor e formato de projeto V0.20 preservados. Não é um clone nem simulador de engenharia validado.

## V1.1 — Estúdio integrado (preview)
Três folhas (hidráulica, pneumática e elétrica) no mesmo projeto, simulação simultânea e associação de bobinas e fins de curso por ID estável. Comando ideal em 24 Vcc: fonte, interruptores/pulsadores NA/NF, relés/contatos NA/NF, bobinas, lâmpadas e fins de curso. Exemplo integrado sequencial. JSON v14 integrado; abre e exporta folhas legadas v13. Conexões com aproximação magnética, dobras manuais e roteamento ortogonal; identificações em camada superior sem rotação. Limites: cargas ideais entre os dois trilhos, sem cálculo elétrico analógico, sem mistura direta ar/óleo, sem dimensionamento de segurança. Preview, não publicada.

## V1.1.4 — Ajuda (preview)
Central em `dist/help.js`, `dist/help.css`, `dist/help-knowledge.js`; funciona sem backend por consulta ao guia. IA local opcional via APIs do navegador; adaptador `api/help.js` privado e desativado por padrão, somente preview. Consulte HANDOFF para condições antes de ativar IA em nuvem. Não há dependências novas.

## V1.3-beta — Reconstrução (preview)
Base V1.1.5. Ambiente unificado, blocos de componentes reais do editor, fundo local de imagem e comando pneumático virtual de direcional hidráulica. Símbolos e desenho do basculamento de referência ainda não validados e bloqueados para simulação. Leia HANDOFF antes de evoluir. Sem dependências novas.

## Desktop Windows 1.3.7 (em validação)
Electron + NSIS x64 por usuário, arquivos locais da mesma dist de produção. Workflow Windows testa carregamento empacotado e guia offline, gera EXE, SHA256 e latest.yml para GitHub Releases. AutoUpdater verifica a abertura e a cada 6h, baixa atualização estável, notifica, instala ao fechar (sem reiniciar simulação ativa); recusa downgrade. Sem assinatura Authenticode, atualização real entre versões ainda precisa teste, versão web não alterada. Não inserir link público antes de verificar a existência do EXE. Sem IA remota offline.
