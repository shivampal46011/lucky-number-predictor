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
import { useSearchParams } from "next/navigation";
import useSWR from "swr";
import { Prediction } from "@prisma/client";
import { useRouter } from "next/navigation";

const fetchData = async (
  url: string
): Promise<
  | {
      results: Prediction[];
      totalPages: number;
      totalItems: number;
    }
  | undefined
  | void
> => {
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

const AllPredictionsPage = () => {
  const searchParams = useSearchParams();

  const router = useRouter();

  const { data, isLoading } = useSWR(
    `${
      process.env.NEXT_PUBLIC_BASE_URL
    }/api/predictions?${searchParams.toString()}`,
    fetchData
  );

  useEffect(() => {
    const page = searchParams.get("page");
    const query = new URLSearchParams(searchParams);
    console.log(query);
    if (!page || page === "") {
      query.set("page", "1");
      router.replace(`?${query.toString()}`);
    }
  }, [router, searchParams]);

  if (isLoading) return <Loading />;

  return (
    <Suspense fallback={<Loading />}>
      <div className="flex flex-col bg-white p-8 rounded-2xl gap-8">
        <Table className="min-h-[50vh]">
          <TableHeader>
            <TableRow>
              <TableHead className="w-[150px]">Game</TableHead>
              <TableHead className="w-[200px]">Detail</TableHead>
              <TableHead>Predictions</TableHead>
              <TableHead>Frequency</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {(data?.results ?? []).map((item) => (
              <TableRow key={item.id}>
                <TableCell className="font-medium">
                  {item.game?.replace("_", " ")}
                </TableCell>
                <TableCell className="font-bold text-md text-nowrap">
                  {item.ball}
                </TableCell>
                <TableCell>{item.number}</TableCell>
                <TableCell>
                  <span className="bg-[#72D986] font-bold text-nowrap px-3 py-1 rounded-full text-lg">
                    {item.frequency ?? 0}X
                  </span>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
        <PaginationComponent totalPages={data?.totalPages ?? 1} />
      </div>
    </Suspense>
  );
};

export default AllPredictionsPage;
