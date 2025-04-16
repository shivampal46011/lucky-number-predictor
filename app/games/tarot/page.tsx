"use client";

import Image from "next/image";
import { Poppins } from "next/font/google";
import { useEffect, useRef, useState } from "react";
import dynamic from "next/dynamic";

const poppins = Poppins({
  weight: ["400", "500", "600", "700", "800", "900"],
  subsets: ["latin"],
});

const tarotCards = [
  "the_fool",
  "the_magician",
  "the_high_preistess",
  "the_empress",
  "the_strength",
  "the_death",
  "the_devil",
  "the_hierophant",
];

const Tarot = () => {
  const [step, setStep] = useState(1);
  const [selectedCard, setSelectedCard] = useState<number | null>(3);
  const [predictions, setPredictions] = useState<any>(null); // State for predictions
  const [animation, setAnimation] = useState<string>("");
  const [loading, setLoading] = useState<null | boolean>(null);

  // Set the aspect ratio values
  const imageWidth = 1080;
  const imageHeight = 1920;

  // Calculate the scaling factor to fit within 90% of the viewport height (90vh)
  const scaleFactor = (0.9 * window.innerHeight) / imageHeight;

  // Apply the scale factor to the image width and height
  const scaledWidth = imageWidth * scaleFactor;
  const scaledHeight = imageHeight * scaleFactor;

  const handleCardSelection = (cardIndex: number) => {
    setSelectedCard(cardIndex);

    fetchPredictions();
  };

  const fetchPredictions = async () => {
    // Replace with your actual API endpoint
    const apiUrl = `/api/predictions`;
    setLoading(true);

    try {
      const response = await fetch(apiUrl, {
        body: JSON.stringify({ game: "tarot" }),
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
      setStep(3);
      setLoading(false);
    }
  };

  const timerRef = useRef<NodeJS.Timeout | null>(null);
  const countdownRef = useRef<number>(0);

  useEffect(() => {
    if (selectedCard === 3) {
      if (timerRef.current) {
        clearInterval(timerRef.current);
      }

      timerRef.current = setInterval(() => {
        if (countdownRef.current >= tarotCards.length - 1) {
          countdownRef.current = 0;
          return;
        }
        countdownRef.current += 1;
        setAnimation(tarotCards[countdownRef.current]);
      }, 100);
    }

    return () => {
      if (timerRef.current) {
        clearInterval(timerRef.current);
      }
    };
  }, [selectedCard]);

  return (
    <div
      className={`grid items-center justify-center min-w-full min-h-screen ${poppins.className}`}
    >
      <div
        className="relative flex justify-center items-center max-h-[90vh] transition-opacity duration-[1500ms] ease-in-out"
        style={{ width: `${scaledWidth}px`, height: `${scaledHeight}px` }}
      >
        <Image
          src={"/static/games/tarot/tarot-bg.png"}
          height={imageHeight}
          width={imageWidth}
          alt=""
        />
        <div className="absolute top-0 left-0 right-0 bottom-0">
          {step === 1 && (
            <div className="w-full h-full relative opacity-100 transition-opacity duration-[1500ms] ease-in-out">
              <Image
                src={"/static/games/tarot/tarot-front.png"}
                alt=""
                height={imageHeight}
                width={imageWidth}
                className="absolute z-0"
              />
              <button
                onClick={() => {
                  setStep(2);
                }}
                className="absolute z-50 bottom-6 right-1/2 translate-x-1/2 flex items-center bg-[#E9B908] p-2 rounded-md gap-2 w-[87%] justify-center"
              >
                <Image
                  src={"/static/games/real-play.png"}
                  alt=""
                  height={15}
                  width={15}
                  className=""
                />{" "}
                Play
              </button>
            </div>
          )}

          {step === 2 && (
            <div className="relative pick-the-card flex flex-col p-4 opacity-100 transition-opacity duration-[1500ms] ease-in-out">
              <div className="flex flex-col">
                <h1
                  className={`text-white font-bold text-3xl ${poppins.className}`}
                >
                  Pick a Card
                </h1>
                <p className="text-sm text-white pr-6">
                  The cards whisper secrets only to those who dare to listen.
                  Choose wisely, for your fortune awaits.
                </p>
              </div>
              <div className="grid grid-cols-3 gap-2 py-4">
                {Array.from({ length: 9 }).map((item, index) => (
                  <div
                    key={index}
                    className="relative"
                    onClick={() => handleCardSelection(index)}
                  >
                    <Image
                      src={"/static/games/tarot/tarot-card.png"}
                      alt="Tarot card"
                      width={300}
                      height={300}
                      className="transition-transform duration-[500ms] ease-in-out transform hover:scale-110"
                    />
                  </div>
                ))}
              </div>
              {loading && (
                <div className="absolute inset-0 grid place-items-center text-xl font-bold text-white z-5 bg-black">
                  Loading...
                </div>
              )}{" "}
            </div>
          )}
        </div>

        {step === 3 && selectedCard !== null && (
          <div className="absolute top-0 left-0 right-0 bottom-0 p-4 flex flex-col justify-between opacity-100 transition-opacity duration-[1500ms] ease-in-out">
            {/* tarot card */}
            <div className="w-full h-3/4 p-4 relative">
              <Image
                src={"/static/games/tarot/blur.png"}
                alt=""
                width={imageWidth}
                height={imageHeight}
                className="max-h-[75%] absolute top-0 left-0 z-0"
              />
              <Image
                src={`/static/games/tarot/${
                  predictions?.card ?? animation
                }.png`} // Assuming you have different cards named like tarot-card-0.png, tarot-card-1.png, etc.
                alt="Selected tarot card"
                width={imageWidth}
                height={imageHeight}
                className="max-h-full relative z-10 transition-transform duration-[1000ms] ease-in-out transform scale-110 opacity-90"
              />
              <div className="absolute inset-0 flex items-end justify-center p-8 text-xs text-center text-white z-50">
                {predictions?.tarotMessage ?? ""}
              </div>
              <div className="absolute top-[57%] h-14 w-52 right-1/2 translate-x-1/2 z-50 bg-[#23232d] text-yellow-600 font-bold text-6xl flex items-center justify-center">
                {predictions?.number ?? "0000"}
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
  );
};

export default dynamic(() => Promise.resolve(Tarot), {
  ssr: false,
});
