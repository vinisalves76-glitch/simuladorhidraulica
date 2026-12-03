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
