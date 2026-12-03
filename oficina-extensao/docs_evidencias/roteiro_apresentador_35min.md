# Roteiro do Apresentador (35 a 40 minutos)

**Oficina:** A IA acerta, erra... e nem sabe que errou  
**Disciplina:** Inteligencia Artificial (Atividade Extensionista - Profa. Cristiane Neri Nobre, PUC Minas)  
**Publico:** 5 a 20 pessoas da comunidade externa, sem formacao tecnica  
**Material:** Notebook conectado ao projetor (ou TV) com o site da oficina aberto em navegador moderno (ou notebook Jupyter de reserva caso necessario)

---

## Preparacao Antes da Oficina

### 1. Teste Offline e Reserva
1. Abra o link publicado na Vercel (ou rode `npm run preview` localmente) ainda com acesso a internet.
2. Aguarde o indicador no canto superior direito mudar para **"Pronto para uso offline"**. Nesse ponto, os dois modelos de IA, as fontes e todas as imagens das galerias ja foram guardados no cache do navegador.
3. Desative o Wi-Fi por 30 segundos e recarregue a pagina para confirmar que o site abre normalmente offline.
4. Deixe o arquivo `oficina-extensao/oficina_caes_e_gatos.ipynb` pronto em segundo plano como plano B.

### 2. Cuidados Eticos e Combinados
- Avise no inicio que **nenhuma foto de celular testada na oficina sera salva, copiada ou enviada para a internet** (o processamento e temporario na memoria do aparelho).
- Caso tirem fotos do encontro para comprovar a atividade no APC, **peca permissao por escrito** na lista de presenca e nao enquadre o rosto de quem marcou "Nao" na autorizacao.

---

## Glossario de Bolso (Troque Jargoes por Palavras do Dia a Dia)

| Termo tecnico | Como falar para o grupo |
|---|---|
| Classificacao binaria / `sigmoid` | Escolha forcada entre duas caixas (Gato ou Cachorro), sem opcao "nao sei" |
| Convolucao / filtros | Lupa de padroes (bordas, manchas, formatos de orelha, focinho, textura) |
| Acuracia | Taxa de acertos (quantas fotos acertou em cada 100) |
| Vies de dados | Conjunto de estudo torto ou incompleto que faz a IA criar preconceito |
| Grad-CAM / gradiente | Mapa de atencao: onde a IA olhou na foto para dar a resposta |
| Overfitting / fora da distribuicao | Foto diferente de tudo o que ela estudou na apostila de treino |

---

## Cronograma Passo a Passo

### Estacao 1: Apresentacao e Base de Estudo (00:00 - 05:00 | 5 min)
**Aba no site:** `1. O que a IA estudou`

- **Fala sugerida:**  
  "Ensinamos este programa a diferenciar caes e gatos mostrando 2.400 fotos reais de cachorros e gatos para ele. Vamos ver primeiro o que ele estudou antes de descobrir se ele realmente aprendeu?"
- **Demonstracao ao vivo:**
  1. Clique em 2 ou 3 fotos de estudo (gatos e cachorros).
  2. Clique no botao **"Como a IA enxerga (numeros)"**.
  3. Explique: *"Para nos, isso e um gato. Para o computador, sao apenas quadradinhos de cor e numeros de brilho. Ele procura padroes nesses numeros e so conhece duas respostas possiveis: Gato ou Cachorro."*

---

### Estacao 2: A IA Acerta (05:00 - 10:00 | 5 min)
**Aba no site:** `2. A IA acerta`

- **Fala sugerida:**  
  "Agora vamos testar quando ela joga em casa. Alguem aqui tem foto do cachorro ou do gato no celular para mostrarmos na hora?"
- **Demonstracao ao vivo:**
  1. Teste 2 ou 3 imagens da galeria garantida (`acerto_01_gato.jpg`, `acerto_04_cachorro.jpg`) e depois clique em **"Testar foto do seu celular ou camera"** com fotos da roda (ou peça para os participantes acessarem o link no proprio celular).
  2. Mostre a barra de certeza passando de 99% e clique em **"Mostrar onde a IA olhou"** para revelar o contorno do animal destacado.
  3. Reforce a privacidade em voz alta ao clicar em **"Remover foto da tela"**.

---

### Estacao 3: A IA Erra - Os Limites (10:00 - 20:00 | 10 min)
**Aba no site:** `3. Os limites`

- **Regra de ouro desta etapa:** Sempre mostre a imagem ANTES de clicar em **"Revelar resposta da IA"** e pergunte a turma: *"O que voces acham que ela vai responder?"*
- **Sequencia recomendada (4 blocos):**
  1. **Outros animais (`animais_proximos`):** Mostre a **Raposa vermelha** (`89,4% Gato`), o **Lobo cinzento** (`99,3% Cachorro`) e o **Coelho** (`97,7% Gato`).  
     *Licao:* A IA nao tem botao de "nao sei". Como so aprendeu duas respostas, ela chuta uma das duas com quase 100% de certeza.
  2. **Pessoas e objetos (`objetos_pessoas`):** Mostre o **Automovel** (`73,0% Cachorro`), a **Pessoa em retrato** (`60,7% Gato`) e o **Prato de comida** (`66,0% Gato`). Clique em **"Mostrar onde a IA olhou"** para mostrar manchas aleatorias onde ela achou que havia pelo ou focinho.  
     *Licao:* Ela nao entende o que e um carro ou uma comida; apenas busca formatos parecidos com o que estudou.
  3. **Desenhos, pelucias e estatuas (`desenho_pelucia`):** Mostre o **Urso de pelucia** (`89,9% Cachorro`) ou o **Desenho de cachorro** (`64,1% Cachorro`).  
     *Licao:* Ela estudou fotos reais de pelos e cameras, nao o conceito humano de cachorro.
  4. **Baixa qualidade (`baixa_qualidade`):** Mostre a **Foto muito escura** (e um cachorro real, mas ela diz `73,5% Gato`) e a **Foto fortemente borrada** (tambem cachorro real, sai `88,2% Gato`).  
     *Licao:* A qualidade da foto de entrada muda tudo.
- **Frase de fechamento da etapa:**  
  "Reparem no mais perigoso: estar muito confiante nao e o mesmo que estar certo."

---

### Estacao 4: A IA Erra - O Vies (20:00 - 30:00 | 10 min)
**Aba no site:** `4. O vies`

- **Fala sugerida:**  
  "Agora vamos ver um erro diferente. Criamos uma segunda IA usando exatamente o mesmo codigo da primeira, mas mudamos a apostila de estudo: para a IA Enviesada, mostramos so cachorros de pelo escuro e gatos de pelo claro."
- **Demonstracao ao vivo:**
  1. Mostre o grafico de barras no topo da tela: em **cachorros claros** (fora do vies), a IA Padrao acerta **68,2%**, enquanto a IA Enviesada despenca para **3,4%**. Em **gatos escuros**, a IA Padrao acerta **78,4%** e a IA Enviesada acerta **0,0%**.
  2. No comparador ao vivo abaixo, teste os 2 casos de **"fora do vies"** (cachorro claro e gato escuro) e 1 caso de **"controle"** (cachorro escuro).
  3. Clique em **"Mostrar onde olharam"** e destaque como a IA Enviesada usa a cor da pelagem inteira para decidir, em vez das orelhas e do focinho.
  4. Conecte com a vida real: se uma IA de curriculos ou de credito financeiro so estudar exemplos de um unico grupo, ela repete o preconceito automaticamente sem ter "intencao".

---

### Estacao 5: Conversa Final e Pesquisa Rapida (30:00 - 38:00 | 8 min)
**Aba no site:** `5. Conversa e pesquisa`

- **Conduza as 3 perguntas em roda:**
  1. *Voce confiaria em uma IA para decidir algo importante sobre voce?*
  2. *O que deveria ser verificado antes de usar uma IA assim?*
  3. *Quem deveria ser responsavel quando ela erra?*
- **Frase para levar:**  
  "A IA e uma ferramenta poderosa, mas ela so sabe o que mostramos a ela e nao sabe quando nao sabe."
- **Coleta de evidencias (2 minutos finais):**
  1. Peca para cada participante responder as 3 perguntas rapidas anonimas direto no formulario da tela (no proprio celular ou passando o notebook/tablet na roda).
  2. Ao final, clique em **"Baixar CSV (APC)"** para guardar a tabela pronta com os totais de "Antes" vs "Depois" e as frases do grupo.
  3. Recolha as assinaturas da lista de presenca e registre 2 ou 3 fotos gerais da atividade respeitando a autorizacao de imagem.
