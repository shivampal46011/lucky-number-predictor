"use client";
import Image from "next/image";
import { useEffect, useState } from "react";
import { Poppins } from "next/font/google";
import Wheel from "./whee";
import dynamic from "next/dynamic";

const poppins = Poppins({
  weight: ["400", "700"],
  subsets: ["latin"],
});

const LuckyWheel = () => {
  const [steps, setSteps] = useState(1);
  const [predictions, setPredictions] = useState<any>(null); // State for predictions
  const [loading, setLoading] = useState<boolean | null>(null)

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

  return (
    <div
      className={`grid items-center justify-center min-w-full min-h-screen ${poppins.className}`}
    >
      <div
        className="relative flex justify-center items-center max-h-[90vh]"
        style={{ width: `${scaledWidth}px`, height: `${scaledHeight}px` }}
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
                  The wheel has spoken… Hidden forces have aligned to unveil
                  this number. Does it hold the key to your destiny?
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

export default dynamic(() => Promise.resolve(LuckyWheel), {
  ssr: false
})
