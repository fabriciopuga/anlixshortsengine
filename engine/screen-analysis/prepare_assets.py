#!/usr/bin/env python3
"""
ANLIX SHORTS ENGINE — Screen Asset Preparation, 4K Crisp Upscaling & Privacy Sanitizer
Enhances sharpness and resolution of screenshots (Lanczos + crisp micro-sharpening to ~4K)
and screen recordings (2x Lanczos + unsharp) while sanitizing credentials, admin emails,
MACs, serial numbers, and unnecessary IPs.
"""

import json
import os
import shutil
import subprocess
import sys
from pathlib import Path
from PIL import Image, ImageEnhance, ImageFilter


def sanitize_and_upscale(
    im: Image.Image,
    redact_regions: list[dict],
    upscale_factor: float = 2.0,
) -> Image.Image:
    """Apply clean surface-matched privacy blur to sensitive regions and upscale crisply."""
    work = im.convert("RGB")
    w, h = work.size

    for reg in redact_regions:
        x0 = max(0, int(round(reg["x"] * w)))
        y0 = max(0, int(round(reg["y"] * h)))
        x1 = min(w, int(round((reg["x"] + reg["width"]) * w)))
        y1 = min(h, int(round((reg["y"] + reg["height"]) * h)))
        if x1 <= x0 or y1 <= y0:
            continue

        mode = reg.get("mode", "blur")
        patch = work.crop((x0, y0, x1, y1))

        if mode == "solid_match":
            sample_y = max(0, y0 - 2) if y0 >= 2 else min(h - 1, y1 + 1)
            bg_rgb = work.getpixel((min(w - 1, x0 + 2), sample_y))
            blurred = patch.filter(ImageFilter.GaussianBlur(radius=6))
            overlay = Image.new("RGB", patch.size, bg_rgb)
            blended = Image.blend(blurred, overlay, alpha=0.82)
            work.paste(blended, (x0, y0))
        else:
            radius = max(5, int(round(min(patch.size) * 0.45)))
            blurred = patch.filter(ImageFilter.GaussianBlur(radius=radius))
            avg = patch.resize((1, 1), Image.Resampling.BOX).resize(patch.size)
            blended = Image.blend(blurred, avg, alpha=0.45)
            work.paste(blended, (x0, y0))

    if upscale_factor <= 1.01:
        # Still apply mild clarity without resizing if caller explicitly locks 1.0
        return work

    # 4K-class Lanczos supersampling + edge-safe micro-sharpen so fine UI text stays razor-sharp under Remotion zoom
    target_w = int(round(w * upscale_factor))
    target_h = int(round(h * upscale_factor))
    up = work.resize((target_w, target_h), Image.Resampling.LANCZOS)
    up = up.filter(ImageFilter.UnsharpMask(radius=0.85, percent=95, threshold=2))
    up = ImageEnhance.Contrast(up).enhance(1.03)
    return up


def enhance_video_asset(
    src_video: Path,
    dest_video: Path,
    ffmpeg_bin: Path,
    target_min_width: int = 3840,
) -> None:
    """Upscale and sharpen added screen-recording clips below 4K for maximum UI legibility."""
    dest_video.parent.mkdir(parents=True, exist_ok=True)
    vf = f"scale=max(iw*2\\,{target_min_width}):-2:flags=lanczos,unsharp=5:5:0.75:3:3:0.0"
    subprocess.run(
        [
            str(ffmpeg_bin),
            "-y",
            "-i",
            str(src_video),
            "-vf",
            vf,
            "-c:v",
            "libx264",
            "-preset",
            "slow",
            "-crf",
            "14",
            "-pix_fmt",
            "yuv420p",
            "-an",
            str(dest_video),
        ],
        check=True,
    )


def process_project(project_json_path: str) -> None:
    proj_path = Path(project_json_path).resolve()
    project_dir = proj_path.parent
    repo_root = project_dir.parent.parent

    with open(proj_path, "r", encoding="utf-8") as f:
        project = json.load(f)

    project_id = project["id"]
    assets_cfg = project.get("assetPipeline", {})
    raw_dir = project_dir / "assets" / "raw"
    sanitized_dir = project_dir / "assets" / "sanitized"
    public_assets_dir = repo_root / "public" / "assets" / project_id

    raw_dir.mkdir(parents=True, exist_ok=True)
    sanitized_dir.mkdir(parents=True, exist_ok=True)
    public_assets_dir.mkdir(parents=True, exist_ok=True)

    contact_sheet_path = assets_cfg.get("contactSheetSource")
    sheet_img = None
    if contact_sheet_path:
        cs_file = Path(contact_sheet_path)
        if not cs_file.is_absolute():
            cs_file = project_dir / cs_file
        if cs_file.exists():
            sheet_img = Image.open(cs_file).convert("RGB")

    manifest = {
        "projectId": project_id,
        "discardedAssets": assets_cfg.get("discardedCaptures", []),
        "assets": [],
    }

    for item in assets_cfg.get("captures", []):
        asset_id = item["id"]
        filename = item["filename"]
        if item.get("cropBox") and sheet_img is not None:
            x0, y0, x1, y1 = item["cropBox"]
            raw_im = sheet_img.crop((x0, y0, x1, y1))
            raw_im.save(raw_dir / filename)
        else:
            src_path = project_dir / "assets" / "raw" / filename
            raw_im = Image.open(src_path).convert("RGB")

        upscale = float(item.get("upscaleFactor", 3.0))
        redactions = item.get("redactRegions", [])
        clean_im = sanitize_and_upscale(raw_im, redactions, upscale_factor=upscale)

        sanitized_path = sanitized_dir / filename
        public_path = public_assets_dir / filename
        clean_im.save(sanitized_path, format="PNG", optimize=True)
        shutil.copy2(sanitized_path, public_path)

        manifest["assets"].append(
            {
                "id": asset_id,
                "filename": filename,
                "publicSrc": f"assets/{project_id}/{filename}",
                "rawSize": [raw_im.width, raw_im.height],
                "outputSize": [clean_im.width, clean_im.height],
                "aspectRatio": round(clean_im.width / clean_im.height, 4),
                "redactedRegionsCount": len(redactions),
                "sanitized": True,
            }
        )
        print(
            f"[OK] {asset_id}: {raw_im.size} -> {clean_im.size} "
            f"(redacted={len(redactions)} regions) -> {public_path.relative_to(repo_root)}"
        )

    manifest_path = project_dir / "assets" / "manifest.json"
    with open(manifest_path, "w", encoding="utf-8") as f:
        json.dump(manifest, f, indent=2, ensure_ascii=False)
    print(f"[MANIFEST] Written to {manifest_path}")


if __name__ == "__main__":
    if len(sys.argv) < 2:
        print("Usage: prepare_assets.py <path/to/project.json>")
        sys.exit(1)
    process_project(sys.argv[1])

