#!/usr/bin/env python3
"""Genera las apps de cada negocio en negocios/dist/<id>/ a partir de la plantilla.
Uso: python3 negocios/construir.py   (requiere Pillow para los íconos)
Al publicar una versión nueva: sube "Versión N" en plantilla/index.html y "-vN" en plantilla/sw.js."""
import json, shutil
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont
AQUI = Path(__file__).resolve().parent
RAIZ = AQUI.parent
NEGOCIOS = {
 "chicleras": {
  "nombre": "Chicleras", "corto": "Chicleras",
  "colores": dict(BANDA="#f7a8c9", BANDATXT="#33071c", BANDAOSC="#5c1238", ACENTO="#d6447f", NEG="#8a0f0f"),
  "cfg": {"iva": False, "nube": False, "tercero": "Dueño del local o proveedor",
   "unidad": {"uno": "Máquina o ubicación", "corto": "máquina", "col": "Máquina", "ej": "Ej. M01 Farmacia Centro"},
   "cats": {"ingreso": ["Colecta de máquina", "Venta de máquina", "Venta de producto", "Renta de máquina", "Aportación propia", "Otros ingresos"],
            "egreso": ["Chicles y producto", "Juguetes y cápsulas", "Comisión al local", "Compra de máquinas", "Refacciones y reparación", "Gasolina y transporte", "Sueldos y apoyo", "Permisos e impuestos", "Comisiones bancarias", "Retiro personal", "Otros egresos"]}}},
 "em": {
  "nombre": "EM Consultoría y Capacitación", "corto": "EM Finanzas",
  "colores": dict(BANDA="#123a5e", BANDATXT="#f3f8fc", BANDAOSC="#0f2f4c", ACENTO="#2f8fbf", NEG="#ffc2a8"),
  "cfg": {"iva": True, "nube": False, "tercero": "Cliente o proveedor",
   "unidad": {"uno": "Curso o proyecto", "corto": "curso o proyecto", "col": "Curso o proyecto", "ej": "Ej. NOM-029 enero"},
   "cats": {"ingreso": ["Curso abierto", "Curso en empresa", "Consultoría", "Constancias DC-3", "Venta de material", "Anticipo de cliente", "Aportación propia", "Otros ingresos"],
            "egreso": ["Instructores y honorarios", "Renta de sala o sede", "Material y manuales", "Coffee break y alimentos", "Viáticos y transporte", "Publicidad y ventas", "Software y suscripciones", "Equipo y herramienta", "Certificaciones y registros", "Contador e impuestos", "Comisiones bancarias", "Retiro personal", "Otros egresos"]}}},
}

def icono(id_, col):
    im = Image.new("RGB", (512, 512), col["BANDA"]); d = ImageDraw.Draw(im)
    if id_ == "chicleras":
        t = col["BANDATXT"]
        d.rounded_rectangle((216, 62, 296, 104), 14, fill=t)
        d.ellipse((126, 88, 386, 348), fill="#fff", outline=t, width=14)
        for x, y, c in [(196,270,"#e23d3d"),(256,286,"#f2b632"),(316,270,"#2f8fbf"),(226,220,"#39a96b"),(288,218,"#d6447f"),(172,214,"#f2b632"),(342,212,"#e23d3d"),(256,160,"#2f8fbf")]:
            d.ellipse((x-27, y-27, x+27, y+27), fill=c)
        d.polygon([(176, 336), (336, 336), (372, 450), (140, 450)], fill=t)
        d.rounded_rectangle((222, 372, 290, 424), 10, fill=col["BANDA"])
    else:
        f = ImageFont.truetype("/usr/share/fonts/opentype/inter/InterDisplay-Bold.otf", 230)
        d.text((256, 236), "EM", font=f, fill="#fff", anchor="mm")
        d.rounded_rectangle((116, 350, 396, 372), 11, fill="#f2a33a")
    return im

for id_, n in NEGOCIOS.items():
    out = AQUI / "dist" / id_
    shutil.rmtree(out, ignore_errors=True); out.mkdir(parents=True)
    cfg = {"id": id_, "nombre": n["nombre"], **n["cfg"]}
    vals = {"ID": id_, "NOMBRE": n["nombre"], "CORTO": n["corto"], "CFG": json.dumps(cfg, ensure_ascii=False), **n["colores"]}
    for f in ("index.html", "sw.js"):
        t = (AQUI / "plantilla" / f).read_text("utf-8")
        for k, v in vals.items(): t = t.replace(f"__{k}__", v)
        (out / f).write_text(t, "utf-8")
    (out / "manifest.json").write_text(json.dumps({"name": n["nombre"], "short_name": n["corto"], "id": "./", "start_url": "./index.html", "scope": "./", "display": "standalone", "background_color": "#f4f8fb", "theme_color": n["colores"]["BANDA"], "lang": "es-MX",
        "icons": [{"src": f"icon-{s}.png", "sizes": f"{s}x{s}", "type": "image/png"} for s in (180, 512)]}, ensure_ascii=False), "utf-8")
    im = icono(id_, n["colores"]); im.save(out / "icon-512.png"); im.resize((180, 180), Image.LANCZOS).save(out / "icon-180.png")
    shutil.copy(RAIZ / "supabase.js", out); shutil.copytree(RAIZ / "ocr", out / "ocr")
    print("listo", out)
