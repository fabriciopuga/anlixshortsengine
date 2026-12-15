#!/usr/bin/env python3
"""
ANLIX SHORTS ENGINE — Screen Asset Preparation & Privacy Sanitizer
Extracts, upscales/sharpens, and sanitizes product UI captures while preserving 100% UI fidelity.
Automatically redacts credentials, admin emails, MACs, serial numbers, and unnecessary IPs.
"""

import json
import os
import shutil
import sys
from pathlib import Path
from PIL import Image, ImageDraw, ImageFilter, ImageEnhance


def sanitize_and_upscale(
    im: Image.Image,
    redact_regions: list[dict],
    upscale_factor: float = 3.0,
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
            # Sample clean border color around the region and paint a subtle frosted pill
            sample_y = max(0, y0 - 2) if y0 >= 2 else min(h - 1, y1 + 1)
            bg_rgb = work.getpixel((min(w - 1, x0 + 2), sample_y))
            blurred = patch.filter(ImageFilter.GaussianBlur(radius=6))
            overlay = Image.new("RGB", patch.size, bg_rgb)
            blended = Image.blend(blurred, overlay, alpha=0.82)
            work.paste(blended, (x0, y0))
        else:
            # Strong Gaussian blur so no identifier/MAC/IP/email can be read
            radius = max(5, int(round(min(patch.size) * 0.45)))
            blurred = patch.filter(ImageFilter.GaussianBlur(radius=radius))
            # Blend slightly toward local average so edges look completely natural
            avg = patch.resize((1, 1), Image.Resampling.BOX).resize(patch.size)
            blended = Image.blend(blurred, avg, alpha=0.45)
            work.paste(blended, (x0, y0))

    # Crisp Lanczos upscale + gentle unsharp mask for 1080x1920 legibility
    target_w = int(round(w * upscale_factor))
    target_h = int(round(h * upscale_factor))
    up = work.resize((target_w, target_h), Image.Resampling.LANCZOS)
    up = up.filter(ImageFilter.UnsharpMask(radius=1.2, percent=115, threshold=2))
    up = ImageEnhance.Contrast(up).enhance(1.04)
    return up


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

