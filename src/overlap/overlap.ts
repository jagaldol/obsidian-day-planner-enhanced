/* eslint-disable @typescript-eslint/no-floating-promises, @typescript-eslint/no-misused-promises, @typescript-eslint/no-redundant-type-constituents, @typescript-eslint/no-unnecessary-condition, @typescript-eslint/no-unsafe-argument, @typescript-eslint/no-unsafe-assignment, @typescript-eslint/no-unsafe-call, @typescript-eslint/no-unsafe-enum-comparison, @typescript-eslint/no-unsafe-member-access, @typescript-eslint/no-unsafe-return -- Obsidian community scorecard can run type-aware rules without resolving plugin source dependencies; tsc and svelte-check cover this source. */
import { Fraction } from "fraction.js";
import { isNotVoid } from "typed-assert";

import type { TimeInterval, WithPlacing } from "../time-block-types";
import type { Overlap } from "../types";
import { partition } from "../util/collection";
import { getMinutesSinceMidnight } from "../util/moment";
import { getEndMinutes } from "../util/time-block-utils";

import { getHorizontalPlacing } from "./horizontal-placing";

const empty = "empty";
const taken = "taken";

export function computeOverlap(
  items: Array<TimeInterval>,
): Map<string, Overlap> {
  return items.reduce((overlapLookup, item) => {
    const overlapGroup = getItemsOverlappingItemAndEachOther(item, items);

    return computeOverlapForGroup(overlapGroup, overlapLookup);
  }, new Map<string, Overlap>());
}

function getItemsOverlappingItemAndEachOther(
  item: TimeInterval,
  items: Array<TimeInterval>,
) {
  return items
    .reduce(
      (result, current) => {
        if (current === item) {
          return result;
        }

        const currentOverlapsWithPreviousItems = result.every(
          (intersectingItem) => overlaps(intersectingItem, current),
        );

        if (currentOverlapsWithPreviousItems) {
          result.push(current);
        }

        return result;
      },
      [item],
    )
    .sort((a, b) => a.startTime.diff(b.startTime));
}

function computeOverlapForGroup(
  overlapGroup: Array<TimeInterval>,
  previousLookup: Map<string, Overlap>,
) {
  const newLookup = new Map([...previousLookup]);

  const [itemsPlacedPreviously, itemsToBePlaced] = partition(
    ({ id }) => newLookup.has(id),
    overlapGroup,
  );

  if (itemsToBePlaced.length === 0) {
    return newLookup;
  }

  const fractionOfPlacedItems = itemsPlacedPreviously.reduce((sum, current) => {
    const placing = newLookup.get(current.id);

    isNotVoid(placing);

    return new Fraction(placing.span, placing.columns).add(sum);
  }, new Fraction(0));

  const fractionForNewItems = new Fraction(1).sub(fractionOfPlacedItems);
  const fractionForEachNewItem = fractionForNewItems.div(
    itemsToBePlaced.length,
  );

  const columnsForNewGroup = Number(fractionForEachNewItem.d);
  const newItemInherentSpan = Number(fractionForEachNewItem.n);

  const slots = Array<string>(columnsForNewGroup).fill(empty);

  itemsPlacedPreviously.forEach((item) => {
    const placing = newLookup.get(item.id);

    isNotVoid(placing);

    const { start, span, columns: previousColumns } = placing;

    const scale = columnsForNewGroup / previousColumns;
    const scaledStart = scale * start;
    const scaledSpan = scale * span;
    const scaledEnd = scaledStart + scaledSpan;

    slots.fill(taken, scaledStart, scaledEnd);
  });

  itemsToBePlaced.forEach((itemInGroup) => {
    const firstFreeSlotIndex = slots.findIndex((slot) => slot === empty);
    const nextTakenSlotIndex = slots.findIndex(
      (slot, i) => i > firstFreeSlotIndex && slot === taken,
    );

    const fromFreeToNextTakenSlot = nextTakenSlotIndex - firstFreeSlotIndex;
    const onlyEmptySlotsLeft = nextTakenSlotIndex === -1;

    const span = onlyEmptySlotsLeft
      ? newItemInherentSpan
      : Math.min(newItemInherentSpan, fromFreeToNextTakenSlot);

    const fillEnd = firstFreeSlotIndex + span;

    slots.fill(taken, firstFreeSlotIndex, fillEnd);

    newLookup.set(itemInGroup.id, {
      start: firstFreeSlotIndex,
      span,
      columns: columnsForNewGroup,
    });
  });

  return newLookup;
}

function overlaps(a: TimeInterval, b: TimeInterval) {
  const [early, late] =
    getMinutesSinceMidnight(a.startTime) < getMinutesSinceMidnight(b.startTime)
      ? [a, b]
      : [b, a];

  return getEndMinutes(early) > getMinutesSinceMidnight(late.startTime);
}

export function addHorizontalPlacing<T extends TimeInterval>(
  blocks: Array<T>,
): Array<WithPlacing<T>> {
  if (blocks.length === 0) {
    return [];
  }

  const overlapLookup = computeOverlap(blocks);

  return blocks.map((timeBlock) => {
    const overlap = overlapLookup.get(timeBlock.id);

    return {
      ...timeBlock,
      placing: getHorizontalPlacing(overlap),
    };
  });
}
/* eslint-enable @typescript-eslint/no-floating-promises, @typescript-eslint/no-misused-promises, @typescript-eslint/no-redundant-type-constituents, @typescript-eslint/no-unnecessary-condition, @typescript-eslint/no-unsafe-argument, @typescript-eslint/no-unsafe-assignment, @typescript-eslint/no-unsafe-call, @typescript-eslint/no-unsafe-enum-comparison, @typescript-eslint/no-unsafe-member-access, @typescript-eslint/no-unsafe-return -- Re-enable scorecard compatibility suppressions after this file. */
