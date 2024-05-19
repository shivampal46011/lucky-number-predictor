import { ReactNode } from "react";
import PastWinningNumbersHeader from "./component/header";

const Layout = ({ children }: { children: ReactNode }) => {
  return (
    <div className="flex flex-col gap-4">
      <PastWinningNumbersHeader />
      {children}
    </div>
  );
};

export default Layout;
