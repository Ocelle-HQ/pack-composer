# Tracer: tooling-friction

---

2026-12-31 · implementer · `.kittify/memory/bootstrap.sh` cannot install rc10 where the release index is not reachable: rc10 needs two client packages that only the index and the releases of `spec-kitty-events` hold. With `UV_FIND_LINKS` on a folder with those two files, checked against the hashes in the `uv.lock` of rc10, the script runs unchanged.
