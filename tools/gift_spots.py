# In ra danh sách vị trí Hộp Quà Rơi để dán vào GIFT_SPOTS trong src/data.js.
# Dùng: python tools/gift_spots.py <plugins/GenNoel/data.db>
import sqlite3, sys
db = sqlite3.connect(sys.argv[1])
rows = db.execute("SELECT k, v FROM kt WHERE k LIKE 'gift:%'").fetchall()
spots = []
for k, v in sorted(rows, key=lambda r: r[0]):
    world, x, y, z = v.split(',')
    if world != 'noel':
        print('// bỏ qua', k, 'ở world', world, file=sys.stderr)
        continue
    spots.append(f'[{int(float(x))}, {int(float(y))}, {int(float(z))}]')
print(f'// {len(spots)} hộp')
print('export const GIFT_SPOTS = [' + ', '.join(spots) + '];')
