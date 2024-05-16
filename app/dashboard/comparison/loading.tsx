import { Table, TableBody, TableCaption, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Skeleton } from "@/components/ui/skeleton";
import { Button } from "@/components/ui/button";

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

const Loading = () => {
  return (
    <div className="flex flex-col gap-4">
        <div className="col-span-4 flex justify-between items-center">
          <div>
            <h1 className="font-bold text-3xl">Comparisons</h1>
            <p>0 Predictions</p>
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
          <TableCaption>
            <Skeleton className="h-4 w-48" />
          </TableCaption>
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
            {
              Array.from({ length: 10 }).map(() => <SkeletonRow />)
            }
          </TableBody>
        </Table>
      </div>
    </div>
  );
};

export default Loading;