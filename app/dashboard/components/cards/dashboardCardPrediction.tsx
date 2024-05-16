import { Prediction } from "@prisma/client";
import { Poppins } from "next/font/google";

const poppins = Poppins({ weight: ["400", "600", "700"], subsets: ["latin"] });

type Props = {
    data: Prediction[]
}

const DashboardCardPredictions = ({ data }: Props) => {
  return (
    <div
      className={`bg-[#72D986] ${poppins.className} p-8 rounded-xl flex flex-col justify-between h-full`}
    >
      <p className="font-bold">
        Total
        <br /> Predictions
      </p>
      <p className="font-bold text-6xl">780</p>
    </div>
  );
};

export default DashboardCardPredictions;
