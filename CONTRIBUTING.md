# Contributing

Use Node 24. Run `npm run format` after editing source or tests. Run `npm ci` and `npm run verify` for strict type checks and tests. Set LEAN_BIN to a Lean 4.24.0 executable to enable the independent integration test. A skipped test is not evidence of verification. See [Lean instructions](docs/LEAN.md).

Keep the core dependency-free. For a new operation document the domain and assumptions, declare the typing rule, add a meaningful invalid input, compare evaluation to an independent result and update supported translations. Reject unsupported translations explicitly. Include a test for machine round trips. Never run imported expressions as host-language code.

Review staged changes and keep releases small. Publish the language revision first, then update the Tensor Space pin and verify the offline bundle. Keep any pending mathematical or licensing decisions visible. See [LICENSE](LICENSE) for software licensing.
