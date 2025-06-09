"use client";

import Image from "next/image";
import { useRef, useState } from "react";
import { Poppins } from "next/font/google";
import { Progress } from "@/components/ui/progress";
import dynamic from "next/dynamic";
import { toPng } from 'html-to-image'; // Using html-to-image as discussed

const poppins = Poppins({
  weight: ["400", "700"],
  subsets: ["latin"],
});

const LuckyNumber = () => {
  const [steps, setSteps] = useState(3); // Set initial step to 1
  const scoreBoardRef = useRef<HTMLImageElement>(null);
  const mainContentRef = useRef<HTMLDivElement>(null); // Ref for the main content to be screenshotted

  const [luckyNumber, setLuckyNumber] = useState<number | null>(null);
  const [numberInput, setNumberInput] = useState("");
  const [validationError, setValidationError] = useState<string | null>(null);
  const [predictions, setPredictions] = useState<any>({
    number: 346,
    frequency: 4,
    probability: 17,
    message: "This number has appeared in past draws.",
    recent5wins: [
      {
        game: "Quick Draw #15 07:00AM",
        date: "Wed 09 Apr 2025"
      },
      {
        game: "Quick Draw #44 09:30PM",
        date: "Wed 02 Apr 2025"
      },
      {
        game: "Lotto CA Midday",
        date: "Tue 01 Apr 2025"
      },
      {
        game: "Quick Draw #20 09:30AM",
        date: "Thu 10 Apr 2025"
      }
    ]
  }); // State for predictions
  const [isLoading, setIsLoading] = useState(false); // State to track loading

  // Refs for the buttons that should be hidden in the screenshot
  const shareButtonRef = useRef<HTMLButtonElement>(null);
  const playAgainButtonRef = useRef<HTMLButtonElement>(null); // New ref for Play Again
  const saveButtonRef = useRef<HTMLButtonElement>(null);

  // Set the aspect ratio values
  const imageWidth = 1080;
  const imageHeight = 1920;

  // Calculate the scaling factor to fit within 90% of the viewport height (90vh)
  const scaleFactor = typeof window !== 'undefined' ? (0.9 * window.innerHeight) / imageHeight : 1;

  // Apply the scale factor to the image width and height
  const scaledWidth = imageWidth * scaleFactor;
  const scaledHeight = imageHeight * scaleFactor;

  const validateNumber = (number: string) => {
    if (!/^\d{3,4}$/.test(number)) {
      return "Please enter a 3 or 4-digit number.";
    }
    return null;
  };

  const handleNumberInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    setNumberInput(value);
    setValidationError(validateNumber(value) ?? null);
  };

  const fetchPredictions = async (number: string) => {
    setIsLoading(true);
    const apiUrl = `/api/predictions`;

    try {
      const response = await fetch(apiUrl, {
        body: JSON.stringify({
          game: "lucky_number",
          luckyNumber: Number(number),
        }),
        method: "POST",
        headers: {
            'Content-Type': 'application/json'
        }
      });

      if (!response.ok) {
        throw new Error(`HTTP error! Status: ${response.status}`);
      }

      const data = await response.json();
      setPredictions(data.result);
      console.log(data);
    } catch (error: any) {
      console.error("Error fetching predictions:", error.message);
    } finally {
      setIsLoading(false);
    }
  };

  const goToNextStep = async () => {
    const error = validateNumber(numberInput);
    if (error) {
      setValidationError(error);
      return;
    }

    setValidationError(null);
    setLuckyNumber(parseInt(numberInput));
    await fetchPredictions(numberInput);
    setSteps(3);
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
        const file = new File([imageBlob], 'lucky-number-prediction.png', { type: 'image/png' });

        await navigator.share({
          files: [file],
          title: `My Lucky Number: ${luckyNumber || 'Prediction'}`,
          text: `Check out my Lucky Number prediction! Probability: ${predictions?.probability}%`,
          url: window.location.href,
        });
        console.log('Screenshot shared successfully!');
      } else {
        alert('Your browser does not support the Web Share API. The image will be downloaded instead.');
        const link = document.createElement('a');
        link.href = dataUrl;
        link.download = 'lucky-number-prediction.png';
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
      link.download = `lucky-number-prediction-${luckyNumber || 'result'}.png`;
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
        ref={mainContentRef}
        className="relative flex justify-center items-center max-h-[90vh] bg-transparent"
        style={{ width: `${scaledWidth}px`, height: `${scaledHeight}px` }}
      >
        <Image
          src={"/static/games/lucky-number/bg.png"}
          alt="Lucky Number"
          width={scaledWidth}
          height={scaledHeight}
          className="object-contain"
        />
        <div className="absolute top-0 left-0 right-0 bottom-0">
          {/* Stage 1 */}
          {steps === 1 && (
            <div className="w-full h-full relative">
              <Image
                src={"/static/games/lucky-number/lucky-number-bg.png"}
                width={scaledWidth}
                height={scaledHeight}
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
                  Enter Your Lucky Number
                </h1>
                <p className="text-white text-xs">
                  Enter a 3 or 4-digit number that means something to you
                </p>
              </div>
              <div className="flex flex-col gap-6">
                <p className="text-white text-xs">
                  Enter your number and will we scan our database and find
                  relevant data on how it has performed previously.
                </p>
                <input
                  type="text"
                  className="bg-white placeholder:text-[#ADADAD] placeholder:text-xs p-2 w-full "
                  placeholder="Enter a 3 or 4 digit number"
                  value={numberInput}
                  onChange={handleNumberInputChange}
                  maxLength={4}
                />
                {validationError && (
                  <p className="text-red-500 text-xs">{validationError}</p>
                )}
                <ul className="list-disc list-inside text-xs">
                  <li className="text-white">
                    The number can be your favorite number
                  </li>
                  <li className="text-white">Numbers from your phone number</li>
                  <li className="text-white">Your lucky number</li>
                  <li className="text-white">A random number</li>
                </ul>
              </div>
              <div>
                <button
                  onClick={goToNextStep}
                  className="absolute bottom-4 w-[90%] right-1/2 translate-x-1/2 flex items-center bg-[#E9B908] p-2 rounded-md gap-2 justify-center"
                  disabled={isLoading}
                >
                  <Image
                    src={"/static/games/real-play.png"}
                    alt=""
                    height={15}
                    width={15}
                  />{" "}
                  {isLoading ? "Loading..." : "Play"}
                </button>
              </div>
            </div>
          )}

          {steps === 3 && (
            <div className="w-full h-full flex flex-col justify-between p-6">
              <div className="flex justify-center ">
                <div className="text-6xl font-bold text-transparent bg-clip-text bg-gradient-to-t from-yellow-600 via-yellow-500 to-yellow-400">
                  {luckyNumber}
                </div>
              </div>
              <div>
                <div className="relative h-fit w-fit mx-auto">
                  <Image
                    ref={scoreBoardRef}
                    src={"/static/games/lucky-number/score-board-bg.png"}
                    alt="score board"
                    width={400}
                    height={400}
                  />
                  <div className="absolute inset-0 m-1 rounded-md">
                    <div className="h-[13%] w-full font-bold text-2xl text-white flex items-center justify-center">
                      Recent Wins
                    </div>
                    <div className="h-[57%] w-full flex">
                      <div className="h-full w-[13%] flex flex-col p-2">
                        {predictions.recent5wins.map((_: any, i: number) => (
                          <p
                            className="text-white text-xs"
                            key={`idk-3245-${i}`}
                          >
                            {i + 1}
                          </p>
                        ))}
                      </div>
                      <div className="h-full w-[27%] flex flex-col p-2">
                        {predictions.recent5wins.map((item: any, i: number) => (
                          <p className="text-white text-xs" key={`k4jhkj${i}`}>
                            {item.date}
                          </p>
                        ))}
                      </div>
                      <div className="h-full w-[27%] flex flex-col p-2">
                        {predictions.recent5wins.map((item: any, i: number) => (
                          <p
                            className="text-white text-xs"
                            key={`;lkadfh4${i}`}
                          >
                            3-Ball
                          </p>
                        ))}{" "}
                      </div>
                      <div className="h-full w-[33%] flex flex-col p-2">
                        {predictions.recent5wins.map((item: any, i: number) => (
                          <p
                            className="text-white text-xs"
                            key={`kh43kjh5${i}`}
                          >
                            -
                          </p>
                        ))}
                      </div>
                    </div>
                    <div className="h-[30%] w-full p-4">
                      <div className="flex h-full">
                        <div className="flex flex-col w-[65%] gap-2">
                          <p className="text-white text-sm">Probably Meter</p>
                          <Progress
                            value={Math.round(predictions.probability)}
                            className="min-h-3 rounded-sm "
                          />
                          <p className="text-white text-xs">
                            This number has a {predictions.probability}% luck
                            factor based on past lottery results
                          </p>
                        </div>
                        <div className="w-[35%] flex items-center justify-center h-full ml-3">
                          <div className="text-5xl text-center text-white font-bold">
                            {predictions.probability}%
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
              <div className="flex flex-col gap-4">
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
                      setPredictions({
                        number: 0,
                        frequency: 0,
                        probability: 0,
                        message: "",
                        recent5wins: []
                      });
                      setLuckyNumber(null);
                      setIsLoading(false);
                      setNumberInput("");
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

export default dynamic(() => Promise.resolve(LuckyNumber), {
  ssr: false,
});