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

  console.log(data);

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
            <TableHead className="w-[150px]">Game</TableHead>
            <TableHead className="w-[200px]">Detail</TableHead>
            <TableHead>Predictions</TableHead>
            <TableHead>Frequency</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {data?.map((item) => (
            <TableRow key={item.id}>
              <TableCell className="font-medium">
                {item.game?.replace("_", " ")}
              </TableCell>
              <TableCell className="font-bold text-md text-nowrap">
                {item.ball}
              </TableCell>
              <TableCell>{item.number}</TableCell>
              <TableCell>
                <span className="bg-[#72D986] font-bold text-nowrap px-3 py-1 rounded-full text-lg">
                  {item.frequency ?? 0}X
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
