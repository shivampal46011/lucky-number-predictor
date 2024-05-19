"use client";
import {
  Table,
  TableHeader,
  TableRow,
  TableHead,
  TableBody,
  TableCell,
} from "@/components/ui/table";
import { Suspense } from "react";
import Loading from "./loading";
import { PastDataResponse } from "@/types/past-data";
import PaginationComponent from "@/app/components/pagination";
import { useSearchParams } from "next/navigation";
import useSWR from "swr";

const fetchData = async (
  url: string
): Promise<{
  results: PastDataResponse[];
  totalPages: number;
  totalItems: number;
}> => {
  const res = await fetch(
    url,
    {
      method: "GET",
      next: {
        revalidate: 0,
      },
    }
  );

  if (!res.ok) {
    // This will activate the closest `error.js` Error Boundary
    throw new Error("Failed to fetch data");
  }

  const data = await res.json();
  return data;
};

const AllPredictionsPage = async () => {
  const searchparams = useSearchParams();

  const { data, isLoading } = useSWR(`http://localhost:3000/api/csv?${searchparams.toString()}`, fetchData)

  if(isLoading) return <Loading/>

  return (
    <Suspense fallback={<Loading />}>
      <div className="flex flex-col bg-white p-8 rounded-2xl gap-8">
        <Table>
          <TableHeader className="[&_tr]:border-t-0">
            <TableRow>
              <TableHead>Number</TableHead>
              <TableHead>Date & Time</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {data?.results.map((item) => (
              <TableRow>
                <TableCell className="font-bold">{item.number}</TableCell>
                <TableCell>{item.date}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
        <PaginationComponent totalPages={(data?.totalPages ?? 1)} />
      </div>
    </Suspense>
  );
};

export default AllPredictionsPage;
