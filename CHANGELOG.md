# Changelog

All notable changes to this project are listed here. The form follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/).

The project has no numbered releases yet. Earlier changes are listed by the date of their commit, taken from `git log`.

## [Unreleased]

### Fixed

- Numbers check: figures written as words were found only for some words. "forty", "sixty" to "ninety", "eleven" to "nineteen", "million" and "billion" now count, as "thirty" and "fifty" already did.
- Progress: saved marks that are not pairs of a name and a number are left out when the page loads. Before, such an entry made the page script fail with an error.

### Added

- Tests for the limits of the checks: length, soft words, longest sentence, your own part, and which checks each kind of question gets.
- Tests for a refusal, a cut-off reply and an empty list of questions from Claude, for input over the limits, and for requests from another host or another site.
- `CHANGELOG.md`, `CONTRIBUTING.md` and `SECURITY.md`.

## 2026-12-31

### Added

- Questions and feedback for free with a local model (`fefab12`).
- A research paper about this project, linked from the documentation (`147bb15`).

### Changed

- The parts of a story are found by grammar and place, and praise must quote at least four words (`4489ee7`).
- The project has its own look and new pictures (`5f4da4f`).
- Two patterns and background calls are written more explicitly (`d602187`).

## 2026-12-30

### Added

- The coach is published as a site with a question bank, checks that need no AI, and its documentation inside (`28754a6`).

### Changed

- Generated documentation pages are left out of the search for repeated code (`07ed69b`).

## 2026-12-29

### Added

- A scoring guide and progress over time (`f6211c8`).
- The tests run on every push (`0bbb96a`).

### Changed

- The code is formatted (`0bbb96a`).
- Test packages are installed without running their scripts (`421bad1`).

## 2026-12-28

### Added

- AI interview coach with voice answers (`380b04c`).
