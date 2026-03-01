---
description: Execute this to deterministically reconstruct your context after a cold-boot or long disconnect. Do not guess your state.
---
// turbo-all
1. **Re-establish Goal**: Read `WORKSPACE.md` to re-align with the primary objective.
2. **Retrieve Memory**: Scan the `/.state/` directory and read the most recent markdown log file to understand where the previous agent execution halted.
3. **Verify Milestones**: Read `task.md` to identify which checkboxes are complete and which pending tasks represent the immediate next steps.
4. **Assume Persona**: Read `/.skills/expert.md` and instruct yourself to strictly re-adopt the architectural philosophies and execution boundaries defined within.
5. **Toolchain Verification**: Verify that your code-execution sandbox and MCP tunneled CLI tools are fully functional. If they are missing, you must HALT and re-instantiate them. Do not fake logs to bypass this.
6. **Situation Report**: Print a concise, user-facing SITREP summarizing the recovered context, what is done, and what you are about to execute next based on the restored context.
