#!/usr/bin/env python3
"""
FinValio Direct YouTube Data API v3 Shorts Uploader (Zero Zapier Dependency)
- Runs directly on Oracle Cloud VM (/opt/finvalio-api/yt_upload.py)
- Uses official Google OAuth 2.0 refresh token (finvalio_yt_token.json)
- Deduplicates by guid, retries cleanly with 60s/120s backoff on 429/5xx
- Automatically posts first owner comment with clickable finvalio.com calculator link

Usage:
  1) One-time desktop auth (Windows):
       python backend/yt_upload.py --auth
  2) Manual/CLI upload:
       python yt_upload.py --upload /path/to/video.mp4 --title "..." --desc "..." --guid "..."
"""
from __future__ import annotations

import argparse
import json
import os
import re
import sys
import time
from pathlib import Path

SCOPES = [
    "https://www.googleapis.com/auth/youtube",
    "https://www.googleapis.com/auth/youtube.force-ssl",
]

DEFAULT_TOKEN_CANDIDATES = [
    Path(os.environ.get("FINVALIO_YT_TOKEN", "")) if os.environ.get("FINVALIO_YT_TOKEN") else None,
    Path("/opt/finvalio-api/credentials/finvalio_yt_token.json"),
    Path(__file__).resolve().parent / "credentials" / "finvalio_yt_token.json",
]

DEFAULT_SECRET_CANDIDATES = [
    Path(os.environ.get("FINVALIO_YT_CLIENT_SECRET", "")) if os.environ.get("FINVALIO_YT_CLIENT_SECRET") else None,
    Path("/opt/finvalio-api/credentials/client_secret.json"),
    Path(__file__).resolve().parent / "credentials" / "client_secret.json",
    Path("D:/youtube/credentials/client_secret.json"),
]

UPLOADED_STATE_FILE = Path(
    os.environ.get("FINVALIO_YT_UPLOADED_STATE", "/opt/finvalio-api/social-media/yt-uploaded-guids.json")
)


def _find_token_path() -> Path | None:
    for p in DEFAULT_TOKEN_CANDIDATES:
        if p and p.exists():
            return p
    return None


def _find_secret_path() -> Path | None:
    for p in DEFAULT_SECRET_CANDIDATES:
        if p and p.exists():
            return p
    return None


def _load_uploaded_guids() -> dict:
    try:
        if UPLOADED_STATE_FILE.exists():
            return json.loads(UPLOADED_STATE_FILE.read_text(encoding="utf-8"))
    except Exception:
        pass
    return {}


def _save_uploaded_guid(guid: str, video_id: str, title: str) -> None:
    try:
        UPLOADED_STATE_FILE.parent.mkdir(parents=True, exist_ok=True)
        data = _load_uploaded_guids()
        data[guid] = {"videoId": video_id, "title": title, "ts": int(time.time())}
        # Keep most recent 200 entries
        if len(data) > 200:
            items = sorted(data.items(), key=lambda kv: kv[1].get("ts", 0))[-200:]
            data = dict(items)
        UPLOADED_STATE_FILE.write_text(json.dumps(data, ensure_ascii=False, indent=2), encoding="utf-8")
    except Exception as e:
        print(f"[yt_upload] warn: could not save uploaded guid state: {e}", file=sys.stderr)


def _get_credentials():
    from google.auth.transport.requests import Request
    from google.oauth2.credentials import Credentials

    token_path = _find_token_path()
    if not token_path:
        return None
    creds = Credentials.from_authorized_user_file(str(token_path))
    if creds.expired and creds.refresh_token:
        creds.refresh(Request())
        token_path.write_text(creds.to_json(), encoding="utf-8")
    if not creds.valid:
        return None
    return creds


def _extract_tags(hashtags: str) -> list[str]:
    tags = [t.lstrip("#") for t in re.findall(r"#[\wÇĞİÖŞÜçğıöşü0-9]+", hashtags or "")]
    base = ["FinValio", "Finans", "Ekonomi", "Shorts", "Türkiye"]
    out = []
    for t in tags + base:
        if t and t not in out:
            out.append(t)
    return out[:15]


def upload_short_direct(
    video_path: Path | str,
    title: str,
    description: str,
    guid: str,
    hashtags: str = "",
    link: str = "",
    comment_question: str = "",
    privacy: str = "public",
    thumbnail_path: Path | str | None = None,
    custom_comment: str | None = None,
    bypass_daily_cap: bool = False,
    post_comment: bool | None = None,
) -> str | None:
    """Uploads a video directly to @finvalio via YouTube Data API v3 with anti-spam guards.
    - 30-day duplicate title lock
    - Max 1 upload per 18 hours (unless bypass_daily_cap=True)
    - Suppresses 2nd-second external-link auto-comments on Shorts to avoid YouTube spam throttling
    """
    vpath = Path(video_path)
    if not vpath.exists():
        raise FileNotFoundError(f"Video not found: {vpath}")

    now_ts = int(time.time())
    uploaded = _load_uploaded_guids()
    if guid and guid in uploaded:
        existing_id = uploaded[guid].get("videoId")
        print(f"[yt_upload] Already uploaded guid={guid} -> https://youtube.com/shorts/{existing_id}", flush=True)
        return existing_id

    norm_title = re.sub(r"\s+", " ", (title or "").strip().lower())
    for k, meta in uploaded.items():
        if not isinstance(meta, dict):
            continue
        prev_ts = int(meta.get("ts") or 0)
        prev_title = re.sub(r"\s+", " ", str(meta.get("title") or "").strip().lower())
        if norm_title and prev_title == norm_title and (now_ts - prev_ts) < 30 * 86400:
            print(f"[yt_upload] Skipped duplicate title within 30d: {title}", flush=True)
            return meta.get("videoId")

    if not bypass_daily_cap and uploaded:
        latest_ts = max(int(m.get("ts") or 0) for m in uploaded.values() if isinstance(m, dict))
        if latest_ts and (now_ts - latest_ts) < 18 * 3600:
            hrs = round((now_ts - latest_ts) / 3600, 1)
            print(f"[yt_upload] Daily anti-spam cap active (last upload {hrs}h ago < 18h). Skipping: {title}", flush=True)
            return None

    creds = _get_credentials()
    if not creds:
        print("[yt_upload] No valid finvalio_yt_token.json found; skipping direct YouTube upload.", file=sys.stderr)
        return None

    from googleapiclient.discovery import build
    from googleapiclient.errors import HttpError
    from googleapiclient.http import MediaFileUpload

    youtube = build("youtube", "v3", credentials=creds, cache_discovery=False)
    body = {
        "snippet": {
            "title": (title or "FinValio #Shorts")[:100],
            "description": (description or "")[:5000],
            "tags": _extract_tags(hashtags),
            "categoryId": "27",  # Education
            "defaultLanguage": "tr",
            "defaultAudioLanguage": "tr",
        },
        "status": {
            "privacyStatus": privacy,
            "selfDeclaredMadeForKids": False,
        },
    }

    backoffs = [60, 120, 180]
    video_id = None
    last_err = None
    for attempt in range(len(backoffs) + 1):
        try:
            media = MediaFileUpload(str(vpath), chunksize=2 * 1024 * 1024, resumable=True, mimetype="video/mp4")
            req = youtube.videos().insert(part="snippet,status", body=body, media_body=media)
            resp = None
            while resp is None:
                _, resp = req.next_chunk()
            video_id = resp["id"]
            break
        except HttpError as e:
            last_err = e
            status = getattr(e.resp, "status", None)
            if status in (429, 500, 502, 503, 504) and attempt < len(backoffs):
                wait_s = backoffs[attempt]
                print(f"[yt_upload] HTTP {status}, waiting {wait_s}s before retry {attempt + 1}...", file=sys.stderr, flush=True)
                time.sleep(wait_s)
                continue
            raise
        except Exception as e:
            last_err = e
            if attempt < len(backoffs):
                wait_s = backoffs[attempt]
                print(f"[yt_upload] Error ({e}), waiting {wait_s}s before retry...", file=sys.stderr, flush=True)
                time.sleep(wait_s)
                continue
            raise

    if not video_id:
        raise RuntimeError(f"YouTube upload failed: {last_err}")

    if guid:
        _save_uploaded_guid(guid, video_id, title)

    # Best-effort custom 1280x720 thumbnail upload
    if thumbnail_path:
        tpath = Path(thumbnail_path)
        if tpath.exists():
            try:
                mime = "image/png" if tpath.suffix.lower() == ".png" else "image/jpeg"
                youtube.thumbnails().set(
                    videoId=video_id,
                    media_body=MediaFileUpload(str(tpath), mimetype=mime),
                ).execute()
                print(f"[yt_upload] Custom thumbnail set OK ({tpath.name})", flush=True)
            except Exception as te:
                print(f"[yt_upload] warn: thumbnail upload skipped ({te})", file=sys.stderr)

    # Avoid 2nd-second auto-commenting external URLs on Shorts (triggers YouTube anti-spam cooldown on new channels).
    is_short = "#shorts" in (title or "").lower()
    should_comment = post_comment if post_comment is not None else (not is_short)
    if should_comment and (custom_comment or link or comment_question):
        try:
            if custom_comment:
                comment_text = custom_comment.strip()
            else:
                lines = []
                if link:
                    lines.append(f"🧮 Kendi hesabını ücretsiz yap: {link}")
                if comment_question:
                    lines.append(f"💬 {comment_question} 👇")
                comment_text = "\n\n".join(lines)
            youtube.commentThreads().insert(
                part="snippet",
                body={
                    "snippet": {
                        "videoId": video_id,
                        "topLevelComment": {"snippet": {"textOriginal": comment_text}},
                    }
                },
            ).execute()
        except Exception as ce:
            print(f"[yt_upload] warn: first comment skipped ({ce})", file=sys.stderr)

    print(f"[yt_upload] Uploaded OK -> https://youtube.com/shorts/{video_id}", flush=True)
    return video_id


def run_interactive_auth() -> None:
    from google_auth_oauthlib.flow import InstalledAppFlow
    from googleapiclient.discovery import build

    secret_path = _find_secret_path()
    if not secret_path:
        raise SystemExit("client_secret.json bulunamadı (D:/youtube/credentials/client_secret.json bekleniyor).")

    out_token = Path(__file__).resolve().parent / "credentials" / "finvalio_yt_token.json"
    out_token.parent.mkdir(parents=True, exist_ok=True)

    print("=== FinValio (@finvalio) YouTube Data API v3 Yetkilendirmesi ===", flush=True)
    print("Tarayıcı açılıyor — lütfen FinValio YouTube kanalının bağlı olduğu Google hesabıyla giriş yapıp izin verin.", flush=True)

    flow = InstalledAppFlow.from_client_secrets_file(str(secret_path), SCOPES)
    creds = flow.run_local_server(
        port=0,
        access_type="offline",
        prompt="select_account consent",
        open_browser=True,
        timeout_seconds=600,
    )
    youtube = build("youtube", "v3", credentials=creds, cache_discovery=False)
    items = youtube.channels().list(part="snippet,statistics", mine=True).execute().get("items", [])
    if not items:
        raise SystemExit("Bu Google hesabında YouTube kanalı bulunamadı.")
    ch = items[0]
    title = ch["snippet"]["title"]
    cid = ch["id"]
    print(f"YETKİLENDİRİLEN KANAL: {title} | id={cid}", flush=True)
    out_token.write_text(creds.to_json(), encoding="utf-8")
    print(f"TOKEN KAYDEDİLDİ: {out_token}", flush=True)


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--auth", action="store_true", help="Authorize @finvalio YouTube OAuth token interactively")
    ap.add_argument("--upload", type=str, help="Path to MP4 file to upload")
    ap.add_argument("--title", type=str, default="FinValio #Shorts")
    ap.add_argument("--desc", type=str, default="")
    ap.add_argument("--guid", type=str, default="")
    ap.add_argument("--hashtags", type=str, default="")
    ap.add_argument("--link", type=str, default="")
    ap.add_argument("--question", type=str, default="")
    ap.add_argument("--privacy", type=str, default="public")
    ap.add_argument("--thumb", type=str, default="")
    ap.add_argument("--desc-file", type=str, default="")
    ap.add_argument("--comment-file", type=str, default="")
    args = ap.parse_args()

    if args.auth:
        run_interactive_auth()
        return

    if args.upload:
        desc_text = Path(args.desc_file).read_text(encoding="utf-8") if args.desc_file else args.desc
        comment_text = Path(args.comment_file).read_text(encoding="utf-8") if args.comment_file else None
        vid = upload_short_direct(
            video_path=args.upload,
            title=args.title,
            description=desc_text,
            guid=args.guid,
            hashtags=args.hashtags,
            link=args.link,
            comment_question=args.question,
            privacy=args.privacy,
            thumbnail_path=args.thumb or None,
            custom_comment=comment_text,
        )
        print(json.dumps({"ok": bool(vid), "videoId": vid, "url": f"https://www.youtube.com/watch?v={vid}" if vid else None}, ensure_ascii=False))
        return

    ap.print_help()


if __name__ == "__main__":
    main()
