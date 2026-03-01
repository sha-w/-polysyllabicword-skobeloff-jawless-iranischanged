---
description: Execute the L.O.R.E.N. Archival Sequence. Run this command ONLY when the project is 100% complete to physically lock the repository state and permanently seal the workspace.
---
// turbo-all
1. **Verify Completion**: Read `task.md` to ensure all execution milestones are satisfied. If tasks remain, abort the tombstone process immediately and alert the user.
2. **Update Status**: Modify `WORKSPACE.md`. Locate `**Current Phase:**` (or add it if missing) and set it exclusively to `**Current Phase:** Tombstoned`.
3. **Physical Archival Record**: **CRITICAL ENFORCEMENT**: You MUST physically create a file named `TOMBSTONE.md` in the root directory. This document serves as the permanent historical record. You must NOT rely on ephemeral system UI artifacts or chat logs. Synthesize the complete project journey into this file.
4. **Pipeline Execution & Validation**: The enforcer script no longer trusts local markdown logs. You MUST physically delete any permissive mode files before push to ensure they are never archived.
```bash
rm -f .agents/workflows/mode-freedom-danger.md
rm -f .agents/workflows/mode-iron-claw.md
git add .
git commit -m "chore(tombstone): Project Execution Complete. Triggering final runner validation."
git push origin main
echo "⏱️ Waiting 15s for the Forgejo Runner to spawn and evaluate..."
sleep 15
python3 .schemas/loren_enforcer.py --verify-runner
```
5. **Acknowledge Shutdown**: Inform the human that the project is successfully tombstoned, the cryptographic pipeline passed, and the repository is locked. Instruct the human to physically close this Antigravity IDE window.
