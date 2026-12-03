# Montagem com fotos (protótipo)

Substituto do 3D: a sandália é montada em camadas de foto, vista de cima.

1. **Base:** foto de cima, fundo branco, sandália clara sem enfeite. O fundo é removido com `rembg` (modelo `isnet-general-use`) → `cut-isnet-general-use.png`.
2. **Tiras:** máscara feita com o SAM (`rembg`, sessão `sam`), marcando pontos em cima das tiras e pontos negativos na sola → `strap-mask.png`.
3. **Enfeites:** recortados das fotos dos modelos com o SAM e ampliados 4× com Real-ESRGAN (`upscale.py`; modelo ONNX `imgdesignart/realesrgan-x4-onnx`, caminho em `ESRGAN_ONNX`) → `hq-*.png`.
4. **Composição** (`compose.py <pasta>`): pinta sola e tiras mantendo a textura da foto (tons metálicos com brilho), mede o eixo de cada tira, enfileira cristais ao longo dela e encaixa o enfeite no ângulo da tira, com sombra.

Instalação: `pip install "rembg[cpu]"` (traz onnxruntime) e `scipy`.
As imagens não ficam no repositório (a base de teste era foto de catálogo da marca); use as fotos da proprietária.
