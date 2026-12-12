"use client";

import Image from "next/image";

const MASK_SRC = "/fsociety/fsociety-mask.png";

interface FSMaskProps {
  size?: number;
  className?: string;
  glow?: boolean;
  priority?: boolean;
  alt?: string;
}

/**
 * The F Society mask. Renders the transparent mask PNG, optionally with the
 * red glow treatment used on the hero, loading screens and member sections.
 * Falls back to the inline SVG if the image ever fails to load.
 */
export default function FSMask({
  size = 96,
  className = "",
  glow = false,
  priority = false,
  alt = "F Society mask",
}: FSMaskProps) {
  return (
    <Image
      src={MASK_SRC}
      alt={alt}
      width={size}
      height={size}
      priority={priority}
      className={`${glow ? "fs-mask-glow" : ""} ${className}`}
      style={{ width: size, height: size, objectFit: "contain", flexShrink: 0 }}
      draggable={false}
      onError={(e) => {
        const el = e.currentTarget;
        if (!el.dataset.fallbackApplied) {
          el.dataset.fallbackApplied = "1";
          el.src = "/fsociety/fsociety-mask.svg";
        }
      }}
    />
  );
}
