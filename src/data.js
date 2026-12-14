// Số liệu sự kiện, chép từ GenNoel-0.1.0.jar (14/12/2026): config.yml, quests.yml, calendar.yml, shop.yml,
// battlepass.yml. Tên vật phẩm giữ nguyên chuỗi màu của game (&#RRGGBB, &l...), web tự tô màu.
// Đổi config trên server thì sửa lại ở đây cho khớp.

export const SERVER = {
  ip: 'mc.minerua.com',
  version: '1.21.11',
  discord: 'https://discord.gg/nxyguYa2N2',
};

// Giờ Việt Nam (+07:00). Sự kiện mở từ 00:00 ngày start tới hết ngày end. Cửa hàng đóng 00:00 ngày shopClose.
export const DATES = {
  start: '2026-12-15T00:00:00+07:00',
  end: '2027-01-05T00:00:00+07:00',
  shopClose: '2027-01-06T00:00:00+07:00',
  bossHour: 21,
  bossMinute: 30,
};

// Lịch Quà Noel: mỗi ngày 1 Bông Tuyết, ngày đặc biệt thêm quà (calendar.yml)
export const CALENDAR_SPECIAL = {
  '2026-12-21': ['1 Ngôi Sao Giáng Sinh'],
  '2026-12-24': ['1 Ngôi Sao Giáng Sinh', '1 Chìa Hòm Bắc Cực'],
  '2026-12-28': ['1 Ngôi Sao Giáng Sinh'],
  '2027-01-01': ['1 Ngôi Sao Giáng Sinh', '1 Chìa Hòm Bắc Cực'],
  '2027-01-04': ['1 Ngôi Sao Giáng Sinh'],
};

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

export const SHOP = [
  { name: '&#9BF26B&lPhiếu Rank &x&9&B&F&2&6&B&lʜ&x&7&7&D&B&6&1&lᴇ&x&5&3&C&5&5&8&lʀ&x&2&F&A&E&4&E&lᴏ &7(Theo mùa)', lore: ['Rank Hero tới hết mùa này.'], snow: 300, stars: 6, limit: 1, tag: 'rank' },
  { name: '&#F2FFF7&lʀ&#E8FCF0&lɪ&#DDF8EA&lᴍ&#D2F5E3&lᴇ&#C8F1DC&lɢ&#BEEED6&lᴜ&#B3EACF&lᴀ&#A8E7C8&lʀ&#9EE4C2&lᴅ &#94E0BB&lʜ&#89DDB5&lᴇ&#7ED9AE&lʟ&#74D6A7&lᴍ&#6AD2A1&lᴇ&#5FCF9A&lᴛ', lore: ['Mũ giáp bộ Rimeguard.'], snow: 220, stars: 1, limit: 1, tag: 'rimeguard' },
  { name: '&#F2FFF7&lʀ&#EAFCF2&lɪ&#E2FAED&lᴍ&#DAF7E8&lᴇ&#D1F4E2&lɢ&#C9F2DD&lᴜ&#C1EFD8&lᴀ&#B9ECD3&lʀ&#B1EACE&lᴅ &#A8E7C8&lᴄ&#A0E4C3&lʜ&#98E2BE&lᴇ&#90DFB9&lꜱ&#88DCB4&lᴛ&#80DAAF&lᴘ&#78D7AA&lʟ&#6FD4A4&lᴀ&#67D29F&lᴛ&#5FCF9A&lᴇ', lore: ['Áo giáp bộ Rimeguard.'], snow: 220, stars: 1, limit: 1, tag: 'rimeguard' },
  { name: '&#F2FFF7&lʀ&#E9FCF1&lɪ&#E0F9EB&lᴍ&#D6F6E6&lᴇ&#CDF3E0&lɢ&#C4F0DA&lᴜ&#BBEDD4&lᴀ&#B2EACE&lʀ&#A8E7C8&lᴅ &#9FE4C3&lʟ&#96E1BD&lᴇ&#8DDEB7&lɢ&#84DBB1&lɢ&#7BD8AB&lɪ&#71D5A6&lɴ&#68D2A0&lɢ&#5FCF9A&lꜱ', lore: ['Quần giáp bộ Rimeguard.'], snow: 220, stars: 1, limit: 1, tag: 'rimeguard' },
  { name: '&#F2FFF7&lʀ&#E7FBF0&lɪ&#DBF8E9&lᴍ&#D0F4E2&lᴇ&#C5F0DA&lɢ&#B9EDD3&lᴜ&#AEE9CC&lᴀ&#A3E5C5&lʀ&#98E1BE&lᴅ &#8CDEB7&lʙ&#81DAAF&lᴏ&#76D6A8&lᴏ&#6AD3A1&lᴛ&#5FCF9A&lꜱ', lore: ['Giày giáp bộ Rimeguard.'], snow: 220, stars: 1, limit: 1, tag: 'rimeguard' },
  { name: '&#FF8FA3Túi Đồ Noel', lore: ['Mở ra 1 bộ giáp đủ 4 món', '(Netherite P2 - P4, Kim Cương P3)', 'hoặc kiếm Netherite Sắc Bén IV.'], snow: 120, stars: 0, limit: 4 },
  { name: '&#FFB3C1&lHộp Bùa Ngẫu Nhiên', lore: ['Mở ra 1 Bùa ngẫu nhiên.'], snow: 40, stars: 0, limit: 7 },
  { name: '&#FF6B6BGói Bom Noel', lore: ['Mở ra 3 lượt bom thường.'], snow: 30, stars: 0, limit: 7 },
  { name: '&#FFD166Hòm Buff Ngẫu Nhiên', lore: ['Mở ra 1 Buff ngẫu nhiên.'], snow: 25, stars: 0, limit: 7 },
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
  ['&#B8F2E62 Bông Tuyết', '&fx1 &#B8F2E6Chìa Hòm Bắc Cực'],
  ['&#B8F2E62 Bông Tuyết', '&#FF6B6BGói Bom Noel'],
  ['&fx2 &#FFD166Táo Vàng', '&fx2 &#FFB3C1Hộp Bùa Ngẫu Nhiên'],
  ['&#B8F2E63 Bông Tuyết', '&#B8F2E68 Bông Tuyết'],
  ['&#FFB3C1Hộp Bùa Ngẫu Nhiên', '&fx2 &#FFD166Hòm Buff Ngẫu Nhiên'],
  ['&#FFD1661 Ngôi Sao Giáng Sinh', '&#B8F2E6Danh hiệu &7[&#9FD8FF❄ &#FFFFFFC&#EEF3F8h&#DCE4EEr&#C9D3E0i&#B0C8E4s&#8FBCE8t&#6CAFEAm&#4AA2ECa&#2E95EEs &#9FD8FF❄&7]|&fKèm &#FFD1662 Ngôi Sao Giáng Sinh'],
  ['&#B8F2E62 Bông Tuyết', '&#FF6B6BGói Bom Noel'],
  ['&#FF6B6BGói Bom Noel', '&fx4 &#FFD166Táo Vàng'],
  ['&#B8F2E62 Bông Tuyết', '&#FF8FA3Túi Đồ Noel'],
  ['&fx1 &#B8F2E6Chìa Hòm Bắc Cực', '&fx1 &#B8F2E6Chìa Hòm Bắc Cực'],
  ['&#B8F2E6Danh hiệu &7[&#FFFFFFĐ&#E3F4FFê&#C7E9FFm &#ABDEFFĐ&#8FD3FFô&#73C8FFn&#57BDFFg&7]', '&#B8F2E6Tin nhắn hạ gục Noel|&fKèm &fx4 &#FFD166Táo Vàng'],
  ['&#B8F2E62 Bông Tuyết', '&#B8F2E68 Bông Tuyết'],
  ['&#FFD166Hòm Buff Ngẫu Nhiên', '&fx2 &#FFB3C1Hộp Bùa Ngẫu Nhiên'],
  ['&fx3 &#FFD166Táo Vàng', '&#FFD1661 Ngôi Sao Giáng Sinh'],
  ['&#B8F2E62 Bông Tuyết', '&#FF8FA3Túi Đồ Noel'],
  ['&#FFD1661 Ngôi Sao Giáng Sinh', '&#B8F2E6Phát Sáng Băng|&fKèm &#FFD1662 Ngôi Sao Giáng Sinh'],
  ['&#FFB3C1Hộp Bùa Ngẫu Nhiên', '&fx6 &#FFD166Táo Vàng'],
  ['&#B8F2E62 Bông Tuyết', '&fx1 &#B8F2E6Chìa Hòm Bắc Cực'],
  ['&#FFD166Hòm Buff Ngẫu Nhiên', '&fx2 &#FF6B6BGói Bom Noel'],
  ['&#FF6B6BGói Bom Noel', '&fx2 &#FFD166Hòm Buff Ngẫu Nhiên'],
  ['&#B8F2E63 Bông Tuyết', '&#B8F2E610 Bông Tuyết'],
  ['&#FF8FA3Túi Đồ Noel', '&#FFD1661 Ngôi Sao Giáng Sinh'],
  ['&fx3 &#FFD166Táo Vàng', '&#FF8FA3Túi Đồ Noel'],
  ['&#B8F2E63 Bông Tuyết', '&fx1 &#B8F2E6Chìa Hòm Bắc Cực'],
  ['&fx2 &#FFD166Hòm Buff Ngẫu Nhiên', '&#B8F2E610 Bông Tuyết'],
  ['&8[&#9DBCE4Skin&8] &#86A7E5&lᴡ&lɪ&lɴ&lᴛ&lᴇ&lʀ &lꜱ&lᴡ&lᴏ&lʀ&lᴅ|&7+4% sát thương lên người chơi',
    '&8[&#9DBCE4Skin&8] &#729EEE&lᴡ&#77A1ED&lɪ&#7CA5EC&lɴ&#80A8EB&lᴛ&#85ABE9&lᴇ&#8AAEE8&lʀ &#94B5E6&lᴊ&#98B8E5&lᴜ&#9DBCE4&lᴅ&#A2BFE3&lɢ&#A7C2E1&lᴍ&#ABC5E0&lᴇ&#B0C9DF&lɴ&#B5CCDE&lᴛ|&7Sức mạnh I khi cầm|&fKèm &#FFD1663 Ngôi Sao Giáng Sinh'],
];
// Cấp có quà nổi bật
export const PASS_HIGHLIGHT = [10, 15, 20, 30];

// Các khu trên cảnh 3D. view = [tâm x y z, khoảng cách, độ cao camera (rad), góc bắt đầu (rad)]
export const ZONES = {
  quangtruong: { file: '/models/quang-truong.bin.gz', name: 'Quảng Trường', warp: '/warp noel', view: [8, 66, 30, 250, 0.52, 0.9], fog: 0.0028, glass: 0.1 },
  thunglung: { file: '/models/thung-lung-tuyet.bin.gz', name: 'Thung Lũng Tuyết', warp: '/warp farmnoel', view: [-262, 80, -606, 300, 0.7, 1.75], fog: 0.0032 },
  boss: { file: '/models/khu-boss.bin.gz', name: 'Khu Boss Yukio', warp: '/warp bossnoel', view: [56, 205, -1045, 190, 0.38, 0.6], fog: 0.0040 },
  parkour: { file: '/models/parkour.bin.gz', name: 'Parkour Cây Thông', warp: '', view: [0, 158, 0, 235, 0.1, 0.8], fog: 0.0035 },
};
