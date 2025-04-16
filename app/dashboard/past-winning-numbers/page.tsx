"use client";
import {
  Table,
  TableHeader,
  TableRow,
  TableHead,
  TableBody,
  TableCell,
} from "@/components/ui/table";
import { Suspense, useEffect, useLayoutEffect } from "react";
import Loading from "./loading";
import { PastDataResponse } from "@/types/past-data";
import PaginationComponent from "@/app/components/pagination";
import { useRouter, useSearchParams } from "next/navigation";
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

const AllPredictionsPage = () => {
  const searchParams = useSearchParams();
  
  const router = useRouter()
  
  useEffect(() => {
    const page = searchParams.get("page");
    const query = new URLSearchParams(searchParams);
    console.log(query)
    if (!page || page === "") {
      query.set("page", "1");
      router.replace(`?${query.toString()}`);
    }
  }, [router, searchParams]);
  
  const { data, isLoading, isValidating } = useSWR(`${process.env.NEXT_PUBLIC_BASE_URL}/api/csv?${searchParams.toString()}`, fetchData)
  if(isValidating) return <Loading/>
  
  return (
    <Suspense fallback={<Loading />}>
      <div className="flex flex-col bg-white p-8 rounded-2xl gap-8">
      <Table className="min-h-[50vh]">
          <TableHeader className="[&_tr]:border-t-0">
            <TableRow>
              <TableHead>Game</TableHead>
              <TableHead>Three Ball</TableHead>
              <TableHead>Four Ball</TableHead>
              <TableHead>Date</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
          {data?.results.length === 0 && (
              <TableRow>
                <TableCell colSpan={4} className="text-center">
                  No results found
                </TableCell>
              </TableRow>
            )}
            {data?.results.map((item, i) => (
              <TableRow key={`${item.game}-${i}`}>
                <TableCell className="font-bold">{item.game}</TableCell>
                <TableCell>{item.threeBall}</TableCell>
                <TableCell>{item.fourBall}</TableCell>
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
