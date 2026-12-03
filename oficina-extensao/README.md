# Oficina Extensionista: A IA acerta, erra... e nem sabe que errou

Atividade extensionista da disciplina de **Inteligencia Artificial** (Profa. Cristiane Neri Nobre, PUC Minas), adaptando a arquitetura CNN (`construir_cnn`, imagens `150 x 150` RGB) da **Lista 8** para demonstrar ao vivo, em linguagem cotidiana, como modelos aprendem apenas com os exemplos que recebem, por que erram com alta certeza fora do treino e como vieses nos dados distorcem suas decisoes.

## Estrutura da Pasta

```text
oficina-extensao/
├── oficina_caes_e_gatos.ipynb    # Notebook reprodutivel (treino dos 2 modelos + curadoria + export TF.js)
├── requirements.txt              # Dependencias Python do notebook
├── README.md                     # Este guia (execucao local, offline e deploy na Vercel)
├── imagens_oficina/              # Imagens curadas, grade de 36 candidatas e catalogo_resultados.json
│   ├── 01_treino_amostras/
│   ├── 02_acertos_garantidos/
│   ├── 03_limites_erros/
│   ├── 04_vies_comparacao/
│   └── candidatas_30/
├── modelos/                      # Pesos Keras (.keras) e exportacao TensorFlow.js (normal e enviesado)
├── docs_evidencias/              # Material de campo e comprovacao para o APC
│   ├── roteiro_apresentador_35min.md
│   ├── lista_presenca_e_termo.md
│   └── template_relatorio_apc.md
└── web/                          # Aplicacao web estatica e PWA offline (Vite + React + TypeScript + TF.js)
```

---

## Como Rodar o Site Localmente (e Offline)

Pre-requisito: Node.js 18+ e `npm`.

```bash
cd oficina-extensao/web
npm install
npm run build
npm run preview
```

Em desenvolvimento interativo:

```bash
cd oficina-extensao/web
npm run dev
```

### Modo Offline (PWA)
1. Abra o site uma vez conectado a internet e aguarde o selo no topo indicar **"Pronto para uso offline"**.
2. O Service Worker (`public/sw.js`) guarda em cache a interface, os dois modelos (`normal` e `enviesado`), todas as fontes e as 41 imagens das galerias.
3. Mesmo se o Wi-Fi do local cair durante a oficina, a pagina recarrega e executa inferencia + mapas de atencao (`Grad-CAM`) localmente no aparelho.
4. **Privacidade:** fotos tiradas ou enviadas pelo celular rodam apenas em memoria (`<canvas>` + TensorFlow.js) e nunca sao gravadas nem enviadas pela rede.

---

## Como Publicar na Vercel (Site Estativo Gratuito)

O site ja esta configurado para publicacao direta na Vercel via `web/vercel.json`, sem precisar de servidor Python nem variaveis de ambiente:

1. Acesse o painel da Vercel (`vercel.com/new`) e importe o repositorio Git.
2. Em **Root Directory**, selecione exatamente: `oficina-extensao/web`.
3. Em **Framework Preset**, confirme `Vite`.
4. Confira os comandos padrao:
   - **Build Command:** `npm run build`
   - **Output Directory:** `dist`
5. Clique em **Deploy**.

Tambem e possivel publicar via CLI dentro de `oficina-extensao/web`:

```bash
cd oficina-extensao/web
npx vercel --prod
```

---

## Como Reproduzir o Notebook Python (Plano B Offline)

O arquivo `oficina_caes_e_gatos.ipynb` ja esta executado com todas as saidas e graficos salvos. Para reexecutar do zero localmente:

1. Ative o ambiente Python com TensorFlow/Keras e dependencias listadas em `requirements.txt` (ex.: `pip install -r requirements.txt`).
2. Execute todas as celulas (*Restart & Run All*). O script baixa o conjunto oficial `microsoft/cats_vs_dogs` caso nao esteja no cache local, treina `cnn_normal` (`75,8%` de acertos) e `cnn_enviesada` (`48,6%` geral; `3,4%` em caes claros; `0,0%` em gatos escuros), gera os graficos e atualiza os arquivos em `modelos/`, `imagens_oficina/` e `web/public/`.
