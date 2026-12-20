# Contributing

Use Node 24. Run `npm run format` after editing source or tests. Run `npm ci` and `npm run verify` for strict type checks and tests. Set LEAN_BIN to a Lean 4.24.0 executable to enable the independent integration test. A skipped test is not evidence of verification. See [Lean instructions](docs/LEAN.md).

Keep the core dependency-free. For a new operation document the domain and assumptions, declare the typing rule, add a meaningful invalid input, compare evaluation to an independent result and update supported translations. Reject unsupported translations explicitly. Include a test for machine round trips. Never run imported expressions as host-language code.

Review staged changes and keep releases small. Publish the language revision first, then update the Tensor Space pin and verify the offline bundle. Keep any pending mathematical or licensing decisions visible. See [LICENSE](LICENSE) for software licensing.

## Maintaining the [language wiki](wiki/Home.md)

Edit the guides under `tools/wiki/` and the reference in `tools/wiki/entries.txt`. A chapter row gives its identifier, title, source path, example and introduction. Each following row gives a name, syntax and explanation. Separate fields with a vertical bar and write ¦ for a literal bar. State the domain, result, assumptions and limits. Extend the coverage checks in `tools/wiki.mjs` when introducing new syntax or a new evaluator.

Run `npm run wiki` with Node 24, review the generated diff and run `npm run verify`. Commit the sources and `wiki/` together. The check rebuilds the reference in memory, exercises the examples and checks links between chapters. Review obsolete files individually. Test the mathematics independently of the computed results in the wiki.

For GitHub's separate wiki, run `npm run wiki:stage` to generate native links in `wiki-export/`. Fetch the wiki checkout and compare the pages listed in `wiki/` with their staged equivalents. Preserve independent edits, incorporate corrections in the sources here, and publish the reviewed pages with a normal Git push to the wiki's default branch. The build never pushes.
