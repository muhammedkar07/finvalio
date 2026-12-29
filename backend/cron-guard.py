#!/usr/bin/env python3
"""
FinValio Cron Resilience Guard (Auto-Retry + Instant Email Failure Alert).
Wraps any Oracle VM cron job:
  - Runs with PYTHONUNBUFFERED=1 so logs flush in real time.
  - On non-zero exit, waits --delay seconds and retries up to --retries times.
  - If all attempts fail, immediately sends an alert email via /opt/finvalio-api/report.env
    Gmail SMTP (465 SSL) with the exact job name, exit code, and last 40 log lines.
"""
from __future__ import annotations

import argparse
import datetime as dt
import os
import smtplib
import subprocess
import sys
import time
from email.message import EmailMessage
from pathlib import Path

IST = dt.timezone(dt.timedelta(hours=3))
REPORT_ENV = Path("/opt/finvalio-api/report.env")


def load_env_file(p: Path) -> dict[str, str]:
    env = {}
    if not p.exists():
        return env
    for line in p.read_text(encoding="utf-8", errors="ignore").splitlines():
        s = line.strip()
        if not s or s.startswith("#") or "=" not in s:
            continue
        k, v = s.split("=", 1)
        env[k.strip()] = v.strip().strip('"').strip("'")
    return env


def send_failure_email(job_name: str, exit_code: int, cmd_str: str, tail_output: str) -> None:
    cfg = load_env_file(REPORT_ENV)
    host = cfg.get("SMTP_HOST", "smtp.gmail.com")
    port = int(cfg.get("SMTP_PORT", "465"))
    user = cfg.get("SMTP_USER", "")
    pwd = cfg.get("SMTP_PASS", "")
    to_addr = cfg.get("REPORT_TO", user)
    if not (user and pwd and to_addr):
        print("[cron-guard] SMTP credentials missing in report.env; cannot send email alert.", file=sys.stderr, flush=True)
        return

    now_str = dt.datetime.now(IST).strftime("%d.%m.%Y %H:%M TRT")
    msg = EmailMessage()
    msg["Subject"] = f"FinValio Otomasyon Hatasi: {job_name} (Exit {exit_code})"
    msg["From"] = user
    msg["To"] = to_addr
    msg.set_content(
        f"FinValio Oracle VM zamanlanmis gorevi yeniden denemeye ragmen basarisiz oldu.\n\n"
        f"Gorev: {job_name}\n"
        f"Zaman: {now_str}\n"
        f"Exit Code: {exit_code}\n"
        f"Komut: {cmd_str}\n\n"
        f"--- SON LOG SATIRLARI ---\n{tail_output}\n"
    )
    try:
        with smtplib.SMTP_SSL(host, port, timeout=20) as smtp:
            smtp.login(user, pwd)
            smtp.send_message(msg)
        print(f"[cron-guard] Alert email sent to {to_addr} for {job_name}", flush=True)
    except Exception as e:
        print(f"[cron-guard] Failed to send alert email: {e}", file=sys.stderr, flush=True)


def main() -> int:
    parser = argparse.ArgumentParser()
    parser.add_argument("--name", required=True)
    parser.add_argument("--retries", type=int, default=1)
    parser.add_argument("--delay", type=int, default=90)
    parser.add_argument("cmd", nargs=argparse.REMAINDER)
    args = parser.parse_args()

    cmd = args.cmd[1:] if args.cmd and args.cmd[0] == "--" else args.cmd
    if not cmd:
        print("[cron-guard] No command specified", file=sys.stderr)
        return 2

    env = os.environ.copy()
    env["PYTHONUNBUFFERED"] = "1"
    cmd_str = " ".join(cmd)

    last_rc = 0
    last_tail = ""
    total_attempts = 1 + max(0, args.retries)

    for attempt in range(1, total_attempts + 1):
        ts = dt.datetime.now(IST).strftime("%Y-%m-%d %H:%M:%S TRT")
        print(f"[cron-guard] [{ts}] Starting '{args.name}' (attempt {attempt}/{total_attempts})", flush=True)
        proc = subprocess.run(
            cmd,
            stdout=subprocess.PIPE,
            stderr=subprocess.STDOUT,
            text=True,
            env=env,
        )
        out = proc.stdout or ""
        if out:
            sys.stdout.write(out)
            sys.stdout.flush()
        last_rc = proc.returncode
        last_tail = "\n".join(out.splitlines()[-40:])
        if last_rc == 0:
            return 0
        print(f"[cron-guard] '{args.name}' failed with exit={last_rc}", file=sys.stderr, flush=True)
        if attempt < total_attempts:
            print(f"[cron-guard] Retrying '{args.name}' in {args.delay}s...", flush=True)
            time.sleep(args.delay)

    send_failure_email(args.name, last_rc, cmd_str, last_tail)
    return last_rc


if __name__ == "__main__":
    raise SystemExit(main())
