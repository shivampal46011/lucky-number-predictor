import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Table,
  TableBody,
  TableCaption,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import Link from "next/link";

const SkeletonDashboardCard = () => (
  <div className="bg-gray-200 p-8 rounded-xl flex flex-col justify-between h-full animate-pulse min-h-[224px]" />
);

const SkeletonRow = () => (
  <TableRow>
    <TableCell>
      <Skeleton className="h-4 w-20" />
    </TableCell>
    <TableCell>
      <Skeleton className="h-4 w-16" />
    </TableCell>
    <TableCell>
      <Skeleton className="h-4 w-16" />
    </TableCell>
    <TableCell>
      <Skeleton className="h-4 w-16" />
    </TableCell>
  </TableRow>
);

const SkeletonTable = () => (
  <div className="flex flex-col bg-white p-8 rounded-2xl gap-8">
    <div className="flex justify-between">
      <div>
        <p className="font-bold text-2xl">Last 5 Predictions</p>
        <p>See latest 10 predictions</p>
      </div>
      <div>
        <Button variant={"outline"} className="font-bold">
          Edit Prompt
        </Button>
        <Button variant={"outline"}>View All</Button>
      </div>
    </div>
    <Table>
      <TableHeader className="[&_tr]:border-t-0">
        <TableRow>
          <TableHead>
            <Skeleton className="h-4 w-16" />
          </TableHead>
          <TableHead className="w-[150px]">
            <Skeleton className="h-4 w-24" />
          </TableHead>
          <TableHead className="w-[150px]">
            <Skeleton className="h-4 w-24" />
          </TableHead>
          <TableHead className="w-[150px]">
            <Skeleton className="h-4 w-16" />
          </TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {Array.from({ length: 5 }).map(() => (
          <SkeletonRow key={`skeleton-row-${Math.random()}`} />
        ))}
      </TableBody>
    </Table>
  </div>
);

const LoadingSkeleton = () => {
  return (
    <div className="grid grid-cols-4 gap-8">
      <div className="col-span-4 flex justify-between items-center">
        <h1 className="font-bold text-3xl">Dashboard</h1>
        <Link href={"/dashboard/add-past-winnings"}>
          <Button variant={"outline"} className="font-bold">
            Add Past Winning Numbers
          </Button>
        </Link>
      </div>
      <div className="col-span-1">
        <SkeletonDashboardCard />
      </div>
      <div className="col-span-1">
        <SkeletonDashboardCard />
      </div>
      <div className="col-span-1">
        <SkeletonDashboardCard />
      </div>
      <div className="col-span-1">
        <SkeletonDashboardCard />
      </div>
      <div className="col-span-4">
        <SkeletonTable />
      </div>
    </div>
  );
};

export default LoadingSkeleton;
