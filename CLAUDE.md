# CLAUDE.md

## Development Policy

- Before starting implementation, use the smart-friend skill to get a plan review.
- After implementation, use the smart-friend skill to get a code review before committing.
- Keep code cognitively lightweight ? see Architecture Principles below.
- Maintain a test-friendly design at all times.
- Before committing, update design docs under `docs/` to reflect the current 
## Workflow

Work proceeds in two distinct session types:

1. **Implementation session** ? Focus on making things work. Correctness and functionality come first. Don't over-engineer.
2. **Refactoring session** ? Restructure code to align with the architecture principles above. Extract modules, push domain knowledge upward, clarify boundaries.

When starting a session, ask which mode we're in.