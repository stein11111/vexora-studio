# Vexora Studio

Aus einer Idee wird ein 3D-Klötzchen-Video (9:16, MP4) mit Stimme, Untertiteln, Geräuschen und Cover. Alles wird auf dem Gerät gebaut, Storys und Videos bleiben dort.

**App öffnen:** https://stein11111.github.io/vexora-studio/
In Safari auf Teilen tippen, dann auf „Zum Home-Bildschirm“.

## Aufbau
- `index.html` Oberfläche und Regeln fürs Schreiben
- `host.js` Speicher (IndexedDB), Speichern/Teilen, Schreib-KI (freie Modelle über Kilo, ohne Schlüssel)
- `sw.js` Offline-Betrieb
- `lib/film.js` Regie, Kamera, Untertitel, Sticker, Cover, Export; `lib/welt.js` Orte und Figuren; `lib/ton.js` Geräusche, Raumklang, Musik; `lib/voice-worker.js` Stimmen
- `storys/` fertige Storys, je `<id>.json` (Story und Regie), `<id>.mp3` + `<id>.voice.json` (vorab eingesprochen, Zeiten je Wort), `<id>.jpg` (Cover); Liste in `index.json`

## Verwendete Teile
- Englische Stimmen: [Kokoro-82M](https://huggingface.co/hexgrad/Kokoro-82M), Apache 2.0, ONNX-Fassung mit eigenem Eingang für Betonung
- Deutsche Stimmen: [Piper](https://huggingface.co/rhasspy/piper-voices), Datensätze Thorsten-Voice und Kerstin, CC0
- Eingesprochene Storys: [Chatterbox](https://github.com/resemble-ai/chatterbox), MIT
- Laute: [eSpeak NG](https://github.com/espeak-ng/espeak-ng) über piper-phonemize, GPL 3.0
- [three.js](https://github.com/mrdoob/three.js) MIT, [Mediabunny](https://github.com/Vanilagy/mediabunny) MPL 2.0, [ONNX Runtime Web](https://github.com/microsoft/onnxruntime) MIT, Schriften Outfit und Inter, OFL
