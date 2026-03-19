import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";

// Import local images from your sidebar
import gokyo from "../Images/Gokyo-lake-min-scaled.webp";
import village from "../Images/nepal-village.jpg";
import pokhara from "../Images/Pokhara City .webp";
import rara from "../Images/Rara-Lake.jpg";

const Banner = () => {
  // Create an array using the imported images
  const images = [
    { src: gokyo, title: "Gokyo Lake" },
    { src: village, title: "Nepal Village" },
    { src: pokhara, title: "Pokhara City" },
    { src: rara, title: "Rara Lake" }
  ];

  const [currentIndex, setCurrentIndex] = useState(0);

  // Auto-slide every 5 seconds
  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentIndex((prev) => (prev === images.length - 1 ? 0 : prev + 1));
    }, 5000);
    return () => clearInterval(interval);
  }, [images.length]);

return (
  <div className="relative w-full h-[500px] overflow-hidden">
    <AnimatePresence mode="wait">
      <motion.img
        key={currentIndex}
        src={images[currentIndex].src} // Uses the imported file
        alt={images[currentIndex].title} // Uses the specific title
        className="w-full h-full object-cover absolute inset-0"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: 0.8 }}
      />
    </AnimatePresence>
    
    {/* Optional: Add a title overlay so the user knows where this is */}
    <div className="absolute bottom-10 left-10 z-10">
      <h2 className="text-white text-3xl font-bold drop-shadow-lg">
        {images[currentIndex].title}
      </h2>
    </div>
  </div>
);
};

export default Banner;
