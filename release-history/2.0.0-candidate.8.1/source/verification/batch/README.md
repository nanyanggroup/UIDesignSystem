# Partial results and safe retries in an offline file fixture

`retry.mjs` takes an explicit JSON array of `{id, warning?}` and an isolated output directory. It writes real per-ID files and a ledger, stops on the controlled `--fail <id>` service failure, and on retry skips successes. Existing matching files reconcile a write whose ledger outcome was unknown; a mismatching file blocks the operation. This is not a transactional production queue or a network-idempotency implementation.

The distribution tests run 07 success, A07 warning-success, 08 failure and 09 pending: processed 3, successful 2, warnings 1, failure 1, pending 1. They retry 08/09 and compare the original successful files' bytes and modification times, retry again, and inject an unknown-outcome conflict. All-success and partial-success are different assertions. Never put a real account/output path into this disposable fixture.
