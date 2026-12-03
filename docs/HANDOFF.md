# Continuidade — HidroLab

## 03/12/2026 — V0.15
A página principal foi preparada com a versão HTML independente aprovada para publicação nesta conversa. O blob de `dist/index.html` foi comparado com o arquivo original pelo SHA Git `2520a0cb244413c9c37227535a2cafc9f398137c`, coincidindo exatamente. Nenhuma alteração funcional no arquivo da V0.15 nesta transferência.

A versão anterior foi preservada em `dist/legado.html`, mantendo seus arquivos JS/CSS e esquema PDF/PNG no mesmo diretório. A configuração estática `vercel.json` permanece igual.

## Verificações e limites
A igualdade de conteúdo foi verificada; a validação de implantação deve ser registrada conforme resultado do deployment. O motor de cálculo é didático e não validado para dimensionamento ou para a topologia real SY750H. A simulação de componentes avançados é parcial e não há rede elétrica completa. A versão anterior mantém o leitor local de PDF, sem mapeamento automático.

## Próximo passo
Validar no endereço hospedado ambos os modos, tela cheia, histórico de edição e montagem de circuitos; evoluir o motor de simulação por componente.

## V0.16 — Biblioteca de atuadores
Foram acrescentados seis tipos hidráulicos (retorno por carga, haste passante, tandem, telescópicos 2/3/4 estágios), dos quais haste passante e tandem também são pneumáticos. Propriedades editáveis e modelo sequencial de área/curso por estágio. Os testes automatizados executaram o JavaScript com DOM simulado: inicialização, biblioteca, áreas e cursos, avanço/recuo/neutro hidráulicos, avanço/recuo pneumáticos e transição sequencial dos estágios. Não houve teste visual em navegador real nesta revisão. Motor didático; retorno por carga e resistência viscosa aproximados; não modela geometria do basculante, estabilidade ou segurança da máquina. Preview antes de alterar main.

## V0.19 — Acionamentos de direcionais
Nova preview baseada na V0.16 de produção, sem biblioteca SKT90S nem modelo misto experimental V0.18 (preservados em sua branch). Biblioteca de componentes e recursos de edição preservados. Solenoides Y1/Y2 independentes, liga/desliga no símbolo e nos comandos, destaque da bobina energizada; pilotos X/Y com limiares individuais de pressão e histerese de 5%, portas conectáveis. Retorno por mola central ou posição de repouso selecionável em 2 posições; retenção de posição; conflito simultâneo leva ao repouso idealizado. Simulação elétrica apenas local, não rede elétrica. Testes JS com DOM simulado: duplo solenoide hidráulico, 2 posições/mola/memória, pressão X/Y por direcionais 3/2, solenoides pneumáticos, pilotos pneumáticos e clique identificado na bobina. Sem teste visual real nesta entrega. Main não alterada.

## V0.20 — Identificação de direcionais e acionamentos
Base V0.19. Propriedades: valveTag, spoolTag, valveName, coilTagL, coilTagR; códigos únicos por bancada (inclusive reservados quando bobina inativa), defaults automáticos, texto escapado no SVG, nomes exibidos na montagem e nos comandos de simulação. JSON mantém metadados e ID do componente; electricalRegistry() oferece chave interna medium:id:side estável durante renomeação. Não é ainda uma rede elétrica. Testes JS com DOM simulado: configuração e salvamento de tags, rejeição de duplicidade sem distinguir maiúsculas, undo/redo, serialização snapshot, chave estável, escape de texto, inserção com colisão de default, alternância entre bancadas, avanço e retorno das bobinas nomeadas. Sem validação visual em navegador real. Sem alteração da main.

## V1.0 — Redesign CAD (preview)
Base exata main V0.20. UI inspirada na organização do FluidSIM, sem assets externos: menus Arquivo/Editar/Inserir/Simulação/Exibir/Ajuda, barra compacta, biblioteca em categorias recolhíveis, espaço de desenho em altura total, status e coordenadas, alternância de tecnologia, menu contextual, configurações da direcional em 3 abas. Mantém comandos originais, motor e JSON. Adiciona Ctrl+A/Shift+clique, seleção múltipla, movimentação em grupo, cópia/colagem com junções internas e novos IDs/tags, duplicação, alinhamento, exclusão em grupo e prévia/gesto de ligação. Clipboard separado por tecnologia, não contém conexões externas. Testes em JS com DOM simulado: sintaxe, IDs HTML únicos, copiar rede com junção, colar/tags, alinhar, excluir/restaurar, abas, hidráulica avanço/recuo, pneumática e troca de bancada. Sem validação visual real, eventos de ponteiro/menu/layout e tela cheia requerem conferência interativa. Rede elétrica não adicionada. Main não alterada.

## SEO público — V1.0
Mantém editor na raiz e motor idêntico, exceto título do navegador. Metadados, canonical para domínio oficial, WebApplication JSON-LD, favicon, página pública /sobre.html com guia, robots.txt e sitemap.xml. Não há coleta de dados, domínio pago ou token de verificação inventado. Search Console depende de propriedade verificada pelo Google; sitemap deve ser enviado manualmente após verificação. A indexação e ranking não são garantidos. Preview protegida; domínio oficial canônico. Teste sintático do JS e comparação com V1.0 realizados; conferência HTTP anônima e visual pendentes.
