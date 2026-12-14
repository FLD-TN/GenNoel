# Lấy data URL trong file --dump-dom của Chrome, lưu thành webp (giữ nền trong suốt).
# Dùng: python sheet.py <dump.html> <out.webp> [quality]
import base64, re, sys, io
from PIL import Image
html = open(sys.argv[1], encoding='utf-8', errors='replace').read()
m = re.search(r'data:image/png;base64,([A-Za-z0-9+/=]+)', html)
if not m:
    e = re.search(r'ERR[^<]*', html)
    sys.exit('khong co anh: ' + (e.group(0)[:800] if e else html[:300]))
im = Image.open(io.BytesIO(base64.b64decode(m.group(1)))).convert('RGBA')
im.save(sys.argv[2], 'WEBP', quality=int(sys.argv[3]) if len(sys.argv) > 3 else 82, method=6)
print(sys.argv[2], im.size)
