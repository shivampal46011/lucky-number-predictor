import SearchWithDebounce from "@/app/components/search";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { ReactNode } from "react";

const ComparisonLayout = ({ children }: { children: ReactNode }) => {
  return (
    <div className="flex flex-col gap-4">
      <div className="col-span-4 flex justify-between items-center">
        <div>
          <h1 className="font-bold text-3xl">Comparisons</h1>
          {/* <p>0 Predictions</p> */}
        </div>

        <div className="flex items-center gap-3">
          <SearchWithDebounce />
          <Link href={'/dashboard/add-past-winnings'}>
            <Button variant={"outline"} className="font-bold">
              Add Past Winning Number
            </Button>
          </Link>
        </div>
      </div>
      {children}
    </div>
  );
};

export default ComparisonLayout;
