---
description: Formal process for breaking down high-level project goals into actionable, tracked "Conveyor Belt" batches.
---
// turbo-all
1. **Understand Objectives:** Read the current phase plans (e.g., `docs/plans/pattern_conveyor_belt.md`) and any assigned `WORKSPACE.md` objectives.
2. **Batch Segmentation:** Break the objective down into a new **Batch** (e.g., "Batch X: Component Concept"). A Batch should represent a coherent, verifiable architectural stride.
3. **Task Definition:** Under the new Batch, define 2-4 distinct markdown checklist items representing sequential tasks.
4. **Issue Tracking Alignment & The Dual-Repo Strategy:** For every Batch defined, you must track it at the macro level. Understand the critical distinction between the two repository planes:
   - **SEED GITHUB LOREN (Private/Upstream):** This is the external, canonical blueprint *OF* L.O.R.E.N. Architectural evolution, major bugs, and cross-cutting frameworks are tracked here as GitHub Issues. 
   - **FORGEJO LOREN (Internal Data Plane/Sandbox):** This is the private, execution environment *INSIDE* the L.O.R.E.N. Nexus. Project-specific execution, workload tasks, and CI/CD validation reside here.
   - *Action:* Determine if the Batch contributes to the core architectural seed (use GitHub Issues) or is isolated to the private execution project (use Forgejo Issues). Include the Issue ID in the Markdown checklist. 
   - Example: `- [ ] **X.1. Scaffold Component:** (#Issue-ID) Initialize the foundational files...`
5. **Update task.md:** Immediately sync the new, immediate action items from the Conveyor Belt plan into the active `task_plan.md` file for strict execution tracking.
6. **Execution & Cryptographic Logging:** Proceed to execute the tasks. As each task is verifiable, mark it complete in both the `task_plan.md`, `progress.md`, and the `docs/plans/pattern_conveyor_belt*.md` file. Always run the enforcer script and push the verified state before starting the next batch.
7. **Issue Closure:** Once the entire Batch is complete and validated by the CI runner, close the tracking Issue in GitHub/Forgejo.
