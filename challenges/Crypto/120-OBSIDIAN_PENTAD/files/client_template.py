"""Minimal starter client for Obsidian Pentad CTF."""

from __future__ import annotations

import json
import sys
import urllib.request


class PentadClient:
    """Thin HTTP client managing session authentication headers."""

    def __init__(self, base_url: str) -> None:
        self.base_url = base_url.rstrip("/")
        self.session_id: str | None = None
        self.token: str | None = None

    def request(
        self,
        method: str,
        path: str,
        body: dict | None = None
    ) -> dict:

        data = json.dumps(body).encode("utf-8") if body is not None else None

        headers = {
            "Content-Type": "application/json"
        }

        if self.token:
            headers["Authorization"] = f"Bearer {self.token}"

        if self.session_id:
            headers["X-Session-ID"] = self.session_id

        req = urllib.request.Request(
            f"{self.base_url}{path}",
            data=data,
            headers=headers,
            method=method,
        )

        with urllib.request.urlopen(req, timeout=15) as resp:
            return json.loads(resp.read().decode("utf-8"))

    def init_session(self, tag: str = "player") -> dict:
        res = self.request(
            "POST",
            "/api/v1/session/init",
            {"calibration_tag": tag}
        )

        self.session_id = res["session_id"]
        self.token = res["session_token"]

        return res


if __name__ == "__main__":
    url = (
        sys.argv[1]
        if len(sys.argv) > 1
        else "https://pentad.ctfruetcsefest2k27.site"
    )

    client = PentadClient(url)

    try:
        print("[+] Connecting to Obsidian Pentad...")

        banner = client.request("GET", "/api/v1/banner")

        print("\n[+] Challenge Banner:")
        print(json.dumps(banner, indent=2))

    except Exception as e:
        print(f"[-] Error: {e}")
