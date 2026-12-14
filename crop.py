import fitz, sys
# usage: python crop.py PDF_INDEX x0 y0 x1 y1 DPI OUT [px]
idx = int(sys.argv[1]); x0=float(sys.argv[2]); y0=float(sys.argv[3]); x1=float(sys.argv[4]); y1=float(sys.argv[5])
dpi=int(sys.argv[6]); out=sys.argv[7]
d=fitz.open('materials/textbook.pdf')
p=d[idx]
r=p.rect
clip=fitz.Rect(r.x0+r.width*x0, r.y0+r.height*y0, r.x0+r.width*x1, r.y0+r.height*y1)
p.get_pixmap(dpi=dpi, clip=clip).save(out)
print('saved', out, clip)
