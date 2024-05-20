'use client'
import { Button } from "@/components/ui/button";
import { useCallback, useRef, useState } from "react";
import { debounce } from "lodash";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import SearchWithDebounce from "@/app/components/search";

const PastWinningNumbersHeader = () => {

    return (
        <div className="col-span-4 flex justify-between items-center">
        <div>
          <h1 className="font-bold text-3xl">Past Winning Numbers</h1>
          {/* <p>1304 Predictions</p> */}
        </div>
        <div className="flex items-center gap-3">

            <SearchWithDebounce/>
          <Link href={'/dashboard/add-past-winnings'}>
          <Button variant={"outline"} className="font-bold">
            Add Past Winning Number
          </Button>
          </Link>
        </div>
      </div>
    )
}

export default PastWinningNumbersHeader