"use client";

import Image from "next/image";

interface SafeImageProps {
  src: string;
  alt: string;
  className?: string;
  priority?: boolean;
  sizes?: string;
  fill?: boolean;
}

// Minimal passthrough component with no placeholder behavior to comply with current instructions.
export function SafeImage({ src, alt, className, priority, sizes, fill }: SafeImageProps) {
  return (
    <Image src={src} alt={alt} fill={fill} sizes={sizes} priority={priority} className={className} />
  );
}
