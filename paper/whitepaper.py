"""Build edition three with the embedded fonts in typst==0.15.2."""
from pathlib import Path

import typst

paper = Path(__file__).resolve().parent
pdf, warnings = typst.compile_with_warnings(
    str(paper / "main.typ"),
    root=str(paper.parent),
    ignore_system_fonts=True,
    timestamp=0,
)
if warnings:
    raise RuntimeError("\n".join(str(w) for w in warnings))
(paper / "TensorScript.pdf").write_bytes(pdf)
