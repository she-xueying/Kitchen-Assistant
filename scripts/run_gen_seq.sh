#!/bin/bash
# run_gen_seq.sh — 顺序生成剩余图片（指数退避抗限流），幂等可重跑
cd "$(dirname "$0")/../kitchen-assistant/public/images" || exit 1
LOG=/tmp/gen_seq.log
while IFS= read -r line; do
  [ -z "$line" ] && continue
  IFS='|' read -r out p s <<< "$line"
  [ -s "$out" ] && continue
  ok=0
  for attempt in 1 2 3 4 5; do
    z-ai image -p "$p，暖色调自然光，中式家常厨房，真实美食摄影，画面干净聚焦，高清细节" -o "./$out" -s "$s" </dev/null >/dev/null 2>>/tmp/gen_err.log
    if [ -s "$out" ]; then ok=1; break; fi
    sleep $((attempt * 25))
  done
  if [ $ok -eq 1 ]; then
    echo "OK $out $(date +%H:%M:%S)" >> "$LOG"
  else
    echo "FAILED $out $(date +%H:%M:%S)" >> "$LOG"
  fi
  sleep 1
done < /home/z/my-project/scripts/prompts_v13.txt
echo "BATCH_DONE $(ls b*.jpg | wc -l)/187 $(date +%H:%M:%S)" >> "$LOG"
