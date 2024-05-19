"use client";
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
import { Suspense, useState } from "react";
import { ComparisonType } from "@/types/comparison";
import PaginationComponent from "@/app/components/pagination";
import { useSearchParams } from "next/navigation";
import useSWR from "swr";
import { Prediction } from "@prisma/client";

const fetchData = async (url: string): Promise<{
  results: Prediction[],
  totalPages: number
} | undefined | void> => {
  const res = await fetch(url, {
    method: "GET",
    next: {
      revalidate: 0,
    },
  });
  
  if (!res.ok) {
    // This will activate the closest `error.js` Error Boundary
    throw new Error("Failed to fetch data");
  }
  
  return res.json();
};

const AllPredictionsPage = async () => {
  const searchParams = useSearchParams();

  const { data, isLoading } = useSWR(`http://localhost:3000/api/predictions?${searchParams.toString()}`, fetchData)
  console.log(data)
  if(isLoading) return <Loading/>

  return (
    <Suspense fallback={<Loading />}>
      <div className="flex flex-col bg-white p-8 rounded-2xl gap-8">
        <Table className="min-h-[50vh]">
          <TableHeader className="[&_tr]:border-t-0">
            <TableRow>
              <TableHead className="w-[100px]">Type</TableHead>
              <TableHead className="w-[200px]">Detail</TableHead>
              <TableHead>Predictions</TableHead>
              <TableHead>Score</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {data?.results?.map((item) => (
              <TableRow>
                <TableCell className="font-medium">
                  <span className="rounded-full bg-[#5C6DFF] text-white font-bold py-1 px-3">
                    {item.type}
                  </span>
                </TableCell>
                <TableCell className="font-bold text-md text-nowrap">
                  {item.detail}
                </TableCell>
                <TableCell>{item?.prediction}</TableCell>
                <TableCell>
                  <span className="bg-[#72D986] font-bold text-nowrap px-3 py-1 rounded-full text-lg">
                    {item.score}
                  </span>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
        <PaginationComponent
          totalPages={(data?.totalPages ?? 1)}
        />
      </div>
    </Suspense>
  );
};

export default AllPredictionsPage;
