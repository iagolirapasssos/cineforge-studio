import type { Project } from "../types/project";

type TimedItem = { readonly startTime: number; readonly duration: number };

function timedEnd(item: TimedItem): number {
  const startTime = Number.isFinite(item.startTime) ? item.startTime : 0;
  const duration = Number.isFinite(item.duration) ? item.duration : 0;
  return Math.max(0, startTime) + Math.max(0, duration);
}

const EMPTY_IDS: ReadonlySet<string> = new Set();

/** Latest end of a lane, remembered per clip array (the store replaces the array whenever the lane changes). */
const laneEnds = new WeakMap<readonly TimedItem[], number>();
function laneEnd(clips: readonly TimedItem[]): number {
  let end = laneEnds.get(clips);
  if (end === undefined) {
    end = 0;
    for (const clip of clips) end = Math.max(end, timedEnd(clip));
    laneEnds.set(clips, end);
  }
  return end;
}

/** Returns the last authored frame across every editor timeline surface. */
export function calculateProjectDuration(project: Project): number {
  let maxEnd = 0;
  // With several sequences the overlay and nest-instance collections are shared
  // by all of them: only the items that belong to the live timeline count.
  const scoped = (project.sequences?.length ?? 0) > 1;
  // Built only when they are needed (several sequences): on a 30 000-clip timeline these sets alone cost more than
  // the rest of the function, and the editor recomputes the duration several times per edit.
  const trackIds = scoped ? new Set(project.timeline.tracks.map((track) => track.id)) : EMPTY_IDS;
  const clipIds = scoped ? new Set(project.timeline.tracks.flatMap((track) => track.clips.map((clip) => clip.id))) : EMPTY_IDS;
  const include = (items: readonly (TimedItem & { readonly trackId?: string; readonly id?: string })[] | undefined, by: "track" | "clip" = "track"): void => {
    for (const item of items ?? []) {
      if (scoped) {
        if (by === "clip" ? !clipIds.has(item.id ?? "") : item.trackId !== undefined && !trackIds.has(item.trackId)) continue;
      }
      maxEnd = Math.max(maxEnd, timedEnd(item));
    }
  };

  for (const track of project.timeline.tracks) maxEnd = Math.max(maxEnd, laneEnd(track.clips));
  include(project.textClips);
  include(project.shapeClips);
  include(project.svgClips);
  include(project.stickerClips);
  include(project.adjustmentLayers);
  include(project.nestedInstances, "clip");
  include(project.motionInstances);

  for (const subtitle of project.timeline.subtitles ?? []) {
    const endTime = Number.isFinite(subtitle.endTime) ? subtitle.endTime : 0;
    maxEnd = Math.max(maxEnd, Math.max(0, endTime));
  }

  return maxEnd;
}
