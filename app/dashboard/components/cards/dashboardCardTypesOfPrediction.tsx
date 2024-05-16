import { Prediction } from "@prisma/client";

type Props = {
  data: Prediction[]
}

const DashboardCardTypesOfPredictions = ({ data }: Props) => {
  return (
    <div className={`bg-white p-8 rounded-xl space-y-4 `}>
      <p className="font-bold">Type of Predictions</p>
      <div className="flex flex-col">
        <div className="border-b border-[#EAEAEA] flex justify-between py-1">
          <span>Name</span>
          <span className="font-bold">230</span>
        </div>
        <div className="border-b border-[#EAEAEA] flex justify-between py-1">
          <span>Date of Birth</span>
          <span className="font-bold">312</span>
        </div>
        <div className="border-b border-[#EAEAEA] flex justify-between py-1">
          <span>Dream</span>
          <span className="font-bold">165</span>
        </div>
      </div>
    </div>
  );
};

export default DashboardCardTypesOfPredictions;
