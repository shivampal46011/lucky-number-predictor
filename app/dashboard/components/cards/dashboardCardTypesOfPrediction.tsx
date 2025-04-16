import { Prediction } from "@prisma/client";

const DashboardCardTypesOfPredictions = ({
  data,
}: {
  data: {
    threeBall: number;
    fourBall: number;
  };
}) => {
  return (
    <div className={`bg-white p-8 rounded-xl space-y-4 min-h-full`}>
      <p className="font-bold">Type of Predictions</p>
      <div className="flex flex-col">
        <div className="border-b border-[#EAEAEA] flex justify-between py-1">
          <span>Three Ball</span>
          <span className="font-bold">{data.threeBall}</span>
        </div>
        <div className="border-b border-[#EAEAEA] flex justify-between py-1">
          <span>Four Ball</span>
          <span className="font-bold">{data?.fourBall}</span>
        </div>
      </div>
    </div>
  );
};

export default DashboardCardTypesOfPredictions;
