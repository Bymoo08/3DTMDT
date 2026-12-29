import asyncio
import hashlib
import json
import os
import re
import threading
import time
from datetime import datetime
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from urllib import request as urllib_request
from urllib.error import URLError
from urllib.parse import parse_qs, quote, urlparse

try:
    import edge_tts
except ImportError:
    edge_tts = None

BASE_DIR = os.path.dirname(os.path.abspath(__file__))
CONFIG_PATH = os.path.join(BASE_DIR, "zalo_config.json")
TTS_CACHE_DIR = os.path.join(BASE_DIR, "assets", "voices", "cache")
os.makedirs(TTS_CACHE_DIR, exist_ok=True)
CONFIG_LOCK = threading.Lock()


def normalize_vn_phone(raw: str) -> str:
    digits = re.sub(r"\D+", "", raw or "")
    if digits.startswith("0") and len(digits) >= 9:
        return "84" + digits[1:]
    return digits


def load_schedule_config() -> dict:
    default_cfg = {
        "enabled": False,
        "phone": "",
        "sendTime": "18:00",
        "apiUrl": "",
        "token": "",
        "lastSentDate": "",
        "lastStatus": "Chưa bật lịch tự động",
    }
    with CONFIG_LOCK:
        if os.path.exists(CONFIG_PATH):
            try:
                with open(CONFIG_PATH, "r", encoding="utf-8") as f:
                    data = json.load(f)
                default_cfg.update({k: v for k, v in data.items() if k in default_cfg})
            except Exception:
                pass
    return default_cfg


def save_schedule_config(updates: dict) -> dict:
    cfg = load_schedule_config()
    cfg.update(updates)
    with CONFIG_LOCK:
        with open(CONFIG_PATH, "w", encoding="utf-8") as f:
            json.dump(cfg, f, ensure_ascii=False, indent=2)
    return cfg


def send_via_bot_api(phone: str, message: str, api_url: str, token: str) -> bool:
    if not api_url or not api_url.startswith("https://"):
        return False
    headers = {"Content-Type": "application/json"}
    if token:
        headers["Authorization"] = f"Bearer {token}"
        headers["access_token"] = token
    try:
        req = urllib_request.Request(
            api_url,
            data=json.dumps({"phone": phone, "message": message, "text": message}).encode("utf-8"),
            headers=headers,
            method="POST",
        )
        with urllib_request.urlopen(req, timeout=10) as resp:
            return 200 <= resp.status < 300
    except URLError:
        return False


def build_server_daily_report() -> str:
    now = datetime.now()
    return (
        f"📊 BÁO CÁO VẬN HÀNH NGÀY {now.strftime('%d/%m/%Y')} ({now.strftime('%H:%M')})\n"
        f"🏢 Trụ sở Điều hành TMĐT & Logistics 3D\n"
        f"👔 Ban Giám đốc: Nguyễn Đức Kiên (CEO) & Phan Bá Định (COO)\n"
        f"• Hệ thống 10 AI Agents & Loading Bay đang vận hành ổn định (98,4% giao thành công)."
    )


def scheduler_loop():
    while True:
        time.sleep(20)
        cfg = load_schedule_config()
        if not cfg.get("enabled"):
            continue
        phone = normalize_vn_phone(cfg.get("phone", ""))
        if len(phone) < 9:
            continue

        now = datetime.now()
        today = now.strftime("%Y-%m-%d")
        hhmm = now.strftime("%H:%M")
        if cfg.get("lastSentDate") == today:
            continue
        if hhmm != cfg.get("sendTime"):
            continue

        api_url = (cfg.get("apiUrl") or os.environ.get("ZALO_BOT_API_URL", "")).strip()
        token = (cfg.get("token") or os.environ.get("ZALO_BOT_TOKEN", "")).strip()
        if api_url:
            ok = send_via_bot_api(phone, build_server_daily_report(), api_url, token)
            status_msg = (
                f"✅ Đã tự động gửi tới {phone} lúc {hhmm} ngày {now.strftime('%d/%m/%Y')}"
                if ok
                else f"⚠️ Gửi tự động qua Bot API thất bại lúc {hhmm} (kiểm tra URL/Token)"
            )
            save_schedule_config({"lastSentDate": today, "lastStatus": status_msg})


def _split_tts_chunks(text: str, max_len: int = 165) -> list:
    parts = re.split(r"(?<=[.!?,;:])\s+", text.strip())
    chunks = []
    cur = ""
    for p in parts:
        if not p:
            continue
        if len(cur) + len(p) + 1 <= max_len:
            cur = f"{cur} {p}".strip()
        else:
            if cur:
                chunks.append(cur)
            while len(p) > max_len:
                cut = p.rfind(" ", 0, max_len)
                if cut < 40:
                    cut = max_len
                chunks.append(p[:cut].strip())
                p = p[cut:].strip()
            cur = p
    if cur:
        chunks.append(cur)
    return chunks or [text[:max_len]]


def synthesize_vn_mp3(text: str, voice: str, out_path: str) -> bool:
    # Tier 1: Microsoft Edge Neural Vietnamese TTS (with retry)
    if edge_tts is not None:
        for attempt in range(2):
            try:
                asyncio.run(edge_tts.Communicate(text, voice=voice, rate="+6%").save(out_path))
                if os.path.exists(out_path) and os.path.getsize(out_path) > 512:
                    return True
            except Exception:
                time.sleep(0.25)

    # Tier 2: Reliable Google Translate Vietnamese Female TTS (chunked MP3 stream, zero API key needed!)
    try:
        chunks = _split_tts_chunks(text, 165)
        buf = bytearray()
        for ch in chunks:
            url = (
                "https://translate.googleapis.com/translate_tts"
                f"?ie=UTF-8&client=gtx&tl=vi&q={quote(ch)}"
            )
            req = urllib_request.Request(
                url,
                headers={"User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36"},
            )
            with urllib_request.urlopen(req, timeout=12) as resp:
                data = resp.read()
                if data:
                    buf.extend(data)
        if len(buf) > 512:
            with open(out_path, "wb") as f:
                f.write(buf)
            return True
    except Exception:
        pass
    return False


class SmartHQHandler(SimpleHTTPRequestHandler):
    def end_headers(self):
        if self.path.split("?")[0].endswith(".mp3"):
            self.send_header("Cache-Control", "public, max-age=86400")
        else:
            self.send_header("Cache-Control", "no-store, no-cache, must-revalidate, max-age=0")
            self.send_header("Pragma", "no-cache")
            self.send_header("Expires", "0")
        super().end_headers()

    def _send_json(self, status: int, payload: dict):
        body = json.dumps(payload, ensure_ascii=False).encode("utf-8")
        self.send_response(status)
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Content-Length", str(len(body)))
        self.end_headers()
        self.wfile.write(body)

    def do_GET(self):
        parsed = urlparse(self.path)
        path = parsed.path
        if path == "/api/tts":
            qs = parse_qs(parsed.query)
            text = (qs.get("text", [""])[0] or "").strip()[:480]
            voice = (qs.get("voice", ["vi-VN-HoaiMyNeural"])[0] or "vi-VN-HoaiMyNeural").strip()
            if voice not in ("vi-VN-HoaiMyNeural", "vi-VN-NamMinhNeural"):
                voice = "vi-VN-HoaiMyNeural"
            if not text:
                self._send_json(400, {"success": False, "error": "Empty text"})
                return
            digest = hashlib.md5(f"v2:{voice}:{text}".encode("utf-8")).hexdigest()
            cached_mp3 = os.path.join(TTS_CACHE_DIR, f"{digest}.mp3")
            if not os.path.exists(cached_mp3) or os.path.getsize(cached_mp3) < 512:
                ok = synthesize_vn_mp3(text, voice, cached_mp3)
                if not ok:
                    self._send_json(500, {"success": False, "error": "TTS synthesis failed"})
                    return
            with open(cached_mp3, "rb") as f:
                audio_bytes = f.read()
            self.send_response(200)
            self.send_header("Content-Type", "audio/mpeg")
            self.send_header("Content-Length", str(len(audio_bytes)))
            self.end_headers()
            self.wfile.write(audio_bytes)
            return

        if path == "/api/zalo/schedule":
            cfg = load_schedule_config()
            safe = {
                "enabled": cfg["enabled"],
                "phone": cfg["phone"],
                "sendTime": cfg["sendTime"],
                "hasBotApi": bool(cfg.get("apiUrl") or os.environ.get("ZALO_BOT_API_URL", "").strip()),
                "lastSentDate": cfg["lastSentDate"],
                "lastStatus": cfg["lastStatus"],
            }
            self._send_json(200, {"success": True, "schedule": safe})
            return
        super().do_GET()

    def do_POST(self):
        path = self.path.split("?")[0]
        length = int(self.headers.get("Content-Length", "0"))
        try:
            raw_body = self.rfile.read(length).decode("utf-8") if length > 0 else "{}"
            data = json.loads(raw_body)
        except Exception:
            self._send_json(400, {"success": False, "error": "Invalid JSON body"})
            return

        if path == "/api/zalo/schedule":
            enabled = bool(data.get("enabled"))
            phone = normalize_vn_phone(data.get("phone", ""))
            send_time = str(data.get("sendTime") or "18:00").strip()
            api_url = str(data.get("apiUrl") or "").strip()
            token = str(data.get("token") or "").strip()

            if enabled and len(phone) < 9:
                self._send_json(400, {"success": False, "error": "Vui lòng nhập SĐT hợp lệ trước khi bật tự động gửi"})
                return

            has_bot = bool((api_url.startswith("https://") and api_url) or os.environ.get("ZALO_BOT_API_URL", "").strip())
            status_txt = (
                f"🟢 Đã hẹn gửi tự động tới {phone} lúc {send_time} hằng ngày (Bot API)"
                if (enabled and has_bot)
                else (
                    f"⚡ Đã hẹn nhắc gửi lúc {send_time} tới {phone} (chưa có Bot API URL → sẽ copy & mở Zalo)"
                    if enabled
                    else "Đã tắt lịch gửi tự động"
                )
            )
            saved = save_schedule_config(
                {
                    "enabled": enabled,
                    "phone": phone,
                    "sendTime": send_time,
                    "apiUrl": api_url if api_url.startswith("https://") else "",
                    "token": token,
                    "lastStatus": status_txt,
                }
            )
            self._send_json(
                200,
                {
                    "success": True,
                    "schedule": {
                        "enabled": saved["enabled"],
                        "phone": saved["phone"],
                        "sendTime": saved["sendTime"],
                        "hasBotApi": has_bot,
                        "lastStatus": saved["lastStatus"],
                    },
                },
            )
            return

        if path != "/api/zalo/send-by-phone":
            self._send_json(404, {"success": False, "error": "Not found"})
            return

        phone = normalize_vn_phone(data.get("phone", ""))
        message = (data.get("message") or "").strip()
        if len(phone) < 9:
            self._send_json(400, {"success": False, "error": "Số điện thoại không hợp lệ"})
            return

        bot_cfg = data.get("botConfig") or {}
        cfg_url = str(bot_cfg.get("apiUrl") or "").strip()
        cfg_token = str(bot_cfg.get("token") or "").strip()

        api_url = cfg_url if cfg_url.startswith("https://") else os.environ.get("ZALO_BOT_API_URL", "").strip()
        token = cfg_token or os.environ.get("ZALO_BOT_TOKEN", "").strip()

        if send_via_bot_api(phone, message, api_url, token):
            self._send_json(200, {"success": True, "mode": "api", "phone": phone})
            return

        self._send_json(
            200,
            {
                "success": True,
                "mode": "deeplink",
                "phone": phone,
                "zaloUrl": f"https://zalo.me/{phone}",
            },
        )


if __name__ == "__main__":
    port = int(os.environ.get("PORT", "8124"))
    threading.Thread(target=scheduler_loop, daemon=True).start()
    server = ThreadingHTTPServer(("0.0.0.0", port), SmartHQHandler)
    print(f"Serving 3DTMDT Grand Palazzo + Zalo API & Daily Scheduler on http://localhost:{port}", flush=True)
    server.serve_forever()
