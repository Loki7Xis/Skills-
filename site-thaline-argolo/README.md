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

## Animações
- Hero fixado na rolagem em 3 etapas: coluna vertebral desalinhada que vai se **alinhando** conforme a rolagem (Avaliar → Alinhar → Fortalecer) e depois dá lugar à foto dela.
- Pilates: círculo de respiração (Inspire/Expire).
- Fisioterapia: linha do tempo do tratamento que se preenche com a rolagem.
- Dry Needling: agulha entra e as fibras do músculo "soltam" o nó, controlado pela rolagem.
- Desafios: calendário marcando os dias. Contato: simulação do menu automático do WhatsApp.
- Respeita `prefers-reduced-motion` e funciona sem JavaScript (sem as animações).

Bibliotecas: GSAP 3.12.5 + ScrollTrigger (cdnjs). Fontes: Fraunces e Plus Jakarta Sans.
