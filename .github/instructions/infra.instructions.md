---
applyTo: "infra/**"
---

# `infra/` — Terraform infrastructure

Provisions the Azure resources backing the examples: Functions/console app hosting, PostgreSQL database,
Event Hub, Redis cache, storage, and shared "persistence" resources. The active Terraform configuration is a
flat root module: `main.tf` contains providers and shared resources,
with root-level component files for the database, persistence, cache, Event Hub, and console app. The
uninstantiated `storage/` directory is retained as dormant configuration and must not be activated implicitly.
`infra.tfvars` holds environment values. Deploy via `pnpm run infra:deploy` (root script) — avoid editing
`terraform.tfstate*` by hand.

