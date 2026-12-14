#!/bin/sh
# Chụp lại toàn bộ ảnh xoay vào public/img/xoay. Model gốc (hàng mua) chép vào .work/models trước, xem README.
O=public/img/xoay
mkdir -p $O
M="frames=32&size=320&cols=8&start=150&pitch=10"
for p in am_goblin_melee:yeu-tinh-can-chien am_goblin_ranger:yeu-tinh-xa-thu am_goblin_mage:yeu-tinh-phap-su \
         am_goblin_brute:yeu-tinh-do-don am_goblin_boss:thu-linh-yeu-tinh; do
  sh tools/models/render.sh "m=/.work/models/${p%%:*}.bbmodel&$M" $O/${p##*:}.webp 80
done
# Cai Ngục: trong game ẩn sợi xích chain1 (partvis của MythicMobs)
sh tools/models/render.sh "m=/.work/models/am_goblin_whip.bbmodel&hide=chain1&$M" $O/yeu-tinh-cai-nguc.webp 80
sh tools/models/render.sh "m=/.work/models/lrd_yukio.bbmodel&anim=idle_awake&hide=h_breathtarget&frames=32&size=400&cols=8&start=150&pitch=14" $O/boss-yukio.webp 80
G="frames=24&size=220&cols=6&start=150&pitch=18"
for p in green_big_present:qua-xanh white_big_present:qua-trang yellow_big_present:qua-vang \
         christmasbox1:qua-noel-1 christmasbox2:qua-noel-2 christmasbox3:qua-noel-3; do
  sh tools/models/render.sh "m=/.work/models/${p%%:*}.json&$G" $O/${p##*:}.webp 82
done
