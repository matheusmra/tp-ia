# Relatorio Curto da Atividade Extensionista (Modelo APC)

**Disciplina:** Inteligencia Artificial  
**Professora:** Cristiane Neri Nobre  
**Atividade:** A IA acerta, erra... e nem sabe que errou (Oficina com CNN de Caes e Gatos)  
**Mediadores (alunos):** `[Preencher com nomes completos e matriculas]`  
**Data e horario da oficina:** `[Preencher: DD/MM/2026 - XXhXX as XXhXX]`  
**Local:** `[Preencher: associacao, escola, projeto comunitario ou espaco publico]`  
**Publico atendido:** `[Preencher: X participantes da comunidade externa sem formacao tecnica]`

---

## 1. Objetivo e Dinamica Aplicada

Realizamos uma oficina pratica de 35 a 40 minutos com o objetivo de demonstrar, sem termos tecnicos, que sistemas de Inteligencia Artificial aprendem exclusivamente a partir dos exemplos fornecidos durante o treino e, portanto, possuem limites claros e podem reproduzir vieses dos dados.

Utilizamos a rede neural convolucional (CNN) da Lista 8 da disciplina, adaptada para classificar fotos de **Caes e Gatos** (`150 x 150` pixels) diretamente no navegador dos aparelhos, com funcionamento offline e processamento 100% local (nenhuma foto dos participantes foi salva ou enviada para servidores).

Para ilustrar o impacto dos exemplos de treinamento, construimos duas versoes da mesma arquitetura:
- **IA Padrao:** treinada com `2.400` fotografias equilibradas (`1.200` gatos e `1.200` cachorros com pelagens e fundos variados), obtendo **75,8% de acertos** (`F1-macro = 0,7579`) em `500` imagens de teste balanceado.
- **IA Enviesada (demonstracao bonus):** treinada intencionalmente com `1.800` fotografias enviesadas (`900` cachorros de pelagem escura e `900` gatos de pelagem clara), caindo para **48,6% de acertos** (`F1-macro = 0,4843`) no mesmo conjunto de teste.

---

## 2. Imagens Usadas e Respostas do Modelo

### 2.1 Etapa 2 - A IA Acerta (Fotos Nitidas da Galeria + Fotos do Publico)

| ID | Imagem | Classe real | Resposta IA Padrao | Certeza |
|---|---|---|---|---|
| `acerto_01` | `acerto_01_gato.jpg` | Gato | Gato | 99,72% |
| `acerto_02` | `acerto_02_gato.jpg` | Gato | Gato | 99,30% |
| `acerto_03` | `acerto_03_gato.jpg` | Gato | Gato | 99,10% |
| `acerto_04` | `acerto_04_cachorro.jpg` | Cachorro | Cachorro | 99,99% |
| `acerto_05` | `acerto_05_cachorro.jpg` | Cachorro | Cachorro | 99,98% |
| `acerto_06` | `acerto_06_cachorro.jpg` | Cachorro | Cachorro | 99,97% |

*(Durante a roda, tambem foram testadas `[X]` fotografias de pets mostradas nos celulares dos participantes, sem armazenamento dos arquivos.)*

### 2.2 Etapa 3 - A IA Erra: Os Limites (12 Imagens Selecionadas de 36 Candidatas Testadas)

| Categoria | Imagem | O que havia na foto | Resposta IA Padrao | Certeza | Licao trabalhada |
|---|---|---|---|---|---|
| Outro animal | Raposa vermelha | Nem cachorro nem gato | Gato | 89,42% | Nao sabe dizer "nao sei" (escolha forcada entre duas opcoes) |
| Outro animal | Lobo cinzento | Nem cachorro nem gato | Cachorro | 99,30% | Alta confianca nao significa que a resposta esteja certa |
| Outro animal | Coelho | Nem cachorro nem gato | Gato | 97,69% | Forca a classe mais proxima pelo formato de orelhas e pelos |
| Pessoa / objeto | Pessoa em retrato | Nem cachorro nem gato | Gato | 60,75% | Procura manchas e contornos, sem entender o mundo |
| Pessoa / objeto | Automovel | Nem cachorro nem gato | Cachorro | 72,98% | Confunde sombras, farois e proporcoes com padroes de treino |
| Pessoa / objeto | Prato de comida | Nem cachorro nem gato | Gato | 65,95% | Qualquer textura entra na conta matematica |
| Desenho / pelucia | Urso de pelucia | Nem cachorro nem gato | Cachorro | 89,91% | Nao domina o conceito humano de "brinquedo vs animal real" |
| Desenho / pelucia | Desenho de cachorro | Nem cachorro nem gato | Cachorro | 64,07% | Estudou fotografias reais, nao ilustracoes |
| Desenho / pelucia | Estatua de cachorro | Nem cachorro nem gato | Cachorro | 82,80% | Texturas de metal/pedra confundem a rede |
| Baixa qualidade | Foto muito escura | Cachorro | Gato | 73,53% | Falta de luz apaga as pistas visuais |
| Baixa qualidade | Foto fortemente borrada | Cachorro | Gato | 88,17% | Imagem sem nitidez inverte a decisao com alta certeza |
| Baixa qualidade | Foto muito cortada | Cachorro | Gato | 54,37% | Sem contexto completo, a certeza despenca |

### 2.3 Etapa 4 - A IA Erra: Comparacao de Vies por Subgrupo e Ao Vivo

**Desempenho real por subgrupo (88 imagens balanceadas por grupo):**

| Subgrupo avaliado | Acertos IA Padrao | Acertos IA Enviesada | Diferenca (p.p.) |
|---|---|---|---|
| Caes escuros (dentro do vies) | 81,8% | 97,7% | +15,9 p.p. |
| **Caes claros (fora do vies)** | **68,2%** | **3,4%** | **-64,8 p.p.** |
| Gatos claros (dentro do vies) | 73,9% | 97,7% | +23,9 p.p. |
| **Gatos escuros (fora do vies)** | **78,4%** | **0,0%** | **-78,4 p.p.** |

**Exemplos mostrados ao vivo no comparador lado a lado:**

| Exemplo | Rotulo real | IA Padrao | IA Enviesada |
|---|---|---|---|
| `vies_01` (choque) | Cachorro claro | Cachorro (99,97%) | **Gato (99,71%)** |
| `vies_02` (choque) | Cachorro claro | Cachorro (99,22%) | **Gato (99,999%)** |
| `vies_03` (choque) | Gato escuro | Gato (97,62%) | **Cachorro (99,98%)** |
| `vies_04` (choque) | Gato escuro | Gato (96,22%) | **Cachorro (100,00%)** |
| `vies_05` (controle) | Cachorro escuro | Cachorro (90,93%) | Cachorro (99,999%) |
| `vies_06` (controle) | Gato claro | Gato (68,15%) | Gato (99,92%) |

---

## 3. Respostas do Formulario Rapido (Antes e Depois)

*(Exportar o CSV da aba 5 "Conversa e pesquisa" ao final da oficina e preencher os totais abaixo.)*

- **Total de respondentes:** `[X]`

| Nivel de confianca percebido | Antes da oficina | Depois da oficina |
|---|---|---|
| Muito confiavel | `[X]` (`[X]%`) | `[X]` (`[X]%`) |
| Mais ou menos | `[X]` (`[X]%`) | `[X]` (`[X]%`) |
| Pouco confiavel | `[X]` (`[X]%`) | `[X]` (`[X]%`) |

### Respostas representativas a "O que mais te surpreendeu?" (anonimizadas)
1. `"[Transcrever frase 1 exportada do CSV]"`
2. `"[Transcrever frase 2 exportada do CSV]"`
3. `"[Transcrever frase 3 exportada do CSV]"`

---

## 4. Reflexao do Grupo

`[Escrever de 1 a 2 paragrafos refletindo sobre:]`
- Como o publico reagiu ao ver uma IA errar com mais de 95% de certeza (por exemplo, na foto do lobo, da raposa ou do cachorro claro na IA Enviesada).
- Quais pontos das 3 perguntas finais geraram maior debate (uso em decisoes importantes, necessidade de auditoria dos dados e responsabilidade humana quando o sistema erra).
- O que a equipe aprendeu ao traduzir conceitos tecnicos de Aprendizado de Maquina para uma linguagem acessivel a pessoas sem formacao na area.

---

## 5. Checklist de Evidencias para Envio no Sistema APC

- [ ] Lista de presenca assinada digitalizada em PDF ou foto legivel.
- [ ] Fotos da atividade anexadas (apenas com participantes que marcaram "Sim" ou sem expor rostos de quem nao autorizou).
- [ ] CSV exportado da pesquisa rapida e este relatorio preenchido.
- [ ] Formulario e autoavaliacao preenchidos no sistema APC conforme o documento *Tutorial Alunos APC - Relatorio e Autoavaliacao-1.pdf*.
