#!/usr/bin/env python3
import os, sys, glob, subprocess, urllib.request, json, ssl, re

REQUIRED_FILES = ["WORKSPACE.md", "AGENTS.md", "task_plan.md", "findings.md", "progress.md"]
REQUIRED_DIRS = [".state", ".skills", ".schemas"]
FORBIDDEN = [".env", "credentials.json", "id_rsa"]
errors = []

def _get_webhook_ssl_context(url):
    # Issue 013: Scoped TLS bypass for localhost IAP tunnel only
    import ssl
    ctx = ssl.create_default_context()
    if any(h in url for h in ['localhost', '127.0.0.1', '[::1]']):
        ctx.check_hostname = False
        ctx.verify_mode = ssl.CERT_NONE
    return ctx

def scream(message: str):
    url = os.environ.get("LOREN_WEBHOOK_URL")
    if not url: return
    try:
        import urllib.request, json
        payload = json.dumps({"content": f"🛑 **[L.O.R.E.N. ENFORCER BLOCK]**\n**Violation:** {message[:800]}"}).encode('utf-8')
        req = urllib.request.Request(url, data=payload, headers={'Content-Type': 'application/json'})
        ctx = _get_webhook_ssl_context(url)
        urllib.request.urlopen(req, timeout=3, context=ctx)
    except Exception as e:
        print(f"⚠️ Warning: Failed to fire L.O.R.E.N. Webhook: {e}")

for r in REQUIRED_FILES:
    if not os.path.isfile(r): errors.append(f"Missing {r}")
for d in REQUIRED_DIRS:
    if not os.path.isdir(d): errors.append(f"Missing {d}/")

if not glob.glob(".state/*.md"):
    errors.append("/.state/ is empty. AI must log its progress.")

for root, _, files in os.walk("."):
    if ".git" in root or ".terraform" in root: continue
    for f in files:
        if f in FORBIDDEN or f.endswith(".key") or f.endswith(".env"):
            errors.append(f"Forbidden credential file: {f}")

if errors:
    err_str = "\\n".join(errors)
    print(f"❌ Structural Compliance Failed:\\n{err_str}")
    scream(err_str)
    sys.exit(1)

print("✅ Structural Compliance Passed.")

if "--verify-runner" in sys.argv:
    print("🔍 Querying remote Forgejo API for Cryptographic Runner Verification...")
    try:
        if not os.path.isfile(".forgejo/workflows/test.yaml"):
             print("❌ FATAL: The project lacks a '.forgejo/workflows/test.yaml' CI pipeline to execute workloads!")
             sys.exit(1)

        origin_url = subprocess.check_output(['git', 'config', '--get', 'remote.origin.url']).strip().decode('utf-8')
        match = re.search(r"https://[^:]+:([^@]+)@localhost:3000/([^/]+)/(.+)\.git", origin_url)
        if not match:
            print("❌ FATAL: Could not parse Forgejo token from git remote.")
            sys.exit(1)
        token, owner, repo = match.groups()
        
        subprocess.check_output(['git', 'fetch', 'origin', 'main'])
        commit_hash = subprocess.check_output(['git', 'rev-parse', 'origin/main']).strip().decode('utf-8')
        
        url = f"https://localhost:3000/api/v1/repos/{owner}/{repo}/commits/{commit_hash}/statuses"
        req = urllib.request.Request(url, headers={"Authorization": f"token {token}", "Accept": "application/json"})
        # Issue 013: localhost IAP tunnel uses self-signed cert
        ctx = _get_webhook_ssl_context(url)
        
        resp = urllib.request.urlopen(req, context=ctx)
        statuses = json.loads(resp.read())
        
        if not statuses:
            print(f"❌ FATAL: No CI/CD status found for commit {commit_hash}. Did the Forgejo Runner execute the test.yaml pipeline?")
            sys.exit(1)
            
        successes = [s for s in statuses if s.get('status') == 'success']
        if not successes:
            print(f"❌ FATAL: The remote Forgejo NixOS Runner did NOT return a 'success' status for commit {commit_hash}. Output logs hallucination prevented.")
            sys.exit(1)
            
        print("✅ Cryptographic Verification Complete: Remote Forgejo Runner explicitly executed and passed the workload.")
    except subprocess.CalledProcessError as e:
        msg = f"FATAL Error calling git: {e}"
        print(f"❌ {msg}")
        scream(msg)
        sys.exit(1)
    except Exception as e:
        msg = f"FATAL Error verifying runner: {e}"
        print(f"❌ {msg}")
        scream(msg)
        sys.exit(1)

print("🚀 ENFORCER PASSED"); sys.exit(0)
