"use client";

import Image from "next/image";
import { useState } from "react";
import { Poppins } from "next/font/google";
import { Progress } from "@/components/ui/progress";
import dynamic from "next/dynamic";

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

  return (
    <div
      className={`grid items-center justify-center min-w-full min-h-screen ${poppins.className}`}
    >
      <div
        className="relative flex justify-center items-center max-h-[90vh]"
        style={{ width: `${scaledWidth}px`, height: `${scaledHeight}px` }}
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
                  On the night of 16th October 1996, a rare cosmic alignment
                  occurred, where the moon passed through the constellation of
                  Leo while Jupiter and Venus stood in perfect harmony. This
                  alignment opened a portal, revealing a hidden path to
                  greatness.
                </p>
              </div>
              <div className="flex flex-col gap-4 z-50 px-6 pb-6">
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

export default dynamic(() => Promise.resolve(LuckyProphet), {
  ssr: false
})
