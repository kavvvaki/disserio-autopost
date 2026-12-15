"""Вырезание объекта с ИИ-картинки (для эффекта «огромное слово за объектом»). Модель isnet скачивается один раз (~180 МБ)."""
import os

_S = None


def cut(path):
    global _S
    try:
        from rembg import remove, new_session
        from PIL import Image
        if _S is None:
            _S = new_session("isnet-general-use")
        out = remove(Image.open(path).convert("RGB"), session=_S, alpha_matting=False)
        p = os.path.splitext(path)[0] + "_cut.png"
        out.save(p)
        return p
    except Exception as e:
        print(f"[cutout] {type(e).__name__}: {str(e)[:120]}")
        return None
