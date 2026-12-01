# Datalab AI motion smoke (Strategy 5, CPU)

Lane-B VPS smoke for a **5 s / 720p / 30 fps** clip from a still twin poster:

1. [Depth Anything V2 Small](https://github.com/DepthAnything/Depth-Anything-V2) (Apache-2.0) → relative depth
2. In-repo **2.5D parallax** (`parallax.py`) — slow orbit/dolly from the depth map (not [parallax-anything](https://github.com/nicehero/parallax-anything))
3. [Practical-RIFE](https://github.com/hzwer/Practical-RIFE) (MIT) on CPU for the **6-keyframe** fallback path (`scale=0.5`)

See full README in repo for layout, timings, and quality notes.