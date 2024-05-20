import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";

const Loading = () => {
  return (
    <div className="flex flex-col gap-4">
            <div className="col-span-4 flex justify-between items-center">
        <div className="flex items-center gap-4">
          <h1 className="font-bold text-3xl">Account</h1>
          <Button
            variant={"outline"}
            className="font-bold"
          >
            Logout
          </Button>
        </div>

        <div className="flex items-center gap-3">
          <Button
            className="font-bold bg-[#1A7B2D] text-white disabled:bg-[#1A7B2D]/70 flex items-center gap-2"
            type="submit"
            form="account-form"
          >
            Update
          </Button>
        </div>
      </div>{" "}
      <div className="col-span-4 flex justify-between items-center">
        <div className="flex items-center gap-4">
          <Skeleton className="h-8 w-32" />
          <Skeleton className="h-8 w-24" />
        </div>

        <div className="flex items-center gap-3">
          <Skeleton className="h-10 w-24" />
        </div>
      </div>
      <div className="rounded-2xl bg-white w-full p-8">
        <div className="w-1/3 flex flex-col gap-4">
          <Skeleton className="h-10" />
          <Skeleton className="h-10" />
          <Skeleton className="h-10" />
          <Skeleton className="h-6 w-32" />
          <Skeleton className="h-10" />
          <Skeleton className="h-10" />
          <Skeleton className="h-10" />
        </div>
      </div>
    </div>
  );
};

export default Loading;