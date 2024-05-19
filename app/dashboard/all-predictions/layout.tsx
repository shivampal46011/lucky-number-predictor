import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useRouter } from "next/navigation";
import { ReactNode, useCallback, useEffect, useRef, useState,  } from "react";
import { throttle } from "lodash";
import AllPredictionPageHeader from "./component/header";

const debounceTimeout = 500; // 500ms debounce time

const AllPredictionLayout = ({ children }: { children: ReactNode }) => {


  return (
    <div className="flex flex-col gap-4">
      <AllPredictionPageHeader/>
      {children}
    </div>
  );
};

export default AllPredictionLayout;
