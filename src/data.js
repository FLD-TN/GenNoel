// Số liệu sự kiện, chép từ GenNoel-0.1.0.jar (14/12/2026): config.yml, quests.yml, calendar.yml, shop.yml,
// battlepass.yml. Tên vật phẩm giữ nguyên chuỗi màu của game (&#RRGGBB, &l...), web tự tô màu.
// Đổi config trên server thì sửa lại ở đây cho khớp.

export const SERVER = {
  ip: 'mc.minerua.com',
  version: '1.21.11',
  discord: 'https://discord.gg/nxyguYa2N2',
};

// Giờ Việt Nam (+07:00). Ra mắt 17:00 ngày 14/12, mở tới hết ngày 04/01. Cửa hàng đóng 00:00 ngày shopClose.
export const DATES = {
  start: '2026-12-14T17:00:00+07:00',
  calendarFrom: '2026-12-14',
  calendarTo: '2027-01-04',
  end: '2027-01-05T00:00:00+07:00',
  shopClose: '2027-01-06T00:00:00+07:00',
  bossHour: 21,
  bossMinute: 30,
};

// Lịch Quà Noel: mỗi ngày 1 Bông Tuyết, ngày đặc biệt thêm quà (calendar.yml)
export const CALENDAR_SPECIAL = {
  '2026-12-21': ['1 Ngôi Sao Giáng Sinh'],
  '2026-12-24': ['1 Ngôi Sao Giáng Sinh', '1 Key Rương Noel'],
  '2026-12-28': ['1 Ngôi Sao Giáng Sinh'],
  '2027-01-01': ['1 Ngôi Sao Giáng Sinh', '1 Key Rương Noel'],
  '2027-01-04': ['1 Ngôi Sao Giáng Sinh'],
};

// Lore cá thật (config.yml ice-fishing.item-lore): %rarity% và %price% thay theo từng con
export const FISH_LORE = ['&fĐộ hiếm: %rarity%', '', '&fGiá bán: &a500.000$', '',
  '&8[&#7CFC9AChuột phải để bán 1 con&8]', '&8[&#7CFC9AShift + Chuột phải để bán cả xấp&8]'];
export const FISH = [
  { name: '&#DDEFFFCá Mũi Tuyết', rarity: '&7Thường', moves: 4, reward: 'Có thể ra 1 Bông Tuyết' },
  { name: '&#7FD8E8Cá Hồi Sương Giá', rarity: '&#9FD8FFKhá', moves: 5, reward: 'Có thể ra 1 Bông Tuyết' },
  { name: '&#FFB86BCá Đèn Lồng Băng', rarity: '&#FFD166Hiếm', moves: 6, reward: '1 Bông Tuyết' },
  { name: '&#B79CFFCá Nóc Pha Lê', rarity: '&#C7A6FFRất hiếm', moves: 7, reward: '3 Bông Tuyết' },
  { name: '&#FFE45CCá Ngôi Sao Bắc Cực', rarity: '&#FFE066Huyền thoại', moves: 8, reward: '1 Ngôi Sao Giáng Sinh (1 lần mỗi ngày)' },
];

export const GOBLINS = [
  { name: '&#F4A261Yêu Tinh Cận Chiến' },
  { name: '&#8ECAE6Yêu Tinh Xạ Thủ' },
  { name: '&#C3A6FFYêu Tinh Pháp Sư' },
  { name: '&#A8B3C2Yêu Tinh Cai Ngục' },
  { name: '&#E07A7AYêu Tinh Đỡ Đòn' },
];

// config.yml krampus (boss Noel = Yukio)
export const YUKIO_RANKS = [
  { rank: 'Hạng 1', snow: 8, stars: 2 },
  { rank: 'Hạng 2 - 3', snow: 5, stars: 1 },
  { rank: 'Hạng 4 - 10', snow: 3, stars: 0 },
  { rank: 'Tham gia', snow: 1, stars: 0, note: 'Gây từ 1% máu boss' },
];

// shop.yml: tên và lore đúng như trong game (giữ mã màu)
const RIME_LORE = (part) => [`&f${part} giáp bộ Rimeguard.`, '&fBảo Vệ IV, Bền Bỉ IV.', '', '&#9EE4C2Hiệu ứng bộ',
  '&f[2 món] Gây thêm &c+10% &fsát thương', '&f[4 món] Nhận ít hơn &c10% &fsát thương', '&f  từ người chơi'];
export const SHOP = [
  { name: '&#9BF26B&lPhiếu Rank &x&9&B&F&2&6&B&lʜ&x&7&7&D&B&6&1&lᴇ&x&5&3&C&5&5&8&lʀ&x&2&F&A&E&4&E&lᴏ &7(Theo mùa)', lore: ['&fRank Hero tới hết mùa này.'], snow: 300, stars: 6, limit: 1, tag: 'rank', glint: true },
  { name: '&#F2FFF7&lʀ&#E8FCF0&lɪ&#DDF8EA&lᴍ&#D2F5E3&lᴇ&#C8F1DC&lɢ&#BEEED6&lᴜ&#B3EACF&lᴀ&#A8E7C8&lʀ&#9EE4C2&lᴅ &#94E0BB&lʜ&#89DDB5&lᴇ&#7ED9AE&lʟ&#74D6A7&lᴍ&#6AD2A1&lᴇ&#5FCF9A&lᴛ', lore: RIME_LORE('Mũ'), snow: 220, stars: 1, limit: 1, tag: 'rimeguard', glint: true },
  { name: '&#F2FFF7&lʀ&#EAFCF2&lɪ&#E2FAED&lᴍ&#DAF7E8&lᴇ&#D1F4E2&lɢ&#C9F2DD&lᴜ&#C1EFD8&lᴀ&#B9ECD3&lʀ&#B1EACE&lᴅ &#A8E7C8&lᴄ&#A0E4C3&lʜ&#98E2BE&lᴇ&#90DFB9&lꜱ&#88DCB4&lᴛ&#80DAAF&lᴘ&#78D7AA&lʟ&#6FD4A4&lᴀ&#67D29F&lᴛ&#5FCF9A&lᴇ', lore: RIME_LORE('Áo'), snow: 220, stars: 1, limit: 1, tag: 'rimeguard', glint: true },
  { name: '&#F2FFF7&lʀ&#E9FCF1&lɪ&#E0F9EB&lᴍ&#D6F6E6&lᴇ&#CDF3E0&lɢ&#C4F0DA&lᴜ&#BBEDD4&lᴀ&#B2EACE&lʀ&#A8E7C8&lᴅ &#9FE4C3&lʟ&#96E1BD&lᴇ&#8DDEB7&lɢ&#84DBB1&lɢ&#7BD8AB&lɪ&#71D5A6&lɴ&#68D2A0&lɢ&#5FCF9A&lꜱ', lore: RIME_LORE('Quần'), snow: 220, stars: 1, limit: 1, tag: 'rimeguard', glint: true },
  { name: '&#F2FFF7&lʀ&#E7FBF0&lɪ&#DBF8E9&lᴍ&#D0F4E2&lᴇ&#C5F0DA&lɢ&#B9EDD3&lᴜ&#AEE9CC&lᴀ&#A3E5C5&lʀ&#98E1BE&lᴅ &#8CDEB7&lʙ&#81DAAF&lᴏ&#76D6A8&lᴏ&#6AD3A1&lᴛ&#5FCF9A&lꜱ', lore: RIME_LORE('Giày'), snow: 220, stars: 1, limit: 1, tag: 'rimeguard', glint: true },
  { name: '&#FF8FA3Túi Đồ Noel', lore: ['&fMở ra 1 bộ giáp đủ 4 món', '&f(Netherite P2 - P4, Kim Cương P3)', '&fhoặc kiếm Netherite Sắc Bén IV.'], snow: 120, stars: 0, limit: 4 },
  { name: '&#FFB3C1&lHộp Bùa Ngẫu Nhiên', lore: ['&fMở ra 1 Bùa ngẫu nhiên.'], snow: 40, stars: 0, limit: 7 },
  { name: '&#FF6B6BGói Bom Noel', lore: ['&fMở ra 3 lượt bom thường.'], snow: 30, stars: 0, limit: 7 },
  { name: '&#FFD166Hòm Buff Ngẫu Nhiên', lore: ['&fMở ra 1 Buff ngẫu nhiên.'], snow: 25, stars: 0, limit: 7 },
  { name: '&fx2 &#FFD166Táo Vàng', lore: [], snow: 5, stars: 0, limit: 10 },
];

// battlepass.yml missions (31 nhiệm vụ, tối đa 30 cấp), nhóm lại cho dễ đọc
export const PASS_MISSIONS = [
  { group: 'Sự kiện Noel', items: [
    '&#FF8FA3Mở 1 ô Lịch Quà Noel', '&#FF8FA3Mở 10 ô Lịch Quà Noel', '&#FF8FA3Mở 18 ô Lịch Quà Noel',
    '&#7CFC9AXong 5 Nhiệm Vụ Ngày', '&#7CFC9AXong 15 Nhiệm Vụ Ngày', '&#7CFC9AXong 30 Nhiệm Vụ Ngày',
    '&#7CFC9AHạ 100 Yêu Tinh', '&#7CFC9AHạ 300 Yêu Tinh',
    '&#FFD166Tìm 10 Hộp Quà Rơi', '&#FFD166Tìm 20 Hộp Quà Rơi', '&#FFD166Tìm đủ 30 Hộp Quà Rơi',
    '&#9FD8FFCâu 25 cá ở Hồ Băng', '&#9FD8FFCâu 60 cá ở Hồ Băng', '&#9FD8FFCâu 1 cá Hiếm trở lên',
    '&#7CFC9AVào top 3 hạ Thủ Lĩnh Yêu Tinh', '&#7CFC9AVào top 3 hạ Thủ Lĩnh Yêu Tinh 3 lần',
    '&#9FD8FFĐánh boss Yukio 1 lần', '&#9FD8FFĐánh boss Yukio 5 lần',
    '&#FFD166Đổi 5 món ở Cửa Hàng Noel',
  ] },
  { group: 'Chơi GenPvP', items: [
    '&#BFC7D5Chơi 10 giờ &7(không tính lúc AFK)', '&#BFC7D5Chơi 30 giờ &7(không tính lúc AFK)',
    '&#7CFC9ABán Generators Drop được 20.000.000$', '&#7CFC9ABán Generators Drop được 200.000.000$',
    '&#FFAA00Tham gia 2 trận KOTH', '&#FFAA00Tham gia 5 trận KOTH', '&#FFAA00Giữ Cứ Điểm tổng 2 phút',
    '&#FF6B6BNém 40 quả bom', '&#BFC7D5Dùng 20 vật phẩm chiến thuật', '&#FFB3C1Dùng Bùa 10 lần',
    '&#FF6B6BHạ 30 người chơi &7(không tính nick cùng mạng)',
  ] },
];

// battlepass.yml levels: [free, premium]
export const PASS_LEVELS = [
  ['&#B8F2E62 Bông Tuyết', '&#B8F2E65 Bông Tuyết'],
  ['&fx2 &#FFD166Táo Vàng', '&#FFD166Hòm Buff Ngẫu Nhiên'],
  ['&#B8F2E62 Bông Tuyết', '&#FFB3C1Hộp Bùa Ngẫu Nhiên'],
  ['&#FFD166Hòm Buff Ngẫu Nhiên', '&#B8F2E65 Bông Tuyết'],
  ['&#B8F2E62 Bông Tuyết', '&fx1 &e&lᴋᴇʏ ▶ &#707EF5&lʀ&#778FF3&lư&#7EA1F1&lơ&#86B2EE&lɴ&#8DC4EC&lɢ &#94D5EA&lɴ&lᴏ&lᴇ&lʟ'],
  ['&#B8F2E62 Bông Tuyết', '&#FF6B6BGói Bom Noel'],
  ['&fx2 &#FFD166Táo Vàng', '&fx2 &#FFB3C1Hộp Bùa Ngẫu Nhiên'],
  ['&#B8F2E63 Bông Tuyết', '&#B8F2E68 Bông Tuyết'],
  ['&#FFB3C1Hộp Bùa Ngẫu Nhiên', '&fx2 &#FFD166Hòm Buff Ngẫu Nhiên'],
  ['&#FFD1661 Ngôi Sao Giáng Sinh', '&#B8F2E6Danh hiệu &7[&#9FD8FF❄ &#FFFFFFC&#EEF3F8h&#DCE4EEr&#C9D3E0i&#B0C8E4s&#8FBCE8t&#6CAFEAm&#4AA2ECa&#2E95EEs &#9FD8FF❄&7]|&fKèm &#FFD1662 Ngôi Sao Giáng Sinh'],
  ['&#B8F2E62 Bông Tuyết', '&#FF6B6BGói Bom Noel'],
  ['&#FF6B6BGói Bom Noel', '&fx4 &#FFD166Táo Vàng'],
  ['&#B8F2E62 Bông Tuyết', '&#FF8FA3Túi Đồ Noel'],
  ['&fx1 &e&lᴋᴇʏ ▶ &#707EF5&lʀ&#778FF3&lư&#7EA1F1&lơ&#86B2EE&lɴ&#8DC4EC&lɢ &#94D5EA&lɴ&lᴏ&lᴇ&lʟ', '&fx1 &e&lᴋᴇʏ ▶ &#707EF5&lʀ&#778FF3&lư&#7EA1F1&lơ&#86B2EE&lɴ&#8DC4EC&lɢ &#94D5EA&lɴ&lᴏ&lᴇ&lʟ'],
  ['&#B8F2E6Danh hiệu &7[&#FFFFFFĐ&#E3F4FFê&#C7E9FFm &#ABDEFFĐ&#8FD3FFô&#73C8FFn&#57BDFFg&7]', '&#B8F2E6Tin nhắn hạ gục Noel|&fKèm &fx4 &#FFD166Táo Vàng'],
  ['&#B8F2E62 Bông Tuyết', '&#B8F2E68 Bông Tuyết'],
  ['&#FFD166Hòm Buff Ngẫu Nhiên', '&fx2 &#FFB3C1Hộp Bùa Ngẫu Nhiên'],
  ['&fx3 &#FFD166Táo Vàng', '&#FFD1661 Ngôi Sao Giáng Sinh'],
  ['&#B8F2E62 Bông Tuyết', '&#FF8FA3Túi Đồ Noel'],
  ['&#FFD1661 Ngôi Sao Giáng Sinh', '&#B8F2E6Phát Sáng Băng|&fKèm &#FFD1662 Ngôi Sao Giáng Sinh'],
  ['&#FFB3C1Hộp Bùa Ngẫu Nhiên', '&fx6 &#FFD166Táo Vàng'],
  ['&#B8F2E62 Bông Tuyết', '&fx1 &e&lᴋᴇʏ ▶ &#707EF5&lʀ&#778FF3&lư&#7EA1F1&lơ&#86B2EE&lɴ&#8DC4EC&lɢ &#94D5EA&lɴ&lᴏ&lᴇ&lʟ'],
  ['&#FFD166Hòm Buff Ngẫu Nhiên', '&fx2 &#FF6B6BGói Bom Noel'],
  ['&#FF6B6BGói Bom Noel', '&fx2 &#FFD166Hòm Buff Ngẫu Nhiên'],
  ['&#B8F2E63 Bông Tuyết', '&#B8F2E610 Bông Tuyết'],
  ['&#FF8FA3Túi Đồ Noel', '&#FFD1661 Ngôi Sao Giáng Sinh'],
  ['&fx3 &#FFD166Táo Vàng', '&#FF8FA3Túi Đồ Noel'],
  ['&#B8F2E63 Bông Tuyết', '&fx1 &e&lᴋᴇʏ ▶ &#707EF5&lʀ&#778FF3&lư&#7EA1F1&lơ&#86B2EE&lɴ&#8DC4EC&lɢ &#94D5EA&lɴ&lᴏ&lᴇ&lʟ'],
  ['&fx2 &#FFD166Hòm Buff Ngẫu Nhiên', '&#B8F2E610 Bông Tuyết'],
  ['&8[&#9DBCE4Skin&8] &#86A7E5&lᴡ&lɪ&lɴ&lᴛ&lᴇ&lʀ &lꜱ&lᴡ&lᴏ&lʀ&lᴅ|&7+4% sát thương lên người chơi',
    '&8[&#9DBCE4Skin&8] &#729EEE&lᴡ&#77A1ED&lɪ&#7CA5EC&lɴ&#80A8EB&lᴛ&#85ABE9&lᴇ&#8AAEE8&lʀ &#94B5E6&lᴊ&#98B8E5&lᴜ&#9DBCE4&lᴅ&#A2BFE3&lɢ&#A7C2E1&lᴍ&#ABC5E0&lᴇ&#B0C9DF&lɴ&#B5CCDE&lᴛ|&7Sức mạnh I khi cầm|&fKèm &#FFD1663 Ngôi Sao Giáng Sinh'],
];
// Cấp có quà nổi bật
export const PASS_HIGHLIGHT = [10, 15, 20, 30];

// Các khu trên cảnh 3D. view = [tâm x y z, khoảng cách, độ cao camera (rad), góc bắt đầu (rad)]
// all = cả 3 khu trong world noel cùng lúc, labels = nhãn bấm được trên cảnh
export const ZONES = {
  all: { parts: ['quangtruong', 'thunglung', 'boss'], name: 'Toàn bộ khu Noel', warp: '', view: [-60, 120, -510, 1300, 0.72, 0.05], fog: 0.0004, glass: 0.1,
    labels: [['quangtruong', 8, 110, 30], ['thunglung', -262, 120, -606], ['boss', 56, 250, -1045]] },
  quangtruong: { file: '/models/quang-truong.bin.gz', name: 'Quảng Trường', warp: '/warp noel', view: [8, 66, 30, 250, 0.52, 0.9], fog: 0.0028, glass: 0.1 },
  thunglung: { file: '/models/thung-lung-tuyet.bin.gz', name: 'Thung Lũng Tuyết', warp: '/warp farmnoel', view: [-286, 84, -598, 175, 0.95, 1.6], fog: 0.0032 },
  boss: { file: '/models/khu-boss.bin.gz', name: 'Khu Boss Yukio', warp: '/warp bossnoel', view: [56, 205, -1045, 190, 0.38, 0.6], fog: 0.0040 },
  parkour: { file: '/models/parkour.bin.gz', name: 'Parkour Cây Thông', warp: '', view: [0, 158, 0, 235, 0.1, 0.8], fog: 0.0035 },
};

// Vật phẩm hiện dạng khung chữ trong game (config.yml star, gui.yml ví sự kiện). Số trong ví là ví dụ.
export const ITEMS = {
  star: {
    icon: 'star', glint: true,
    name: '&#FFD166Ngôi Sao Giáng Sinh',
    lore: ['&fVật phẩm sự kiện Giáng Sinh.', '&fDùng để đổi món hiếm ở', '&fCửa Hàng Noel.', '', '&#B8F2E6Không mất khi chết.', '', '&8(&e/noel shop&8)'],
  },
  wallet: {
    icon: 'snow',
    name: '&#B8F2E6Ví sự kiện',
    lore: ['&fBông Tuyết: &#B8F2E6125', '&fNgôi Sao Giáng Sinh trong túi: &#FFD1663', '', '&fBông Tuyết còn nhận hôm nay:',
      '&7&l◦&7 Thung Lũng Tuyết: còn &a9 &7(đã nhận 6/15)', '&7&l◦&7 Hồ Băng: &cđã nhận đủ 10', '',
      '&7Tính chung các nick cùng mạng.', '&7Làm mới sau 5 giờ 12 phút'],
  },
};

// Thung Lũng Tuyết: 9 bãi Yêu Tinh + bãi Thủ Lĩnh (MyGenMobs spawners). x y w h = % trên ảnh bản đồ,
// pos = tâm bãi trong world noel (cho cảnh 3D)
export const PLOTS = [
  { id: 'yeutinh1', label: 'Bãi 1', x: 28.23, y: 38.46, w: 6.12, h: 8.65, pos: [-327.5, 87, -609.5], note: 'Bậc cao phía tây bắc' },
  { id: 'yeutinh2', label: 'Bãi 2', x: 39.8, y: 39.42, w: 6.12, h: 8.65, pos: [-293.5, 80, -607.5], note: 'Giữa phía tây' },
  { id: 'yeutinh3', label: 'Bãi 3', x: 49.66, y: 45.67, w: 6.12, h: 8.65, pos: [-264.5, 81, -594.5], note: 'Giữa thung lũng' },
  { id: 'yeutinh4', label: 'Bãi 4', x: 59.86, y: 31.73, w: 6.12, h: 8.65, pos: [-234.5, 83, -623.5], note: 'Phía đông bắc' },
  { id: 'yeutinh5', label: 'Bãi 5', x: 25.85, y: 52.4, w: 6.12, h: 8.65, pos: [-334.5, 93, -580.5], note: 'Bậc cao phía tây' },
  { id: 'yeutinh6', label: 'Bãi 6', x: 37.41, y: 55.77, w: 6.12, h: 8.65, pos: [-300.5, 80, -573.5], note: 'Giữa phía tây nam' },
  { id: 'yeutinh7', label: 'Bãi 7', x: 46.26, y: 60.1, w: 6.12, h: 8.65, pos: [-274.5, 83, -564.5], note: 'Phía nam' },
  { id: 'yeutinh8', label: 'Bãi 8', x: 28.91, y: 67.31, w: 6.12, h: 8.65, pos: [-325.5, 91, -549.5], note: 'Bậc cao phía tây nam' },
  { id: 'yeutinh9', label: 'Bãi 9', x: 37.76, y: 68.27, w: 6.12, h: 8.65, pos: [-299.5, 85, -547.5], note: 'Phía nam' },
  { id: 'thulinh', label: 'Thủ Lĩnh', x: 42.86, y: 22.6, w: 9.52, h: 13.46, pos: [-279.5, 81, -637.5], boss: true, note: 'Bãi lớn phía bắc' },
];

// Quái và boss: ảnh xoay 360 độ (public/img/xoay, chụp bằng tools/models). Tên = tên hiện trên đầu quái trong game.
export const MOBS = [
  { id: 'yeu-tinh-can-chien', name: '&#F4A261Yêu Tinh Cận Chiến', hp: 50, does: 'Lao vào chém gần.', where: 'farm' },
  { id: 'yeu-tinh-xa-thu', name: '&#8ECAE6Yêu Tinh Xạ Thủ', hp: 40, does: 'Đứng xa bắn tên.', where: 'farm' },
  { id: 'yeu-tinh-phap-su', name: '&#C3A6FFYêu Tinh Pháp Sư', hp: 40, does: 'Dùng phép từ xa.', where: 'farm' },
  { id: 'yeu-tinh-cai-nguc', name: '&#A8B3C2Yêu Tinh Cai Ngục', hp: 45, does: 'Quất roi xích.', where: 'farm' },
  { id: 'yeu-tinh-do-don', name: '&#E07A7AYêu Tinh Đỡ Đòn', hp: 80, does: 'Nhiều máu, đánh đau nhất.', where: 'farm' },
  { id: 'thu-linh-yeu-tinh', name: '&#7CFC9AThủ Lĩnh Yêu Tinh', hp: 600, does: 'Boss nhỏ, gọi thêm Yêu Tinh ra đánh cùng.', where: 'thulinh', boss: true },
  { id: 'boss-yukio', name: '&#9FD8FFBoss Yukio', hp: 1336, does: 'Rồng băng, ngủ cho tới khi có người lại gần. Biết bay và phun băng.', where: 'boss', boss: true, wide: true },
];
export const SPRITE = { frames: 32, cols: 8 };

// Hộp Quà Rơi: 6 kiểu hộp (config.yml gift-hunt.models), chữ nổi trên hộp (gift-hunt.holo)
export const GIFT_MODELS = ['qua-xanh', 'qua-trang', 'qua-vang', 'qua-noel-1', 'qua-noel-2', 'qua-noel-3'];
export const GIFT_SPRITE = { frames: 24, cols: 6 };
export const GIFT_HOLO = ['&#FFD166Hộp Quà Rơi', '&#7CFC9A[Click vào để nhặt quà]'];
export const GIFT_TOTAL = 37;
// Vị trí các hộp (world noel): [x, y, z]. Điền từ plugins/GenNoel/data.db bằng tools/gift_spots.py.
// Để trống thì trang không hiện điểm hộp quà.
export const GIFT_SPOTS = [];

// Parkour Cây Thông (world riêng): điểm bấm được trên cảnh 3D. pos = chỗ đứng, up = nhãn cao hơn bao nhiêu block
export const PARKOUR_PINS = [
  { label: 'Bắt đầu', pos: [13.5, 100, 0.5], up: 10, dist: 45,
    title: 'Điểm bắt đầu', text: 'Nằm trong nhà tuyết dưới chân cây thông. Đi qua cổng parkour là tới đây, bước ra cửa nhà tuyết là bắt đầu leo.' },
  { label: 'Đích', pos: [0.5, 215, 0.5], up: 4, dist: 40,
    title: 'Đích trên đỉnh cây', text: 'Dẫm lên tấm đích trên đỉnh để về đích. Lần đầu về đích nhận 100 Xu. Đường leo có 7 đoạn, có điểm lưu giữa đường.' },
];
