(function(root,factory){const value=factory();if(typeof module==='object'&&module.exports)module.exports=value;else root.HidroLabKnowledge=value;})(typeof globalThis!=='undefined'?globalThis:this,function(){'use strict';return [
  {
    "id": "inicio",
    "category": "Primeiros passos",
    "q": "Como montar meu primeiro circuito?",
    "keywords": "começar inicio iniciante primeiro montar circuito exemplo inserir adicionar componente bancada",
    "a": "1. Escolha Hidráulica, Pneumática ou Elétrica na barra superior.\n2. Insira símbolos pela biblioteca: clique ou arraste até a bancada.\n3. Conecte as portas pelos pontos azuis. Dê duplo clique nos símbolos para configurar.\n4. Use Simular (F5). Para aprender, abra Arquivo → Circuito de exemplo ou, na folha elétrica, Exemplo integrado."
  },
  {
    "id": "conectar",
    "category": "Montagem",
    "q": "Como ligar os componentes?",
    "keywords": "ligar conexão conectar ponto porta fio linha mangueira tubulação cabo ligação",
    "a": "Clique na porta de origem e depois na porta de destino, ou arraste de uma porta a outra. A aproximação magnética ajuda a encaixar. Na folha de fluidos, clique no espaço livre durante uma ligação para definir uma dobra. Clique em uma linha existente para criar uma derivação. Esc cancela. Cruzamento sem junção não é conexão."
  },
  {
    "id": "trajeto",
    "category": "Montagem",
    "q": "Como organizar as linhas e criar junções?",
    "keywords": "trajeto rota dobra junção derivar cruzamento cruzar linha sobreposta organizar arrastar trecho",
    "a": "Arraste um trecho de uma linha de fluido para ajustar seu caminho. Use Criar junção ou clique sobre uma linha durante uma ligação para derivar. No botão direito da linha, use Restaurar trajeto para voltar ao automático. Na elétrica, você pode conectar a um fio ou criar junções clicando no espaço livre durante a ligação."
  },
  {
    "id": "propriedades",
    "category": "Montagem",
    "q": "Como alterar as propriedades de um componente?",
    "keywords": "configurar configuração editar propriedades parâmetro duplo clique duplo toque nome orientação",
    "a": "Pare a simulação, clique duas vezes no símbolo (não na porta) ou selecione e pressione Enter. Cada componente abre seu próprio editor. Bombas, cilindros e válvulas têm parâmetros específicos; componentes comuns podem ter nome e orientação. Na elétrica, use identificação e associação. Alguns símbolos são somente desenho."
  },
  {
    "id": "girar",
    "category": "Montagem",
    "q": "Como girar, copiar ou excluir componentes?",
    "keywords": "girar rodar rotação rotacionar virar posição vertical horizontal copiar duplicar colar excluir apagar selecionar",
    "a": "Selecione o símbolo. Use Girar ou R para 90° horário, Shift+R para 90° anti-horário. O menu de botão direito oferece as duas direções. As portas continuam ligadas e o trajeto é recalculado. Ctrl+C/Ctrl+V/Ctrl+D copiam, colam ou duplicam nas folhas de fluidos. Delete exclui a seleção. Shift+clique seleciona vários símbolos de fluido."
  },
  {
    "id": "tanque",
    "category": "Hidráulica",
    "q": "Como configurar duas sucções e dois retornos?",
    "keywords": "reservatório reservatorio tanque sucção succao retorno duas bombas múltiplas portas saídas entradas multiportas s1 s2 t2",
    "a": "Insira um reservatório hidráulico e dê duplo clique. Em Portas do reservatório, selecione 2 saídas de sucção e 2 entradas de retorno. Use S1 e S2 para as sucções das bombas; T e T2 para os retornos. É possível configurar 0 a 4 sucções e 1 a 4 retornos. Portas não utilizadas podem ficar livres. Todas são do mesmo tanque ideal ventilado, a 0 bar manométrico. Remover uma porta conectada exige confirmação."
  },
  {
    "id": "bomba",
    "category": "Hidráulica",
    "q": "Como configurar a bomba e a válvula de alívio?",
    "keywords": "bomba bombas vazão vazao pressão pressao alivio alívio limite deslocamento fluxo",
    "a": "Dê duplo clique na bomba e ajuste vazão nominal e limite virtual. Conecte S diretamente ao reservatório e P à alimentação do circuito. A válvula de alívio deve ter P ligado à alimentação e T ao tanque; ajuste sua pressão de abertura nas propriedades. A bomba fornece vazão; a pressão depende da resistência ao escoamento. Use apenas valores didáticos, não para dimensionar máquinas."
  },
  {
    "id": "direcional",
    "category": "Hidráulica",
    "q": "Como configurar uma válvula direcional?",
    "keywords": "direcional carretel vias posições 4/3 4/2 5/3 5/2 centro fechado aberto flutuante spool caminhos internos",
    "a": "Dê duplo clique na direcional para abrir o editor. Escolha número de vias, posições e caminhos internos em cada posição. Nas opções de acionamento, defina alavanca, botão, pedal, rolete, solenoide ou piloto, conforme a aplicação. Configure retorno por mola ou retenção, e as identificações de válvula, carretel e bobinas. Aplique e conecte as portas. P é alimentação; A/B são trabalho; T é retorno no hidráulico."
  },
  {
    "id": "acionar",
    "category": "Simulação",
    "q": "Como movimentar o carretel durante a simulação?",
    "keywords": "acionar comando movimentar carretel clicar direcional posição ativa desligar botão alavanca manual",
    "a": "Clique em Simular (F5). Acione diretamente os quadrados ou os acionadores do símbolo da direcional. A posição ativa recebe destaque verde. Pulsadores e pedais retornam ao soltar conforme a configuração. Clique na posição ativa/neutra para desligar comandos locais, respeitando retorno ou retenção. Pilotos, roletes e solenoides vinculadas à elétrica são comandados pelo respectivo circuito, não manualmente."
  },
  {
    "id": "piloto",
    "category": "Hidráulica",
    "q": "Como usar óleo piloto ou piloto pneumático?",
    "keywords": "óleo oleo piloto pilotagem pressão x y linha tracejada pilotar",
    "a": "Na direcional, abra Propriedades e escolha Piloto hidráulico (ou pneumático na folha de ar) no lado desejado. Aparecerá X ou Y. Configure a pressão de acionamento e conecte essa porta a uma linha de comando de pressão. Use Linha de trabalho / piloto para representar o comando tracejado. Na simulação, a pressão da rede aciona o carretel ao atingir o limite definido. Não é um procedimento para máquinas reais."
  },
  {
    "id": "cilindro",
    "category": "Hidráulica",
    "q": "Como configurar um cilindro?",
    "keywords": "cilindro pistão pistao haste curso carga telescópico telescopico simples dupla ação atuador",
    "a": "Dê duplo clique no cilindro para ajustar os parâmetros disponíveis: diâmetro, haste, curso e carga. Em telescópicos, configure diâmetros e cursos de cada estágio e carga de retorno. Conecte A/B conforme o tipo e controle pela direcional. O movimento é aproximado; cargas, estabilidade e segurança de máquinas reais exigem projeto próprio."
  },
  {
    "id": "pneumatica",
    "category": "Pneumática",
    "q": "Como criar um circuito pneumático?",
    "keywords": "pneumatica pneumática ar comprimido fonte ar frl escape silenciador regulador 5/2 5/3",
    "a": "Selecione Pneumática. Insira fonte de ar, direcional e cilindro. Ligue P da fonte à válvula; A/B aos atuadores. Use escape atmosférico e silenciador quando necessário. Ajuste pressão e capacidade da fonte, além dos parâmetros do cilindro. O modelo é didático, com ar compressível aproximado e escapes idealizados."
  },
  {
    "id": "solenoide",
    "category": "Elétrica",
    "q": "Como associar uma bobina à solenoide?",
    "keywords": "solenoide solenóide bobina y1 y2 eletrovalvula eletroválvula eletrohidráulica eletropneumática elétrica eletrica associar vínculo vinculo",
    "a": "Na folha hidráulica ou pneumática, abra as propriedades da direcional e selecione Solenoide elétrico no lado desejado. Defina sua identificação. Na folha Elétrica, insira uma Bobina de solenoide; dê duplo clique e escolha a solenoide correspondente em Associação. Monte um comando com fonte 24 Vcc, contato e bobina ligada entre +24 V e 0 V. Simule e acione o contato. A associação é pelo ID do componente; renomear não rompe o vínculo."
  },
  {
    "id": "rele",
    "category": "Elétrica",
    "q": "Como usar relés, contatos NA e NF?",
    "keywords": "relé rele contato na nf normalmente aberto fechado interruptor pulsador comando elétrico selo selagem",
    "a": "Insira uma fonte 24 Vcc, um interruptor ou pulsador e uma bobina de relé. Ligue o comando de forma que a bobina fique entre +24 V e 0 V quando acionada. Insira contatos de relé NA ou NF e associe cada contato ao relé nas propriedades. NA fecha ao energizar o relé; NF abre. O motor elétrico é lógico ideal, sem cálculo de corrente ou cargas em série."
  },
  {
    "id": "sensor",
    "category": "Elétrica",
    "q": "Como configurar um fim de curso?",
    "keywords": "sensor fim de curso posição detectar avanço retorno cilindro b1 b2",
    "a": "Na folha Elétrica, insira Fim de curso NA ou NF. Dê duplo clique, escolha o cilindro de uma das folhas de fluido e selecione Fim de avanço ou Fim de retorno. Ligue o contato ao circuito de comando. O sensor virtual muda de estado conforme a posição do atuador e pode comandar um relé, lâmpada ou outra solenoide."
  },
  {
    "id": "integrado",
    "category": "Elétrica",
    "q": "Como funciona o exemplo integrado?",
    "keywords": "integrado eletrohidropneumatica eletro-hidropneumática eletro hidropneumática sequência exemplo s1 k1 yh1 yp1 h1 três folhas tecnologias",
    "a": "Na folha Elétrica, clique em Exemplo integrado (substitui as três folhas após confirmação; salve antes). Clique em Simular e acione S1. K1 comanda YH1 e o cilindro hidráulico avança. B1 permite acionar YP1 e o cilindro pneumático avança. B2 acende H1. Você pode alternar entre as três folhas durante a simulação. Ar e óleo permanecem em redes separadas, integradas por comandos e sensores."
  },
  {
    "id": "simular",
    "category": "Simulação",
    "q": "Como iniciar e parar a simulação?",
    "keywords": "simular simulação rodar iniciar parar f5 testar execução editar",
    "a": "Com o circuito conectado, clique em Simular ou pressione F5. A simulação integrada executa as folhas preenchidas simultaneamente. Clique diretamente nas direcionais manuais ou nos interruptores da folha elétrica. Para editar componentes novamente, clique Parar ou use F5. Caso o sistema mostre um erro, corrija a montagem antes de reiniciar."
  },
  {
    "id": "erro",
    "category": "Simulação",
    "q": "Por que meu circuito não está funcionando?",
    "keywords": "erro falha não funciona nao funciona não movimenta travado não simula sem conexão portas abertas curto circuito pressão não move",
    "a": "Confira a mensagem de validação na bancada. Na hidráulica, verifique bomba, reservatório, sucção diretamente ligada ao tanque e as demais portas de trabalho. Na pneumática, confira a fonte de ar. Na elétrica, use uma única fonte 24 Vcc, confira contatos, associações e evite ligar +24 V diretamente ao 0 V. Se o atuador não se move, verifique a posição da direcional, alimentação, pressão, carga e se chegou ao fim de curso. Informe a mensagem exata se persistir."
  },
  {
    "id": "cores",
    "category": "Simulação",
    "q": "O que significam as cores das linhas?",
    "keywords": "cor cores vermelho azul cinza laranja verde pressão fluxo vazão",
    "a": "Nas folhas de fluido, vermelho destaca alimentação/lado pressurizado, azul indica retorno ou baixa pressão (escape na pneumática) e cinza indica linha sem comando de pressão destacado. As cores são indicativas. Na elétrica, laranja indica +24 V e azul 0 V; bobinas energizadas recebem destaque. A posição ativa da direcional é verde."
  },
  {
    "id": "salvar",
    "category": "Arquivos e atalhos",
    "q": "Como salvar e abrir meu circuito?",
    "keywords": "salvar abrir exportar importar baixar json arquivo projeto recuperar guardar backup",
    "a": "Pare a simulação. Use Arquivo → Salvar projeto integrado ou Ctrl+S para baixar um JSON contendo as três folhas. Para reabrir, use Arquivo → Abrir projeto ou Ctrl+O e selecione o arquivo. Circuitos antigos são aceitos; a exportação de folha de fluido V1.0 não é adequada a reservatórios multiportas. Salve antes de abrir exemplos ou fechar a página."
  },
  {
    "id": "atalhos",
    "category": "Arquivos e atalhos",
    "q": "Quais são os atalhos do HidroLab?",
    "keywords": "atalhos teclado zoom enquadrar tela cheia mover desfazer refazer ctrl z ctrl y",
    "a": "F5: simular/parar. R: girar horário; Shift+R: anti-horário. Enter: propriedades. Delete: excluir. Esc: cancelar. Ctrl+S/Ctrl+O: salvar/abrir. Ctrl+Z/Ctrl+Y: desfazer/refazer. Roda do mouse: zoom. Espaço ou botão central: mover bancada. Enquadrar tudo ajusta a vista aos componentes."
  },
  {
    "id": "limites",
    "category": "Sobre",
    "q": "O HidroLab serve para projetos reais?",
    "keywords": "real segurança dimensionamento máquina engenharia precisão limites acidente proteção pressão corrente potência",
    "a": "O HidroLab é um simulador educacional gratuito no navegador. Não substitui projeto de engenharia, normas, procedimentos de segurança ou manuais do fabricante. Hidráulica e pneumática são aproximações; a elétrica é lógica ideal de 24 Vcc, sem corrente, resistência, potência ou cargas em série. Componentes marcados somente desenho não simulam. Não use os resultados para operar máquinas reais."
  },
  {
    "id": "acesso",
    "category": "Sobre",
    "q": "Preciso pagar, instalar ou criar conta?",
    "keywords": "gratuito grátis gratis instalar cadastro conta pagamento acesso celular mobile navegador download",
    "a": "O editor é gratuito e funciona no navegador sem instalação ou cadastro. Você pode abrir a bancada, salvar seu próprio JSON e reabrir depois. A central de ajuda funciona sem API paga; IA local, quando disponível, depende do navegador e do dispositivo."
  }
];});