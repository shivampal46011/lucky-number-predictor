'use client'
import {
  Pagination,
  PaginationContent,
  PaginationEllipsis,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from "@/components/ui/pagination";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";

const PaginationComponent = ({ totalPages }: { totalPages: number }) => {
  const [disableButton, setDisableButton] = useState<
    "" | "next" | "previous" | "elipse"
  >("");
  const [pageIndexes, setPagesIndexes] = useState<number[] | []>([]);
  const [disabeElipse, setDisableElipse] = useState<boolean>(false);

  const router = useRouter();
  const nextSearchParam = useSearchParams();

  const searchParams = new URL(
    typeof window !== "undefined" ? window.location.href : ""
  ).searchParams;
  const setSearchParams = (searchparam: URLSearchParams) => {
    router.replace(`?${searchparam.toString()}`);
  };

  const handlePreviousButton = () => {
    const page = Number(searchParams.get("page"));
    searchParams.set("page", (page - 1).toString());
    setSearchParams(searchParams);
  };

  const handleNextButton = () => {
    const page = Number(searchParams.get("page"));
    searchParams.set("page", (page + 1).toString());
    setSearchParams(searchParams);
  };

  const handleJumpOnIndex = (page: Number) => {
    searchParams.set("page", page.toString());
    setSearchParams(searchParams);
  };

  const handleElipseButton = () => {
    const page = Number(searchParams.get("page"));
    console.log(page);
    searchParams.set("page", (Math.ceil(page / 10) * 10 + 1).toString());
    setSearchParams(searchParams);
  };

  const isActiveIndex = (index: number) => {
    const page = Number(searchParams.get("page"));
    return page === index;
  };

  // Generate array filled with page indexes
  useEffect(() => {
    const page = Number(nextSearchParam.get("page"));

    setDisableButton("");
    setDisableElipse(false);

    if (page <= 1) {
      setDisableButton("previous");
    }

    if (page >= totalPages) {
      console.log(
        "bada hai ya equal hai total page apne page se ->",
        page >= totalPages
      );
      setDisableButton("next");
    }

    const pageIndexArray = Array.from({ length: totalPages }, (_, i) => i + 1);

    const totalSlotPageIndexShouldVisible = Math.ceil(totalPages / 10);
    const pageShouldBeOnSlot = Math.ceil(page / 10);

    console.log(totalSlotPageIndexShouldVisible, pageShouldBeOnSlot);

    if (totalSlotPageIndexShouldVisible === pageShouldBeOnSlot) {
      setDisableElipse(true);
    }

    const spliceIndexStart = page - 1 <= 0 ? 0 : (pageShouldBeOnSlot - 1) * 10;
    const spliceIndexEnd =
      totalSlotPageIndexShouldVisible - pageShouldBeOnSlot === 0
        ? totalPages
        : pageShouldBeOnSlot * 10;
    console.log("spliced maal", spliceIndexStart, spliceIndexEnd);

    const pageInSlotOfVisibleIndexes = pageIndexArray.slice(
      spliceIndexStart,
      spliceIndexEnd
    );

    setPagesIndexes(pageInSlotOfVisibleIndexes);
  }, [nextSearchParam, totalPages]);

  return (
    <Pagination>
      <PaginationContent>
        {disableButton !== "previous" && (
          <PaginationItem
            onClick={() => handlePreviousButton()}
            className="cursor-pointer"
          >
            <PaginationPrevious />
          </PaginationItem>
        )}
        {pageIndexes.map((value) => (
          <PaginationItem className="cursor-pointer">
            <PaginationLink
              isActive={isActiveIndex(value)}
              onClick={() => handleJumpOnIndex(value)}
            >
              {value}
            </PaginationLink>
          </PaginationItem>
        ))}

        {!disabeElipse && (
          <PaginationItem onClick={() => handleElipseButton()}>
            <PaginationEllipsis />
          </PaginationItem>
        )}

        {disableButton !== "next" && (
          <PaginationItem
            onClick={() => handleNextButton()}
            className="cursor-pointer"
          >
            <PaginationNext />
          </PaginationItem>
        )}
      </PaginationContent>
    </Pagination>
  );
};
export default PaginationComponent;
