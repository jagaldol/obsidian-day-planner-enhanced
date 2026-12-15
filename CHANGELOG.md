# Changelog

All notable changes to **Day Planner Enhanced** are documented here.

This plugin is an independent fork of [Obsidian Day Planner](https://github.com/ivan-lednev/obsidian-day-planner), based on upstream **0.35.1**, and follows its own versioning.

## 0.8.1

### 🐞 Fixed issues

- Fixed a bug where blank lines between tasks could hide a running timer from **Active clocks** and cause repeated clock-ins to create duplicate logs. This also affected tasks sorted chronologically ([#66](https://github.com/jagaldol/obsidian-day-planner-enhanced/issues/66)).
- Day Planner now recognizes existing clock logs separated from their task by blank lines. It leaves any duplicate logs in place.
- Updated dependencies to address security advisories.

## 0.8.0

### ✨ New features

- Added **Preview recurring tasks** in plugin and Timeline settings, off by default. Upcoming repeats appear in gray, including all-day tasks, and sit beside overlapping events ([#17](https://github.com/jagaldol/obsidian-day-planner-enhanced/issues/17)).
- Right-click a preview to open the original task or create it early. Creating early warns that completing an earlier task in Tasks may create a duplicate.
- Added **Hidden task statuses** below **Show completed tasks** in Timeline settings. Hide cancelled or custom statuses across planner views, including nested tasks ([#39](https://github.com/jagaldol/obsidian-day-planner-enhanced/issues/39)).

### 🐞 Fixed issues

- Fixed iCal titles with text parameters displaying as `[object Object]` ([#55](https://github.com/jagaldol/obsidian-day-planner-enhanced/issues/55)).
- Updated dependencies to address security advisories.

### ✨ Other improvements

- Shortened settings descriptions and confirmation messages.

## 0.7.1

### 🐞 Fixed issues

- Reset the manually resized All Day row height when switching the selected day, so a larger height from the previous day no longer carries over to different content.

### ✨ Other improvements

- Reduced the initial single-day and sidebar All Day height to show four complete compact rows before scrolling, while keeping manual resizing available.

## 0.7.0

### ✨ New features

- Added Obsidian-style image and file pasting to **Edit nested items...**, including nested items and the parent title. Attachments respect the configured attachment folder and link format; images, audio, video, and PDFs are embedded while other files remain plain links ([#15](https://github.com/jagaldol/obsidian-day-planner-enhanced/issues/15), [#16](https://github.com/jagaldol/obsidian-day-planner-enhanced/issues/16)).
- Added **Show embeds in timeline blocks**, off by default, so attachments remain readable as plain links in height-constrained blocks while previews stay available in the nested-items editor and source note.

### ✨ Other improvements

- Made nested-item and parent-title edits save automatically when the editor closes, including waiting for in-progress attachment saves, and removed the extra Save and Cancel buttons.
- Stopped timeline-block Markdown from re-rendering on every pointer movement while editing, moving, or resizing blocks.

## 0.6.4

### 🐞 Fixed issues

- Changed the single-day timeline navigation arrows to move one day at a time instead of one week, while keeping the seven-day date strip available for direct selection.

## 0.6.3

### 🐞 Fixed issues

- Kept date labels stable and continuously visible while opening daily notes from single-day and multi-day planners.
- Made rendered task checkbox taps persist reliably on mobile, including tasks on the first file line, while preventing checkbox gestures from triggering block long-press actions.

## 0.6.2

### 🐞 Fixed issues

- Limited timeline **Clock in** and **Clock out** actions to actual checkbox tasks, preventing property-write errors on ordinary list items.
- Kept the weekday selector in the same configured week when its first day is selected, including Sunday-first weeks.

## 0.6.1

### 🐞 Fixed issues

- Made **Enable time tracker** consistently hide Time Tracker views, timeline column controls, clock commands, task-menu clock actions, and status-bar clock controls while leaving Planner, All Day, current-time, and current/upcoming-task UI available.
- Added a warning before disabling Time Tracker with active clocks. Canceling restores the setting toggle, while confirming keeps existing records and saved column preferences unchanged for later re-enabling.
- Disabled the dependent **Show active clock and Clock in button** setting while Time Tracker is off.

## 0.6.0

### ✨ New features

- Updated the fork baseline to upstream 0.35.1, including the week-strip header, compact All Day row, Timeline settings modal, timeline clock-in actions, and current-time/status-bar fixes.
- Added first-day-of-week selection and resizable All Day rows across single-day, sidebar, and multi-day timelines.
- Grouped Enhanced-only settings in a dedicated section and exposed display shortcuts in the Timeline settings modal.

### 🐞 Fixed issues

- Made explicit Tasks scheduled dates take precedence over the containing daily note date, while retaining the daily note as a fallback for missing or invalid scheduled metadata.
- Kept long task titles, time ranges, and nested content readable across compact and single-line timeline blocks.
- Restored a continuous current-time marker from the time ruler, rendered behind schedule blocks and only across today's column in multi-day views.
- Aligned All Day rows, date headers, timeline columns, borders, and separators across single-day, sidebar, and multi-day layouts.
- Kept resize and move controls visible and distinct at timeline boundaries, and made active task menus show **Clock out** instead of **Clock in**.
- Anchored timeline resize gestures to the selected block edge, preventing the floating top and bottom controls from adding their visual offset to the first movement.
- Preserved wikilinks when planner Markdown is rewritten or sorted.
- Cleared Community plugin source diagnostics while preserving type-safe builds and mobile context-menu behavior.

### ✨ Other improvements

- Kept the All Day row and sidebar timeline consistently available. Retired visibility settings are removed from stored settings when they load.
- Unified the Timeline zoom range to `1–5` in both the Obsidian plugin settings and the in-view Timeline settings modal.
- Restored the original `16vh` initial cap for All Day rows while keeping manual resizing available from smaller heights up to the rendered content height.
- Closed the right edge of single-day and sidebar All Day rows with the same subtle calendar-colored border used by multi-day columns.

## 0.5.0

### ✨ New features

- Added Obsidian-style note, heading, and tag suggestions to task title and nested-item editors.
- Rendered Markdown in the nested-item editor and made planner wikilinks fully interactive, including navigation and hover previews.
- Added unobtrusive inline editing for the parent title in the nested-items modal.
- Added an optional **Hide Tasks metadata in planner** setting that keeps descriptions and tags visible while hiding Tasks dates, recurrence, priority, IDs, dependencies, on-completion behavior, and inline fields from rendered planner blocks without changing source notes.

### 🐞 Fixed issues

- Replaced the literal `New item` text in newly added nested items with a placeholder and discarded empty drafts instead of saving them.
- Stabilized All Day task ordering when task collections are refreshed or reindexed.
- Kept floating timeline controls clipped within the timeline viewport.

## 0.4.4

### 🐞 Fixed issues

- Restored Tasks-style parsing for a single start time immediately after one or more leading Obsidian tags, such as `#task/Flexible 10:00 Focus`.
- Added the same constrained support for compact single times such as `#task/Flexible 1000 Focus` when the configured timestamp format is `HHmm`.
- Kept untagged compact numbers and time expressions elsewhere in task descriptions untimed, while applying the configured default duration to recognized single-time tasks.

## 0.4.3

### 🐞 Fixed issues

- Restored Tasks-style time parsing when one or more leading Obsidian tags are followed immediately by a complete time range, such as `#task/Highpriority 08:50 - 09:50`.
- Kept informational time expressions elsewhere in task descriptions untimed, including tagged descriptions that do not begin with a complete start–end range.
- Preserved leading tags when rendering, sorting, moving, resizing, scheduling, or unscheduling affected timeline items.

## 0.4.2

### 🐞 Fixed issues

- Fixed nested local plan items appearing as separate Timeline or All Day blocks while also being rendered inside their parent. Nested descendants now remain inside their parent block in both single-day and multi-day views.

### ✨ Other improvements

- Removed the non-functional **Show sub-tasks as blocks** setting; its legacy stored value is now cleaned up when settings are loaded.
- Updated the transitive Axios dependency to `1.18.0` to address published security advisories.

## 0.4.1

### ✨ New features

- Added compact 24-hour timestamp ranges such as `0700 - 0840` when **Default timestamp format** is set to `HHmm`. Compact start times require an explicit range, so numeric-leading text such as `2026 goals` remains untimed.

### ✨ Other improvements

- Kept colon- and dot-separated timestamps compatible with compact ranges, including mixed ranges such as `0700 - 08:40`.
- Clarified the **Default timestamp format** setting to recommend the unambiguous 24-hour `HH:mm` format, document `:` and `.` input separators, and explain that Obsidian must be restarted after a format change to reindex existing tasks.

## 0.4.0

### ✨ New features

- Added context menus to Time Tracker blocks on the timeline. Active clocks can be stopped, edited, or canceled; completed clocks can be resumed, edited, or deleted with right-click or mobile long-press.
- Synced the Time Tracker with upstream 0.32.0, including the **Clock in on anything...** command for searching tasks and files, with recently tracked entries ranked first.
- Added whole-file time tracking, storing clocks in the file's `planner.log` frontmatter and showing them in tracker views.
- Added an optional status bar widget for viewing the active clock and quickly starting a new clock.

### 🐞 Fixed issues

- Fixed completed-clock editing and deletion when multiple log entries share the same start time, so the selected indexed entry is updated instead of the first matching timestamp.
- Fixed creating clocks on tasks that do not already have properties.
- Debounced Time Tracker search and retained the completed-task visibility and edit-layout fixes from the upstream release.
- Fixed Community plugin preview diagnostics around method binding, modal callbacks, DOM helpers, and lint directives.

### ✨ Other improvements

- Adopted upstream's modular vault indexing, search ordering, and composed clock-editing services while preserving Enhanced's nested schedule, overnight plan, and timeline interaction behavior.
- Added searchable Obsidian 1.13 settings definitions while retaining the legacy settings renderer for Obsidian 1.11 and 1.12 compatibility.
- Refreshed production dependency resolutions flagged by the Community plugin preview security scan.
- Removed unused OverlayScrollbars and `ts-dedent` dependencies.

## 0.3.1

### 🐞 Fixed issues

- Corrected the declared compatibility requirement to Obsidian 1.11.0 for every published Enhanced release that uses the newer settings API.
- Removed an invalid `await` on synchronous workspace cleanup while preserving its asynchronous completion boundary.

### ✨ Other improvements

- Replaced a deprecated Lucide icon alias with its current name.

## 0.3.0

### ✨ New features

- Synced the Time Tracker with upstream 0.31.0, including recent-clock filtering, active-clock time editing, grouped recent entries, compact tracker controls, and pending indicators for asynchronous actions.
- Added an on/off setting for Time Tracker views, timeline columns, and clock actions while preserving existing Markdown time records.

### ✨ Other improvements

- Preserved Day Planner Enhanced's nested schedule rendering, overnight planning, Markdown sorting safeguards, plugin identity, and independent release history while establishing upstream 0.31.0 as the new merge baseline.
- Debounced recent-clock filtering to keep the Time Tracker responsive while typing.

### 🐞 Fixed issues

- Fixed the completed-task visibility setting so it hides only completed checkbox tasks while retaining plain list items, incomplete tasks, and custom task states.
- Prevented the all-day section from appearing and shifting the timeline whenever an edit starts, while retaining its resize handle when all-day items are present.
- Made completed task text and nested completed items follow the active Obsidian theme's completed-item color.
- Kept multi-day controls clickable above the timeline grid and resize overlays.
- Preserved planner Markdown when chronological sorting encounters nested list-like text or separator lines.
- Fixed moves into All day events so the source task immediately loses its time range and remains visible in its new section.
- Kept dragged blocks aligned with the pointer while scrolling between All day events and the timeline.

## 0.2.5

### 🐞 Fixed issues

- Fixed nested item edits so saved child lists always use four-space indentation per level, matching Obsidian's markdown list handling instead of preserving two-space or tab-based child indentation.

## 0.2.4

### 🐞 Fixed issues

- Fixed overnight daily-note plans so entries like `22:00 - 01:10` are indexed for both the start day and the ending day. The continued `00:00 - 01:10` segment now appears when viewing only the ending day's timeline.
- Applied the same day-key range indexing to timed Tasks-plugin scheduled entries, while keeping exact-midnight endings exclusive so `23:00 - 00:00` does not create an empty next-day segment.

## 0.2.3

### ✨ New features

- Added cross-midnight timeline support for daily-note plans such as `23:00 - 00:30`, keeping the item anchored in the start day's note while continuing it into the next day's timeline.
- Made nested item rows faster to edit: clicking the text area now enters inline edit mode, and the old pencil-only path was removed from the row controls.

### 🐞 Fixed issues

- Fixed move-block dragging so timeline blocks move relative to the grabbed block's original position instead of jumping to the pointer-derived time.
- Fixed continued overnight blocks so only the valid resize controls are shown on the continued segment.
- Fixed nested time parsing so untimed child text that merely contains an embedded clock, such as `SRT 371(15:36 departure)`, is not promoted into a timed nested schedule.
- Fixed nested inline edit cancellation so pressing Escape exits the item edit state instead of closing the whole nested-item modal.

### ✨ Other improvements

- Refreshed README screenshots and highlighted overnight timeline behavior in the main feature overview.

## 0.2.2

### 🐞 Fixed issues

- Added scorecard-compatible TypeScript ESLint suppressions to the new timeline interaction stores so Obsidian's automated review no longer reports source-code warnings when it cannot resolve Svelte store types.

## 0.2.1

### 🐞 Fixed issues

- Fixed end-of-day timeline moves so tasks moved to the bottom of the day are saved as `23:59` in the source note instead of displaying as `23:59` while writing `00:00`.
- Fixed click-created timeline tasks so the clicked position becomes the task start time and the configured default duration is applied from there.
- Reduced timeline auto-scroll interruptions while interacting with the planner, editing a task, or keeping a timeline block selected.
- Fixed the empty nested-item editor state so the add action no longer overlaps with an empty-state message.

### ✨ Other improvements

- Timeline block removal now happens immediately from the context menu while still using the undoable edit path.
- Newly created timeline blocks stay selected while the title prompt is open, preventing auto-scroll from pulling the view away while typing.

## 0.2.0

### ✨ New features

- Added **Edit nested items...** for timeline blocks, with inline text editing, root item and child item creation, sibling move controls, delete, checkbox task conversion, and checkbox completion toggles.
- Added a nested-subtree save path that keeps the parent planner line intact while replacing only its nested child list in the source file.
- Added a **Remove** context menu action for deleting a timeline item and its nested subtree from the source file.

### ✨ Other improvements

- Improved the nested item editor layout across desktop and mobile, including icon-only controls, clearer row separators, centered add action, and better marker alignment for timed nested items.
- Updated task sorting so timed anchor groups are ordered by time while untimed siblings can stay attached to the timed item they follow.
- Timeline checkbox colors now use Obsidian theme variables instead of a hardcoded checked color.

## 0.1.11

### ✨ Other improvements

- Adjusted the bundled Redux random action type separator during production builds to avoid a false positive network endpoint warning in automated review.

## 0.1.10

### ✨ Other improvements

- Removed direct dependencies flagged by the automated Obsidian community review by replacing `lodash`, `js-yaml`, and `eslint-plugin-import`.
- Replaced lodash/fp usage with small internal utilities.
- Switched coverage from Istanbul instrumentation to V8 coverage so Svelte rune source files can be covered without compile errors.

## 0.1.5

### 🐞 Fixed issues

- Fixed the GitHub release workflow attestation step so release assets can be published with build provenance.

## 0.1.4

### 🐞 Fixed issues

- Addressed automated Obsidian community review errors from unsupported ESLint directive comments and explicit `any` suppressions.

### ✨ Other improvements

- Added GitHub artifact attestations for release assets.
- Removed the unsupported release zip asset from the release workflow.
- Replaced direct `moment` imports in plugin source with Obsidian's bundled `moment` export.
- Removed unused or replaceable development dependencies flagged by automated review.

## 0.1.3

### ✨ Other improvements

- Removed the inherited support banner (donation link and upstream issue links) from the in-app release notes, which now show only the changelog.
- GitHub release notes are now generated from this changelog.

## 0.1.2

### 🐞 Fixed issues

- Nested timeline dots and their connector line now share a single horizontal axis, fixing the misalignment that appeared under fractional display scaling.

### ✨ Other improvements

- Mixed timed and untimed nested task groups now get a divider at every boundary for clearer grouping.
- The plugin description notes the Day Planner 0.30.0 base so it is visible in plugin listings.

## 0.1.1

### ✨ Other improvements

- Modernized the GitHub release workflow to publish via the GitHub CLI.
- Minor internal cleanups.

## 0.1.0

Initial release of **Day Planner Enhanced**, an independent fork of Obsidian Day Planner based on upstream 0.30.0.

### ✨ New features

- Enhanced timeline UI focused on readable nested schedules: timed child items nested under a timed parent render inside the parent block instead of as separate overlapping blocks, while untimed children stay visible.
- Green visual language for current and future timeline accents (selected blocks remain blue).

### ✨ Other improvements

- Time ranges (`HH:mm - HH:mm`) always remain visible in rendered nested schedules.
- Separate plugin identity (`day-planner-enhanced`) so it can be installed alongside the original Day Planner.
