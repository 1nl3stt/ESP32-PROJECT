#pragma once
#include <HTTPClient.h>
#include <WiFiClientSecure.h>

extern void handleNote(const String& body);

inline void writeWavHeader(uint8_t* hdr, uint32_t pcmBytes, uint32_t sampleRate = 16000) {
  uint32_t byteRate = sampleRate * 2;
  uint32_t riffSize = 36 + pcmBytes;
  memcpy(hdr, "RIFF", 4);
  memcpy(hdr + 4, &riffSize, 4);
  memcpy(hdr + 8, "WAVEfmt ", 8);
  uint32_t fmtSize = 16;
  uint16_t audioFmt = 1, channels = 1, blockAlign = 2, bitsPerSample = 16;
  memcpy(hdr + 16, &fmtSize, 4);
  memcpy(hdr + 20, &audioFmt, 2);
  memcpy(hdr + 22, &channels, 2);
  memcpy(hdr + 24, &sampleRate, 4);
  memcpy(hdr + 28, &byteRate, 4);
  memcpy(hdr + 32, &blockAlign, 2);
  memcpy(hdr + 34, &bitsPerSample, 2);
  memcpy(hdr + 36, "data", 4);
  memcpy(hdr + 40, &pcmBytes, 4);
}

inline int uploadWavToVercel(const uint8_t* pcmData, size_t pcmLen, float durationSec) {
  if (WiFi.status() != WL_CONNECTED || pcmLen == 0) return -1;
  WiFiClientSecure client;
  client.setInsecure();

  size_t totalLen = 44 + pcmLen;
  uint8_t* buf = (uint8_t*)malloc(totalLen);
  if (!buf) return -2;

  writeWavHeader(buf, (uint32_t)pcmLen, 16000);
  memcpy(buf + 44, pcmData, pcmLen);

  HTTPClient http;
  String url = String(DEFAULT_HOST) + "/api/upload?course=" + COURSE_NAME +
               "&topic=" + TOPIC_NAME + "&duration_sec=" + String(durationSec, 1);
  http.begin(client, url);
  http.addHeader("Authorization", String("Bearer ") + DEFAULT_TOKEN);
  http.addHeader("Content-Type", "audio/wav");

  int code = http.POST(buf, totalLen);
  http.end();
  free(buf);
  return code;
}

inline void syncNoteFromVercel() {
  if (WiFi.status() != WL_CONNECTED) return;
  WiFiClientSecure client;
  client.setInsecure();

  HTTPClient http;
  String url = String(DEFAULT_HOST) + "/api/note?course=" + COURSE_NAME;
  http.begin(client, url);
  http.addHeader("Authorization", String("Bearer ") + DEFAULT_TOKEN);

  int code = http.GET();
  if (code == 200) {
    String body = http.getString();
    body.trim();
    if (body.startsWith("NOTE:")) {
      handleNote(body.substring(5));
    }
  }
  http.end();
}