#!/bin/bash
IFS='|' read -r out p s <<< "$1"
cd "$(dirname "$0")/../kitchen-assistant/public/images" || exit 1
[ -s "$out" ] && exit 0
STYLE="暖色调自然光，中式家常厨房，真实美食摄影，画面干净聚焦，高清细节"
for i in 1 2 3 4 5 6; do
  z-ai image -p "$p，$STYLE" -o "./$out" -s "$s" </dev/null >/dev/null 2>>/tmp/gen_err.log
  if [ -s "$out" ]; then echo "OK $out"; exit 0; fi
  sleep $((i*15))
done
echo "FAILED $out"
exit 1
