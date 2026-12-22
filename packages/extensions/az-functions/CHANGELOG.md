# Changelog

All notable changes to `@herrromich/az-functions` are documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/), and this package
adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

## [1.2.0] - 2026-12-21

### Added

- Both ESM and CommonJS builds are now shipped (bundling migrated from webpack to rollup).

### Fixed

- HTTP handlers now use the platform invocation context.

## [1.1.5] - 2026-09-28

### Fixed

- Optional query parameters are coerced to their declared type.

## [1.1.4] - 2026-09-13

### Fixed

- OpenAPI server URL no longer has its scheme separator (`://`) mangled.

## [1.1.3] - 2026-09-13

### Changed

- Packaging only: refined published files (`.npmignore`).

## [1.1.2] - 2026-09-13

### Changed

- Packaging only: refined published files (`.npmignore`).

## [1.1.1] - 2026-09-12

### Changed

- Maintenance release; no functional changes recorded.

## [1.1.0] - 2026-09-07

### Added

- Log sanitization options.

### Fixed

- HTTP paths now always have a leading slash.

### Security

- Resolved dependency vulnerabilities and cleaned up dependencies.

## [1.0.1] - 2026-08-30

### Changed

- Release workflow fixes; no functional changes recorded.

## [1.0.0] - 2026-08-29

### Added

- Initial release.
