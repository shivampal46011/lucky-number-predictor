import { Button } from "@/components/ui/button"
import { Skeleton } from "@/components/ui/skeleton"

const Home = () => {

  return (
    <div className="flex flex-col gap-4 p-8">
      <div className="col-span-4 flex justify-between items-center">
        <div>
          <h1 className="font-bold text-3xl">Comparisons</h1>
          <p> Predictions</p>
        </div>

        <div className="flex items-center gap-3">
          <label
            htmlFor=""
            className="flex items-center px-2 border h-10 rounded-md"
          >
            <img src="/static/icons/search.svg" alt="" />{" "}
            <input
              placeholder="Search"
              className=" bg-transparent px-2 border-0 active:border-0 focus:border-0 focus:outline-none"
            />
          </label>
          <Button variant={'outline'} className="font-bold">
            Add Past Winning Number
          </Button>
        </div>
      </div>
      <div className="flex flex-col  p-8 rounded-2xl">
      </div>
    </div>
  )
}

export default Home