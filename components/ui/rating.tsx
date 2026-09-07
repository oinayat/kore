"use client";

import { cva, type VariantProps } from "class-variance-authority";
import { useState } from "react";

import { cn } from "@/lib/utils";

const ratingVariants = cva("flex items-center", {
  variants: {
    size: {
      sm: "gap-2",
      default: "gap-2.5",
      lg: "gap-3",
    },
  },
  defaultVariants: {
    size: "default",
  },
});

const starVariants = cva("shrink-0", {
  variants: {
    size: {
      sm: "size-4",
      default: "size-5",
      lg: "size-6",
    },
  },
  defaultVariants: {
    size: "default",
  },
});

const valueVariants = cva("text-foreground", {
  variants: {
    size: {
      sm: "text-xs",
      default: "text-sm",
      lg: "text-base",
    },
  },
  defaultVariants: {
    size: "default",
  },
});

interface RatingProps
  extends React.ComponentProps<"div">, VariantProps<typeof ratingVariants> {
  rating: number;
  maxRating?: number;
  showValue?: boolean;
  starClassName?: string;
  editable?: boolean;
  onRatingChange?: (rating: number) => void;
}

function Star({ fill, className }: { fill: number; className?: string }) {
  const gradientId = `star-gradient-${fill}`;

  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
      className={className}
    >
      <defs>
        <linearGradient id={gradientId}>
          <stop offset={`${fill}%`} stopColor="var(--primary)" />
          <stop offset={`${fill}%`} stopColor="transparent" />
        </linearGradient>
      </defs>

      <path
        d="M12 2.75l2.82 5.72 6.31.92-4.56 4.44 1.08 6.28L12 17.14l-5.65 2.97 1.08-6.28-4.56-4.44 6.31-.92L12 2.75z"
        fill={`url(#${gradientId})`}
        stroke="currentColor"
        className="text-muted-foreground/30"
        strokeWidth="1.5"
      />
    </svg>
  );
}

function Rating({
  rating,
  maxRating = 5,
  size,
  className,
  starClassName,
  showValue = false,
  editable = false,
  onRatingChange,
  ...props
}: RatingProps) {
  const [hoveredRating, setHoveredRating] = useState<number | null>(null);

  const displayRating =
    editable && hoveredRating !== null ? hoveredRating : rating;

  const clampedRating = Math.min(Math.max(displayRating, 0), maxRating);

  return (
    <div
      data-slot="rating"
      className={cn(ratingVariants({ size }), className)}
      {...props}
    >
      <div
        className="flex items-center"
        role={editable ? "radiogroup" : undefined}
        aria-label={`Rating: ${clampedRating} out of ${maxRating}`}
      >
        {Array.from({ length: maxRating }, (_, index) => {
          const starNumber = index + 1;

          const fill = Math.min(
            Math.max((clampedRating - index) * 100, 0),
            100,
          );

          return (
            <button
              key={starNumber}
              type="button"
              disabled={!editable}
              className={cn(
                "relative p-0",
                editable && "cursor-pointer",
                !editable && "pointer-events-none",
              )}
              onClick={() => onRatingChange?.(starNumber)}
              onMouseEnter={() => editable && setHoveredRating(starNumber)}
              onMouseLeave={() => editable && setHoveredRating(null)}
              aria-label={
                editable ? `${starNumber} out of ${maxRating}` : undefined
              }
            >
              <Star
                fill={fill}
                className={cn(starVariants({ size }), starClassName)}
              />
            </button>
          );
        })}
      </div>

      {showValue && (
        <span data-slot="rating-value" className={valueVariants({ size })}>
          {clampedRating.toFixed(1)}/{maxRating}
        </span>
      )}
    </div>
  );
}

export { Rating };
