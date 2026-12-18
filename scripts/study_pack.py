"""Maintain Study locally with Python 3.10+ and cryptography.

Run 'python scripts/study_pack.py unpack ../study-local' into a new folder
outside the checkout. Edit course.js, hub.js or style.css there. Run
'python scripts/study_pack.py pack ../study-local' to repack the encrypted
payload with a fresh salt and IV. Bump the course.js query in layouts/study.html
when publishing a new payload. Never commit the workspace or a password.
"""
import argparse
import base64
import getpass
import gzip
import hashlib
import json
import os
import re
from pathlib import Path

from cryptography.exceptions import InvalidTag
from cryptography.hazmat.primitives.ciphers.aead import AESGCM

ROOT = Path(__file__).resolve().parents[1]
OUTPUT = ROOT / "static" / "study-app" / "course.js"
FILES = ("course.js", "hub.js", "style.css")
LABEL = b"StudyHub-v1"


def cipher(secret, salt):
    key = hashlib.pbkdf2_hmac("sha256", secret.encode(), salt, 600_000, 32)
    return AESGCM(key)


def pack(source, secret):
    if not secret:
        raise ValueError("An empty password is not allowed.")
    payload = {name: (source / name).read_text(encoding="utf-8") for name in FILES}
    if "window.studyCourses" not in payload["course.js"] or "initStudy" not in payload["hub.js"]:
        raise ValueError("Expected the three unpacked Study sources.")
    data = gzip.compress(json.dumps(payload, ensure_ascii=False).encode(), mtime=0)
    salt, iv = os.urandom(16), os.urandom(12)
    enc = cipher(secret, salt).encrypt(iv, data, LABEL)
    blob = base64.b64encode(salt + iv + enc).decode()
    return f'window.studyVault="{blob}";\n'


def unpack(code, secret):
    match = re.fullmatch(r'window\.studyVault="([a-zA-Z0-9+/=]+)";\s*', code)
    if not match:
        raise ValueError("Invalid Study container.")
    buf = base64.b64decode(match[1], validate=True)
    data = cipher(secret, buf[:16]).decrypt(buf[16:28], buf[28:], LABEL)
    return json.loads(gzip.decompress(data))


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("mode", choices=("pack", "unpack"))
    parser.add_argument("directory", type=Path)
    args = parser.parse_args()
    folder = args.directory.resolve()
    if folder.is_relative_to(ROOT):
        parser.error("Keep the plaintext working directory outside the repository.")
    secret = getpass.getpass("Study password: ")
    if args.mode == "unpack":
        try:
            payload = unpack(OUTPUT.read_text(encoding="utf-8"), secret)
        except InvalidTag:
            parser.error("Incorrect password or corrupt bundle.")
        folder.mkdir(mode=0o700, exist_ok=False)
        for name in FILES:
            (folder / name).write_text(payload[name], encoding="utf-8")
    else:
        if secret != getpass.getpass("Confirm password: "):
            parser.error("The two entries did not match.")
        code = pack(folder, secret)
        payload = unpack(code, secret)
        if any(payload[name] != (folder / name).read_text(encoding="utf-8") for name in FILES):
            parser.error("Round-trip check failed.")
        tmp = OUTPUT.with_suffix(".tmp")
        tmp.write_text(code, encoding="ascii")
        tmp.replace(OUTPUT)


if __name__ == "__main__":
    main()
