#!/usr/bin/env python3
"""
Fetches real-time YouTube Data API v3 channel & recent video statistics for @finvalio.
Used by daily-report.mjs so morning/evening emails show real views, likes, comments, and subscribers
instead of YouTube's deprecated RSS <media:statistics> (which always returns 0).
"""
import json
import sys
from pathlib import Path

CHANNEL_ID = "UCY0u6xATa2ClxBfEHXxyu7g"
TOKEN_CANDIDATES = [
    Path("/opt/finvalio-api/credentials/finvalio_yt_token.json"),
    Path(__file__).resolve().parent / "credentials" / "finvalio_yt_token.json",
]


def main() -> int:
    token_path = next((p for p in TOKEN_CANDIDATES if p.exists()), None)
    if not token_path:
        print(json.dumps({"ok": False, "error": "token_not_found"}))
        return 1

    from google.auth.transport.requests import Request
    from google.oauth2.credentials import Credentials
    from googleapiclient.discovery import build

    creds = Credentials.from_authorized_user_file(str(token_path))
    if creds.expired and creds.refresh_token:
        creds.refresh(Request())
        token_path.write_text(creds.to_json(), encoding="utf-8")

    yt = build("youtube", "v3", credentials=creds, cache_discovery=False)
    ch_resp = yt.channels().list(part="statistics,contentDetails", id=CHANNEL_ID).execute()
    item = (ch_resp.get("items") or [{}])[0]
    ch_stats = item.get("statistics", {})
    uploads_pl = item.get("contentDetails", {}).get("relatedPlaylists", {}).get("uploads")

    videos = []
    if uploads_pl:
        pl = yt.playlistItems().list(part="contentDetails", playlistId=uploads_pl, maxResults=5).execute()
        vids = [it["contentDetails"]["videoId"] for it in pl.get("items", []) if it.get("contentDetails", {}).get("videoId")]
        if vids:
            vr = yt.videos().list(part="snippet,statistics", id=",".join(vids)).execute()
            for v in vr.get("items", []):
                s = v.get("statistics", {})
                videos.append({
                    "vid": v["id"],
                    "title": v.get("snippet", {}).get("title", ""),
                    "views": int(s.get("viewCount", 0)),
                    "likes": int(s.get("likeCount", 0)),
                    "comments": int(s.get("commentCount", 0)),
                })

    out = {
        "ok": True,
        "channelViews": int(ch_stats.get("viewCount", 0)),
        "subscribers": int(ch_stats.get("subscriberCount", 0)),
        "videoCount": int(ch_stats.get("videoCount", 0)),
        "videos": videos,
        "totalRecentViews": sum(v["views"] for v in videos),
        "totalRecentLikes": sum(v["likes"] for v in videos),
    }
    print(json.dumps(out, ensure_ascii=False))
    return 0


if __name__ == "__main__":
    try:
        raise SystemExit(main())
    except Exception as e:
        print(json.dumps({"ok": False, "error": str(e)}), file=sys.stderr)
        raise SystemExit(1)
