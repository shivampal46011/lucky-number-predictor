"use client";
import { Poppins } from "next/font/google";
import Image from "next/image";
import { useEffect, useState, useCallback } from "react"; // Added useCallback
import { motion, AnimatePresence } from "framer-motion";

// Wrap Next.js Image with motion if specific image animations are needed beyond parent transitions
const MotionImage = motion(Image);

const poppins = Poppins({
  weight: ["400", "700"],
  subsets: ["latin"],
});

// Default dimensions (used before hydration or if window is undefined)
const defaultImageWidth = 1080;
const defaultImageHeight = 1920;
const defaultScaleFactor = 0.8; // A sensible default guess

const LuckyBall = () => {
  const [dimensions, setDimensions] = useState({
    scaledWidth: defaultImageWidth * defaultScaleFactor,
    scaledHeight: defaultImageHeight * defaultScaleFactor,
  });
  const [isClient, setIsClient] = useState(false); // Track hydration
  const [isLoading, setIsLoading] = useState(false); // State to track loading
  const [steps, setSteps] = useState(1);
  const [predictions, setPredictions] = useState<any>(null); // State for predictions



  const fetchPredictions = async () => {
    // Replace with your actual API endpoint
    setIsLoading(true); // Set loading to true before fetch
    const apiUrl = `/api/predictions`;

    try {
      const response = await fetch(apiUrl, {
        body: JSON.stringify({ game: "lucky_ball" }),
        method: "POST",
      });

      if (!response.ok) {
        throw new Error(`HTTP error! Status: ${response.status}`);
      }

      const data = await response.json();
      setPredictions(data.result); // Store the predictions in state
      console.log(data);
    } catch (error: any) {
      console.error("Error fetching predictions:", error.message);
      // Handle error appropriately (e.g., display an error message)
    } finally {
      setIsLoading(false); // Set loading to false after fetch (success or error)
    }
  };


  // Calculate dimensions based on window size
  const updateDimensions = useCallback(() => {
    if (typeof window !== "undefined") {
      const imageWidth = 1080;
      const imageHeight = 1920;
      // Calculate scale factor based on height, ensuring it fits within 90vh
      const scaleFactor = Math.min(
        (0.9 * window.innerHeight) / imageHeight,
        (0.9 * window.innerWidth) / imageWidth // Also consider width constraint
      );
      setDimensions({
        scaledWidth: imageWidth * scaleFactor,
        scaledHeight: imageHeight * scaleFactor,
      });
    }
  }, []); // Empty dependency array means this function's identity is stable

  // Set initial dimensions and add resize listener on client-side mount
  useEffect(() => {
    setIsClient(true); // Indicate component has hydrated
    updateDimensions(); // Calculate initial dimensions

    window.addEventListener("resize", updateDimensions);
    return () => window.removeEventListener("resize", updateDimensions);
  }, [updateDimensions]); // Re-run if updateDimensions changes (it won't here due to useCallback)

  const handleNextStep = () => {
    if (steps === 1) {
      setSteps(2);
      fetchPredictions(); // Fetch predictions when moving to step 2
    }
  };

  // Automatically move from step 2 to step 3 after 1.5s (increased duration for shake)
  useEffect(() => {
    if (steps === 2) { // Only transition if not loading
      const timer = setTimeout(() => {
        setSteps(3);
      }, 1500); // Adjusted timer to better match animation duration
      return () => clearTimeout(timer);
    }
  }, [steps]);

  const fadeVariants = {
    hidden: { opacity: 0 },
    visible: { opacity: 1, transition: { duration: 0.5 } },
    exit: { opacity: 0, transition: { duration: 0.3 } },
  };

  const shakeVariants = {
    initial: { rotate: 0 },
    animate: {
      rotate: [0, 8, -8, 8, -8, 5, -5, 0], // Adjusted shake for intensity
      transition: { duration: 1.2, ease: "easeInOut" }, // Adjusted duration
    },
  };

  // Avoid rendering based on potentially incorrect SSR dimensions
  if (!isClient) {
    // Optional: Render a placeholder or null during SSR/hydration mismatch
    return null; // Or a loading spinner
  }

  return (
    <div
      className={`grid items-center justify-center min-w-full min-h-screen max-h-screen overflow-hidden ${poppins.className}`}
    >
      {/* Container for the scaled background and content */}
      <div
        className="relative flex justify-center items-center" // Removed max-h here, handled by scaling
        style={{
          width: `${dimensions.scaledWidth}px`,
          height: `${dimensions.scaledHeight}px`,
        }}
      >
        {/* Background Image */}
        <Image
          src="/static/games/lucky-ball/bg.png"
          layout="fill" // Fill the container
          objectFit="contain" // Ensure aspect ratio is maintained within bounds
          alt="Lucky Ball background"
          priority // Load background first
        />

        {/* Absolute overlay for content steps */}
        <div className="absolute inset-0 w-full h-full">
          <AnimatePresence mode="wait">
            {/* Step 1 */}
            {steps === 1 && (
              <motion.div
                key="step1"
                variants={fadeVariants}
                initial="hidden"
                animate="visible"
                exit="exit"
                className="h-full w-full flex flex-col items-center justify-between p-6"
              >
                {/* Logo */}
                <Image
                  src="/static/games/lucky-ball/logo.png"
                  width={dimensions.scaledWidth * 0.4} // Scale logo proportionally
                  height={dimensions.scaledHeight * 0.1} // Scale logo proportionally
                  alt="Lucky Ball Logo"
                  style={{ objectFit: "contain" }}
                />

                {/* Ball and Shadow */}
                <div className="flex flex-col items-center">
                  <Image
                    src="/static/games/lucky-ball/ball.png"
                    width={dimensions.scaledWidth * 0.5} // Scale proportionally
                    height={dimensions.scaledWidth * 0.5} // Maintain aspect ratio
                    alt="Magic Ball"
                    style={{ objectFit: "contain" }}
                  />
                  <Image
                    src="/static/games/shadow.png"
                    width={dimensions.scaledWidth * 0.5} // Match ball width
                    height={dimensions.scaledHeight * 0.1} // Adjust shadow height as needed
                    alt="" // Decorative shadow
                    className="-mt-4" // Adjust overlap if needed
                    style={{ objectFit: "contain" }}
                  />
                </div>

                {/* Shake Button */}
                <button
                  onClick={handleNextStep}
                  className="flex items-center justify-center p-3 rounded-lg bg-[#E9B908] gap-2 w-4/5 text-lg font-semibold text-black shadow-md hover:bg-[#d4a807] transition-colors"
                >
                  <Image
                    src="/static/games/save.png" // Assuming this is a generic action icon
                    alt="" // Should describe action if possible
                    height={20}
                    width={20}
                  />
                  Shake
                </button>
              </motion.div>
            )}

            {/* Step 2 - Shaking */}
            {steps === 2 && (
              <motion.div
                key="step2"
                variants={fadeVariants}
                initial="hidden"
                animate="visible"
                exit="exit"
                // Use flex to center the content within this step's container
                className="h-full w-full relative flex items-center justify-center"
              >
                {/* Background Lines (covers the step area) */}
                <Image
                  className="absolute inset-0 w-full h-full object-cover z-0"
                  layout="fill"
                  src="/static/games/lines.png"
                  alt="Motion lines background"
                />

                {/* Conditional rendering: Loading or Shaking Ball */}
                {isLoading ? (
                  <MotionImage
                    src="/static/games/lucky-ball/shake.png"
                    alt="Shaking magic ball"
                    width={dimensions.scaledWidth * 0.6} // Scale proportionally
                    height={dimensions.scaledWidth * 0.6} // Maintain aspect ratio
                    className="z-10" // Ensure ball is above lines
                    variants={shakeVariants}
                    initial="initial"
                    animate="animate"
                    style={{ objectFit: "contain" }}
                  />
                ) : (
                  <MotionImage
                    src="/static/games/lucky-ball/shake.png"
                    alt="Shaking magic ball"
                    width={dimensions.scaledWidth * 0.6} // Scale proportionally
                    height={dimensions.scaledWidth * 0.6} // Maintain aspect ratio
                    className="z-10" // Ensure ball is above lines
                    variants={shakeVariants}
                    initial="initial"
                    animate="animate"
                    style={{ objectFit: "contain" }}
                  />
                )}
              </motion.div>
            )}

            {/* Step 3 - Result */}
            {steps === 3 && (
              <motion.div
                key="step3"
                variants={fadeVariants}
                initial="hidden"
                animate="visible"
                exit="exit"
                className="flex flex-col justify-between relative w-full h-full p-4" // Removed pr-16 unless specifically needed
              >
                {/* Top Text */}
                <div className="z-10 text-center pt-8 flex flex-col">
                  {" "}
                  {/* Added padding top */}
                  <h1 className="text-3xl md:text-4xl font-bold text-white drop-shadow-lg">
                    The Magic Ball Has Spoken
                  </h1>
                  <p className="text-sm text-white mt-2  drop-shadow">
                    The ancient forces of fate have whispered this number into
                    existence, guiding you toward an unseen opportunity.
                  </p>
                </div>

                {/* Center Result Ball Area (using absolute positioning relative to parent) */}
                <div className="absolute inset-0 flex items-center justify-center">
                  <Image
                    src={"/static/games/lucky-ball/bright.png"}
                    width={dimensions.scaledWidth} // Slightly larger than ball
                    height={dimensions.scaledWidth}
                    alt="Bright background effect"
                    className="absolute opacity-80" // Place behind ball
                    style={{ objectFit: "contain" }}
                  />
                  <div className="h-fit w-fit relative">
                    <Image
                      src={"/static/games/lucky-ball/result-ball.png"} // Make sure this image has the number
                      width={dimensions.scaledWidth * 0.7} // Scale proportionally
                      height={dimensions.scaledWidth * 0.7}
                      alt="Magic Ball Result"
                      className="relative z-10" // Place above bright effect
                      style={{ objectFit: "contain" }}
                    />
                    <div className="absolute bg-[#181818] h-14 w-[52%] top-[43%] z-50 right-1/2 translate-x-1/2 rounded-md flex justify-center items-center font-bold text-5xl text-yellow-600">
                    {predictions?.number ?? "0000"}
                    </div>
                    <div className="absolute text-white bottom-[-32px] text-xs flex justify-center w-full">
                       Stats: This number has won {predictions?.frequency ?? "0"} times this week
                    </div>
                  </div>
                </div>

                {/* Bottom Buttons */}
                <div className="flex flex-col gap-4 z-50">
                  <div className="flex gap-4">
                    <button className="flex items-center bg-[#2392D0] p-2 rounded-md gap-2 w-1/2 justify-center">
                      <Image
                        src={"/static/games/share.png"}
                        alt=""
                        height={15}
                        width={15}
                      />{" "}
                      Share
                    </button>
                    <button className="flex items-center bg-[#53C61D] p-2 rounded-md gap-2 w-1/2 justify-center">
                      <Image
                        src={"/static/games/play.png"}
                        alt=""
                        height={15}
                        width={15}
                      />{" "}
                      Play
                    </button>
                  </div>
                  <button className="flex items-center justify-center p-2 rounded-md bg-[#E9B908] gap-2">
                    <Image
                      src={"/static/games/save.png"}
                      alt=""
                      height={15}
                      width={15}
                    />
                    Save
                  </button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
};

export default LuckyBall;