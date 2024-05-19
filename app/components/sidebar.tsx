'use client'
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { Poppins } from "next/font/google";
import { usePathname } from "next/navigation";
import { tabs } from "../constants/tabs";

const Sidebar = () => {

    const pathname = usePathname()

  return (
    <div className="flex flex-col container min-h-screen bg-[#1D2820] gap-12">
      <div className="py-8">
        <img src="/static/logo.svg" alt="" className="mx-auto " />
      </div>
      <div className="flex flex-col gap-3">
        {tabs.map((item) => (
          <Link href={`${item.path}?page=1&items=5`} key={item.name}>
            <Button className={`flex justify-start gap-2 w-full`} variant={pathname === item.path ? 'secondary' : 'default'}>
                <img src={item.icon} alt="" /> {item.name}
            </Button>
          </Link>
        ))}
      </div>
    </div>
  );
};

export default Sidebar;
