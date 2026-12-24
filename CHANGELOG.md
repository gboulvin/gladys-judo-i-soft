# Changelog

All notable changes to this integration are documented in this file. The format
follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/) and the project
uses [semantic versioning](https://semver.org/).

Describe each change under `## [Unreleased]` as you make it. The Release
workflow moves that section under the version it ships, and the section becomes
the notes of the version's GitHub Release.

## [Unreleased]

## [1.1.1] - 2026-12-24

### Security

- Runtime dependency `ws` updated to 8.23.4 (GHSA-37g9-w4hg-h9qr: memory exhaustion through unbounded automatic pong replies).

## [1.1.0] - 2026-12-01

### Added

- JUDO i-soft integration: one device per water softener of the JUDO cloud account (salt level, salt autonomy, water counter, regeneration running and count).
- Scene triggers `regeneration_started` and `salt_low`, scene action `refresh_softeners`, dashboard widget `softener_status`.
- "Test the connection" configuration action; texts in English, French, German and Spanish.

### Changed

- The SDK `@gladysassistant/integration-sdk` is already at its latest version (0.16.1).

### Removed

- The template's demo devices, weather example, scene trigger, scene action and widget.

[Unreleased]: https://github.com/gboulvin/gladys-judo-i-soft/compare/v1.1.1...HEAD
[1.1.1]: https://github.com/gboulvin/gladys-judo-i-soft/compare/v1.1.0...v1.1.1
[1.1.0]: https://github.com/gboulvin/gladys-judo-i-soft/releases/tag/v1.1.0
