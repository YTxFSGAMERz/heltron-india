"""Interactive Heltron provisioning. No secrets in argv, terminal output or Git."""
import argparse
import getpass
import json
import os
from pathlib import Path
import re
import subprocess
import tempfile
import warnings

APP = Path(__file__).resolve().parents[2]
REPO = "YTxFSGAMERz/heltron-india"
PROJECT = "prj_eIxHHN8qiyK8KwbfEzoTuPYb7Sau"
FILE = APP / ".env.local"
CONFIG = json.loads(Path(__file__).with_name("production-runtime.json").read_text())
DELIVERY_NAMES = {
    "FAST2SMS_API_KEY", "FAST2SMS_SENDER_ID", "FAST2SMS_MESSAGE_ID",
    "TURNSTILE_SITE_KEY", "TURNSTILE_SECRET_KEY",
}

def run(*cmd, value=None):
    result = subprocess.run(cmd, cwd=APP, input=value, text=True, capture_output=True)
    if result.returncode:
        raise SystemExit("Command failed. Check login and permissions for " + " ".join(cmd))
    return result.stdout

def local_write(values):
    if FILE.is_symlink():
        raise SystemExit("Refusing to edit a symlink.")
    run("git", "check-ignore", "-q", ".env.local")
    original = FILE.read_text() if FILE.exists() else ""
    lines = [line for line in original.splitlines() if not any(
        re.match(r"^\s*(?:export\s+)?" + name + r"\s*=", line) for name in values)]
    lines.extend(f'{k}="{v}"' for k,v in values.items())
    with tempfile.NamedTemporaryFile(mode="w", dir=APP, prefix=".env.", delete=False) as f:
        f.write("\n".join(lines) + "\n")
    os.replace(f.name, FILE)
    print("Saved local settings in .env.local with owner-only access.")

def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("targets", nargs="+", choices=["local", "vercel", "github"])
    parser.add_argument("--replace-sms", action="store_true",
                        help="Replace existing remote SMS delivery and abuse-check values only.")
    parser.add_argument("--runtime-only", action="store_true",
                        help="Configure Vercel runtime settings without reading SMS credentials.")
    parser.add_argument("--dry-run", action="store_true",
                        help="List missing Vercel runtime settings without modifying the project.")
    args = parser.parse_args()
    if (args.runtime_only or args.dry_run) and args.targets != ["vercel"]:
        parser.error("Use vercel as the sole target for a runtime check or runtime-only setup.")
    os.umask(0o077)
    warnings.simplefilter("error", getpass.GetPassWarning)
    vercel = "vercel" in args.targets
    github = "github" in args.targets
    if vercel:
        if json.loads((APP/".vercel/project.json").read_text())["projectId"] != PROJECT:
            raise SystemExit("Incorrect Vercel project link.")
        rows = json.loads(run("vercel","env","ls","--environment","production","--json"))["envs"]
        names = {r["key"] for r in rows}
        if "HELTRON_MFA_KEY" not in names or "NEXT_PUBLIC_FIREBASE_PROJECT_ID" not in names:
            raise SystemExit("Existing production identity settings are missing. Check project access.")
        if args.dry_run:
            missing = sorted((set(CONFIG) | DELIVERY_NAMES) - names)
            print("Missing Production names:", ", ".join(missing) or "none")
            print("Existing values were not inspected.")
            return
    if github:
        existing = set(run("gh","secret","list","--repo",REPO,"--json","name","--jq",".[].name").splitlines())
    sms = {}
    attestation = {}
    if not args.runtime_only:
        key = getpass.getpass("Fast2SMS API key (hidden): ").strip()
        sender = input("Approved sender ID (exact case): ").strip()
        message = input("Fast2SMS DLT Manager Message ID: ").strip()
        if not re.fullmatch(r"[A-Za-z0-9_.+/=~-]+",key):
            raise SystemExit("Enter the raw key without quotes or a Bearer prefix.")
        if not re.fullmatch("[a-zA-Z]{3,6}",sender) or not re.fullmatch("[1-9][0-9]{0,15}",message) or int(message)>9007199254740991:
            raise SystemExit("Check sender ID and numeric Fast2SMS Message ID.")
        sms = {"FAST2SMS_API_KEY":key,"FAST2SMS_SENDER_ID":sender,"FAST2SMS_MESSAGE_ID":message}
        if vercel:
            site_key = input("Turnstile site key: ").strip()
            secret_key = getpass.getpass("Turnstile secret key (hidden): ").strip()
            if not re.fullmatch(r"[A-Za-z0-9_-]{20,100}", site_key) or not re.fullmatch(r"[A-Za-z0-9_-]{20,100}", secret_key):
                raise SystemExit("Check the Turnstile site and secret keys.")
            attestation = {"TURNSTILE_SITE_KEY":site_key,"TURNSTILE_SECRET_KEY":secret_key}
        if "local" in args.targets:
            number = input("Consenting test mobile, 10 digits without +91: ").strip()
            if not re.fullmatch("[6-9][0-9]{9}",number):
                raise SystemExit("Invalid mobile number.")
            local_write({**sms, "FAST2SMS_TEST_NUMBER": number})
    if vercel:
        for name,value in {**CONFIG,**sms,**attestation}.items():
            if name in names and not (args.replace_sms and name in {**sms,**attestation}):
                print("Kept existing Vercel",name)
                continue
            flags = ["--sensitive"] if name in ["FAST2SMS_API_KEY","TURNSTILE_SECRET_KEY"] else ["--no-sensitive"]
            if name in names:
                flags.append("--force")
            run("vercel","env","add",name,"--environment","production","--yes",*flags,value=value)
            print("Saved Vercel Production",name)
    if github:
        for name,value in sms.items():
            if name in existing and not args.replace_sms:
                print("Kept existing GitHub",name)
                continue
            run("gh","secret","set",name,"--repo",REPO,value=value)
            print("Saved GitHub Actions",name)

if __name__ == "__main__":
    main()
