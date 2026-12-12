# Build typed bot SDK

Status: draft / 0.1.0

Use origin-specific installation grants, scoped actions, explicit timeouts, stable event IDs and version negotiation. Never forward credentials across redirect. Initial event envelope and HTTPS origin validation; add authenticated interaction transport after protocol finalization.

## Acceptance criteria

- Component follows the versioned protocol and fails closed on unsupported versions.
- Unit and integration tests cover invalid inputs and authorization failures.
- Cross-instance behavior is verified with independent authorities before claiming compatibility.
- No secrets in Git; document known limitations and deployment requirements.
