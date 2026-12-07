# Linux page in the Software section

## Notes

- 2026-10-27: Software section lives in `src/content/tech/[...03]software/`. Subpages are folders named `[...NN]slug/` with an `index.page` (frontmatter: `title`, `docTitle: Software`, `seotitle`, `description`, `tags`, `template: docs`, `published`). The `[...NN]` prefix sets the nav order. No `.en.page` variants exist anywhere yet, so pages are German-only.

## Decisions

- 2026-10-27: Created `[...06]linux/index.page` (URL slug `linux`), placed last after Error Codes. Written in German like the other pages. Starter content covers: copying .hex to the MINI drive, WebUSB (Chromium-only, udev rule for DAPLink `0d28:0204`, `plugdev`, snap `raw-usb`), serial via `/dev/ttyACM0` + `dialout`. Content is a first draft for review; the udev/VID:PID details should be checked against the V1–V3 hardware.
- 2026-10-27: Added a downloadable udev rules file at `static/downloads/50-calliope-mini.rules` (user-supplied rules: JLink hidraw for V2, CMSIS-DAP `0d28` for V1/V3, plus udisks `sync` mount option; `microbit` labels renamed to `calliope_mini`). Put in `static/downloads/` because `prebuild/packStaticFolder` copies every file from `static/` but only media extensions from `src/content/`, and `.rules` isn't one of them. Combined both pasted snippets into one file; the `GOTO` skip only affects the lines after it, so the access rules placed first still apply. Prefix `50-` so it runs before `80-udisks2.rules`, which reads `UDISKS_MOUNT_OPTIONS_DEFAULTS`. Page links it via `<Button link="/downloads/...">`, same pattern as the USB firmware downloads. The earlier hand-written `0d28:0204` rule and the `plugdev` step were replaced by this file.
