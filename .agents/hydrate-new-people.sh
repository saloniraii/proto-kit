#!/usr/bin/env bash
# Download Slack avatars for 17 newly-added people, then merge their
# slack IDs + photo paths into the maps.
set -uo pipefail   # don't abort on per-download failures

AVATAR_DIR="/Users/arapp/Claude Projects/Field Service UX/assets/avatars"
cd "$AVATAR_DIR"

# email|slackId|slug|photo-url
cat <<'EOF' > /tmp/new-people.tsv
aadinarayan@salesforce.com	U01G89M5PSP	aadinarayan	https://secure.gravatar.com/avatar/e50fbdcdb8ada6c29ef785c95766f6ea.jpg?s=512
kmcarthur@salesforce.com	U02TF5S1919	kmcarthur	https://avatars.slack-edge.com/2022-02-01/3042861729508_54d67ee95cc8de8e7643_original.jpg
aaull@salesforce.com	U085FFF5WN5	aaull	https://avatars.slack-edge.com/2026-02-25/10579613016102_140f42fa78d55935fd11_original.png
b.thompson@salesforce.com	U062441DS2Z	b-thompson	https://avatars.slack-edge.com/2023-11-06/6175812786032_7b1ac1bd531fc17a6e0e_original.png
brittany.smith@salesforce.com	U033F2M3K09	brittany-smith	https://avatars.slack-edge.com/2022-03-15/3268110836560_2b3b959e6c198d215d75_original.jpg
fabricio.novak@salesforce.com	U02EVEZBJP8	fabricio-novak	https://avatars.slack-edge.com/2021-11-01/2672636492979_a7de427f151a4ef920fd_original.jpg
jinlong.liu@salesforce.com	W01B45UGUP9	jinlong-liu	https://avatars.slack-edge.com/2024-07-19/7473739529888_178aa72bb788d6f1d3a5_original.jpg
jessica.osias@salesforce.com	U080VC88W0N	jessica-osias	https://avatars.slack-edge.com/2024-12-02/8109913757525_f67076470d32e6696664_original.jpg
lynda.nguyen@salesforce.com	U09FDSDD9CZ	lynda-nguyen	https://avatars.slack-edge.com/2026-04-22/10978260426820_3029fb720bf8a72582e8_original.jpg
mrussell@salesforce.com	WAR5JMS4C	mrussell	https://avatars.slack-edge.com/2016-10-26/96595222737_ce79cf9345f3706f2f0f_original.jpg
mbruneel@salesforce.com	U060N7MA9M4	mbruneel	https://avatars.slack-edge.com/2023-11-06/6154882972340_13b4ff6b9228e218c30b_original.jpg
ruchika.mittal@salesforce.com	WPXD6UPK3	ruchika-mittal	https://avatars.slack-edge.com/2024-02-06/6619362737056_4087b43923c8ac4ba452_original.jpg
steven.shyu@salesforce.com	WJP2ZT1QR	steven-shyu	https://avatars.slack-edge.com/2020-04-01/1032866599937_7aa6841443bd685d7f79_original.jpg
vocampo@salesforce.com	WMWBN817B	vocampo	https://avatars.slack-edge.com/2021-09-22/2517906145205_36b1703b494e0a158538_original.jpg
vineeth.nair@salesforce.com	WAEDZEAGM	vineeth-nair	https://avatars.slack-edge.com/2025-09-28/9597432004678_8f498d404106c1eee4ad_original.png
xgata@salesforce.com	U0470T4RW77	xgata	https://avatars.slack-edge.com/2022-11-14/4372588209412_6196c61e7c9f20ad3134_original.jpg
yuha.kim@salesforce.com	U0852NS4JLA	yuha-kim	https://avatars.slack-edge.com/2024-12-17/8190684228148_1f47d5c198a0897fcdc4_original.png
EOF

while IFS=$'\t' read -r email slack slug url; do
    target="${slug}.jpg"
    if [[ -s "$target" ]]; then
        echo "  skip  $target (exists)"
        continue
    fi
    echo "  fetch $target <- $url"
    if curl -sS -L --connect-timeout 10 --max-time 30 --retry 2 -o "$target" "$url"; then
        sips -Z 192 -s format jpeg -s formatOptions 85 "$target" --out "$target" > /dev/null 2>&1 || {
            echo "    ⚠ sips failed for $target"
        }
    else
        echo "    ⚠ curl failed for $target"
        rm -f "$target"
    fi
done < /tmp/new-people.tsv

echo
echo "Done downloading."

# Update map files
python3 <<'PY'
import json
from pathlib import Path

ROOT = Path("/Users/arapp/Claude Projects/Field Service UX")
av_map = json.load(open(ROOT / ".agents/avatars-map.json"))
sl_map = json.load(open(ROOT / ".agents/slack-ids.json"))

with open("/tmp/new-people.tsv") as f:
    for line in f:
        email, slack, slug, _ = line.rstrip("\n").split("\t")
        photo_path = f"assets/avatars/{slug}.jpg"
        full = ROOT / photo_path
        if full.exists() and full.stat().st_size > 0:
            av_map["byEmail"][email] = photo_path
        sl_map["byEmail"][email] = slack

json.dump(av_map, open(ROOT / ".agents/avatars-map.json", "w"), indent=2)
json.dump(sl_map, open(ROOT / ".agents/slack-ids.json", "w"), indent=2)
print(f"  avatars-map: {len(av_map['byEmail'])} entries")
print(f"  slack-ids: {len(sl_map['byEmail'])} entries")
PY
