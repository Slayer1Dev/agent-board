# Changelog

Notable changes to this project. The format follows [Keep a Changelog](https://keepachangelog.com/), and versions follow [Semantic Versioning](https://semver.org/).

## [Unreleased]

## [0.4.1] - 2026-10-24

### Added

- **Advance a card with one click.** Each card has a circle in its top right corner that moves it to the next column on the right. The last column has no circle.
- **Right-click menu on cards.** Open the card, move it to any other column or archive it, in place of the browser menu. It also opens from the keyboard (Shift+F10 or the menu key).

## [0.4.0] - 2026-10-21

### Added

- **Compact reads for agent sessions.** `contexto_sessao` (REST `GET /api/contexto`, CLI `contexto`) returns what a session needs to start within a byte budget (12 KB by default): counts per column, due reminders, and the cards in progress, in review and to do with their current state and revision; Done only as a count. With a project it also lists that project's cards on other boards. On a real board of 410 cards this is about 12 KB, against 450 KB for the full board.
- `ver_card` and `GET /api/cards/:id` take `visao`: `atual` (description, current state and the last 3 comments, no history), `historico` (paginated events, newest first) or `completo` (as before).
- `formato=compacto` on `GET /api/quadro` and `GET /api/cards`, with `projeto`, `coluna` and `concluidos` filters on the board.
- `ESTADO ATUAL` convention: a description block starting with that line and ending at the first blank line is returned as `estado` in compact reads.
- CLI: `contexto`, `arquivar`, `restaurar`, `card --visao`, `--revisao N` on writes and `--json` on reads.
- `card_id` in recent activity.

### Changed

- **Removing a card archives it.** `DELETE /api/cards/:id` and `remover_card` used to delete the card and, by cascade, all its events and comments.
- MCP: `revisao` is accepted by every card write (move, edit, archive, restore, tags, reminder, recurrence). Writes answer with the compact card and `acao_id` instead of the whole card. `ver_quadro` is compact by default (`formato: "completo"` for the old answer). `pesquisar_cards` and `filtrar_cards` answer `{total, cards, omitidos}` with a limit. JSON answers are no longer indented. The connection instructions describe the new routine.
- The revision conflict error now says the current revision.
- The CLI resolves card ids with a compact list, and `ver` and `buscar` filter on the server.

## [0.3.1] - 2026-10-05

### Added

- The MCP server sends usage instructions when a client connects (the session routine, the column names, the `autor` rule), so an agent uses the board correctly without a separate instruction file.
- Every MCP tool now has a description; 17 had none.
- `llms.txt` at the repository root, a FAQ and an English table of tool names in the README.

### Changed

- The interface page asks search engines not to index it: an installed board is private.

## [0.3.0] - 2026-10-05

### Added

- **English and Portuguese interface.** The language is chosen in Settings → Customize and kept in the browser; the first visit follows the browser language. Dates and times follow the chosen language. Default board and column names, history actions and reminder states are translated for display only: the API and the database keep the Portuguese names.

- **Automatic backups.** The server copies its own database (consistent, taken while running) and the wallpapers once a day, verifies the copy and keeps the 14 most recent. Configure with `BOARD_BACKUP_DIR`, `BOARD_BACKUP_HORAS` and `BOARD_BACKUP_MANTER`. The settings menu shows the last backup and has "Back up now"; REST `GET`/`POST /api/backups`, MCP `ver_backups` and `fazer_backup`, CLI `backups` and `backup`.
- Codex instructions for connecting over MCP.

### Changed

- `npm test` in `server/` runs only the tests in `src`. It used to run the compiled copies in `dist` as well, counting every test twice.

### Fixed

- Reminder times on cards were always shown in the São Paulo time zone; they now use the browser time zone, like the rest of the interface.

## [0.2.0] - 2026-10-05

### Added

- **Several boards.** Create, rename and delete boards (only empty ones, never the last one) and switch between them from the footer. REST: `/quadros`; MCP: `listar_quadros`, `criar_quadro`, and an optional `quadro` on `ver_quadro`, `criar_card` and `filtrar_cards`.
- **Search** across titles, descriptions, comments, projects and tags, including archived cards (Ctrl+K).
- **Tags** with colours, and **combinable filters** (project, tag, author, column, in review, with reminder, recurring, period) kept in the URL.
- **Project list** with a colour, counts per column, last activity, pinning and hiding.
- **Reminders** per card, with done and snooze actions, and a query for agents (`lembretes_pendentes`).
- **Recurring tasks** (daily, weekly, monthly). Completing a card creates the next occurrence exactly once.
- **Archive and undo.** Cards are archived instead of deleted; Ctrl+Z undoes the last action. Writes carry a revision number so two sessions do not overwrite each other.
- **Three themes** (dark, light, glass) and **wallpapers** stored on the server, validated by content.
- **CLI** (`cli/agent-board.mjs`) for agents without MCP, plus an instruction file for Claude Code.
- `SECURITY.md`, `CONTRIBUTING.md`, issue and pull request templates. English README.

### Changed

- **The header is a single row.** Search, filters, projects and reminders open list panels instead of taking space above the board.
- Moving a card by column name now looks for the column in the card's own board.
- Authors without a preset colour get a stable colour derived from their name.
- `better-sqlite3` 12, so the server runs on Node 20 and 22. CI tests both.
- The Docker image runs as a non-root user and `docker compose` publishes ports on localhost only.

### Security

- **CORS is off by default.** Version 0.1 answered any origin while running without a key, so a website open in the browser could read and change a local board. Now, without a key, the server refuses unknown `Host` headers and requests from other origins. Allowed origins are listed in `BOARD_CORS_ORIGENS`.
- The server refuses to start on a non-local interface without `BOARD_API_KEY` (override: `BOARD_PERMITIR_ABERTO=1`).
- The API key is compared in constant time.
- Size limits on titles (300), descriptions and comments (50,000), project names (80) and author names (60).

### Upgrade notes

- The database migrates itself on start; back up `board.db` first as a precaution.
- If the interface was reaching the API from a different origin, set `BOARD_CORS_ORIGENS`.
- If the server was listening on `0.0.0.0` without a key, set `BOARD_API_KEY` or `BOARD_PERMITIR_ABERTO=1`.

## [0.1.0] - 2026-09-14

First public version: one board, columns, cards, comments, history with authorship, REST API and eight MCP tools.

[Unreleased]: https://github.com/Slayer1Dev/agent-board/compare/v0.4.1...HEAD
[0.4.1]: https://github.com/Slayer1Dev/agent-board/compare/v0.4.0...v0.4.1
[0.4.0]: https://github.com/Slayer1Dev/agent-board/compare/v0.3.1...v0.4.0
[0.3.1]: https://github.com/Slayer1Dev/agent-board/compare/v0.3.0...v0.3.1
[0.3.0]: https://github.com/Slayer1Dev/agent-board/compare/v0.2.0...v0.3.0
[0.2.0]: https://github.com/Slayer1Dev/agent-board/compare/v0.1.0...v0.2.0
[0.1.0]: https://github.com/Slayer1Dev/agent-board/releases/tag/v0.1.0
