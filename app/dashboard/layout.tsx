import { ReactNode } from "react";
import Sidebar from "../components/sidebar";
import withAuth from "@/hoc/withAuth";

const DashboardLayout = ({ children }: { children: ReactNode }) => {
  return (
    <div className="grid grid-cols-12">
      <div className="col-span-2">
        <Sidebar />
      </div>
      <div className="col-span-10 p-12 overflow-y-auto max-h-screen">
        {children}</div>
    </div>
  );
};

export default DashboardLayout;
