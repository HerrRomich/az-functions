# Changelog

All notable changes to `@herrromich/az-functions` are documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/), and this package
adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

## [1.3.1] - 2027-01-01

### Changed

- Maintenance release; no functional changes recorded.

## [1.3.0] - 2026-12-31

### Added

- Flush buffered OpenTelemetry logs on host shutdown and after uncaught exceptions or unhandled promise rejections.
- Service Bus handler support.

### Fixed

- Handle circular references and byte arrays correctly during log sanitization.

## [1.2.0] - 2026-12-21

### Added

- Ship both ESM and CommonJS builds, bundled with Rollup instead of webpack.

### Fixed

- Use the platform invocation context in HTTP handlers.

## [1.1.5] - 2026-09-28

### Fixed

- Coerce optional query parameters to their declared types.

## [1.1.4] - 2026-09-13

### Fixed

- Preserve the `://` scheme separator in OpenAPI server URLs.

## [1.1.3] - 2026-09-13

### Changed

- Refined the published file list via `.npmignore`.

## [1.1.2] - 2026-09-13

### Changed

- Refined the published file list via `.npmignore`.

## [1.1.1] - 2026-09-12

### Changed

- Maintenance release; no functional changes recorded.

## [1.1.0] - 2026-09-07

### Added

- Add options to configure log sanitization.

### Fixed

- Ensure HTTP paths begin with `/`.

### Security

- Resolve dependency vulnerabilities and clean up dependencies.

## [1.0.1] - 2026-08-30

### Changed

- Fix release workflow issues; no functional changes recorded.

## [1.0.0] - 2026-08-29

### Added

- Initial release.
