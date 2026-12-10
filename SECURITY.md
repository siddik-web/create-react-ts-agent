# Security Policy

## Supported versions

Only the latest published version receives fixes.

## Reporting a vulnerability

Please **do not** open a public issue. Use GitHub's
["Report a vulnerability"](../../security/advisories/new) form on this repository's Security tab.

Include the affected version, reproduction steps and impact. You can expect an acknowledgement within a
few days.

## Scope

This tool writes template files to disk and optionally runs `<package-manager> install`. Reports about the
CLI (path handling, overwrite behaviour) or about insecure dependency versions pinned in `template/` are
in scope.
