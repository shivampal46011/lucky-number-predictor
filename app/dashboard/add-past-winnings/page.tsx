"use client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { LucideDelete, LucideLoader2, LucideTrash, LucideTrash2 } from "lucide-react";
import { Fragment, useEffect, useState } from "react";
import { toast } from "sonner";

interface InputDataItem {
  number: string;
  date: string;
  "win/loss": string;
}

const AddPastWinnings = () => {
  const [file, setFile] = useState<null | File | undefined>(null);
  const [tab, setTab] = useState<"upload" | "manual">("upload");
  const [inputData, setInputData] = useState<InputDataItem[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    setFile(null);
    setInputData([]);
  }, [tab]);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFile(e.target?.files?.[0]);
  };

  const handleCancelUpload = () => {
    setFile(null);
  };

  const formatFileSize = (size: number | undefined) => {
    if (!size) return "0";
    if (size < 1024) {
      return `${size} bytes`;
    } else if (size >= 1024 && size < 1048576) {
      return `${(size / 1024).toFixed(2)} KB`;
    } else {
      return `${(size / (1024 * 1024)).toFixed(2)} MB`;
    }
  };

  const handleInputDataChange = (
    index: number,
    field: keyof InputDataItem,
    value: string
  ) => {
    const updatedData = [...inputData];
    updatedData[index] = { ...updatedData[index], [field]: value };
    setInputData(updatedData);
  };

  const handleFileUpload = async () => {
    if (!file && inputData.length === 0) {
      toast.error("Please upload a file or add input data");
      return;
    }
    const formData = new FormData();
    if (file) {
      formData.append("file", file);
    }
    if (inputData.length > 0) {
      formData.append("inputData", JSON.stringify(inputData));
    }

    try {
      setLoading(true);

      const response = await fetch("/api/csv/upload", {
        method: "POST",
        body: formData,
      });

      if (response.ok) {
        toast.success("Data uploaded successfully");
        // Handle success case
      } else {
        toast.error("Failed to upload data");
        // Handle error case
      }
    } catch (error) {
      console.error("An error occurred:", error);
      // Handle error case
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="p-8">
      <div className="w-3/4 mx-auto flex flex-col gap-4">
        <div className="flex justify-between items-center">
          <h1 className="font-bold text-2xl flex items-center gap-2">
            <img src="/static/icons/arrow-left.svg" alt="" />
            Upload Past winning Numbers
          </h1>
          <div className="flex gap-3">
            <Button variant={"outline"} className="font-bold">
              Cancel
            </Button>
            <Button
              className="bg-[#1A7B2D] text-white font-bold flex gap-2 items-center"
              onClick={handleFileUpload}
              disabled={loading}
            >
              {loading && <LucideLoader2 className="animate-spin " size={16} />}
              Save
            </Button>
          </div>
        </div>
        <div className="bg-white rounded-3xl p-16">
          <RadioGroup
            defaultValue="upload"
            value={tab}
            onValueChange={(value: "upload" | "manual") => setTab(value)}
          >
            <div className="flex gap-24">
              <div className="flex items-center space-x-2">
                <RadioGroupItem value="upload" id="upload" />
                <Label htmlFor="upload">Upload</Label>
              </div>
              <div className="flex items-center space-x-2">
                <RadioGroupItem value="manual" id="manual" />
                <Label htmlFor="manual">Add Manually</Label>
              </div>
            </div>
          </RadioGroup>
          {tab === "upload" ? (
            <Fragment>
              {!file ? (
                <div className="flex items-center justify-center w-full py-16">
                  <label
                    htmlFor="dropzone-file"
                    className="flex flex-col items-center justify-center w-full h-64 border-2 border-dashed rounded-2xl cursor-pointer"
                  >
                    <div className="flex flex-col gap-3 items-center">
                      <p className="text-2xl text-[#29312F]">
                        Drag and drop your file here
                      </p>
                      <span>or</span>
                      <span className="border border-[#1A7B2D] text-[#1A7B2D] py-2 px-4 rounded-md">
                        Browse file
                      </span>
                      <span>only csv file</span>
                    </div>
                    <input
                      id="dropzone-file"
                      type="file"
                      className="hidden"
                      accept=".csv"
                      onChange={handleFileChange}
                    />
                  </label>
                </div>
              ) : (
                <div className="border border-dashed p-8 flex items-center justify-between gap-3 my-16 rounded-2xl">
                  <div className="flex items-center gap-4">
                    <img src="/static/icons/file-upload.svg" alt="" />
                    <div className="flex flex-col">
                      <p>{file.name}</p>
                      <p>{formatFileSize(file.size)}</p>
                    </div>
                  </div>
                  <div>
                    <img
                      className="cursor-pointer"
                      src="/static/icons/trash.svg"
                      alt=""
                      onClick={handleCancelUpload}
                    />
                  </div>
                </div>
              )}
            </Fragment>
          ) : (
            <div className="grid grid-cols-4 place-items-start gap-2 py-16">
              <span className="col-span-1">Winning Number</span>
              <span className="col-span-1">Date & Time</span>
              <span className="col-span-1">Win/Loss</span>
              <span className="col-span-1"></span>
              {inputData.map((data, index) => (
                <Fragment key={index}>
                  <Input
                    className="col-span-1"
                    placeholder="Enter Number"
                    value={data.number}
                    onChange={(e) =>
                      handleInputDataChange(index, "number", e.target.value)
                    }
                  />
                  <Input
                    className="col-span-1"
                    type="datetime-local"
                    value={data.date}
                    onChange={(e) =>
                      handleInputDataChange(index, "date", e.target.value)
                    }
                  />
                  <Select
                    defaultValue="win"
                    onValueChange={(value: "win" | "loss") => {
                      handleInputDataChange(index, "win/loss", value);
                    }}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="win">Win</SelectItem>
                      <SelectItem value="loss">Loss</SelectItem>
                    </SelectContent>
                  </Select>
                  

                  <LucideTrash2
                    size={24}
                    className="my-auto"
                    onClick={() =>
                      setInputData((prev) => {
                        return prev.filter((item, i) => i !== index);
                      })
                    }
                  />
          
                </Fragment>
              ))}
              <div
                className="col-span-3 flex justify-start font-bold text-[#1A7B2D] cursor-pointer"
                onClick={() =>
                  setInputData([
                    ...inputData,
                    { number: "", date: "", "win/loss": "win" },
                  ])
                }
              >
                + Add more
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default AddPastWinnings;
