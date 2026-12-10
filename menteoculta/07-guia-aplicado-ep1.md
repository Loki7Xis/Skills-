# 07 — Guia-mestre aplicado ao EP1

Documento de produção que aplica o `guia-mestre-direcao-visual.md` à série @menteoculta.
Ordem do guia (seção 11): fichas → paleta/luz → storyboard → câmera → modelos → animação → continuidade → legenda → revisão.

---

## 1. Ficha de personagem — DAVI (protagonista)

| Item | Definição fixa |
|---|---|
| Função | Motoboy, 19 anos (fictício), percepção acelerada (vê o mundo mais lento) |
| Altura relativa | 1,72 m — referência de escala de toda a série |
| Proporção da cabeça | raio R = 129 u para camiseta de 400 u (cabeça ≈ 1/4,3 da altura) |
| Formato do rosto | círculo levemente achatado embaixo, sem queixo marcado |
| Cabelo | crespo curto em massa única, 11 cachos de borda + franja de 3–4 cachos, linha acima das sobrancelhas |
| Pele / cabelo | pele `#C27741` (sombra `#A9642F`, luz `#DE9A5C`) · cabelo `#2f211b` |
| Olhos | dois ovais escuros `#2d2740`, pequenos, sem brilho grande; espaçamento 0,19 R |
| Sobrancelhas | formas gráficas separadas, ≈0,37 R acima do centro |
| Nariz | pequeno volume sugerido por sombra |
| Boca | traço curto ou forma escura pequena |
| Roupa casa | camiseta off-white `#E2DCD2`, bermuda escura, chinelo |
| Roupa trabalho | jaqueta de motoboy + capacete (`__HELMET`), mochila de entrega |
| Postura padrão | levemente curvado, peso numa perna |
| Gestos recorrentes | mão no rosto (dúvida), mão aberta (susto), punho (decisão) |
| Expressões | neutro, susto, focado, cansado, mastigando |
| **Nunca muda** | tamanho da cabeça, cor da pele, cabelo, comprimento dos braços (L1 196 / L2 188), cor da camiseta |

## 1b. Ficha — AGENTE RUI (caçador NUPOA)
Mesma base de proporção do Davi (corpo adulto, ombros +8%), terno cinza-esverdeado, tint de cena `0x9fc8ac` (luz de monitor). Expressão padrão: fechado. Gesto recorrente: mão no queixo. Só aparece de perfil ou 3/4 no EP1 (mistério).

## 1c. Ficha — LADRÃO (figurante Paulista)
Moletom escuro com capuz, mesma base de proporção. Só existe no plano 8. Celular sempre na mão direita até o tropeço.

---

## 2. Fichas de cenário

### 2.1 Quarto do Davi (planos 1, 2, 4)
- **Espaço:** ≈3 × 3,5 m, teto visível 2,6 m. Janela à esquerda da câmera (fundo), porta à direita.
- **Fixos:** cama encostada na parede do fundo, colcha vermelha listrada, mural de cortiça, tapete azul listrado, prateleira, relógio de parede **na parede, não na frente da janela**.
- **Luz:** ambiente frio azulado (parede `#9fb0bf`) + luz principal quente vindo da **janela (esquerda)**. Sombras azul-violeta.
- **Câmera padrão:** altura do peito, leve contra-plongée, FOV 52 (abrir) e 40 (close).
- **Nunca muda:** lado da janela, posição da cama e do relógio.

### 2.2 Padaria São Judas (plano 5)
- Balcão com azulejo branco, piso xadrez vinho/creme, cardápio na parede ("PF 18,90…"), placa "PADARIA SÃO JUDAS".
- **Luz:** fluorescente fria do teto + luz quente da vitrine. 3 marmitas no balcão (objeto de ação).

### 2.3 Marginal Tietê (planos 6, 7)
- Asfalto cinza, faixas, prédios de fundo, céu de fim de tarde.
- **Luz:** sol baixo quente lateral, sombras longas azuladas.
- Moto vai sempre da **esquerda para a direita** (continuidade de direção).

### 2.4 Av. Paulista / MASP (plano 8)
- Calçada de concreto, MASP vermelho no fundo, postes. Davi entra pela esquerda, ladrão vem da direita.

### 2.5 Sala NUPOA (planos 9, 10)
- Sala escura, parede de monitores, luz verde-azulada dos monitores como principal. Única cena sem luz quente (mundo dos caçadores = frio).

---

## 3. Paleta e luz (diagrama textual)

```
          [luz quente âmbar  #FFC98A]  ← janela / vitrine / sol baixo
                    \
                     \   (principal, 45° lateral, sombras suaves)
                      ▼
   [ambiente frio  #6E7FA8, intensidade média]  →  PERSONAGEM  ← [recorte sutil, oposto à principal]
                      ▲
          [preenchimento neutro fraco, evita preto puro]
```
- Fundo menos saturado que o personagem.
- Destaques de cor pequenos: amarelo (legenda/seta de predição), vermelho (MASP, colcha), verde (NUPOA).

---

## 4. Storyboard / fichas de plano (EP1 prévia, 32 s)

| # | Tempo | Plano | Câmera | Ação principal | Expressão / olhar | Legenda |
|---|---|---|---|---|---|---|
| 1 | 0,0–3,6 | geral, quarto | fixa, push-in lento | Davi acorda, recua assustado | neutro → susto, olha o relógio | baixo |
| 2 | 3,6–5,6 | close | fixa | reação: o mundo está lento | susto, olhar para fora do quadro à esquerda | baixo |
| 3 | 5,6–9,6 | ciência (olho de mosca / neurônios) | push-in | explicação: 60/s vs 250/s | — | baixo |
| 4 | 9,6–12,6 | detalhe chão | fixa, baixa | relógio cai, mão chega antes | focado | alto |
| 5 | 12,6–15,4 | médio, padaria | fixa | leva marmita à boca | mastigando | baixo |
| 6 | 15,4–18,0 | lateral, Marginal | travelling acompanhando | moto esq→dir | focado, capacete | baixo |
| 7 | 18,0–20,8 | zenital | fixa | seta amarela prevê o carro | — | alto |
| 8 | 20,8–25,4 | médio, Paulista | fixa | ladrão tropeça na mochila, Davi pega o celular | focado → feliz | alto |
| 9 | 25,4–28,4 | tela cheia radar "REC CAM 14" | fixa | detecção | — | baixo |
| 10 | 28,4–32,0 | médio, NUPOA | push-in lento | agente observa, mão no queixo | fechado | baixo |

**Continuidade a checar entre cortes:** janela sempre à esquerda no quarto · moto sempre esq→dir · celular na mão direita do ladrão até cair, depois na mão direita do Davi · capacete só nos planos 6–7.

---

## 5. Onde o EP1 atual diverge do guia (próximas correções)

1. **Personagem 2D recortado:** o guia pede volume 3D real ("não transforme em sprites 2D"). Hoje o Davi é um boneco vetorial (SVG) num plano, com sombreado de volume pintado e luz da cena. Próximo passo: versão do Davi em malhas 3D simples (cabeça esfera, tronco e membros cápsula) com material fosco e o mesmo rosto gráfico, comparada lado a lado com a atual antes de trocar.
2. **Movimento contínuo sem intenção:** o guia proíbe balanço constante. O "respirar/balançar" aplicado em todos os planos deve virar: pose estável + antecipação curta + gesto + pose final.
3. **Pós-produção:** grão e vinheta fortes não podem ser padrão. Reduzir no grade.
4. **Grande angular:** o plano 1 usa FOV 52. Baixar para ~40 para não deformar o personagem.
5. **Legenda:** o guia pede identidade própria, não a tipografia/posição exata de outro criador. Proposta @menteoculta: Roboto Condensed 800, branco + **amarelo só na palavra-chave**, contorno escuro, faixa fixa a 70% da altura, entrada com leve escala (100→104%).
6. **Nome do protagonista:** "Davi" colide com um personagem de outro criador. Recomendado trocar antes da publicação.

---

## 6. Checklist de aprovação interna (por plano)
- [ ] Personagem bate com a ficha (cabeça, cabelo, pele, roupa)?
- [ ] Silhueta legível em tela pequena?
- [ ] Luz vem da direção da ficha de cenário?
- [ ] Objetos nos lugares fixos?
- [ ] Mão em contato com o objeto (sem atravessar)?
- [ ] Ação entendida sem som?
- [ ] Espaço livre para a legenda sem cobrir rosto/mãos?
