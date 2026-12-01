"use client";

import { cn } from "cn";
import { ContrastIcon } from "lucide-react";
import { Popover, Slider } from "radix-ui";
import { toolbarChip, toolbarMenu } from "@/components/Toolbar";
import { Button } from "@/components/ui/button";
import { autoLevels, FULL_RANGE, isFullRange, type Levels } from "@/lib/levels";

const WIDTH = 256;
const HEIGHT = 64;

// The image's brightness histogram with the black and white points as two handles.
export function LevelsControl({
  value,
  onChange,
  counts,
  open,
  onOpenChange,
}: {
  value: Levels;
  onChange: (levels: Levels) => void;
  // Of what is on screen; null before the first redraw.
  counts: number[] | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const adjusted = !isFullRange(value);
  // Square roots keep the rare tones visible next to the background peak.
  const heights = counts?.map(Math.sqrt) ?? [];
  const top = Math.max(1, ...heights);
  return (
    <Popover.Root open={open} onOpenChange={onOpenChange}>
      <Popover.Trigger asChild>
        <Button
          data-testid="levels"
          variant="ghost"
          aria-label={adjusted ? `Levels: ${value[0]}–${value[1]}` : "Levels"}
          title="Brightness and contrast"
          className={cn(
            toolbarChip,
            "gap-1.5 px-2.5 [&>svg]:size-4 [&>svg]:text-current",
            adjusted && "text-sky-700 dark:text-sky-300",
          )}
        >
          <ContrastIcon />
          {adjusted && (
            <span className="text-xs tabular-nums">
              {value[0]}–{value[1]}
            </span>
          )}
        </Button>
      </Popover.Trigger>
      <Popover.Portal>
        <Popover.Content
          side="top"
          sideOffset={8}
          className={cn(toolbarMenu, "z-50 grid w-72 gap-2 px-3 py-3 outline-hidden")}
        >
          <svg
            data-testid="levels-histogram"
            viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
            preserveAspectRatio="none"
            className="h-16 w-full rounded-md bg-black/5 dark:bg-white/10"
          >
            {heights.map((h, v) =>
              h ? (
                <rect
                  key={v}
                  x={v}
                  width={1}
                  y={HEIGHT - (h / top) * HEIGHT}
                  height={(h / top) * HEIGHT}
                  className={cn(
                    "fill-neutral-700 dark:fill-neutral-200",
                    (v < value[0] || v > value[1]) && "opacity-30",
                  )}
                />
              ) : null,
            )}
          </svg>
          <Slider.Root
            data-testid="levels-slider"
            min={0}
            max={255}
            step={1}
            minStepsBetweenThumbs={1}
            value={value}
            onValueChange={([lo, hi]) => onChange([lo, hi])}
            className="relative flex h-4 w-full touch-none items-center"
          >
            <Slider.Track className="relative h-1 grow rounded-full bg-gradient-to-r from-black to-white ring-1 ring-black/15 dark:ring-white/20">
              <Slider.Range className="absolute h-full" />
            </Slider.Track>
            <Slider.Thumb
              aria-label="Black point"
              className="block size-3.5 rounded-full border border-white bg-neutral-900 shadow"
            />
            <Slider.Thumb
              aria-label="White point"
              className="block size-3.5 rounded-full border border-neutral-900 bg-white shadow"
            />
          </Slider.Root>
          <div className="flex items-center gap-2 text-xs">
            <span data-testid="levels-value" className="tabular-nums text-muted-foreground">
              {value[0]} – {value[1]}
            </span>
            <Button
              type="button"
              variant="outline"
              size="sm"
              className="ml-auto h-6 rounded-full px-2.5 text-xs"
              disabled={!counts}
              data-testid="levels-auto"
              onClick={() => counts && onChange(autoLevels(counts))}
            >
              Auto
            </Button>
            <Button
              type="button"
              variant="outline"
              size="sm"
              className="h-6 rounded-full px-2.5 text-xs"
              disabled={!adjusted}
              data-testid="levels-reset"
              onClick={() => onChange(FULL_RANGE)}
            >
              Reset
            </Button>
          </div>
        </Popover.Content>
      </Popover.Portal>
    </Popover.Root>
  );
}
