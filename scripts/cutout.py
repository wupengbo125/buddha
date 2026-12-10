"""把生成的白底木鱼图抠成透明底 720x720 PNG。

用法: python3 scripts/cutout.py <src.png> <dst.png>
做法: 取四角背景色 -> 只把与边界连通的近似背景像素判为背景（保住器物内部高光）
      -> 丢掉小碎块（水印/噪点）-> 边缘按色差算软 alpha 并去白边 -> 居中裁成方形。
"""
import sys

import numpy as np
from PIL import Image
from scipy import ndimage

SIZE = 720
MARGIN = 0.04  # 主体四周留白比例


def corner_color(arr: np.ndarray) -> np.ndarray:
    h, w, _ = arr.shape
    k = max(8, min(h, w) // 40)
    patches = [
        arr[:k, :k].reshape(-1, 3),
        arr[:k, -k:].reshape(-1, 3),
        arr[-k:, :k].reshape(-1, 3),
        arr[-k:, -k:].reshape(-1, 3),
    ]
    return np.median(np.concatenate(patches), axis=0)


def main(src: str, dst: str) -> None:
    rgb = np.asarray(Image.open(src).convert('RGB')).astype(np.float32)
    h, w, _ = rgb.shape
    bg = corner_color(rgb)

    dist = np.abs(rgb - bg).max(axis=2)
    tol = 16.0
    near_bg = dist < tol

    # 底部投影 / 柔光晕：比纯背景略暗但很平滑。放宽色差阈值，但只接受「平滑且与边界连通」的
    # 像素，器物轮廓处梯度大，不会被误抠。
    gray = rgb.mean(axis=2)
    gx = ndimage.sobel(gray, axis=1)
    gy = ndimage.sobel(gray, axis=0)
    grad = np.hypot(gx, gy)
    shadow = (dist < 60.0) & (grad < 24.0)
    near_bg |= shadow

    # 只有与图像边界连通的背景才算真背景，器物内部的浅色高光不会被抠掉。
    labels, count = ndimage.label(near_bg)
    if count == 0:
        raise SystemExit('未找到背景')
    border = np.zeros((h, w), dtype=bool)
    border[:2, :] = border[-2:, :] = True
    border[:, :2] = border[:, -2:] = True
    touching = np.unique(labels[border & near_bg])
    bg_mask = np.isin(labels, touching[touching > 0])

    fg = ~bg_mask
    # 去掉水印、噪点等小碎块：只保留足够大的连通域。
    fg_labels, fg_count = ndimage.label(fg)
    if fg_count == 0:
        raise SystemExit('未找到主体')
    areas = ndimage.sum(fg, fg_labels, index=np.arange(1, fg_count + 1))
    keep = np.where(areas >= 0.008 * h * w)[0] + 1
    if keep.size == 0:
        keep = np.array([int(np.argmax(areas)) + 1])
    fg = np.isin(fg_labels, keep)

    # 贴边薄层清除：贴着背景、且自身很薄（最大内切半径小）的浅色连通块是残留阴影/白边。
    # 器物本体的浅色区域很厚，不会被误删。
    sat = rgb.max(axis=2) - rgb.min(axis=2)
    pale = (dist < 70.0) & (sat < 26.0)
    for _ in range(3):
        pale_mask = fg & pale
        pale_labels, pale_count = ndimage.label(pale_mask)
        if pale_count == 0:
            break
        index = np.arange(1, pale_count + 1)
        areas = ndimage.sum(pale_mask, pale_labels, index)
        thick = ndimage.maximum(ndimage.distance_transform_edt(pale_mask), pale_labels, index)
        near_bg = ndimage.binary_dilation(bg_mask, iterations=2) & pale_mask
        contact = ndimage.sum(near_bg, pale_labels, index)
        thin = (areas <= 0.12 * h * w) & (thick <= h * 0.035) & (contact >= 0.15 * areas)
        if not thin.any():
            break
        removed = np.isin(pale_labels, index[thin])
        fg &= ~removed
        bg_mask |= removed

    # 主体内部的小孔（背景色透出）保持透明；再填掉极小孔避免斑点。
    holes, hole_count = ndimage.label(~fg)
    if hole_count:
        hole_areas = ndimage.sum(~fg, holes, index=np.arange(1, hole_count + 1))
        small = np.where(hole_areas < 0.0008 * h * w)[0] + 1
        fg |= np.isin(holes, small)

    # 软 alpha：边缘像素按与背景的色差过渡，并去掉混进来的白边。
    alpha = np.where(fg, 1.0, 0.0)
    edge = ndimage.binary_dilation(fg, iterations=2) & ~ndimage.binary_erosion(fg, iterations=2)
    soft = np.clip((dist - tol * 0.5) / (tol * 2.5), 0.0, 1.0)
    alpha = np.where(edge & fg, np.maximum(soft, 0.25), alpha)
    alpha = ndimage.gaussian_filter(alpha, sigma=0.8)
    alpha = np.clip(alpha, 0.0, 1.0)

    a3 = alpha[..., None]
    safe = np.maximum(a3, 1e-4)
    straight = np.clip((rgb - bg * (1 - a3)) / safe, 0.0, 255.0)
    out = np.concatenate([straight, a3 * 255.0], axis=2).astype(np.uint8)

    # 居中裁成正方形。
    ys, xs = np.where(alpha > 0.05)
    y0, y1, x0, x1 = ys.min(), ys.max() + 1, xs.min(), xs.max() + 1
    side = max(y1 - y0, x1 - x0)
    pad = int(side * MARGIN)
    side += pad * 2
    cy, cx = (y0 + y1) / 2, (x0 + x1) / 2
    top, left = int(round(cy - side / 2)), int(round(cx - side / 2))
    canvas = np.zeros((side, side, 4), dtype=np.uint8)
    sy0, sx0 = max(0, top), max(0, left)
    sy1, sx1 = min(h, top + side), min(w, left + side)
    canvas[sy0 - top:sy1 - top, sx0 - left:sx1 - left] = out[sy0:sy1, sx0:sx1]

    image = Image.fromarray(canvas, 'RGBA').resize((SIZE, SIZE), Image.LANCZOS)
    image.save(dst, optimize=True)
    print(f'{dst}: {SIZE}x{SIZE}, 主体占比 {(y1 - y0) / h:.2f}x{(x1 - x0) / w:.2f}')


if __name__ == '__main__':
    main(sys.argv[1], sys.argv[2])
