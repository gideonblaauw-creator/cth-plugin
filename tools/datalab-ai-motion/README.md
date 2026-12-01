# Datalab AI motion smoke (Strategy 5, CPU)

Lane-B VPS smoke for a **5 s / 720p / 30 fps** clip from a still twin poster:

1. [Depth Anything V2 Small](https://github.com/DepthAnything/Depth-Anything-V2) (Apache-2.0) → relative depth
2. In-repo **2.5D parallax** (`parallax.py`) — slow orbit/dolly from the depth map (not [parallax-anything](https://github.com/nicehero/parallax-anything))
3. [Practical-RIFE](https://github.com/hzwer/Practical-RIFE) (MIT) on CPU for the **6-keyframe** fallback path (`scale=0.5`)

## Layout (isolated workspace)

Run from a directory outside this repo (weights and vendors are large):

```text
/opt/claude-files/datalab/ai-motion-smoke/
  assets/gemelo-walkthrough-poster.jpg
  vendor/Depth-Anything-V2/     # git clone
  vendor/Practical-RIFE/        # git clone + train_log/flownet.pkl (e.g. 4.25.lite)
  weights/depth_anything_v2_vits.pth
  .venv/
  parallax.py run_smoke.py      # copy or symlink from tools/datalab-ai-motion/
```

```bash
export DATALAB_AI_MOTION_ROOT=/opt/claude-files/datalab/ai-motion-smoke
export DATALAB_ARTIFACTS_DIR=/opt/cursor/artifacts   # optional
source "$DATALAB_AI_MOTION_ROOT/.venv/bin/activate"
python "$DATALAB_AI_MOTION_ROOT/run_smoke.py"
```

### VPS CPU venv

```bash
python3 -m venv .venv && source .venv/bin/activate
pip install torch torchvision --index-url https://download.pytorch.org/whl/cpu
pip install opencv-python-headless numpy pillow imageio imageio-ffmpeg tqdm gdown
```

Depth checkpoint: [Depth-Anything-V2-Small `depth_anything_v2_vits.pth`](https://huggingface.co/depth-anything/Depth-Anything-V2-Small/resolve/main/depth_anything_v2_vits.pth)

RIFE: unpack [4.25.lite](https://drive.google.com/file/d/1zlKblGuKNatulJNFf5jdB-emp9AqGK05/view) into `vendor/Practical-RIFE/train_log/`.

## Outputs

| File | Description |
|------|-------------|
| `output/mompox-parallax-720p.mp4` | Full 150-frame depth parallax |
| `output/mompox-rife-keyframes-720p.mp4` | 6 parallax keyframes + RIFE in-between |
| `output/mompox-contact-sheet.jpg` | First-frame comparison |
| `output/timings.json` | Per-stage wall times + `nproc` / RAM |

## Smoke run (2026-12-01, 12× CPU, ~46 GiB RAM)

| Stage | Seconds |
|-------|--------:|
| Depth Anything V2 Small | 6.3 |
| Parallax render (150×) | 11.2 |
| Encode parallax | 4.0 |
| RIFE keyframe fallback | 171.0 |
| Encode fallback | 7.3 |
| **Total** | **202.3** |

Poster input: `decks/fluvia-mompox-2026-12/assets/gemelo-walkthrough-poster.jpg` (1280×800 → center crop 1280×720).

## Quality notes

- **Parallax**: readable motion on river/street planes; mild **edge tearing** and **stretching** on depth discontinuities (rooftops vs sky, figure vs background). Border reflect hides small holes.
- **RIFE fallback**: slightly softer motion, fewer harsh parallax artifacts, some **interpolation mush** on fine lattice/detail; better for “ambient” motion, worse for crisp poster typography.
- **Teaser verdict**: parallax path is **usable for a short silent loop** if captions cover the edges; not broadcast-grade. Prefer the parallax clip over RIFE fallback for spatial “3D” feel unless you need the softer look.

## Repo policy

Commit scripts only — **no** checkpoints, vendor trees, or MP4s >10 MB in git.
