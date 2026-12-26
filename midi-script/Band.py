"""Band screen: read-only connections for the other musicians.

The band opens http://<computer>:39031/#banda=<key>. With that key a
connection can read everything (song, parts, clock, lyrics) but every
command that would change Live is refused, even if someone edits the page.
The key lives in band.json next to the licence (it survives updates) and
only full (non-band) connections can read it, to show the QR code.
"""

import binascii
import json
import os

from .Licensing.paths import data_dir

_key = None

# Commands a band connection may run: reads and listeners only.
_READ_ONLY_NAMES = frozenset(("add_listener", "remove_listener", "authenticate"))


def band_key():
    global _key
    if _key:
        return _key
    path = os.path.join(data_dir(), "band.json")
    try:
        with open(path, "r", encoding="utf-8") as f:
            k = str(json.load(f).get("key") or "")
            if len(k) >= 8:
                _key = k
                return _key
    except Exception:
        pass
    raw = binascii.hexlify(os.urandom(6))
    _key = raw.decode("ascii") if isinstance(raw, bytes) else raw
    try:
        with open(path, "w", encoding="utf-8") as f:
            json.dump({"key": _key}, f)
    except Exception:
        pass
    return _key


def allowed(namespace, name):
    """Whether a band (viewer) connection may run this command."""
    name = str(name or "")
    if namespace == "update":
        return name == "get_info"
    return name in _READ_ONLY_NAMES or name.startswith("get_")
