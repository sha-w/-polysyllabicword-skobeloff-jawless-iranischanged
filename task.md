# Task Plan: Iran-IsChanged Intelligence Dossier System

> **Workspace:** `polysyllabicword-skobeloff-jawless-(iranischanged)`
> **Codename:** Operation SCALPEL
> **Created:** 2026-02-28
> **Status:** 🟢 Genesis Complete — Awaiting Operator Tasking

---

## Phase 0: Genesis & Infrastructure (CURRENT)
- [x] Read and internalize `WORKSPACE.md` operational objective
- [x] Synthesize expert persona (`/.skills/expert.md`) — Codename "Scalpel"
- [x] Deploy MCP bridge configuration (`loren.mcp.json`)
- [x] Deploy infrastructure control plane script (`.schemas/loren_infra_mcp.py`)
- [x] Scaffold task checklist (`task.md`)
- [x] Run structural compliance enforcer (`.schemas/loren_enforcer.py`)
- [x] Seed `.env` with Scream Protocol webhook placeholder
- [x] Genesis commit pushed to Forgejo Nexus

---

## Phase 1: Intelligence Data Model & Schema Design
- [ ] **M1.1** Define structured data schemas for intelligence entities:
  - [ ] HVT (High-Value Target) profiles with BDA (Battle Damage Assessment) tracking
  - [ ] Coalition Order of Battle (OOB) — naval, air, ground force disposition
  - [ ] Iranian IADS degradation tracking model
  - [ ] Weapon system inventory and sortie rate tracking
- [ ] **M1.2** Design source grading taxonomy (NATO A-F / 1-6 reliability matrix)
- [ ] **M1.3** Create intelligence product templates:
  - [ ] Intelligence Information Report (IIR) template
  - [ ] Intelligence Assessment (IA) template
  - [ ] Situation Report (SITREP) template
  - [ ] Target Package template

---

## Phase 2: Core Dossier Engine
- [ ] **M2.1** Build the primary dossier ingestion pipeline:
  - [ ] Raw intelligence parser (multi-format: text, structured data, transcripts)
  - [ ] Automated source grading suggestion engine
  - [ ] Entity extraction and cross-referencing (personnel, units, locations, weapons)
- [ ] **M2.2** Implement Analysis of Competing Hypotheses (ACH) framework:
  - [ ] Hypothesis matrix generator
  - [ ] Evidence-hypothesis mapping with disconfirmation weighting
  - [ ] Confidence level calculator
- [ ] **M2.3** Build HVT status tracker with proof-of-life/death evidence chain

---

## Phase 3: Operational Tracking & Visualization
- [ ] **M3.1** Coalition force tracker:
  - [ ] Carrier Strike Group disposition and airwing composition
  - [ ] Surface combatant Tomahawk inventory tracking
  - [ ] Air sortie rate and package composition logging
- [ ] **M3.2** Iranian IADS and C2 degradation map:
  - [ ] SAM site status tracking (operational / degraded / destroyed)
  - [ ] Radar coverage gap analysis
  - [ ] C2 node connectivity assessment
- [ ] **M3.3** Geopolitical impact dashboard:
  - [ ] Strait of Hormuz closure economic impact model
  - [ ] Alliance stress indicators (NATO, GCC, bilateral tensions)
  - [ ] Domestic political friction tracking (War Powers, Congressional oversight)

---

## Phase 4: Information Warfare & Narrative Analysis Module
- [ ] **M4.1** Multi-source narrative tracker:
  - [ ] State media claim aggregation (Iranian, Israeli, U.S., Russian)
  - [ ] Social media signal detection and verification
  - [ ] Diplomatic statement analysis and contradiction detection
- [ ] **M4.2** Information operation (IO) detection engine:
  - [ ] False flag probability assessor
  - [ ] Narrative origin attribution framework
  - [ ] Counter-narrative recommendation generator
- [ ] **M4.3** "European Diversion" and "Internal Coup" narrative tracking modules

---

## Phase 5: Production & Dissemination
- [ ] **M5.1** Automated SITREP generator (time-stamped operational updates)
- [ ] **M5.2** Intelligence Assessment production pipeline with confidence grading
- [ ] **M5.3** Executive summary generator (PDB-style brief format)
- [ ] **M5.4** Structured data export (JSON, CSV) for downstream consumption

---

## Phase 6: Hardening & Compliance
- [ ] **M6.1** All source data properly classified and graded
- [ ] **M6.2** Forgejo CI/CD pipeline validates all intelligence product schemas
- [ ] **M6.3** Full audit trail of analytical decisions and assumption changes
- [ ] **M6.4** Incident response documentation for intelligence failures

---

## Intelligence Gaps (From WORKSPACE.md — Tracked)
| Gap ID | Description | Priority | Status |
|--------|-------------|----------|--------|
| GAP-001 | Leadership verification — no confirmed visual proof of Khamenei's death | P0 | Open |
| GAP-002 | Governance vacuum — no organized opposition hierarchy identified | P0 | Open |
| GAP-003 | Campaign trajectory — ground invasion capability vs. air-only reliance | P1 | Open |
| GAP-004 | Diplomatic framework obsolescence — UN Trusteeship viability unknown | P1 | Open |
| GAP-005 | Regular Army HUMINT cooperation extent and reliability | P2 | Open |
