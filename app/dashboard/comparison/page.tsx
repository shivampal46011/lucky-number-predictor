import {
  Table,
  TableBody,
  TableCaption,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import Loading from "./loading";
import { Suspense } from "react";
import { ComparisonType } from "@/types/comparison";

const fetchData = async (): Promise<ComparisonType[]> => {
  const res = await fetch("http://localhost:3000/api/csv/comparison", {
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

const AllPredictionsPage = async () => {
  const data = await fetchData();

  return (
    <Suspense fallback={<Loading />}>
      <div className="flex flex-col gap-4">
        <div className="col-span-4 flex justify-between items-center">
          <div>
            <h1 className="font-bold text-3xl">Comparisons</h1>
            <p>{data.length} Predictions</p>
          </div>

          <div className="flex items-center gap-3">
            <label
              htmlFor=""
              className="flex items-center px-2 border h-10 rounded-md"
            >
              <img src="/static/icons/search.svg" alt="" />{" "}
              <input
                placeholder="Search"
                className=" bg-transparent px-2 border-0 active:border-0 focus:border-0 focus:outline-none"
              />
            </label>
            <Button variant={"outline"} className="font-bold">
              Add Past Winning Number
            </Button>
          </div>
        </div>  
        <div className="flex flex-col bg-white p-8 rounded-2xl gap-8">
          <Table>
            <TableHeader className="[&_tr]:border-t-0">
              <TableRow>
                <TableHead>Number</TableHead>
                <TableHead className="w-[150px]">Won Count</TableHead>
                <TableHead className="w-[150px]">Last Count</TableHead>
                <TableHead className="w-[150px]">Ratio</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {data.map((item) => (
                <TableRow>
                  <TableCell className="font-bold">{item.number}</TableCell>
                  <TableCell>{item.wins}</TableCell>
                  <TableCell>{item.losses}</TableCell>
                  <TableCell className="font-bold">{item.ratio}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      </div>
    </Suspense>
  );
};

export default AllPredictionsPage;
