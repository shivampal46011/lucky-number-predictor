import { ReactNode } from "react";
import Sidebar from "../components/sidebar";
import { ScrollArea, ScrollBar } from "@/components/ui/scroll-area";

const DashboardLayout = ({ children }: { children: ReactNode }) => {
  return (
    <div className="grid grid-cols-12">
      <div className="col-span-2">
        <Sidebar />
      </div>
      <div className="col-span-10 p-12">
        <ScrollArea className="max-h-[80vh]"><ScrollBar orientation="vertical"/>{children}</ScrollArea></div>
    </div>
  );
};

export default DashboardLayout;
