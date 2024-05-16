import { Prediction } from "@prisma/client";
import { Poppins } from "next/font/google";

const poppins = Poppins({ weight: ["400", "600", "700"], subsets: ["latin"] });

type Props = {
  data: Prediction[]
}

const DashboardCardTodaysPrediction = ({ data }: Props) => {
  return (
    <div className={`bg-white ${poppins.className} p-8 rounded-xl flex flex-col justify-between h-full`}>
      <p className="font-bold ">
        Today's
        <br /> Predictions
      </p>
      <p className=" text-6xl">78</p>
    </div>
  );
};

export default DashboardCardTodaysPrediction;
