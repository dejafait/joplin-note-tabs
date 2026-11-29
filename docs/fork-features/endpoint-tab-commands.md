# Direct first/last tab selection and movement

[← Fork overview](../../README.md) · [Internal pull request](https://github.com/dejafait/joplin-note-tabs/pull/1) · [Upstream PR #81](https://github.com/benji300/joplin-note-tabs/pull/81)

## Why this exists

Voice commands should reach a tab endpoint in one action. Repeated left/right switches visit unwanted notes and fill Joplin’s Back history; repeated moves require one action per position. These four commands operate directly on the first or last position.

## Commands

| Menu / command palette label | Command ID | Result |
| --- | --- | --- |
| Switch to first Tab | `tabsSwitchFirst` | Select the first tab directly. |
| Switch to last Tab | `tabsSwitchLast` | Select the last tab directly. |
| Move active Tab to first position | `tabsMoveFirst` | Move the active tab to the first position. |
| Move active Tab to last position | `tabsMoveLast` | Move the active tab to the last position. |

Switching makes a single `openNote` call, without visiting intermediate notes. Moving retains the selected note and the relative order of every other tab, persists the order, and refreshes the panel once. “Last tab” means the final tab in panel order; it is distinct from upstream’s “last active tab” (previously selected note).

## Activation and Talon integration

The commands are enabled immediately when this fork is loaded: **no additional setting**, default-off option or fixed keyboard binding is introduced. Find them under **Tools → Tabs** or in the **command palette**. Optional shortcuts are assigned under **Tools → Options → Keyboard Shortcuts**, searching by command label (on macOS, use Joplin’s Settings entry).

Talon calls these command IDs through the existing Joplin Command Server bridge. The personal integration maps `blue first` / `blue last` to selection and `blue move first` / `blue move last` to movement, scoped to Joplin. Talon and Command Server are needed only for voice invocation; native menu commands work without them.

## Panel context

The original screenshots below illustrate the existing Note Tabs panel and supported layouts. They are retained from upstream and do **not** show the new command menu or serve as proof of the endpoint tests.

### Horizontal tabs

![Original Note Tabs panel above the note](../../assets/tabs-top-horizontal.png)

### Vertical tabs

![Original Note Tabs panel beside the note](../../assets/tabs-right-vertical.png)

The vertical screenshot uses the upstream author’s [Milford UI theme](https://github.com/benji300/joplin-milford-ui); the fork does not require it. More general screenshots and configuration guidance are in the [upstream documentation](https://github.com/benji300/joplin-note-tabs#readme).

## Validation and limits

- The existing implementation at `70684d6` has 24 command-level automated tests recorded as passing, covering switching and movement, empty lists, missing selections, already-reached endpoints and order preservation.
- A JPL build and installation were completed on 29 November 2026. Recorded native-menu tests moved the active tab to last and back to first, preserving the selected note and the other tabs’ order. Earlier direct-selection/Back tests verified that switching skips intermediate history entries.
- Empty lists, absent selections and an already reached endpoint are safe no-ops. Movement also ignores a selected note missing from the tab list. Normal Joplin command enablement still applies.
- Speech recognition is separate from these plugin checks. No fresh application test, build or installation is part of this documentation migration. The current installed plugin remains in use.

## Maintenance

The four commands form one functionality on `first-last-tab-commands`. Its internal PR targets `main`; `release` follows its tip. Keep both internal and upstream PR descriptions current when changing this functionality. Fixes belong on this branch and propagate to descendants and `release`.
