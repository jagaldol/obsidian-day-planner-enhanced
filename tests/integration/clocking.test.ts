import { Effect } from "effect";
import { isNotVoid } from "typed-assert";
import { describe, expect, test, vi } from "vitest";

import { sortListsRecursivelyInMarkdown } from "../../src/mdast/mdast";
import { selectActiveLogTimeBlocks } from "../../src/redux";
import { indexRequested } from "../../src/redux/index/index-slice";
import { editYaml, requireProps } from "../../src/service/edit-yaml";
import { addOpenClock, cancelOpenClock, clockOut } from "../../src/util/props";
import { getPathToDiff } from "../util/diff";

import { setUp } from "./util/setup";

describe("Clocking across blank lines", () => {
  const path = "fixtures/fixture-vault/one-task-two-log-records.md";
  const task = "- [ ] 11:00 - 12:00 Test clock";
  const next = "- [ ] 12:00 - 13:00 Test activity";

  async function setUpTask(eol: string, extraLines: string[] = []) {
    vi.useFakeTimers({ now: new Date("2026-01-01 11:30") });
    const setup = await setUp({
      loadedFixtures: ["one-task-two-log-records.md"],
    });
    const file = setup.vault.getFileByPath(path);
    file.contents = ["## Day planner", "", task, ...extraLines, "", next].join(
      eol,
    );

    // Model the first item's cached range including the blank line before its sibling.
    function refreshLocation() {
      const offset = file.contents.indexOf(next) - eol.length;
      const position = {
        start: { line: 2, col: 0, offset: file.contents.indexOf(task) },
        end: {
          line: file.contents.slice(0, offset).split(eol).length - 1,
          col: 0,
          offset,
        },
      };
      const cache = setup.metadataCache.getCache(path);
      isNotVoid(cache);
      cache.listItems = [{ task: " ", parent: -2, position }];
      return { path, position };
    }

    return { ...setup, file, refreshLocation };
  }

  test.each(["\n", "\r\n"])(
    "Keeps the clock next to the task with %j line endings",
    async (eol) => {
      const { logEntryEditor, file, refreshLocation } = await setUpTask(eol);
      await Effect.runPromise(logEntryEditor.clockIn(refreshLocation()));
      expect(file.contents).toContain(
        [task, "  ```yaml", "  planner:"].join(eol),
      );
      expect(file.contents).toContain(["  ```", "", next].join(eol));
      await expect(
        Effect.runPromise(logEntryEditor.clockIn(refreshLocation())),
      ).rejects.toThrow("There is already an open clock");
      await Effect.runPromise(logEntryEditor.clockOut(refreshLocation()));
      expect(file.contents).toContain(["  ```", "", next].join(eol));
    },
  );

  test("Leaves unrelated YAML and child tasks untouched", async () => {
    const { logEntryEditor, file, refreshLocation } = await setUpTask("\n", [
      "",
      "  ```yaml",
      "  example: value",
      "  ```",
      "  - [ ] Child",
    ]);
    const suffix = file.contents.slice(
      file.contents.indexOf(task) + task.length,
    );
    await Effect.runPromise(logEntryEditor.clockIn(refreshLocation()));
    expect(file.contents).toContain("  ```" + suffix);
  });

  test("Indexes a clock after chronological sorting", async () => {
    const { logEntryEditor, file, refreshLocation, dispatch, getState } =
      await setUpTask("\n");
    await Effect.runPromise(logEntryEditor.clockIn(refreshLocation()));
    file.contents = sortListsRecursivelyInMarkdown(file.contents);
    refreshLocation();
    dispatch(indexRequested([path]));
    await vi.waitFor(() => {
      expect(
        selectActiveLogTimeBlocks(getState(), window.moment()),
      ).toContainEqual(
        expect.objectContaining({
          text: expect.stringContaining("Test clock"),
        }),
      );
    });
  });

  test("Recognizes an existing clock separated by whitespace and edits it in place", async () => {
    const { logEntryEditor, file, refreshLocation } = await setUpTask("\n", [
      "",
      "  ",
      "  ```yaml",
      "  planner:",
      "    log:",
      "      - start: 2026-01-01 11:00",
      "  ```",
    ]);
    const location = refreshLocation();
    await expect(
      Effect.runPromise(logEntryEditor.clockIn(location)),
    ).rejects.toThrow("There is already an open clock");
    await Effect.runPromise(logEntryEditor.clockOut(location));
    expect(file.contents).toContain(task + "\n\n  \n  ```yaml");
    expect(file.contents).toContain(
      "end: '2026-01-01 11:30:00'\n  ```\n\n" + next,
    );
  });
});

describe("Clocking in", () => {
  test("Creates a new props block when clocking in on a task without log entries", async () => {
    vi.useFakeTimers({ now: new Date("2026-01-01 17:00") });

    const { logEntryEditor, vault } = await setUp({
      loadedFixtures: ["2025-07-19.md"],
    });

    await Effect.runPromise(
      // todo: all the tests should be wired through this abstraction
      logEntryEditor.clockIn({
        path: "fixtures/fixture-vault/2025-07-19.md",
        position: {
          start: { line: 12, col: 0, offset: 153 },
          end: { line: 12, col: 10, offset: 163 },
        },
      }),
    );

    expect(getPathToDiff(vault.initialState, vault.state)).toMatchSnapshot();
  });

  test("Clocks in on tasks with existing clocks", async () => {
    vi.useFakeTimers({ now: new Date("2026-01-01 17:00") });

    const { yamlEditTargets, vault } = await setUp({
      loadedFixtures: ["test.md"],
    });

    await Effect.runPromise(
      editYaml(
        yamlEditTargets.inListItemProps("fixtures/fixture-vault/test.md", 7),
        requireProps(addOpenClock),
      ),
    );

    expect(getPathToDiff(vault.initialState, vault.state)).toMatchSnapshot();
  });

  test("Does not clock in on bullet list items", async () => {
    const { yamlEditTargets } = await setUp({
      loadedFixtures: ["2025-07-19.md"],
    });

    await expect(
      Effect.runPromise(
        editYaml(
          yamlEditTargets.inListItemProps(
            "fixtures/fixture-vault/2025-07-19.md",
            0,
          ),
          requireProps(addOpenClock),
        ),
      ),
    ).rejects.toThrow("Cannot add props to an item that's not a task");
  });

  test("Does not clock in on tasks with active clocks", async () => {
    const { yamlEditTargets } = await setUp({
      loadedFixtures: ["one-task-two-log-records.md"],
    });

    await expect(
      Effect.runPromise(
        editYaml(
          yamlEditTargets.inListItemProps(
            "fixtures/fixture-vault/one-task-two-log-records.md",
            0,
          ),
          requireProps(addOpenClock),
        ),
      ),
    ).rejects.toThrow("There is already an open clock");
  });

  test.todo("Keeps other props as is");

  test("Starts a new line for a clock on the last line without a newline", async () => {
    const path = "fixtures/fixture-vault/one-task-two-log-records.md";
    const { logEntryEditor, vault, metadataCache } = await setUp({
      loadedFixtures: ["one-task-two-log-records.md"],
    });
    const file = vault.getFileByPath(path);
    const cache = metadataCache.getCache(path);
    isNotVoid(cache);
    file.contents = "- [ ] Task";
    const position = {
      start: { line: 0, col: 0, offset: 0 },
      end: { line: 0, col: file.contents.length, offset: file.contents.length },
    };
    cache.listItems = [{ task: " ", parent: -1, position }];

    await Effect.runPromise(logEntryEditor.clockIn({ path, position }));
    expect(file.contents).toContain("- [ ] Task\n  ```yaml");
  });

  test.todo(
    "If a property block is messed up, it replaces it instead of adding another one",
  );
});

describe("Clocking out", () => {
  test("Clocks out on tasks", async () => {
    vi.useFakeTimers({ now: new Date("2026-01-01 18:30") });

    const { yamlEditTargets, vault } = await setUp({
      loadedFixtures: ["one-task-two-log-records.md"],
    });

    await Effect.runPromise(
      editYaml(
        yamlEditTargets.inListItemProps(
          "fixtures/fixture-vault/one-task-two-log-records.md",
          0,
        ),
        requireProps(clockOut),
      ),
    );

    expect(getPathToDiff(vault.initialState, vault.state)).toMatchSnapshot();
  });

  test("Does not clock out on tasks without a clock", async () => {
    const { yamlEditTargets } = await setUp({
      loadedFixtures: ["test.md"],
    });

    await expect(
      Effect.runPromise(
        editYaml(
          yamlEditTargets.inListItemProps("fixtures/fixture-vault/test.md", 7),
          requireProps(clockOut),
        ),
      ),
    ).rejects.toThrow("There is no open clock");
  });
});

describe("Editing clocks", () => {
  test("Edits the active clock start while keeping it open", async () => {
    const path = "fixtures/fixture-vault/one-task-two-log-records.md";

    const { logEntryEditor, vault } = await setUp({
      loadedFixtures: ["one-task-two-log-records.md"],
    });

    await Effect.runPromise(
      logEntryEditor.editLastClock(
        {
          path,
          position: {
            start: { line: 0, col: 0, offset: 0 },
            end: { line: 0, col: 10, offset: 10 },
          },
        },
        { start: "2025-01-01 16:30:00" },
      ),
    );

    const diff = getPathToDiff(vault.initialState, vault.state)[path];

    expect(diff).toContain("+       - start: '2025-01-01 16:30:00'");
    expect(diff).not.toContain("+         end:");
  });
});

describe("Deleting log entries", () => {
  test("Deletes the entry matching the original start", async () => {
    const { logEntryEditor, vault } = await setUp({
      loadedFixtures: ["one-task-two-log-records.md"],
    });

    await Effect.runPromise(
      logEntryEditor.deleteClock(
        {
          path: "fixtures/fixture-vault/one-task-two-log-records.md",
          position: {
            start: { line: 0, col: 0, offset: 0 },
            end: { line: 0, col: 10, offset: 10 },
          },
        },
        { logIndex: 0, originalStart: "2025-01-01 13:00" },
      ),
    );

    expect(getPathToDiff(vault.initialState, vault.state)).toMatchSnapshot();
  });

  test("Does not touch a file when no entry matches", async () => {
    const { logEntryEditor } = await setUp({
      loadedFixtures: ["one-task-two-log-records.md"],
    });

    await expect(
      Effect.runPromise(
        logEntryEditor.deleteClock(
          {
            path: "fixtures/fixture-vault/one-task-two-log-records.md",
            position: {
              start: { line: 0, col: 0, offset: 0 },
              end: { line: 0, col: 10, offset: 10 },
            },
          },
          { logIndex: 0, originalStart: "2020-01-01 00:00" },
        ),
      ),
    ).rejects.toThrow("Log entry not found: 2020-01-01 00:00");
  });
});

describe("Editing a specific log entry", () => {
  test("Patches the entry matching the original start, not the last one", async () => {
    const { logEntryEditor, vault } = await setUp({
      loadedFixtures: ["one-task-two-log-records.md"],
    });

    await Effect.runPromise(
      logEntryEditor.editClock(
        {
          path: "fixtures/fixture-vault/one-task-two-log-records.md",
          position: {
            start: { line: 0, col: 0, offset: 0 },
            end: { line: 0, col: 10, offset: 10 },
          },
        },
        {
          logIndex: 0,
          originalStart: "2025-01-01 13:00",
          patch: { start: "2025-01-01 12:30", end: "2025-01-01 14:00" },
        },
      ),
    );

    expect(getPathToDiff(vault.initialState, vault.state)).toMatchSnapshot();
  });
});

describe("Duplicate log entry start times", () => {
  const path = "fixtures/fixture-vault/one-task-two-log-records.md";
  const location = {
    path,
    position: {
      start: { line: 0, col: 0, offset: 0 },
      end: { line: 0, col: 10, offset: 10 },
    },
  };

  async function setUpWithDuplicateStarts() {
    const setup = await setUp({
      loadedFixtures: ["one-task-two-log-records.md"],
    });
    const file = setup.vault.getFileByPath(path);

    file.contents = file.contents.replace(
      "start: 2025-01-01 17:00",
      "start: 2025-01-01 13:00",
    );

    return setup;
  }

  test("Edits the selected duplicate by its indexed position", async () => {
    const { logEntryEditor, vault } = await setUpWithDuplicateStarts();

    await Effect.runPromise(
      logEntryEditor.editClock(location, {
        logIndex: 1,
        originalStart: "2025-01-01 13:00",
        patch: { end: "2025-01-01 18:00" },
      }),
    );

    const edited = vault.getFileByPath(path).contents;

    expect(edited.match(/start: '?2025-01-01 13:00'?/g)).toHaveLength(2);
    expect(edited).toMatch(/end: '?2025-01-01 15:00'?/);
    expect(edited).toMatch(/end: '?2025-01-01 18:00'?/);
  });

  test("Deletes the selected duplicate by its indexed position", async () => {
    const { logEntryEditor, vault } = await setUpWithDuplicateStarts();

    await Effect.runPromise(
      logEntryEditor.deleteClock(location, {
        logIndex: 1,
        originalStart: "2025-01-01 13:00",
      }),
    );

    const afterDelete = vault.getFileByPath(path).contents;

    expect(afterDelete.match(/start: '?2025-01-01 13:00'?/g)).toHaveLength(1);
    expect(afterDelete).toMatch(/end: '?2025-01-01 15:00'?/);
  });
});

describe("Canceling clocks", () => {
  test("Cancels clocks", async () => {
    const { yamlEditTargets, vault } = await setUp({
      loadedFixtures: ["one-task-two-log-records.md"],
    });

    await Effect.runPromise(
      editYaml(
        yamlEditTargets.inListItemProps(
          "fixtures/fixture-vault/one-task-two-log-records.md",
          0,
        ),
        requireProps(cancelOpenClock),
      ),
    );

    expect(getPathToDiff(vault.initialState, vault.state)).toMatchSnapshot();
  });

  test("Does not touch a file without an active clock", async () => {
    const { yamlEditTargets } = await setUp({
      loadedFixtures: ["test.md"],
    });

    await expect(
      Effect.runPromise(
        editYaml(
          yamlEditTargets.inListItemProps("fixtures/fixture-vault/test.md", 7),
          requireProps(cancelOpenClock),
        ),
      ),
    ).rejects.toThrow("There is no open clock");
  });
});
