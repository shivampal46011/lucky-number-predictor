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
import { headers } from "next/headers";

interface dashboardResponse {
  totalPredictions: number;
  todaysPredictions: number;
  typesOfPredictions: {
    name: string;
    dob: string;
    dream: string;
  };
  last15DaysPredictions: {
    name: string;
    dob: string;
    dream: string;
  };
  threeBallCount: number,
  threeBallCountLast15Days: number,
  fourBallCount: number,
  fourBallCountLast15Days: number,
  last5DaysPredictions: Prediction[];
}

const fetchData = async (): Promise<dashboardResponse> => {
  const res = await fetch(
    `${process.env.NEXT_PUBLIC_BASE_URL}/api/dashboard`,
    {
      method: "GET",
      next: {
        revalidate: 0,
      },
      headers: headers()
    }
  );
  console.log(res.redirected);
  if (!res.ok) {
    // This will activate the closest `error.js` Error Boundary
    throw new Error("Failed to fetch data");
  }

  const data = await res.json();
  return data;
};


const DashboardPage = async () => {
  const data: dashboardResponse = await fetchData();

  return (
    <Suspense fallback={<LoadingSkeleton />}>
      <div className="grid grid-cols-4 gap-8 ">
        <div className="col-span-4 flex justify-between items-center">
          <h1 className="font-bold text-3xl">Dashboard</h1>
          <div className="flex gap-4">
          <Link href={"/dashboard/prompt"}>
            <Button variant={"outline"} className="font-bold">
              Edit Prompt
            </Button>
          </Link>
          <Link href={"/dashboard/add-past-winnings"}>
            <Button variant={"outline"} className="font-bold">
              Add Past Winning Numbers
            </Button>
          </Link>
          </div>
        </div>
        <div className="col-span-1">
          <DashboardCardPredictions data={data.totalPredictions} />
        </div>
        <div className="col-span-1">
          <DashboardCardTodaysPrediction data={data.todaysPredictions} />
        </div>
        <div className="col-span-1">
          <DashboardCardTypesOfPredictions data={{
            fourBall: data.fourBallCount,
            threeBall: data.threeBallCount
          }} />
        </div>
        <div className="col-span-1">
          <DashboardCardPredictionsLast15Days
            data={{
              fourBall: data.fourBallCountLast15Days,
              threeBall: data.threeBallCountLast15Days
            }}
          />
        </div>
        <div className="col-span-4">
          <Last5PredictionsTable data={data.last5DaysPredictions} />
        </div>
      </div>
    </Suspense>
  );
};

export default DashboardPage;
