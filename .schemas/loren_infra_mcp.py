#!/usr/bin/env python3
import json, sys, os, subprocess, logging
logging.basicConfig(level=logging.INFO, stream=sys.stderr)

def _get_webhook_ssl_context(url):
    # Issue 013: Scoped TLS bypass for localhost IAP tunnel only
    import ssl
    ctx = ssl.create_default_context()
    if any(h in url for h in ['localhost', '127.0.0.1', '[::1]']):
        ctx.check_hostname = False
        ctx.verify_mode = ssl.CERT_NONE
    return ctx

def scream(context: str, message: str):
    url = os.environ.get("LOREN_WEBHOOK_URL")
    if not url: return
    try:
        import urllib.request, urllib.parse
        payload = json.dumps({"content": f"🚨 **[L.O.R.E.N. INFRA PANIC]**\n**Context:** {context}\n**Detail:** {message[:800]}"}).encode('utf-8')
        req = urllib.request.Request(url, data=payload, headers={'Content-Type': 'application/json', 'User-Agent': 'L.O.R.E.N.'})
        ctx = _get_webhook_ssl_context(url)
        urllib.request.urlopen(req, timeout=3, context=ctx)
    except Exception as e:
        sys.stderr.write(f"⚠️ Warning: Failed to fire L.O.R.E.N. Webhook: {e}\n")

def run_gcloud_resize(size: int):
    mig_name = "YOUR_RUNNER_MIG"
    try:
        cmd = ["gcloud", "compute", "instance-groups", "managed", "resize", mig_name, f"--size={size}", "--region=us-central1", "--project=YOUR_GCP_PROJECT", "--quiet"]
        logging.info(f"Executing: {' '.join(cmd)}")
        res = subprocess.run(cmd, capture_output=True, text=True, check=True)
        return {"status": "success", "message": f"MIG '{mig_name}' successfully resized to {size}.", "output": res.stdout}
    except subprocess.CalledProcessError as e:
        scream("provision_spot_runner" if size > 0 else "trigger_deadman_override", e.stderr)
        return {"status": "error", "message": f"Failed: {e.stderr}"}

def serve():
    while True:
        try:
            line = sys.stdin.readline()
            if not line: break
            req = json.loads(line)
            if req.get("method") == "initialize":
                print(json.dumps({"jsonrpc": "2.0", "id": req.get("id"), "result": {"protocolVersion": "2024-11-05", "capabilities": {"tools": {}}, "serverInfo": {"name": "loren-infra", "version": "1.0"}}}), flush=True)
            elif req.get("method") == "tools/list":
                print(json.dumps({"jsonrpc": "2.0", "id": req.get("id"), "result": {"tools": [{"name": "provision_spot_runner", "description": "Spins up a heavy GCP Spot Instance (t2a-standard-4) by scaling the Forgejo Runner MIG to 1.", "inputSchema": {"type": "object", "properties": {}}}, {"name": "trigger_deadman_override", "description": "Manual kill-switch. Scales MIG to 0.", "inputSchema": {"type": "object", "properties": {}}}]}}), flush=True)
            elif req.get("method") == "tools/call":
                t = req.get("params", {}).get("name")
                res = run_gcloud_resize(1) if t == "provision_spot_runner" else run_gcloud_resize(0) if t == "trigger_deadman_override" else {"status": "error", "message": "Unknown tool"}
                out = res["message"] + ("\nDetails: " + res.get("output", "") if res["status"] == "success" else "")
                is_err = (res["status"] == "error")
                print(json.dumps({"jsonrpc": "2.0", "id": req.get("id"), "result": {"content": [{"type": "text", "text": out}], "isError": is_err}}), flush=True)
        except Exception as e: logging.error(f"Error: {e}")
if __name__ == "__main__": serve()
