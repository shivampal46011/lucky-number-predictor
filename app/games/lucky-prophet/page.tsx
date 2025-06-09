"use client";

import Image from "next/image";
import { useRef, useState } from "react";
import { Poppins } from "next/font/google";
import { Progress } from "@/components/ui/progress";
import dynamic from "next/dynamic";
import { toPng } from "html-to-image";

const poppins = Poppins({
  weight: ["400", "700"],
  subsets: ["latin"],
});

const tabs = ["Dreams", "First and Last name", "Date of Birth"];

const LuckyProphet = () => {
  const [steps, setSteps] = useState(1);
  const [selectedTab, setSelectedTab] = useState<string>(tabs[0]);
  const [predictions, setPredictions] = useState<any>(null); // State for predictions
  const [userInput, setUserInput] = useState<{
    fullName: string;
    dob: string;
    dream: string;
  }>({
    fullName: "",
    dob: "",
    dream: "",
  }); // State for user input
  const [loading, setLoading] = useState(false)

  // Set the aspect ratio values
  const imageWidth = 1080;
  const imageHeight = 1920;

  // Calculate the scaling factor to fit within 90% of the viewport height (90vh)
  const scaleFactor = (0.9 * window.innerHeight) / imageHeight;

  // Apply the scale factor to the image width and height
  const scaledWidth = imageWidth * scaleFactor;
  const scaledHeight = imageHeight * scaleFactor;

  const fetchPredictions = async () => {
    // Replace with your actual API endpoint
    const apiUrl = `/api/predictions`;
    setLoading(true)
    try {
      const response = await fetch(apiUrl, {
        body: JSON.stringify({
          game: "lucky_prophet",
          ...userInput,
        }),
        method: "POST",
      });

      if (!response.ok) {
        throw new Error(`HTTP error! Status: ${response.status}`);
      }

      const data = await response.json();
      setPredictions(data.result); // Store the predictions in state
      console.log(data);
      setSteps(3)
    } catch (error: any) {
      console.error("Error fetching predictions:", error.message);
      // Handle error appropriately (e.g., display an error message)
    } finally {
      setLoading(false)
    }
  };

    const mainContentRef = useRef<HTMLDivElement>(null); // Ref for the main content to be screenshotted
  
    // Function to determine if an element should be included in the screenshot
    const shouldIncludeElement = (node: HTMLElement) => {
      // Hide the Share, Play Again, and Save buttons
      if (
        node === shareButtonRef.current ||
        node === playAgainButtonRef.current ||
        node === saveButtonRef.current
      ) {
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
        console.error("Main content element for screenshot not found.");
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
          console.error("Failed to create image blob.");
          return;
        }
  
        if (navigator.share) {
          const file = new File([imageBlob], "lucky-number-predictions.png", {
            type: "image/png",
          });
  
          await navigator.share({
            files: [file],
            title: `My Lucky Number: ${predictions.number || "predictions"}`,
            text: `Check out my Lucky Number predictions! Probability: ${predictions?.probability}%`,
            url: window.location.href,
          });
          console.log("Screenshot shared successfully!");
        } else {
          alert(
            "Your browser does not support the Web Share API. The image will be downloaded instead."
          );
          const link = document.createElement("a");
          link.href = dataUrl;
          link.download = "lucky-number-predictions.png";
          document.body.appendChild(link);
          link.click();
          document.body.removeChild(link);
        }
      } catch (error) {
        console.error("Error taking or sharing screenshot:", error);
        alert("Failed to share screenshot. Please try again.");
      }
    };
  
    const handleSaveScreenshot = async () => {
      if (!mainContentRef.current) {
        console.error("Main content element for screenshot not found.");
        return;
      }
  
      try {
        const dataUrl = await toPng(mainContentRef.current, {
          cacheBust: true,
          filter: shouldIncludeElement, // Apply the filter function
          // pixelRatio: 2, // Consider for higher resolution on save
        });
  
        const link = document.createElement("a");
        link.href = dataUrl;
        link.download = `lucky-number-predictions-${
          predictions?.number || "result"
        }.png`;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
  
        console.log("Screenshot saved successfully!");
      } catch (error) {
        console.error("Error saving screenshot:", error);
        alert("Failed to save screenshot. Please try again.");
      }
    };

  return (
    <div
      className={`grid items-center justify-center min-w-full min-h-screen ${poppins.className}`}
    >
      <div
        className="relative flex justify-center items-center max-h-[90vh]"
        style={{ width: `${scaledWidth}px`, height: `${scaledHeight}px` }}
        ref={mainContentRef} // Attach ref for the main content to be screenshotted
      >
        <Image
          src={"/static/games/prophet/bg.png"}
          alt="Lucky Number"
          width={scaledWidth}
          height={scaledHeight}
          className="object-contain"
        />
        {steps !== 3 && (
          <Image
            src={"/static/games/prophet/man.png"}
            alt="Lucky Number"
            width={scaledWidth}
            height={scaledHeight}
            className="absolute bottom-0 h-56 w-36   left-0"
          />
        )}
        <div className="absolute top-0 left-0 right-0 bottom-0">
          {/* Stage 1 */}
          {steps === 1 && (
            <div className="w-full h-full relative">
              <Image
                src={"/static/games/prophet/prophet-front.png"}
                width={scaledWidth}
                height={scaledWidth}
                alt="stage 1"
                className="absolute inset-0 z-0"
              />
              <button
                onClick={() => setSteps(2)}
                className="absolute bottom-4 w-[90%] right-1/2 translate-x-1/2 flex items-center bg-[#E9B908] p-2 rounded-md gap-2 justify-center"
              >
                <Image
                  src={"/static/games/real-play.png"}
                  alt=""
                  height={15}
                  width={15}
                />{" "}
                Play
              </button>
            </div>
          )}

          {steps === 2 && (
            <div className="w-full h-full flex flex-col justify-between p-4">
              <div>
                <h1
                  className={`${poppins.className} font-bold text-white text-3xl`}
                >
                  ASK THE LUCKY PROPHET
                </h1>
                <p className="text-white text-xs">
                  Unravel your Dreams, Names or DOB for Lucky Numbers
                </p>
              </div>
              <div className="flex flex-col gap-4">
                <div className="w-full flex justify-between bg-[#0A320E] rounded-full">
                  {tabs.map((item, i) => (
                    <span
                    key={`kj2h345kjh${i}`}
                      onClick={() => setSelectedTab(item)}
                      className={`${
                        item == selectedTab
                          ? "bg-white"
                          : "bg-transparent text-[#7F9B81]"
                      } p-4 rounded-full text-black text-center w-fit cursor-pointer text-xs`}
                    >
                      {item}
                    </span>
                  ))}
                </div>
                {selectedTab == "Dreams" && (
                  <input
                    type="text"
                    className="bg-white placeholder:text-[#ADADAD] placeholder:text-xs p-2 w-full "
                    placeholder="Enter you&apos;re dream"
                    onChange={(e) =>
                      setUserInput({
                        dream: e.target.value,
                        fullName: "",
                        dob: "",
                      })
                    }
                  />
                )}
                {selectedTab == "First and Last name" && (
                  <input
                    type="text"
                    className="bg-white placeholder:text-[#ADADAD] placeholder:text-xs p-2 w-full "
                    placeholder="Enter your first and last name"
                    onChange={(e) =>
                      setUserInput({
                        dream: "",
                        fullName: e.target.value,
                        dob: "",
                      })
                    }
                  />
                )}
                {selectedTab == "Date of Birth" && (
                  <input
                    type="date"
                    className="bg-white placeholder:text-[#ADADAD] placeholder:text-xs p-2 w-full "
                    placeholder="Enter your date of birth"
                    onChange={(e) =>
                      setUserInput({
                        dream: "",
                        fullName: "",
                        dob: e.target.value,
                      })
                    }
                  />
                )}
                <p className="text-white text-sm">
                  Enter your Dreams and lucky prophet will analyze it by using
                  it’s mystical powers and return you with a lucky number that
                  is unique to you only.
                </p>
              </div>
              <div>
                <button
                  onClick={() => {
                    fetchPredictions();
                  }}
                  className="absolute bottom-4 w-[90%] right-1/2 translate-x-1/2 flex items-center bg-[#E9B908] p-2 rounded-md gap-2 justify-center"
                >
                  <Image
                    src={"/static/games/real-play.png"}
                    alt=""
                    height={15}
                    width={15}
                  />{" "}
                  
                  {loading ? "Loading..." : "Play"}
                </button>
              </div>
            </div>
          )}

          {steps === 3 && (
            <div className="w-full h-full flex flex-col justify-between p-6 relative">
              <Image
                src={"/static/games/prophet/result.png"}
                alt=""
                height={scaledHeight}
                width={scaledWidth}
                className="absolute inset-0 z-0"
              />
              <div className="absolute h-[14%] top-[46%] w-[52%] right-[24%] text-6xl bg-green-900 text-yellow-600 font-bold grid place-items-center">{predictions?.number ?? ""}</div>
              <div className="z-50">
                <h1 className="font-bold text-3xl text-white">
                  The Lucky Prophet Has Answered
                </h1>
                <p className="text-sm text-white mt-3">
                  {predictions.numerologyMessage ?? "Your lucky number is..."}
                </p>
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
                        setIsLoading(false); // Reset loading state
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

export default dynamic(() => Promise.resolve(LuckyProphet), {
  ssr: false
})
