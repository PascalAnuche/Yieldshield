/**
 * Public surface of the shared package. Consumers import named groups, e.g.
 * `import { colors } from '@shared/tokens';` or `import { DiagnosisCategory } from '@shared/constants/ENUMS';`.
 * This root barrel re-exports the token set for convenience; constants, types, and validation are
 * imported from their specific files (no broad barrels — see .agent/rules/architecture.md).
 */

export * from './tokens';
