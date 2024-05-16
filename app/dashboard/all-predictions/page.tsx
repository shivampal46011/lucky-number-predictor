import {
  Table,
  TableBody,
  TableCaption,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { LucideSearch } from "lucide-react";
import { Suspense } from "react";
import Loading from "./loading";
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

const AllPredictionsPage = async () => {
  const data = await fetchData();

  console.log(data);

  return (
    <Suspense fallback={<Loading />}>
      <div className="flex flex-col gap-4">
        <div className="col-span-4 flex justify-between items-center">
          <div>
            <h1 className="font-bold text-3xl">All Predictions</h1>
            <p>1304 Predictions</p>
          </div>

          <div className="flex items-center gap-3">
            <span>Filter by Type</span>
            <Select>
              <SelectTrigger className="w-[180px]">
                <SelectValue placeholder="Theme" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="light">Light</SelectItem>
                <SelectItem value="dark">Dark</SelectItem>
                <SelectItem value="system">System</SelectItem>
              </SelectContent>
            </Select>
            <label
              htmlFor="search-input"
              className="flex items-center px-2 border h-10 rounded-md"
            >
              <img src="/static/icons/search.svg" alt="" />{" "}
              <input
                id="search-input"
                placeholder="Search"
                className=" bg-transparent px-2 border-0 active:border-0 focus:border-0 focus:outline-none"
              />
            </label>
          </div>
        </div>
        <div className="flex flex-col bg-white p-8 rounded-2xl gap-8">
          <Table>
            <TableHeader className="[&_tr]:border-t-0">
              <TableRow>
                <TableHead className="w-[100px]">Type</TableHead>
                <TableHead className="w-[200px]">Detail</TableHead>
                <TableHead>Predictions</TableHead>
                <TableHead>Score</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {data.map((item) => (
                <TableRow>
                  <TableCell className="font-medium">
                    <span className="rounded-full bg-[#5C6DFF] text-white font-bold py-1 px-3">
                      {item.type}
                    </span>
                  </TableCell>
                  <TableCell className="font-bold text-md text-nowrap">
                    {item.detail}
                  </TableCell>
                  <TableCell>
                    {item?.prediction}
                  </TableCell>
                  <TableCell>
                    <span className="bg-[#72D986] font-bold text-nowrap px-3 py-1 rounded-full text-lg">
                      112x / 34.5%
                    </span>
                  </TableCell>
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
