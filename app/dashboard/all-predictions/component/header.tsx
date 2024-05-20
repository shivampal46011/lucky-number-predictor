"use client";
import { useRouter, useSearchParams } from "next/navigation";
import { ReactNode, useCallback, useEffect, useRef, useState } from "react";
import { debounce } from "lodash";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

const AllPredictionPageHeader = () => {
  const router = useRouter();
  const baseurl = typeof window !== "undefined" ? window.location.origin : process.env.BASE_URL;
  const searchParams = new URL(baseurl).searchParams;
  const nextSearchParams = useSearchParams();

  const [searchTerm, setSearchTerm] = useState(nextSearchParams.get("search") || "");

  const handleSearch = useCallback(
    (value: string) => {
      searchParams.set("search", value);
      router.replace(`?${searchParams.toString()}`);
    },
    [router, searchParams]
  );

  const debouncedHandleSearch = useRef(debounce(handleSearch, 600)).current;

  const handleInputChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const newSearchTerm = e.target.value;
      setSearchTerm(newSearchTerm);
      debouncedHandleSearch(newSearchTerm);
    },
    [debouncedHandleSearch]
  );

  const handleFilterChange = useCallback(
    (value: "NAME" | "DOB" | "DREAM" | "ALL") => {
      searchParams.set("type", value);
      router.replace(`?${searchParams.toString()}`);
    },
    [router, searchParams]
  );

  return (
    <div className="col-span-4 flex justify-between items-center">
      <div>
        <h1 className="font-bold text-3xl">All Predictions</h1>
        {/* <p>{nextSearchParams.get('total-search-results') || 0} Predictions</p> */}
      </div>
      <div className="flex items-center gap-3">
        <span>Filter by Type</span>
        <Select value={nextSearchParams.get("type") || "ALL"} onValueChange={handleFilterChange}>
          <SelectTrigger className="w-[180px]">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="ALL">All</SelectItem>
            <SelectItem value="NAME">Name</SelectItem>
            <SelectItem value="DOB">Dob</SelectItem>
            <SelectItem value="DREAM">Dream</SelectItem>
          </SelectContent>
        </Select>
        <label htmlFor="search-input" className="flex items-center px-2 border h-10 rounded-md">
          <img src="/static/icons/search.svg" alt="" />{" "}
          <input
            id="search-input"
            placeholder="Search"
            className="bg-transparent px-2 border-0 active:border-0 focus:border-0 focus:outline-none"
            value={searchTerm}
            onChange={handleInputChange}
          />
        </label>
      </div>
    </div>
  );
};

export default AllPredictionPageHeader;