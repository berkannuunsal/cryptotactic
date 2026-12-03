#!/usr/bin/env python3
"""CT Arena örnek botu (eğitim simülasyonu).

Bu dosya bir öneri ya da strateji tavsiyesi değildir; CT Arena API'sinin nasıl
kullanıldığını gösterir. Gerçek para yoktur: emirler sanal bot hesabında açılır.

Ne yapar?
  1. Günlük mumları okur, 20 ve 50 günlük basit ortalamayı hesaplar.
  2. Kısa ortalama uzun ortalamanın üstündeyse ve açık pozisyon yoksa stoplu
     bir long açar. Altına inerse açık pozisyonu kapatır.
  3. Bir kez çalışır ve çıkar. Zamanlayıcıyla (cron, Görev Zamanlayıcı) günde
     bir kez çalıştırabilirsin.

Kurulum:
  - Arena'da Geliştirici sekmesinden bir sanal anahtar oluştur (ct_sim_ ile başlar).
  - Anahtarı ortam değişkenine koy:  export CT_ARENA_KEY=ct_sim_...
  - Çalıştır:  python3 ornek-bot.py

Bu betiğe asla gerçek bir borsa anahtarı yazma; yalnızca ct_sim_ anahtarı çalışır.
Sınır: anahtar başına dakikada 60 istek.
"""
import json
import os
import sys
import urllib.error
import urllib.request

API = "https://api.cryptotacticofficial.com/api/arena"
KEY = os.environ.get("CT_ARENA_KEY", "")
SYMBOL = "BTC"          # CTE, BTC, ETH, SOL (mum verisi bu dört sembolde var)
AMOUNT = 500            # sanal USDT
STOP_PCT = 0.05         # girişin yüzde 5 altına stop
FAST, SLOW = 20, 50


def call(path, body=None, method=None):
    req = urllib.request.Request(API + path, method=method or ("POST" if body is not None else "GET"))
    req.add_header("Accept", "application/json")
    if KEY:
        req.add_header("Authorization", "Bearer " + KEY)
    data = None
    if body is not None:
        data = json.dumps(body).encode()
        req.add_header("Content-Type", "application/json")
    try:
        with urllib.request.urlopen(req, data, timeout=20) as r:
            return json.loads(r.read())
    except urllib.error.HTTPError as e:
        try:
            msg = json.loads(e.read()).get("error", "")
        except Exception:
            msg = ""
        sys.exit(f"API hatası {e.code}: {msg}")


def sma(values, n):
    return sum(values[-n:]) / n


def main():
    if not KEY.startswith("ct_sim_"):
        sys.exit("CT_ARENA_KEY ortam değişkenine ct_sim_ ile başlayan sanal anahtarını yaz.")
    candles = call(f"/candles?symbol={SYMBOL}&interval=1d&limit={SLOW + 5}")["candles"]
    closes = [c[4] for c in candles[:-1]]          # son mum henüz kapanmadı, onu sayma
    if len(closes) < SLOW:
        sys.exit("Yeterli mum yok.")
    fast, slow = sma(closes, FAST), sma(closes, SLOW)
    price = call("/prices")["price"][SYMBOL]
    open_pos = [p for p in call("/positions")["positions"] if p["symbol"] == SYMBOL]
    print(f"{SYMBOL}: fiyat {price:.2f}, {FAST}g ort. {fast:.2f}, {SLOW}g ort. {slow:.2f}, açık pozisyon {len(open_pos)}")

    if fast > slow and not open_pos:
        r = call("/orders", {"symbol": SYMBOL, "side": "long", "type": "market", "amount": AMOUNT,
                             "leverage": 1, "stop": round(price * (1 - STOP_PCT), 2)})
        print("Long açıldı:", r.get("status"), "dolum", r.get("fill_price"))
    elif fast < slow and open_pos:
        for p in open_pos:
            r = call(f"/positions/{p['id']}/close", {})
            print("Pozisyon kapatıldı:", p["id"], r.get("status", ""))
    else:
        print("Yapılacak bir şey yok.")
    b = call("/balance")
    print(f"Öz sermaye {b['equity']:.2f}, nakit {b['cash']:.2f} (sanal USDT)")


if __name__ == "__main__":
    main()
