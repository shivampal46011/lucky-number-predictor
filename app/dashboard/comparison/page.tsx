"use client";

import { useState } from "react";
import useSWR from "swr";
import Loading from "./loading";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";

// Define the types matching the API response
interface FrequencyItem {
  number: number | string;
  frequency: number;
}

interface FrequencyData {
  threeBallFrequencies: FrequencyItem[];
  threeBallTotalItems: number;
  threeBallTotalPages: number;
  fourBallFrequencies: FrequencyItem[];
  fourBallTotalItems: number;
  fourBallTotalPages: number;
  message?: string;
}

// Standard fetcher function used with SWR
const fetchData = async (url: string): Promise<FrequencyData> => {
  const res = await fetch(url, {
    method: "GET",
    next: { revalidate: 0 },
  });

  if (!res.ok) {
    const errorBody = await res.json().catch(() => ({ message: 'Failed to fetch data' }));
    throw new Error(errorBody.message || `HTTP error! status: ${res.status}`);
  }
  return res.json();
};

// Shadcn-styled Pagination component
interface PaginationProps {
  currentPage: number;
  totalPages: number;
  onPageChange: (page: number) => void;
}

const Pagination = ({ currentPage, totalPages, onPageChange }: PaginationProps) => {
  return (
    <div className="flex gap-2 items-center justify-center mt-4">
      <Button
        variant="outline"
        disabled={currentPage === 1}
        onClick={() => onPageChange(currentPage - 1)}
      >
        Previous
      </Button>
      {Array.from({ length: totalPages }, (_, idx) => (
        <Button
          key={idx + 1}
          variant={currentPage === idx + 1 ? "default" : "outline"}
          onClick={() => onPageChange(idx + 1)}
        >
          {idx + 1}
        </Button>
      ))}
      <Button
        variant="outline"
        disabled={currentPage === totalPages}
        onClick={() => onPageChange(currentPage + 1)}
      >
        Next
      </Button>
    </div>
  );
};

// Helper function to render a table for a given frequency list
const renderFrequencyTable = (items: FrequencyItem[], caption: string) => (
  <Table>
    <TableHeader className="[&_tr]:border-t-0">
      <TableRow>
        <TableHead>Number</TableHead>
        <TableHead className="w-[150px] text-right">Frequency</TableHead>
      </TableRow>
    </TableHeader>
    <TableBody>
      {items.length === 0 ? (
        <TableRow>
          <TableCell colSpan={2} className="text-center h-24">
            No data found for {caption}.
          </TableCell>
        </TableRow>
      ) : (
        items
          // Optional: sort by descending frequency
          .sort((a, b) => b.frequency - a.frequency)
          .map((item) => (
            <TableRow key={item.number}>
              <TableCell className="font-medium">{item.number}</TableCell>
              <TableCell className="text-right">{item.frequency}</TableCell>
            </TableRow>
          ))
      )}
    </TableBody>
  </Table>
);

const AllComparisonPage = () => {
  // Track the current page state (default to 1)
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10; // Adjust as needed

  // Include pagination parameters in the API URL key for SWR
  const { data, error, isLoading } = useSWR<FrequencyData>(
    `${process.env.NEXT_PUBLIC_BASE_URL}/api/csv/comparison?page=${currentPage}&items=${itemsPerPage}`,
    fetchData
  );

  // Handle loading and error states
  if (isLoading) return <Loading />;
  if (error)
    return <div className="p-8 text-red-600">Error loading data: {error.message}</div>;
  if (!data)
    return <div className="p-8">No frequency data available.</div>;

  // Assuming the pagination is identical across both frequency lists,
  // we will use threeBallTotalPages for our pagination component.
  const totalPages = data.threeBallTotalPages;

  return (
    <div className="flex flex-col bg-white p-4 sm:p-8 rounded-2xl gap-8 shadow-md">
      <h1 className="text-2xl font-semibold text-gray-800">Number Frequencies</h1>
      <Tabs defaultValue="threeBall" className="w-full">
        <TabsList className="grid w-full grid-cols-2">
          <TabsTrigger value="threeBall">Three Ball Numbers</TabsTrigger>
          <TabsTrigger value="fourBall">Four Ball Numbers</TabsTrigger>
        </TabsList>
        <TabsContent value="threeBall" className="mt-4">
          {renderFrequencyTable(
            data.threeBallFrequencies,
            "Three Ball Number Frequencies"
          )}
        </TabsContent>
        <TabsContent value="fourBall" className="mt-4">
          {renderFrequencyTable(
            data.fourBallFrequencies,
            "Four Ball Number Frequencies"
          )}
        </TabsContent>
      </Tabs>
      {/* Shadcn-styled Pagination */}
      <Pagination currentPage={currentPage} totalPages={totalPages} onPageChange={setCurrentPage} />
    </div>
  );
};

export default AllComparisonPage;
