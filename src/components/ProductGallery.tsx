"use client";

import Image from "next/image";
import { motion } from "framer-motion";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { useState } from "react";

interface ProductGalleryProps {
  mainImage: string;
  galleryImages: string[];
  productName: string;
  productCode: string;
}

export function ProductGallery({
  mainImage,
  galleryImages,
  productName,
  productCode,
}: ProductGalleryProps) {
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [isTransitioning, setIsTransitioning] = useState(false);

  // Combine main image with gallery images
  const allImages = [mainImage, ...(galleryImages.filter((img) => img) || [])];

  const handleSelectImage = (index: number) => {
    if (index !== selectedIndex && !isTransitioning) {
      setIsTransitioning(true);
      setSelectedIndex(index);
      setTimeout(() => setIsTransitioning(false), 300);
    }
  };

  const handleNextImage = () => {
    handleSelectImage((selectedIndex + 1) % allImages.length);
  };

  const handlePrevImage = () => {
    handleSelectImage(
      (selectedIndex - 1 + allImages.length) % allImages.length
    );
  };

  return (
    <div className="flex flex-col gap-6">
      {/* Main Image Container */}
      <div className="relative aspect-[4/5] w-full bg-[#0A0A0F] border border-white/5 overflow-hidden group">
        {/* Subtle radial glow */}
        <div className="absolute inset-0 bg-radial-gradient from-[var(--color-purple)]/5 via-transparent to-transparent opacity-60" />

        {/* Navigation Arrows */}
        {allImages.length > 1 && (
          <>
            <motion.button
              onClick={handlePrevImage}
              className="absolute left-4 top-1/2 -translate-y-1/2 z-20 w-10 h-10 rounded-full border border-white/20 flex items-center justify-center hover:border-white/50 transition-colors"
              whileHover={{ scale: 1.1 }}
              whileTap={{ scale: 0.95 }}
            >
              <ChevronLeft size={20} className="text-[var(--color-text-primary)]" />
            </motion.button>
            <motion.button
              onClick={handleNextImage}
              className="absolute right-4 top-1/2 -translate-y-1/2 z-20 w-10 h-10 rounded-full border border-white/20 flex items-center justify-center hover:border-white/50 transition-colors"
              whileHover={{ scale: 1.1 }}
              whileTap={{ scale: 0.95 }}
            >
              <ChevronRight size={20} className="text-[var(--color-text-primary)]" />
            </motion.button>
          </>
        )}

        {/* Main Image with Crossfade */}
        <motion.div
          key={`gallery-${selectedIndex}`}
          initial={{ opacity: 0, scale: 0.98 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 0.98 }}
          transition={{ duration: 0.3 }}
          className="absolute inset-0 flex items-center justify-center"
        >
          <Image
            src={allImages[selectedIndex]}
            alt={productName}
            fill
            className="object-contain p-8 saturate-50 group-hover:saturate-100 transition-all duration-700"
            priority
          />
        </motion.div>

        {/* Soft floor reflection effect */}
        <div className="absolute bottom-0 left-0 right-0 h-24 bg-gradient-to-t from-[#0A0A0F]/40 via-transparent to-transparent" />

        {/* Product Code Overlay */}
        <div className="absolute bottom-6 left-6 z-10">
          <span className="font-heading text-5xl text-white/15 select-none">
            {productCode}
          </span>
        </div>

        {/* Image Counter */}
        {allImages.length > 1 && (
          <div className="absolute bottom-6 right-6 z-10 bg-[var(--color-primary-dark)]/80 backdrop-blur-sm px-3 py-1.5 rounded text-xs font-bold text-[var(--color-magenta)] uppercase tracking-[0.2em]">
            {selectedIndex + 1} / {allImages.length}
          </div>
        )}
      </div>

      {/* Thumbnail Grid - Only show if multiple images */}
      {allImages.length > 1 && (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.2 }}
          className="flex gap-3 overflow-x-auto pb-2"
        >
          {allImages.map((image, index) => (
            <motion.button
              key={`thumb-${index}`}
              onClick={() => handleSelectImage(index)}
              className={`relative flex-shrink-0 w-16 h-20 rounded-sm border transition-all duration-300 overflow-hidden ${
                index === selectedIndex
                  ? "border-[#D41469] shadow-lg shadow-[#D41469]/30"
                  : "border-white/10 hover:border-white/30"
              }`}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
            >
              <Image
                src={image}
                alt={`${productName} - View ${index + 1}`}
                fill
                className="object-contain p-2"
              />

              {/* Selection indicator */}
              {index === selectedIndex && (
                <motion.div
                  layoutId="selected-thumbnail"
                  className="absolute inset-0 border-2 border-[#D41469]"
                />
              )}
            </motion.button>
          ))}
        </motion.div>
      )}
    </div>
  );
}
