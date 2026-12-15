#!/bin/bash
# gen_images_v12.sh — 按 PRD V1.2 附录 A 新增 5 道菜配图：5 菜品图 + 28 步骤图
cd "$(dirname "$0")/../kitchen-assistant/public/images"

STYLE="暖色调自然光，中式家常厨房，真实美食摄影，画面干净聚焦，高清细节"
gen() { # $1=文件名 $2=提示词 $3=尺寸
  local out="$1" p="$2" s="${3:-1152x864}"
  if [ -s "$out" ]; then echo "SKIP $out"; return 0; fi
  for i in 1 2 3; do
    z-ai image -p "$p，$STYLE" -o "./$out" -s "$s" >/dev/null 2>&1
    if [ -s "$out" ]; then echo "OK $out"; return 0; fi
    echo "RETRY($i) $out"; sleep 3
  done
  echo "FAIL $out"; return 1
}

# ── 菜品大图（3:2，1344x768） ──
gen "disanxian.jpg" "地三鲜成品：白瓷盘中土豆块、茄子块、青椒块色泽油亮挂薄芡，点缀蒜末" 1344x768 &
gen "xihongshijidanmian.jpg" "西红柿鸡蛋面成品：大碗汤面红黄相映、蛋花金黄、番茄块软融，撒葱花" 1344x768 &
gen "xiaominanguazhou.jpg" "小米南瓜粥成品：金黄浓稠的粥面浮着软糯南瓜块，盛白瓷碗" 1344x768 &
gen "shuangpinai.jpg" "双皮奶成品：白瓷小碗中的奶冻莹白嫩滑、顶缀蜜红豆" 1344x768 &
gen "fengminglemengshui.jpg" "蜂蜜柠檬水成品：玻璃杯中柠檬薄片悬浮、蜂蜜水微黄透亮" 1344x768 &
wait

# ── A.4 地三鲜（素菜）6 步 ──
gen "a4-s1.jpg" "备料：切好的土豆滚刀块、茄子滚刀块与青椒块分盘摆放"
gen "a4-s2.jpg" "裹粉：茄子块与土豆块表面薄裹一层干淀粉"
gen "a4-s3.jpg" "炸制：油锅中土豆块炸至金黄捞出"
gen "a4-s4.jpg" "爆香：锅中蒜末小火爆香微黄"
gen "a4-s5.jpg" "合炒：土豆、茄子、青椒回锅大火翻炒"
gen "a4-s6.jpg" "成菜：淋入芡汁后食材挂亮芡的地三鲜成品"

# ── A.6 西红柿鸡蛋面（面食）6 步 ──
gen "a6-s1.jpg" "备料：切好的番茄滚刀块与打散的蛋液"
gen "a6-s2.jpg" "炒蛋：鸡蛋炒至金黄大块蛋花盛出"
gen "a6-s3.jpg" "炒番茄：番茄块入锅炒至软烂出汁"
gen "a6-s4.jpg" "汤底：调味后的红亮汤底大火烧开翻滚"
gen "a6-s5.jpg" "煮面：面条入汤锅煮至舒展"
gen "a6-s6.jpg" "盛碗：盛入大碗的西红柿鸡蛋面、蛋花与番茄块浮于汤面"

# ── A.7 小米南瓜粥（早餐）5 步 ──
gen "a7-s1.jpg" "浸泡：小米淘洗后清水浸泡"
gen "a7-s2.jpg" "切南瓜：南瓜去皮切小块摆放整齐"
gen "a7-s3.jpg" "煮开：小米与南瓜块冷水下锅大火烧开"
gen "a7-s4.jpg" "慢熬：小火慢熬中米粒开花、粥面泛米油"
gen "a7-s5.jpg" "盛碗：盛入瓷碗的金黄浓稠小米南瓜粥"

# ── A.8 双皮奶（甜品）6 步 ──
gen "a8-s1.jpg" "结皮：加热后的牛奶倒入瓷碗、表面结出薄奶皮"
gen "a8-s2.jpg" "打蛋：蛋清加白砂糖打散后过筛的细滑蛋液"
gen "a8-s3.jpg" "倒奶：沿碗边倒出牛奶、碗底留住整张奶皮"
gen "a8-s4.jpg" "混合：蛋清糖液与牛奶混合搅匀成奶蛋液"
gen "a8-s5.jpg" "回倒：奶蛋液缓缓倒回瓷碗、奶皮浮起"
gen "a8-s6.jpg" "蒸制：蒸好嫩滑的双皮奶顶缀蜜红豆"

# ── A.9 蜂蜜柠檬水（饮品）5 步 ──
gen "a9-s1.jpg" "切柠檬：搓洗后切好的柠檬薄片去籽"
gen "a9-s2.jpg" "捣汁：杯中柠檬片用勺轻捣出汁"
gen "a9-s3.jpg" "化蜜：蜂蜜入杯与温水搅匀化开"
gen "a9-s4.jpg" "冲调：搅匀后的蜂蜜柠檬水微黄透亮"
gen "a9-s5.jpg" "成品：玻璃杯中柠檬薄片悬浮的蜂蜜柠檬水"

echo "=== DONE ==="
ls -la | wc -l
