import { Poppins } from "next/font/google";

const poppins = Poppins({ weight: ["400", "600", "700"], subsets: ["latin"] });

type Props = {
  data: any; // Replace with your actual alternative stats type
};

const DashboardCardAlternative = ({ data }: Props) => {
  // For demonstration, we assume data.summary contains the stat you want to show.
  // Adjust accordingly.
  return (
    <div className={`bg-white ${poppins.className} p-8 rounded-xl flex flex-col justify-center h-full`}>
      <p className="font-bold">Game Summary</p>
      <p className="text-4xl">
        {data && data.summary ? data.summary : "No Data"}
      </p>
    </div>
  );
};

export default DashboardCardAlternative;
