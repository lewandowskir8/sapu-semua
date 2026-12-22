# Sapu Semua

A Malaysian road-trip card game for 2 to 5 friends. Collect places, charge tolls, and be first to the target the host picks.

Play: https://lewandowskir8.github.io/sapu-semua/

One player presses **Host a room** and shares the invite link. No account needed. The host keeps the page open while everyone plays. You can also practise against bots.

The game is in `index.html`, with card photos in `img/`. Online rooms send encrypted messages through public MQTT relay servers, using [MQTT.js](https://github.com/mqttjs/MQTT.js), with Nostr relays on port 443 as a backup for strict networks.
