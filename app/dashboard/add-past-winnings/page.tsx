"use client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Fragment, useState } from "react";

const AddPastWinnings = () => {
  const [file, setFile] = useState<null | File | undefined>(null);
  const [tab, setTab] = useState<"upload" | "manual">("upload");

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

  return (
    <div className="p-8">
      <div className="w-1/2 mx-auto flex flex-col gap-4">
        <div className="flex justify-between items-center">
          <h1 className="font-bold text-2xl flex items-center gap-2">
            <img src="/static/icons/arrow-left.svg" alt="" />
            Upload Past winning Numbers
          </h1>
          <div className="flex gap-3">
            <Button variant={"outline"} className="font-bold">
              Cancel
            </Button>
            <Button className="bg-[#1A7B2D] text-white font-bold">Save</Button>
          </div>
        </div>
        <div className="bg-white rounded-3xl p-16">
          <RadioGroup
            defaultValue="upload"
            value={tab}
            onValueChange={(value: 'upload' | 'manual') => setTab(value)}
          >
            <div className="flex gap-24">
              <div className="flex items-center space-x-2">
                <RadioGroupItem value="upload" id="upload" />
                <Label htmlFor="upload">Upload</Label>
              </div>
              <div className="flex items-center space-x-2">
                <RadioGroupItem value="add-manually" id="add-manually" />
                <Label htmlFor="add-manually">Add Manually</Label>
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
                      <Button variant={"outline"} className="font-bold">
                        Browse file
                      </Button>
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
            <div className="grid grid-cols-2 gap-2 py-16">
              <span className="col-span-1">Winning Number</span>
              <span className="col-span-1">Date & Time</span>
              <Input className="col-span-1" placeholder="Enter Number"/>
              <Input className="col-span-1" type="datetime-local" />
              <div className="col-span-2 flex justify-start font-bold text-[#1A7B2D]">+ Add more</div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default AddPastWinnings;
