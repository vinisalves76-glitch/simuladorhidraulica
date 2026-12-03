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

## V0.17 — Biblioteca SKT90S (prévia)
Quatro projetos editáveis de referência fotográfica parcial: elevação, direção, freios e suspensão. Conexões não confirmadas omitidas; blocos internos representados como referência, sem parâmetros reais. A simulação é bloqueada nos projetos de referência. Um quinto circuito genérico de elevação, claramente separado, usa o motor didático da V0.16. Testes JS com DOM simulado: carregamento de cinco projetos, portas, tipos, bloqueio nos quatro desenhos e movimento de avanço/recuo no exemplo genérico. Sem validação visual real. As fotos não foram publicadas. Sem integração óleo/ar ou homologação técnica.

## V0.18 — Elevação com símbolos configurados e comando misto
Referência: substituídos blocos 19/20/22 por direcionais nativas 4/3, 3/2 e 3/3; telescópico nativo e fonte de ar ideal; grupo 22 com seletora, símbolo de pressão provisório e orifício. Portas originais indicadas. Direção usa bomba variável, filtro e acumuladores nativos, sem validar internos. Modelo misto didático separado: propagação ideal de sinal pneumático, sem dinâmica/consumo; válvula 19 comanda 22 por a/b, 20 limita elevação a 98% do curso virtual. Parâmetros e posições são hipóteses didáticas, não OEM; piloto hidráulico auxiliar e internos não confirmados, referência bloqueada. Testes JS com DOM simulado: seis projetos carregados, portas/tipos válidos, bloqueios de referência, avanço/neutro/recuo e limite no modelo misto, rejeição de ligação ar/óleo. Sem teste visual em navegador real. Não alterada main.
