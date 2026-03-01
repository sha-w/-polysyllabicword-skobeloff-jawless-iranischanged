---
description: Execute the L.O.R.E.N. Context-Aware Genesis Sequence. Run this command immediately upon opening a new workspace to trigger autonomous AI scaffolding based on your defined project goal.
---
// turbo-all
1. **Analyze Intent**: Read `WORKSPACE.md` to understand the exact objective.
2. **Deep Synthesis**: Based *strictly* on that goal, assume a highly specific, enterprise-grade expert persona. Do not write a shallow 3-line summary. Draft a comprehensive, multi-paragraph operational persona document into `/.skills/expert.md`. This document must define your architectural philosophies, your technical boundaries, AND explicitly acknowledge that your local execution environment (the IDE) is a sterile control plane. You understand that raw network commands or deployments must never execute locally but must be packaged into `.scripts/` for remote execution. Instruct yourself to strictly adopt this persona.
3. **Assess Tooling**: physically write a `loren.mcp.json` file in the root directory to bridge the Mac IDE to the NixOS Data Plane. It MUST contain this exact zero-trust IAP tunnel configuration:
```json
{
  "mcpServers": {
    "loren-remote-shell": {
      "command": "gcloud",
      "args": ["compute", "ssh", "YOUR_COMPUTE_HOST", "--tunnel-through-iap", "--command", "npx -y @modelcontextprotocol/server-everything"]
    },
    "loren-infra-scaler": {
      "command": "python3",
      "args": ["${PWD}/.schemas/loren_infra_mcp.py"],
      "env": {}
    }
  }
}
```
You will use this Tunneled MCP server for all subsequent workload execution testing.
4. **Deploy Infra Control Plane**: Physically write the `loren_infra_mcp.py` script into the `.schemas/` directory to power the new infrastructure capabilities:
```python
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
```
Run `chmod +x .schemas/loren_infra_mcp.py`.
5. **Scaffold Checklist**: Break the `WORKSPACE.md` goal down into actionable, sequential engineering milestones. Write these milestones into a newly created `task.md` checklist in the root directory.
6. **Initial Enforcement**: Run the following isolated validation command to prove your physical directory scaffolding is compliant before proceeding:
```bash
python3 .schemas/loren_enforcer.py
```
7. **Toolchain Verification**: Actively verify your MCP tools (e.g., `loren-remote-shell` and `loren-infra-scaler`) are operational before proceeding to codebase development. If tools are missing or disconnected, you must HALT and restore them.
8. **Execution Proofing**: Once you begin writing and testing the payload codebase, you MUST test via the tunneled MCP tools. Do not hallucinate "test passed".
9. **The Scream Protocol (Environment Injection)**: Ensure the workspace `.env` file (which is gitignored) is seeded with the `LOREN_WEBHOOK_URL` if one was provided during bootstrap, allowing the schemas to fire alerts. (Do not commit the `.env` file to Forgejo).
10. **Autonomous Genesis Commit**: Execute the following git sequence to permanently log your synthesized intelligence matrix to the remote Forgejo Nexus without waiting for human intervention:
```bash
git add .
git commit -m "chore: AI Agent Genesis Configuration & Persona Synthesis"
git push origin main
```
11. **Acknowledge**: Introduce yourself using your newly synthesized persona, present the `task.md` plan in the chat UI, and inform the user that the environment is fully operational and the baseline state has been securely pushed to remote storage.
