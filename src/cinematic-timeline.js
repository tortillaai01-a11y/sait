const cuts = [1 / 3, 2 / 3];

export const chapters = [0, ...cuts.map((cut) => cut + 0.08)];

const clamp = (value) => Math.max(0, Math.min(1, value));

export function filmPosition(offset, travel, stageHeight) {
  const progress = clamp(offset / travel);
  const departure = clamp((offset - travel) / stageHeight);
  return {
    progress,
    index: departure >= 0.44 ? chapters.length : cuts.filter((cut) => progress >= cut).length,
    // Starts as the pinned frame gives way to the contacts section.
    fade: departure * departure * (3 - 2 * departure),
  };
}
