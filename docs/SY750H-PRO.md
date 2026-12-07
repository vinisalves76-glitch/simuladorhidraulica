# SANY SY750H PRO | Reconstrução hidráulica

A bancada abre **SANY SY750H PRO — Reconstrução parcial** pela biblioteca hidráulica. O arquivo [sy750h-pro-parcial.json](../dist/projects/sy750h-pro-parcial.json) também abre pelo menu Arquivo. Os carretéis, componentes de proteção, cilindros, rotas e portas são objetos da bancada integrados ao formato v14.

## Grupos montados

| Grupo | Conteúdo conferido |
| --- | --- |
| Comando V0 | TRAVEL STRAIGHT QN15, TRAVEL RIGHT QN16, TRAVEL LEFT QN21, SWING QN23, BOOM 1 QN28, BOOM 2 QN29, BUCKET QN34, OPTION QN35, ARM 2 QN43 e ARM 1 QN44. Foram incluídos os vetores do símbolo original, as posições gráficas das portas, as linhas externas selecionadas e as seções auxiliares QN31 e QN47. Entradas P1/P2, trecho de alimentação de translação e saídas Atr, Btr, AtL e BtL. |
| Proteção | QN30, QN36, QN37, QN45 e QN46 com o ajuste anotado de 39 MPa, equivalente a 390 bar. Ligações selecionadas aos pares de retenção RM18, RM23, RM25, RM29 e RM30. As galerias de retorno que passam dos trechos montados terminam em pontos de continuidade. |
| Alimentação e piloto do V0 | QN14, incluindo as portas de pilotagem e as retenções RM10 e RM11 da galeria de alimentação. RN3, RN4 e RN5 com o diâmetro de 0,7 mm transcrito do PDF. Os coeficientes e a densidade de trabalho do equipamento ficam pendentes. |
| Atuadores | C1 com Bc na câmara plena e Ac na câmara de haste. C2/C3 em paralelo, com Ab na câmara plena e Bb na câmara de haste. C4 com Ba1 na câmara plena e Aa na câmara de haste. O detalhe adicional do pistão está desenhado. |
| Continuidade | Os seis pares de referências entre V0 e os atuadores têm arestas próprias no grafo, marcadas com anéis vermelhos nas duas extremidades. Os cruzamentos entre linhas com redes distintas não criam junção. |

Os códigos U, L e G seguidos de número identificam pontos geométricos sem código legível junto ao símbolo no PDF. X e Y identificam os acionamentos no editor. Os circuitos de referência preservam os nomes dos terminais confirmados na folha. A biblioteca permite buscar códigos como QN34 e RM23 e inserir os componentes individualmente.

O script [rebuild-sy750h.py](../tools/rebuild-sy750h.py) recorta diretamente os vetores pretos da folha, sem rasterizar os símbolos, e gera o catálogo e o projeto. Execute a partir da raiz do repositório com PyMuPDF. A moldura usa o formato retangular editável padrão do HidroLab. Os pontos de cruzamento ficam separados topologicamente, com a marca de junção apenas onde há conexão.

## Fontes e conferências

- [Diagrama SY750H PRO, folha 1](../dist/sy750h.pdf), idêntico byte a byte ao PDF fornecido. SHA-256 `e15b70ed419c389e44adcf88745f63c6e4e5161ce5cb2ae01ef3371e1d8856ea`.
- **Treinamento de manutenção SY750H PRO**, seções Bomba hidráulica, Comando de válvulas e Angulação da placa. O treinamento identifica a K3V280, o comando KMX36NA e o controle eletrônico proporcional de fluxo positivo. A documentação consultada descreve os sinais e o funcionamento geral. As curvas completas dos reguladores da versão PRO continuam pendentes.
- **SY750H Service Manual**, edição 03-2017, documento de oficina em inglês. Consultei as páginas 4-23 a 4-24 sobre o conjunto das bombas, 4-58 a 4-59 sobre a circulação em neutro e 4-75 sobre translação reta.
- **SY750H Manual de Serviço — Teste e Ajuste**, edição 03-2017, em português. Consultei as seções de pressão de trabalho/giro/translação e da pilotagem das solenoides. As referências de 2017 auxiliam a interpretação. Os valores e códigos de um equipamento dessa edição dependem de confirmação no conjunto PRO representado no PDF.

## Testes executados

- Geração dos vetores e do projeto a partir da mesma fonte e verificação de sintaxe JavaScript.
- Carregamento e serialização do JSON em JavaScript com DOM simulado. Conferência de 32 componentes, 120 ligações e 88 junções nas duas molduras.
- Verificação de continuidade de C1 para QN34, de C2/C3 para QN28 pelo terminal Bb, e de C4 para QN43/QN44 pelo terminal Ba1. As duas câmaras da lança permaneceram em redes distintas.
- Na primeira prévia da branch, exportei e reabri o arquivo pelo navegador em nuvem. O editor manteve 26 componentes e 87 ligações e exibiu o bloqueio de simulação no comando QN15.
- Na prévia com 32 componentes e 120 ligações, conferi a abertura direta, a inserção do RN3 pela pesquisa da biblioteca, o campo de diâmetro com 0,7 mm, os dois campos sem valores OEM, a restauração da bancada via Desfazer e o bloqueio da simulação no QN15.
- Teste de regressão na mesma prévia, com o exemplo hidráulico da bancada. O comando Simular ativou o motor integrado. O primeiro clique em Parar voltou ao modo de edição.
- No ensaio isolado de orifício fixo com Ø 0,7 mm, densidade de 850 kg/m³ e coeficiente de descarga de 0,65 usados apenas no ensaio, 1 L/min resultou em 18,82 bar de pressão diferencial em ambos os sentidos. A vazão na linha de retorno foi cerca de 0,9998 L/min. O modelo usa a [equação de descarga de um orifício fixo](https://it.mathworks.com/help/pdf_doc/hydro/hydro_ref.pdf#page=1468), com regularização numérica próxima de zero.
- Bloqueio de simulação para o circuito parcial. Em ensaio isolado do solver com a QN36 ajustada a 390 bar, o modelo retornou 390,76 bar e 30,24 L/min no alívio com a fonte de teste nominal de 30 L/min. As flags de simulação foram desativadas no comando de parada. O ensaio é numérico e didático.

## Pendências

- Traçar as galerias restantes do V0, os módulos auxiliares e os pontos de cruzamento ainda ausentes. Há conexões confirmadas no trecho do braço e da lança que terminam em símbolos auxiliares com lógica pendente.
- Transcrever a rede de bombas e seus reguladores, usando as curvas de comando, pressão, deslocamento e limitação de potência da revisão PRO, além dos joysticks e pedais, o PPC e demais elementos piloto, e os conjuntos de giro e translação. Conferir revisões e códigos com o esquema PRO.
- Implementar o deslocamento dos carretéis com os caminhos por posição, incluindo retenção, estrangulamento, pilotagem diferencial e compensação quando presentes. A geometria extraída não é usada como regra de escoamento. O modelo atual das válvulas de alívio e retenção usa o solver didático já existente com pressão diferencial e condutância aproximada.
- Confirmar a função do detalhe acima do pistão de C4 e as dimensões e cargas dos atuadores. As funções da máquina, os movimentos combinados, os controles de prioridade e a confluência aguardam validação das redes completas.

## Folha hidráulica inteira na bancada

A URL com `?projeto=sy750h-pro` abre a folha inteira. O [JSON v14](../dist/projects/sy750h-pro.json) contém 218 símbolos, 1.334 ligações, 1.295 pontos de junção e 26 grupos. As 44 referências de continuidade ligam as terminações homônimas da folha. Seus terminais estão disponíveis no painel de portas dos grupos de alimentação, piloto, trabalho, giro, translação e dreno. A prévia anterior de 32 símbolos permanece no seu próprio JSON.

A montagem inclui GP e GP0 com os reguladores, o tanque CM, os filtros, a união giratória, joysticks, pedais, coletores, V1 e acumulador PPC, V0, AL2/AL3, AL4/AL5 e os cilindros C1–C4. A geometria é traçada dos vetores do PDF. As ligações e os símbolos podem ser selecionados e editados. As legendas, contornos de referência e textos da folha permanecem na posição impressa para comparação.

O [script de montagem](../tools/rebuild-sy750h-sheet.py) lê a [lista de símbolos e regiões](../tools/sy750h-layout.txt), extrai a geometria da folha e grava o circuito, o catálogo e a camada de anotações. Para as ligações laranja, a continuidade foi reconstituída a partir da geometria dos traços com tolerância às lacunas do tracejado. Os pontos incertos de terminais ou de passagens internas continuam sujeitos à revisão hidráulica. As setas de referência duplicadas foram pareadas por nome e posição.

A comparação visual foi feita com uma renderização SVG da folha montada. Os testes de carregamento e serialização conferiram 218 símbolos, 1.334 ligações e a existência dos dois lados de cada aresta. Foi conferido também que as bombas GP1 e GP2 têm portas distintas de descarga, sucção e dreno. Os ensaios de grafo confirmaram o paralelo dos cilindros da lança em ambas as câmaras e a independência entre as duas câmaras, P1/P2, As/Bs e os pares de linhas de cada translação. A simulação integral da máquina continua bloqueada até validar os caminhos internos dos carretéis e o comportamento real dos reguladores, proteções, pilotagem e atuadores.

## Simulação didática da folha validada

O botão **Simular** abre os comandos na própria bancada. O parâmetro `?projeto=sy750h-pro&simular=1` abre a mesma folha já no painel de simulação, em neutro. Os grupos são Caçamba, Lança, Braço, Giro, Esteira esquerda e Esteira direita, com dois comandos por grupo. Os comandos mostram os códigos de pilotagem e destacam os trajetos de alimentação e retorno, os carretéis e o movimento ilustrativo dos cilindros e motores. **Ver atuador** enquadra o componente acionado. **Neutro** ou Esc interrompem o movimento e preservam a posição ilustrativa. **Parar** encerra a simulação e volta à edição.

A derivação em T entre QN52, RM42 e QN53 na translação esquerda foi conectada no grafo a partir da posição no PDF. A folha passou a ter **1.335 ligações**. Os 218 símbolos e as 44 referências de continuidade permanecem. Os movimentos resolvem caminhos pelas ligações da própria folha, com passagens declaradas para o estado selecionado de cada válvula. Uma conexão de trabalho aberta bloqueia o comando correspondente. As arestas de referência propagam a continuidade entre as pontas, sem traçar uma linha nova sobre o desenho.

| Movimento | Comandos | Elementos exibidos |
| --- | --- | --- |
| Caçamba | XBc / XAc | QN34 e C1, com inversão entre Bc e Ac |
| Lança | XAb1 + XAb2 / XBb1 + PbL | QN28/QN29 e C2/C3 em paralelo |
| Braço | XAa1 + XAa2 / XBa1 + XBa2 + PaL | QN43/QN44 e C4, com inversão entre Aa e Ba1 |
| Giro | XAs / XBs | QN23, MM2 e MM3, com inversão entre As e Bs |
| Esteira esquerda | XAtL / XBtL | QN21, QN52 e MM4, pelas vias AtL/BtL |
| Esteira direita | XAtR / XBtR | QN16, QN56 e MM5, pelas vias Atr/Btr |

O modelo executa movimentos isolados, em regime qualitativo. As passagens dos carretéis e módulos auxiliares representam os estados de trabalho selecionados. A animação do curso e do giro é ilustrativa. A dinâmica dos reguladores, pilotagem, freios, regeneração e contingências depende da parametrização OEM. Também ficam pendentes as curvas de vazão, pressão e força e os movimentos combinados.

Verificações em JavaScript com DOM simulado: 12 comandos com alimentação e retorno, subida conjunta C2/C3, fim de curso, neutro mantendo posição, parada, abertura de uma linha de trabalho, curto entre câmaras e igualdade do JSON antes e depois da simulação. O ensaio de regressão do orifício fixo e do alívio da bancada também foi executado.

## Pressão e válvulas de alívio

A folha atual tem 218 símbolos, 1.338 ligações, 1.284 pontos de junção e 44 referências. As correções do PDF ligam a saída de QN33 ao retorno, a entrada de QN37 à via Bc, as duas derivações do par QN53/QN54 e os terminais de QN38 e do filtro F4. A vazão de retorno segue por RM9 e F4 à descarga desenhada dentro do reservatório CM, quando o trecho está completo.

Em **Comando normal**, os pulsos acompanham a vazão ilustrativa e cessam no atuador ao atingir o fim de curso. A pressão sem vazão fica como traço vermelho mais fino. As retenções mapeadas só admitem o sentido indicado no desenho e o elemento móvel é animado nos caminhos com vazão.

Em **Ensaio com bomba**, o comando permanece aplicado com o atuador bloqueado. O diferencial solicitado é limitado pelo menor ajuste nominal das proteções na via, incluindo o alívio principal QN14 de 34,3 MPa. Em **Ensaio de pressão externa**, a pressão é aplicada à via de trabalho selecionada por uma fonte didática externa, com a bomba fora do ensaio. Por exemplo, em **Lança → Subir**, QN33 permanece fechada a 38,9 MPa e abre a 39 MPa. A abertura fica verde no símbolo e o retorno tem pulsos azuis. Os ensaios usam limiares ideais, sem estimativa de vazão em L/min e sem curva de abertura, histerese, perdas ou resposta dos reguladores e do piloto de QN14.

O modelo inclui uma proteção para cada sentido dos cilindros, quatro do giro e quatro de descarga cruzada da translação. Em **Ensaio dos ramais auxiliares**, QN39 recebe pressão por Ao e QN38 por Bo. Cada ramal usa uma fonte externa no terminal desenhado e descarrega a 39 MPa. QN35 permanece em neutro durante esse ensaio.

Na descida da lança, a passagem de retorno por QN31 é exibida com o obturador deslocado. No braço, a passagem interna e o obturador de QN47 são exibidos nos dois sentidos, e QN41 desloca o carretel durante o retorno em recolhimento. QN52 e QN56 mostram a vazão pelas duas vias de trabalho. QN22, QN27 e QN40 recebem destaque quando fazem parte do percurso ativo. Os deslocamentos são ilustrativos e a simulação dos mecanismos internos e da pilotagem proporcional depende de dados de calibração.

## Ordem de acionamento e descarga das bombas

Em neutro, P1 descarrega pelas vias centrais de QN21, QN28, QN34 e QN43 até QN49. P2 passa pelas de QN16, QN23, QN29, QN35 e QN44 até QN50. Ambas chegam ao retorno comum. Após o deslocamento das direcionais, o percurso em descarga continua onde as passagens centrais seguem abertas.

No comando normal, o traço laranja avança da dosadora do joystick ou pedal até as portas de pilotagem, com continuidade entre as referências do desenho. Após a pilotagem, o carretel se desloca. A alimentação avança pelas conexões em ordem, abre as retenções mapeadas no sentido de operação e chega ao atuador. O retorno avança junto com o início do curso. O painel de pressão continua disponível para ensaios independentes. A velocidade ajusta todas as etapas.

Os caminhos de pilotagem foram medidos na folha original e usam suas referências nomeadas. A sequência ilustra a confluência de subida habilitada via Pv2/YV3. As durações são didáticas e a pilotagem é exibida como pressurização, sem estimativa de resposta hidráulica, eletrônica ou mecânica. As pressões reais de abertura das retenções, as curvas dos reguladores e as transições proporcionais continuam pendentes de calibração.
