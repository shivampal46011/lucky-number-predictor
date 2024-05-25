import { Button } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableCaption,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Prediction } from "@prisma/client";
import Link from "next/link";

type Props = {
  data: Prediction[];
};

const Last5PredictionsTable = ({ data }: Props) => {
  return (
    <div className="flex flex-col bg-white p-8 rounded-2xl gap-8">
      <div className="flex justify-between">
        <div>
          <p className="font-bold text-2xl">Last 5 Predictions</p>
          <p>See latest 10 predictions</p>
        </div>
        <div>
         <Link href={'/dashboard/all-predictions'}> <Button variant={"outline"}>View All</Button></Link>
        </div>
      </div>
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead className="w-[100px]">Type</TableHead>
            <TableHead className="w-[200px]">Detail</TableHead>
            <TableHead>Predictions</TableHead>
            <TableHead>Score</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {data?.map((item) => (
            <TableRow key={item.id}>
              <TableCell className="font-medium">
              <span
                    className={`rounded-full ${
                      item.type === "NAME"
                        ? "bg-[#5C6DFF]"
                        : item.type === "DOB"
                        ? "bg-[#18BAFF]"
                        : "bg-[#FF6249]"
                    } text-white font-bold py-1 px-3`}
                  >
                    {item.type}
                  </span>
              </TableCell>
              <TableCell className="font-bold text-md text-nowrap">
                {item.detail}
              </TableCell>
              <TableCell>{item.prediction}</TableCell>
              <TableCell>
                <span className="bg-[#72D986] font-bold text-nowrap px-3 py-1 rounded-full text-lg">
                  {item.score}
                </span>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
};

export default Last5PredictionsTable;
