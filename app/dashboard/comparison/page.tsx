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
import { Suspense, useEffect, useLayoutEffect, useState } from "react";
import { ComparisonType } from "@/types/comparison";
import PaginationComponent from "@/app/components/pagination";
import { useRouter, useSearchParams } from "next/navigation";
import useSWR from "swr";
import { headers } from "next/headers";

const fetchData = async (
  url: string
): Promise<{
  results: ComparisonType[];
  totalPages: number;
  totaItems: number;
}> => {
  const res = await fetch(url, {
    method: "GET",
    next: {
      revalidate: 0,
    },
    headers: headers(),
  });

  if (!res.ok) {
    // This will activate the closest `error.js` Error Boundary
    throw new Error("Failed to fetch data");
  }

  return res.json();
};

const AllComparisonPage = async () => {
  const searchParams = useSearchParams();

  const router = useRouter();

  useEffect(() => {
    const page = searchParams.get("page");
    const query = new URLSearchParams(searchParams);
    console.log(query);
    if (!page || page === "") {
      query.set("page", "1");
      router.replace(`?${query.toString()}`);
    }
  }, [router, searchParams]);
  const { data, isLoading } = useSWR(
    `${process.env.NEXT_PUBLIC_BASE_URL}/api/csv/comparison?${searchParams.toString()}`,
    fetchData
  );

  if (isLoading) return <Loading />;

  return (
    <Suspense fallback={<Loading />}>
      <div className="flex flex-col bg-white p-8 rounded-2xl gap-8">
      <Table className="min-h-[50vh]">
          <TableHeader className="[&_tr]:border-t-0">
            <TableRow>
              <TableHead>Number</TableHead>
              <TableHead className="w-[150px]">Won Count</TableHead>
              <TableHead className="w-[150px]">Last Count</TableHead>
              <TableHead className="w-[150px]">Ratio</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {data?.results.length === 0 ? (
              <TableRow>
                <TableCell colSpan={4} className="text-center">
                  No results found
                </TableCell>
              </TableRow>
            ) : (
              data?.results.map((item) => (
                <TableRow key={item.number}>
                  <TableCell className="font-bold">{item.number}</TableCell>
                  <TableCell>{item.wins}</TableCell>
                  <TableCell>{item.losses}</TableCell>
                  <TableCell className="font-bold">{item.ratio}</TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>
      <PaginationComponent totalPages={data?.totalPages ?? 1} />
    </Suspense>
  );
};

export default AllComparisonPage;
