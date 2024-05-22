"use client";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { LucideLoaderCircle } from "lucide-react";
import { useEffect, useState } from "react";

interface predictionResult {
  explanation: string;
  number: number;
  score: string;
}

const Home = () => {
  const [type, setType] = useState<"NAME" | "DOB" | "DREAM">("DREAM");
  const [detail, setDetail] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [showPrediction, setShowPrediction] = useState(false);
  const [prediction, setPrediction] = useState<predictionResult>();

  useEffect(() => {
    setDetail("");
  }, [type]);

  const getPrediction = async () => {
    try {
      setLoading(true);
      const res = await fetch("/api/predictions", {
        method: "POST",
        body: JSON.stringify({ type, detail }),
      });

      if (res.ok) {
        setShowPrediction(true);
        const data = await res.json();
        setPrediction(data["result"]);
      }
    } catch (error) {
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="w-full h-screen grid place-items-center max-lg:px-2 max-lg:my-[200px]">
      <div className="lg:min-h-[50%] lg:w-2/3 xl:w-1/2 max-lg:min-h-[80%] max-lg:px-4 max-lg:w-full bg-[url('/static/background.svg')] relative">
        <img
          className={`absolute lg:bottom-1/2 lg:translate-y-1/2 lg:-translate-x-1/2 max-lg:-translate-y-1/3  max-lg:w-[300px] max-lg:h-[300px] max-lg:left-1/2 max-lg:-translate-x-1/2 ${
            showPrediction && "max-lg:hidden"
          }`}
          src="/static/Floating-Female.svg"
        />
        {!showPrediction ? (
          <div className="flex flex-col items-end justify-evenly lg:p-14 max-lg:py-16 gap-8 max-lg:mt-[150px]">
            <div className="flex flex-col gap-2 lg:w-4/5">
              <div>
                <h1 className="text-4xl font-bold text-white">
                  Ask the Island Prophet
                </h1>
                <p className="text-[#FDD885] font-bold">
                  Unravel your Dreams, Names, or DOB to Lucky Numbers{" "}
                </p>
              </div>
              <div className="text-white text-sm">
                The island prophet has uncover the mysteries of the Bahamas and
                will give you self-knowledge of the deeper meaning behind your
                Dreams, Name and Date Of Birth with a LUCKY 3 digit number
                unique to YOU.
              </div>
            </div>
            <div className="flex justify-between lg:w-3/4 max-lg:w-full bg-[#1A4C1F] rounded-full p-1">
              <div
                className={`${
                  type === "DREAM" && "bg-[#FFE08B] !text-[#2A2920]"
                } cursor-pointer text-[#BDB092] lg:px-8 lg:py-2 rounded-full font-bold text-center lg:text-sm max-lg:text-xs max-lg:p-2 flex items-center justify-center`}
                onClick={() => setType("DREAM")}
              >
                Dreams
              </div>
              <div
                className={`${
                  type === "NAME" && "bg-[#FFE08B] !text-[#2A2920]"
                } cursor-pointer text-[#BDB092] lg:px-8 lg:py-2 rounded-full font-bold text-center lg:text-sm max-lg:text-xs max-lg:p-2 flex items-center justify-center`}
                onClick={() => setType("NAME")}
              >
                First Name & Last Name
              </div>
              <div
                className={`${
                  type === "DOB" && "bg-[#FFE08B] !text-[#2A2920]"
                } cursor-pointer text-[#BDB092] lg:px-8 lg:py-2 rounded-full font-bold text-center lg:text-sm max-lg:text-xs max-lg:p-2 flex items-center justify-center`}
                onClick={() => setType("DOB")}
              >
                Date of Birth
              </div>
            </div>
            <div className="flex flex-col lg:w-3/4 gap-3">
              <p className="text-white text-sm">
                Speak to the Lucky Prophet about their Dreams and get a luck
                number response with a meaning behind the numbers
              </p>
              {type === "DREAM" && (
                <input
                  className="w-full p-3 bg-white placeholder:text-black"
                  placeholder="Enter what did you dream about?"
                  onChange={(e) => setDetail(e.target.value)}
                  value={detail}
                />
              )}
              {type === "NAME" && (
                <div className="flex gap-3">
                  <input
                    className="w-full p-3 bg-white placeholder:text-black"
                    placeholder="Firstname"
                    value={detail.split(" ")[0]}
                    onChange={(e) =>
                      setDetail((prev) => {
                        const fullname = prev.split(" ");
                        fullname[0] = e.target.value;
                        return fullname.join(" ");
                      })
                    }
                  />
                  <input
                    className="w-full p-3 bg-white placeholder:text-black"
                    placeholder="Lastname"
                    type="text"
                    value={detail.split(" ")[1]}
                    onChange={(e) =>
                      setDetail((prev) => {
                        const fullname = prev.split(" ");
                        fullname[1] = e.target.value;
                        return fullname.join(" ");
                      })
                    }
                  />
                </div>
              )}
              {type === "DOB" && (
                <input
                  className="w-full p-3 bg-white placeholder:text-black"
                  placeholder="Date of Birth (DD/MM/YY)"
                  type="date"
                  onChange={(e) => setDetail(e.target.value)}
                />
              )}
              <button
                className="flex items-center gap-2 bg-[#FFE08B] disabled:bg-[#FFE08B]/70 px-6 py-2 font-bold w-fit"
                onClick={() => getPrediction()}
                disabled={
                  loading ||
                  detail === "" ||
                  !detail ||
                  (type === "DREAM" && detail.length < 5) ||
                  (type === "NAME" && detail.split(" ")[0] === "") ||
                  detail.split(" ")[1] === ""
                }
              >
                {loading && (
                  <LucideLoaderCircle className="animate-spin w-4 h-4" />
                )}{" "}
                Submit
              </button>
            </div>
          </div>
        ) : (
          <div className="flex flex-col items-end lg:p-12 max-lg:py-8 max-lg:px-2 gap-8">
            <div className="lg:w-3/4">
              <h1 className="font-bold text-4xl text-white">
                Island Prophet Predicts{" "}
              </h1>
              <p className="font-bold text-[#FDD885]">
                In the context of a dream about dead birds and animals, consider
                the following three-digit owing three-digit numbers:
              </p>
            </div>
            <div className="flex lg:w-3/4">
              <div className="flex-[80%] text-white">
                <span className="font-bold text-white">
                  {prediction?.number}
                </span>{" "}
                - {prediction?.explanation}
              </div>
              <div className="flex-[20%] grid place-items-center">
                <div className="rounded-full my-auto border h-20 w-20 grid place-items-center border-[#FDD885] ">
                  <div className="text-center">
                    <span className="text-[#FDD885]">
                      {prediction?.score.split("/")[0]}
                    </span>
                    <br />
                    <span className="text-[#FDD885]">
                      {prediction?.score.split("/")[1]}
                    </span>
                  </div>
                </div>
              </div>
            </div>
            <div className="flex justify-items-start max-lg:w-full lg:w-3/4">
              <Button
                className="bg-[#FFE08B] text-[#3E3535] font-bold"
                onClick={() => {
                  setShowPrediction(false);
                  setPrediction(undefined);
                  setDetail('')
                }}
              >
                Try Again
              </Button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default Home;
