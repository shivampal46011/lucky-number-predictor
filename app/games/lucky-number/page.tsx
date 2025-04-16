"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { Poppins } from "next/font/google";
import { Progress } from "@/components/ui/progress";
import dynamic from "next/dynamic";

const poppins = Poppins({
  weight: ["400", "700"],
  subsets: ["latin"],
});

const LuckyNumber = () => {
  const [steps, setSteps] = useState(1);
  const scoreBoardRef = useRef<HTMLImageElement>(null);
  const [luckyNumber, setLuckyNumber] = useState<number | null>(null);
  const [numberInput, setNumberInput] = useState("");
  const [validationError, setValidationError] = useState<string | null>(null);
  const [predictions, setPredictions] = useState<any>(null); // State for predictions
  const [isLoading, setIsLoading] = useState(false); // State to track loading

  // Set the aspect ratio values
  const imageWidth = 1080;
  const imageHeight = 1920;

  // Calculate the scaling factor to fit within 90% of the viewport height (90vh)
  const scaleFactor = (0.9 * window.innerHeight) / imageHeight;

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
    // Replace with your actual API endpoint
    setIsLoading(true);
    const apiUrl = `/api/predictions`;

    try {
      const response = await fetch(apiUrl, {
        body: JSON.stringify({ game: "lucky_number", luckyNumber: Number(number) }),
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
    setLuckyNumber(parseInt(numberInput)); // Save lucky number if needed
    await fetchPredictions(numberInput); // Fetch predictions based on entered number
    setSteps(3); // Move to next step after successful validation and API call
  };

  return (
    <div
      className={`grid items-center justify-center min-w-full min-h-screen ${poppins.className}`}
    >
      <div
        className="relative flex justify-center items-center max-h-[90vh]"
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
                <div className="relative h-fit w-fit">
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
                      <div className="h-full w-[13%] flex p-2">
                        {
                          predictions.recent5wins.map((_: any, i: number) => (
                            <p className="text-white text-xs" key={`idk-3245-${i}`}>{i + 1}</p>
                          ))
                        }
                      </div>
                      <div className="h-full w-[27%] flex p-2">
                        {
                          predictions.recent5wins.map((item: any, i: number) => (
                            <p className="text-white text-xs" key={`k4jhkj${i}`}>{item.date}</p>
                          ))
                        }
                      </div>
                      <div className="h-full w-[27%] flex p-2">
                      {
                          predictions.recent5wins.map((item: any, i: number) => (
                            <p className="text-white text-xs" key={`;lkadfh4${i}`}>3-Ball</p>
                          ))
                        }                      </div>
                      <div className="h-full w-[33%] flex p-2">
                      {
                          predictions.recent5wins.map((item: any, i: number) => (
                            <p className="text-white text-xs" key={`kh43kjh5${i}`}>-</p>
                          ))
                        }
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
                            This number has a {predictions.probability}% luck factor based on past
                            lottery results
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
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default dynamic(() => Promise.resolve(LuckyNumber), {
  ssr: false
})