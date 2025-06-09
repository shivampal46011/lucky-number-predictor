"use client";
import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { Poppins } from "next/font/google";
import Wheel from "./whee";
import dynamic from "next/dynamic";
import { toPng } from "html-to-image";

const poppins = Poppins({
  weight: ["400", "700"],
  subsets: ["latin"],
});

const LuckyWheel = () => {
  const [steps, setSteps] = useState(1);
  const [predictions, setPredictions] = useState<any>(null); // State for predictions
  const [loading, setLoading] = useState<boolean | null>(null)

    const mainContentRef = useRef<HTMLDivElement>(null); // Ref for the main content to be screenshotted
  

  // Set the aspect ratio values
  const imageWidth = 1080;
  const imageHeight = 1920;

  // Calculate the scaling factor to fit within 90% of the viewport height (90vh)
  const scaleFactor = (0.9 * window.innerHeight) / imageHeight;

  // Apply the scale factor to the image width and height
  const scaledWidth = imageWidth * scaleFactor;
  const scaledHeight = imageHeight * scaleFactor;

  let timeout: any;

  useEffect(() => {

    return () => {
      setLoading(null)
    };
  }, [steps]);

  const fetchPredictions = async () => {
    // Replace with your actual API endpoint
    setLoading(true)
    const apiUrl = `/api/predictions`;

    try {
      const response = await fetch(apiUrl, {
        body: JSON.stringify({ game: "lucky_wheel" }),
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
      setLoading(false)
      setSteps(4)
    }
  };

    // Function to determine if an element should be included in the screenshot
  const shouldIncludeElement = (node: HTMLElement) => {
    // Hide the Share, Play Again, and Save buttons
    if (node === shareButtonRef.current ||
        node === playAgainButtonRef.current ||
        node === saveButtonRef.current) {
      return false;
    }

    // You can add more general rules here, e.g., by class name
    // if (node.classList && node.classList.contains('do-not-screenshot')) {
    //   return false;
    // }

    // Include all other elements by default
    return true;
  };

    // Refs for the buttons that should be hidden in the screenshot
    const shareButtonRef = useRef<HTMLButtonElement>(null);
    const playAgainButtonRef = useRef<HTMLButtonElement>(null); // New ref for Play Again
    const saveButtonRef = useRef<HTMLButtonElement>(null);

      const handleShareScreenshot = async () => {
        if (!mainContentRef.current) {
          console.error('Main content element for screenshot not found.');
          return;
        }
    
        try {
          const dataUrl = await toPng(mainContentRef.current, {
            cacheBust: true,
            filter: shouldIncludeElement, // Apply the filter function
            // Consider setting a higher quality if screenshot is blurry, e.g., quality: 1.0 (for JPEG), or use a higher pixel ratio
            // pixelRatio: 2, // This can make the image higher resolution
          });
    
          const response = await fetch(dataUrl);
          const imageBlob = await response.blob();
    
          if (!imageBlob) {
            console.error('Failed to create image blob.');
            return;
          }
    
          if (navigator.share) {
            const file = new File([imageBlob], 'lucky-number-predictions.png', { type: 'image/png' });
    
            await navigator.share({
              files: [file],
              title: `My Lucky Number: ${predictions.number || 'predictions'}`,
              text: `Check out my Lucky Number predictions! Probability: ${predictions?.probability}%`,
              url: window.location.href,
            });
            console.log('Screenshot shared successfully!');
          } else {
            alert('Your browser does not support the Web Share API. The image will be downloaded instead.');
            const link = document.createElement('a');
            link.href = dataUrl;
            link.download = 'lucky-number-predictions.png';
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);
          }
        } catch (error) {
          console.error('Error taking or sharing screenshot:', error);
          alert('Failed to share screenshot. Please try again.');
        }
      };
    
    
      const handleSaveScreenshot = async () => {
        if (!mainContentRef.current) {
          console.error('Main content element for screenshot not found.');
          return;
        }
    
        try {
          const dataUrl = await toPng(mainContentRef.current, {
            cacheBust: true,
            filter: shouldIncludeElement, // Apply the filter function
            // pixelRatio: 2, // Consider for higher resolution on save
          });
    
          const link = document.createElement('a');
          link.href = dataUrl;
          link.download = `lucky-number-predictions-${predictions?.number || 'result'}.png`;
          document.body.appendChild(link);
          link.click();
          document.body.removeChild(link);
    
          console.log('Screenshot saved successfully!');
    
        } catch (error) {
          console.error('Error saving screenshot:', error);
          alert('Failed to save screenshot. Please try again.');
        }
      };

  return (
    <div
      className={`grid items-center justify-center min-w-full min-h-screen ${poppins.className}`}
    >
      <div
        className="relative flex justify-center items-center max-h-[90vh]"
        style={{ width: `${scaledWidth}px`, height: `${scaledHeight}px` }}
        ref={mainContentRef} // Attach ref to the main content for screenshot
      >
        <Image
          src={"/static/games/lucky-wheel/bg.png"}
          width={imageWidth}
          height={imageHeight}
          alt=""
          className="relative"
        />
        <div className="h-full w-full absolute inset-0">
          {steps === 1 && (
            <div className="">
              <Image
                src={"/static/games/lucky-wheel/front.png"}
                width={imageWidth}
                height={imageHeight}
                alt=""
                className="relative"
              />
              <button
                onClick={() => setSteps(2)}
                className="flex items-center bg-[#E9B908] p-2 rounded-md gap-2 justify-center absolute bottom-9 w-[90%] right-1/2 translate-x-1/2"
              >
                <Image
                  src={"/static/games/real-play.png"}
                  alt=""
                  height={15}
                  width={15}
                />{" "}
                Play Number
              </button>
            </div>
          )}

          {steps === 2 && (
            <div className="absolute flex flex-col justify-between inset-0 p-6">
              <div className="flex flex-col gap-2 ">
                <h1
                  className={`${poppins.style} font-bold text-3xl text-white`}
                >
                  Spin The Wheel
                </h1>
                <p className={`${poppins.style} text-xs text-white`}>
                  Let fate guide your hand… Spin the wheel and uncover the
                  hidden mysteries of the universe. The numbers hold secrets —
                  will they reveal your destiny or leave you chasing the
                  unknown?
                </p>
              </div>
              <div>
                <Wheel />
              </div>
              <div>
                <button
                  onClick={() => {
                    setSteps(3)
                    fetchPredictions()
                  }}
                  className="flex items-center bg-[#E9B908] p-2 rounded-md gap-2 w-full justify-center"
                >
                  <Image
                    src={"/static/games/real-play.png"}
                    alt=""
                    height={15}
                    width={15}
                  />{" "}
                  {loading ? "Loading..." : "Spin"}
                </button>
              </div>
            </div>
          )}

          {steps === 3 && (
            <div className="h-full w-full grid place-items-center">
              <Image
                src={"/static/games/lucky-wheel/wheel-spinning.png"}
                width={350}
                height={350}
                alt=""
              />
            </div>
          )}

          {steps === 4 && (
            <div className="h-full w-full flex flex-col justify-between">
              <div className="flex flex-col z-50 pt-6 px-6">
                <h1
                  className={`${poppins.className} text-3xl font-bold text-white`}
                >
                  Your Fate Revealed
                </h1>
                <p className={`${poppins.className} text-sm text-white`}>
                  The wheel has spoken… <br/> {predictions?.message || "Something mysterious awaits you!"}
                </p>
              </div>
              <div className="">
                <Image
                  src={"/static/games/lucky-ball/bright.png"}
                  width={250}
                  height={250}
                  alt=""
                  className="absolute w-full bottom-1/2 translate-y-1/2 z-0"
                />
                <div className="absolute w-full bottom-1/2 translate-y-1/2 z-0 p-6">
                  <Image
                    src={"/static/games/lucky-wheel/result-wheel.png"}
                    width={250}
                    height={250}
                    alt=""
                    className="w-full relative"
                  />
                  <div className="absolute top-[14%] right-[47%] bg-[#0a0a0a] h-6 w-6 text-lg text-center font-bold text-yellow-600">{predictions?.number[0] ?? "0"}</div>
                  <div className="absolute top-[22%] right-[47%] bg-[#0a0a0a] h-6 w-6 text-lg text-center font-bold text-yellow-600">{predictions?.number[1] ?? "0"}</div>
                  <div className="absolute top-[30%] right-[47%] bg-[#0a0a0a] h-6 w-6 text-lg text-center font-bold text-yellow-600">{predictions?.number[2] ?? "0"}</div>
                </div>

              </div>
              <div className="flex flex-col gap-4 z-50 px-6 pb-6">
                <div className="flex gap-4">
                  <button
                    ref={shareButtonRef} // Attach ref for Share button
                    className="flex items-center bg-[#2392D0] p-2 rounded-md gap-2 w-1/2 justify-center"
                    onClick={handleShareScreenshot}
                  >
                    <Image
                      src={"/static/games/share.png"}
                      alt=""
                      height={15}
                      width={15}
                    />{" "}
                    Share
                  </button>
                  <button
                    ref={playAgainButtonRef} // Attach ref for Play Again button
                    className="flex items-center bg-[#53C61D] p-2 rounded-md gap-2 w-1/2 justify-center"
                    onClick={() => {
                      setPredictions(null); // Clear predictions
                      setLoading(null); // Reset loading state
                      setSteps(1);
                    }}
                  >
                    <Image
                      src={"/static/games/play.png"}
                      alt=""
                      height={15}
                      width={15}
                    />{" "}
                    Play Again
                  </button>
                </div>
                <button
                  ref={saveButtonRef} // Attach ref for Save button
                  className="flex items-center justify-center p-2 rounded-md bg-[#E9B908] gap-2"
                  onClick={handleSaveScreenshot}
                >
                  <Image
                    src={"/static/games/save.png"}
                    alt=""
                    height={15}
                    width={15}
                  />
                  Save
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default dynamic(() => Promise.resolve(LuckyWheel), {
  ssr: false
})
