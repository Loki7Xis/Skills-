# Escaneamento de foto → 3D (experimental)

Scripts testados para tentar gerar 3D a partir das fotos do ateliê. Rodam em CPU, sem GPU.

- `scan.py`: TripoSR (Stability AI) com remoção de fundo RMBG-1.4. Gera `.glb`/`.obj`.
- `relief.py`: relevo 2.5D. Profundidade monocular (Depth Anything V2) mais máscara da sandália. Gera textura e mapa de altura.

## Resultado com as fotos atuais

Não foi usado na loja. Com uma única foto tirada de cima:

- O TripoSR devolve uma forma genérica. A sola sai deformada e as tiras viram uma massa.
- O relevo 2.5D fica fiel visto de cima, mas de lado aparecem placas soltas. Também vaza fundo (grama, pedras) e não existe lateral nem parte de baixo, porque a foto não mostra.

## Para funcionar de verdade

Fotogrametria precisa de várias fotos da mesma sandália:

- 30 a 60 fotos girando em volta da peça, em 2 ou 3 alturas;
- fundo liso, luz difusa, sem flash;
- a peça sozinha, sem flores ou pedras encostadas.

Essas fotos passam por um reconstrutor (RealityScan, Polycam, Meshroom/COLMAP). O resultado é um `.glb` real, que pode substituir o modelo procedural de cada sandália no visualizador.

## Ambiente usado

```bash
python3 -m venv venv
./venv/bin/pip install torch torchvision --index-url https://download.pytorch.org/whl/cpu
./venv/bin/pip install "transformers<4.50" einops omegaconf trimesh huggingface_hub scikit-image scipy pillow numpy onnxruntime
# código do TripoSR: baixar a pasta tsr/ do Space stabilityai/TripoSR no Hugging Face
# (em isosurface.py, trocar torchmcubes por skimage.measure.marching_cubes)
# RMBG: https://huggingface.co/briaai/RMBG-1.4/resolve/main/onnx/model.onnx → models/rmbg.onnx
```
