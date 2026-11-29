# Site – Thaline Argôlo Pilates & Fisioterapia

Prévia do site (página única, responsiva) feita a partir da proposta comercial.

- `index.html` + `assets/thaline.webp`: versão para hospedar (Netlify, Vercel, GitHub Pages, Hostinger…).
- `site-thaline-standalone.html`: o mesmo site em um único arquivo, com a foto embutida. Bom para enviar a prévia por WhatsApp/e-mail.

## Antes de publicar, preencher
1. **WhatsApp**: no fim do `index.html`, troque `const WHATSAPP = "5575900000000"` pelo número real (DDI+DDD+número).
2. **CREFITO**: no rodapé, troque `000000-F` pelo número de registro dela (obrigatório na publicidade, segundo o COFFITO).
3. **Horários** de atendimento (seção Contato) e, se quiser, os horários das turmas.
4. **Formação / especializações** na seção "Sobre", se ela quiser detalhar.
5. Confirmar com o CREFITO-7 os textos de publicidade (o site evita promessa de resultado, preços e fotos de pacientes).

## Identidade visual
- Logo dela redesenhado em vetor (SVG): silhueta das costas + elipses verde e azul-petróleo. Usado no cabeçalho, rodapé, favicon, selo do "Sobre" e no CTA final.
- Cores do logo: verde `#78B886`, azul-petróleo `#6FB6C6`, texto verde `#6A9F75` e cinza `#5E6466` (fonte Roboto Slab, como no "PILATES & FISIOTERAPIA" original).

## Animações
- Abertura: o logo se desenha (traço do corpo, depois as elipses e o nome) e a tela sobe revelando o site.
- Na foto do hero, as elipses do logo se desenham em órbita ao redor dela (uma passa por trás, outra pela frente).
- No CTA final, o logo se desenha de novo conforme a rolagem.
- Hero fixado na rolagem em 3 etapas: coluna vertebral desalinhada que vai se **alinhando** conforme a rolagem (Avaliar → Alinhar → Fortalecer) e depois dá lugar à foto dela.
- Pilates: círculo de respiração (Inspire/Expire).
- Fisioterapia: linha do tempo do tratamento que se preenche com a rolagem.
- Dry Needling: agulha entra e as fibras do músculo "soltam" o nó, controlado pela rolagem.
- Desafios: calendário marcando os dias. Contato: simulação do menu automático do WhatsApp.
- Respeita `prefers-reduced-motion` e funciona sem JavaScript (sem as animações).

Bibliotecas: GSAP 3.12.5 + ScrollTrigger (cdnjs). Fontes: Fraunces e Plus Jakarta Sans.
