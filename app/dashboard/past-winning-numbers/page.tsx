import {
  Table,
  TableCaption,
  TableHeader,
  TableRow,
  TableHead,
  TableBody,
  TableCell,
} from "@/components/ui/table";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { Suspense } from "react";
import Loading from "./loading";
import { PastDataResponse } from "@/types/past-data";

const fetchData = async (): Promise<PastDataResponse[]> => {
  const res = await fetch("http://localhost:3000/api/csv", {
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
  console.log(data)

  return (
    <Suspense fallback={<Loading />}>
      <div className="flex flex-col gap-4">
        <div className="col-span-4 flex justify-between items-center">
          <div>
            <h1 className="font-bold text-3xl">Past Winning Numbers</h1>
            <p>1304 Predictions</p>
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
            <TableCaption>A list of your recent invoices.</TableCaption>
            <TableHeader className="[&_tr]:border-t-0">
              <TableRow>
                <TableHead>Number</TableHead>
                <TableHead>Date & Time</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {data.map((item) => (
                <TableRow>
                  <TableCell className="font-bold">{item.number}</TableCell>
                  <TableCell>{item.date}</TableCell>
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
