import { Button } from "@/components/ui/button";
import DashboardCardPredictions from "./components/cards/dashboardCardPrediction";
import DashboardCardTodaysPrediction from "./components/cards/dashboardCardTodaysPredictions";
import DashboardCardTypesOfPredictions from "./components/cards/dashboardCardTypesOfPrediction";
import DashboardCardPredictionsLast15Days from "./components/cards/dashboardCardPredictionsLast15Days";
import Last5PredictionsTable from "./components/table/last5Predictions";
import Link from "next/link";
import { Suspense } from "react";
import LoadingSkeleton from "./loading";
import { Prediction } from "@prisma/client";

const fetchData = async (): Promise<Prediction[]> => {
  const res = await fetch("http://localhost:3000/api/predictions", {
    method: 'GET',
    next: {
      revalidate: 0
    }
  });

  if (!res.ok) {
    // This will activate the closest `error.js` Error Boundary
    throw new Error("Failed to fetch data");
  }

  return res.json();
};


const DashboardPage = async () => {

  const data: Prediction[] = await fetchData()

  return (
    <Suspense fallback={<LoadingSkeleton />}>
      <div className="grid grid-cols-4 gap-8 ">
        <div className="col-span-4 flex justify-between items-center">
          <h1 className="font-bold text-3xl">Dashboard</h1>
          <Link href={"/dashboard/add-past-winnings"}>
            <Button variant={"outline"} className="font-bold">
              Add Past Winning Numbers
            </Button>
          </Link>
        </div>
        <div className="col-span-1">
          <DashboardCardPredictions data={data}  />
        </div>
        <div className="col-span-1">
          <DashboardCardTodaysPrediction data={data} />
        </div>
        <div className="col-span-1">
          <DashboardCardTypesOfPredictions data={data}  />
        </div>
        <div className="col-span-1">
          <DashboardCardPredictionsLast15Days data={data} />
        </div>
        <div className="col-span-4">
          <Last5PredictionsTable data={data} />
        </div>
      </div>
    </Suspense>
  );
};

export default DashboardPage;
