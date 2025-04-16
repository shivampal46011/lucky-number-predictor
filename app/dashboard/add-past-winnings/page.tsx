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
import { LucideLoader2, LucideTrash2 } from "lucide-react"; // Removed unused icons
import { Fragment, useEffect, useState } from "react";
import { toast } from "sonner";

// 1. Update the data structure interface
interface InputDataItem {
  game: string; // To store the selected game name
  threeBall: string; // Store as string for input flexibility
  fourBall: string; // Store as string for input flexibility
  date: string; // Store date as string (YYYY-MM-DD)
}

// --- Mock Game Data (Replace with your actual game list source if dynamic) ---
const availableGames = [
  { id: "game1", name: "Mega Millions" },
  { id: "game2", name: "Powerball" },
  { id: "game3", name: "Lucky Day Lotto" },
  // Add more games as needed
];
// --- End Mock Game Data ---


const AddPastWinnings = () => {
  const [file, setFile] = useState<null | File | undefined>(null);
  const [tab, setTab] = useState<"upload" | "manual">("upload");
  // 2. Use the updated interface for state
  const [inputData, setInputData] = useState<InputDataItem[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    setFile(null);
    // Initialize with one empty row if switching to manual and it's empty? Optional.
    // Or just clear it like before.
    setInputData([]);
  }, [tab]);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = e.target?.files?.[0];
    if (selectedFile && selectedFile.type === "text/csv") {
      setFile(selectedFile);
    } else if (selectedFile) {
       toast.error("Invalid file type. Please upload a CSV file.");
       setFile(null);
       e.target.value = ''; // Reset file input
    } else {
      setFile(null);
    }
  };


  const handleCancelUpload = () => {
    setFile(null);
     // Optionally reset the file input element if needed
     const fileInput = document.getElementById('dropzone-file') as HTMLInputElement | null;
     if (fileInput) {
       fileInput.value = '';
     }
  };

  const formatFileSize = (size: number | undefined) => {
    if (!size) return "0 Bytes"; // More explicit unit
    if (size < 1024) {
      return `${size} Bytes`;
    } else if (size >= 1024 && size < 1048576) {
      return `${(size / 1024).toFixed(2)} KB`;
    } else {
      return `${(size / (1024 * 1024)).toFixed(2)} MB`;
    }
  };

  // 3. Update the handler function (though its logic remains generic)
  const handleInputDataChange = (
    index: number,
    field: keyof InputDataItem,
    value: string
  ) => {
    const updatedData = [...inputData];
    // Ensure we have an object at the index before trying to update it
    if (!updatedData[index]) {
        updatedData[index] = { game: "", threeBall: "", fourBall: "", date: ""}; // Initialize if somehow missing
    }
    updatedData[index] = { ...updatedData[index], [field]: value };
    setInputData(updatedData);
  };

  // 4. Add Row Handler - uses the new default structure
  const handleAddRow = () => {
    setInputData([
      ...inputData,
      { game: "", threeBall: "", fourBall: "", date: "" }, // Default for new row
    ]);
  };

    // 5. Delete Row Handler
   const handleDeleteRow = (index: number) => {
      setInputData((prev) => prev.filter((_, i) => i !== index));
   };


  const handleFileUpload = async () => {
    // Basic Validation for manual entries
    if (tab === 'manual') {
        for(const item of inputData) {
            if (!item.game || !item.threeBall || !item.fourBall || !item.date) {
                toast.error("Please fill in all fields for each manual entry.");
                return;
            }
            // Add more specific validation if needed (e.g., check if balls are numbers)
            if (isNaN(Number(item.threeBall)) || item.threeBall.length !== 3) {
                 toast.error(`Invalid 'Three Ball' number: ${item.threeBall}. Must be 3 digits.`);
                 return;
            }
             if (isNaN(Number(item.fourBall)) || item.fourBall.length !== 4) {
                 toast.error(`Invalid 'Four Ball' number: ${item.fourBall}. Must be 4 digits.`);
                 return;
            }
        }
    }


    if (!file && inputData.length === 0) {
      toast.error(tab === 'upload' ? "Please upload a CSV file" : "Please add at least one entry manually");
      return;
    }

    const formData = new FormData();
    // Always include the mode (upload or manual) for the backend
    formData.append("mode", tab);

    if (tab === 'upload' && file) {
      formData.append("file", file);
    } else if (tab === 'manual' && inputData.length > 0) {
      // Send manual data as JSON string
      formData.append("manualData", JSON.stringify(inputData));
    } else {
        // This case should ideally be caught by the initial check, but as a fallback:
        toast.error("No data provided.");
        return;
    }


    try {
      setLoading(true);
      // Make sure the API endpoint exists and is configured for POST
      const response = await fetch("/api/past-winnings/upload", { // Example endpoint, adjust as needed
        method: "POST",
        body: formData,
        // 'Content-Type': 'multipart/form-data' is set automatically by browser for FormData
      });

      const result = await response.json(); // Assuming backend sends JSON response

      if (response.ok) {
        toast.success(result.message || "Data uploaded successfully");
        // Reset form on success
        setFile(null);
        setInputData([]);
        // Optionally reset file input visually
         const fileInput = document.getElementById('dropzone-file') as HTMLInputElement | null;
         if (fileInput) fileInput.value = '';
      } else {
        toast.error(result.error || "Failed to upload data");
        // Handle specific errors from backend if available
      }
    } catch (error) {
      console.error("An error occurred during upload:", error);
      toast.error("An unexpected error occurred. Please try again.");
      // Handle network errors or unexpected issues
    } finally {
      setLoading(false);
    }
  };

  // --- Render Logic ---
  return (
    <div className="p-4 md:p-8"> {/* Added responsive padding */}
      {/* Use a max-width container for better layout on larger screens */}
      <div className="max-w-4xl mx-auto flex flex-col gap-4">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
          {/* Consider adding a back button/link here */}
          <h1 className="font-bold text-xl md:text-2xl flex items-center gap-2">
            {/* <img src="/static/icons/arrow-left.svg" alt="" /> Placeholder */}
            Upload Past Winning Numbers
          </h1>
          <div className="flex gap-3 self-end sm:self-center">
            {/* Add a Cancel/Reset Function */}
            <Button variant={"outline"} className="font-bold" onClick={() => {
                setFile(null);
                setInputData([]);
                // Optionally navigate back or reset tab to default
                setTab("upload");
                 const fileInput = document.getElementById('dropzone-file') as HTMLInputElement | null;
                 if (fileInput) fileInput.value = '';
                 toast.info("Form cleared.");
            }}>
              Cancel
            </Button>
            <Button
              className="bg-[#1A7B2D] hover:bg-[#145e23] text-white font-bold flex gap-2 items-center" // Added hover state
              onClick={handleFileUpload}
              disabled={loading || (!file && inputData.length === 0)} // Disable if no data
            >
              {loading && <LucideLoader2 className="animate-spin" size={16} />}
              Save
            </Button>
          </div>
        </div>

        {/* White container card */}
        <div className="bg-white rounded-2xl md:rounded-3xl p-6 sm:p-10 md:p-16 shadow-md"> {/* Added shadow */}
          <RadioGroup
            defaultValue="upload"
            value={tab}
            onValueChange={(value: "upload" | "manual") => setTab(value)}
            className="mb-8" // Add margin bottom
          >
            <div className="flex flex-col sm:flex-row gap-4 sm:gap-12 md:gap-24"> {/* Responsive gaps */}
              <div className="flex items-center space-x-2">
                <RadioGroupItem value="upload" id="upload" />
                <Label htmlFor="upload" className="cursor-pointer">Upload CSV File</Label>
              </div>
              <div className="flex items-center space-x-2">
                <RadioGroupItem value="manual" id="manual" />
                <Label htmlFor="manual" className="cursor-pointer">Add Manually</Label>
              </div>
            </div>
          </RadioGroup>

          {/* Conditional Rendering based on Tab */}
          {tab === "upload" ? (
            <Fragment>
              {!file ? (
                // Dropzone Area
                <div className="flex items-center justify-center w-full py-10 md:py-16">
                  <label
                    htmlFor="dropzone-file"
                    className="flex flex-col items-center justify-center w-full min-h-[200px] h-auto border-2 border-[#1A7B2D] border-dashed rounded-2xl cursor-pointer hover:bg-green-50 transition-colors duration-200 p-6 text-center" // Added hover effect, padding
                  >
                    <div className="flex flex-col gap-3 items-center">
                       <svg className="w-10 h-10 mb-3 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12"></path></svg>
                      <p className="text-lg md:text-xl text-[#29312F] font-semibold">
                        Drag and drop your CSV file here
                      </p>
                      <span className="text-gray-500">or</span>
                      <span className="border border-[#1A7B2D] text-[#1A7B2D] py-2 px-4 rounded-md text-sm font-medium hover:bg-[#1A7B2D] hover:text-white transition-colors">
                        Browse file
                      </span>
                      <span className="mt-2 text-xs text-gray-500">Only .csv files accepted</span>
                    </div>
                    <input
                      id="dropzone-file"
                      type="file"
                      className="hidden"
                      accept=".csv, text/csv" // Be more specific with accept
                      onChange={handleFileChange}
                    />
                  </label>
                </div>
              ) : (
                // File Preview Area
                <div className="border border-gray-300 border-dashed p-4 md:p-6 flex flex-col sm:flex-row items-center justify-between gap-3 my-8 md:my-12 rounded-lg bg-gray-50"> {/* Adjusted styling */}
                  <div className="flex items-center gap-3">
                    {/* Use a generic file icon or CSV specific one */}
                     <svg xmlns="http://www.w3.org/2000/svg" className="h-10 w-10 text-green-600" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                    </svg>
                    <div className="flex flex-col text-sm">
                      <p className="font-medium text-gray-800">{file.name}</p>
                      <p className="text-gray-500">{formatFileSize(file.size)}</p>
                    </div>
                  </div>
                  <button
                    className="p-2 text-red-500 hover:text-red-700 hover:bg-red-100 rounded-full transition-colors" // Improved button styling
                    onClick={handleCancelUpload}
                    aria-label="Remove file"
                  >
                    <LucideTrash2 size={20} />
                  </button>
                </div>
              )}
              {/* Instructions for CSV format */}
                <div className="mt-4 p-4 bg-blue-50 border border-blue-200 rounded-lg text-sm text-blue-800">
                    <p className="font-semibold mb-1">CSV File Format Instructions:</p>
                    <p>Please ensure your CSV file has the following columns in this order:</p>
                    <ul className="list-disc list-inside ml-4">
                        <li><code>game</code> (e.g., Powerball, Mega Millions)</li>
                        <li><code>three_ball</code> (3-digit number)</li>
                        <li><code>four_ball</code> (4-digit number)</li>
                        <li><code>date</code> (Format: YYYY-MM-DD)</li>
                    </ul>
                     <p className="mt-2">The first row should contain the headers (game, three_ball, four_ball, date).</p>
                </div>
            </Fragment>
          ) : (
            // Manual Input Area
            // 6. Update the grid layout and headers
            <div className="space-y-4 py-8 md:py-12"> {/* Use space-y for vertical spacing */}
              {/* Header Row - visible on medium screens and up */}
               <div className="hidden md:grid grid-cols-[1.5fr_1fr_1fr_1fr_auto] gap-x-3 gap-y-2 pb-2 border-b border-gray-200 text-sm font-medium text-gray-600 px-2">
                <span>Game</span>
                <span>Three Ball (XXX)</span>
                <span>Four Ball (XXXX)</span>
                <span>Date</span>
                <span className="sr-only">Actions</span> {/* Screen reader only label */}
              </div>

              {inputData.length === 0 && (
                 <p className="text-center text-gray-500 py-4">No entries added yet. Click &quot;+ Add Entry&quot; to start.</p>
              )}

              {/* Data Input Rows */}
              {inputData.map((data, index) => (
                <div
                  key={index}
                  className="grid grid-cols-1 md:grid-cols-[1.5fr_1fr_1fr_1fr_auto] gap-x-3 gap-y-3 items-center border-b border-gray-100 py-3 px-2 hover:bg-gray-50 rounded" // Row styling
                >
                   {/* Game Select */}
                   <div className="col-span-1">
                     <Label htmlFor={`game-${index}`} className="md:hidden text-xs font-medium text-gray-500 mb-1">Game</Label>
                    <Select
                      value={data.game} // Use value prop for controlled component
                      onValueChange={(value) => {
                        handleInputDataChange(index, "game", value);
                      }}
                    >
                      <SelectTrigger id={`game-${index}`}>
                        {/* Show placeholder if no value */}
                        <SelectValue placeholder="Select Game..." />
                      </SelectTrigger>
                      <SelectContent>
                        {availableGames.map((game) => (
                          <SelectItem key={game.id} value={game.name}> {/* Use a unique key and descriptive value */}
                            {game.name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    </div>

                  {/* Three Ball Input */}
                   <div className="col-span-1">
                     <Label htmlFor={`threeBall-${index}`} className="md:hidden text-xs font-medium text-gray-500 mb-1">Three Ball (XXX)</Label>
                    <Input
                      id={`threeBall-${index}`}
                      placeholder="e.g., 123"
                      value={data.threeBall}
                      onChange={(e) => handleInputDataChange(index, "threeBall", e.target.value)}
                      maxLength={3} // Enforce length
                      // Consider type="tel" for number keypad on mobile, or pattern="[0-9]{3}"
                    />
                   </div>

                  {/* Four Ball Input */}
                  <div className="col-span-1">
                   <Label htmlFor={`fourBall-${index}`} className="md:hidden text-xs font-medium text-gray-500 mb-1">Four Ball (XXXX)</Label>
                    <Input
                      id={`fourBall-${index}`}
                      placeholder="e.g., 4567"
                      value={data.fourBall}
                      onChange={(e) => handleInputDataChange(index, "fourBall", e.target.value)}
                      maxLength={4} // Enforce length
                     // Consider type="tel" or pattern="[0-9]{4}"
                    />
                   </div>

                  {/* Date Input */}
                  <div className="col-span-1">
                   <Label htmlFor={`date-${index}`} className="md:hidden text-xs font-medium text-gray-500 mb-1">Date</Label>
                    <Input
                      id={`date-${index}`}
                      type="date" // Use date type for better UX
                      value={data.date}
                      onChange={(e) => handleInputDataChange(index, "date", e.target.value)}
                      // You might want to set max={new Date().toISOString().split('T')[0]} to prevent future dates
                    />
                   </div>

                  {/* Delete Button */}
                   <div className="col-span-1 md:col-span-1 flex justify-end items-center">
                       <Button
                            variant="ghost" // Use ghost for less visual clutter
                            size="icon"
                            className="text-red-500 hover:bg-red-100 hover:text-red-700"
                            onClick={() => handleDeleteRow(index)}
                            aria-label={`Delete row ${index + 1}`}
                        >
                            <LucideTrash2 size={18} />
                        </Button>
                   </div>
                </div>
              ))}

              {/* Add More Button */}
              <div className="mt-4 flex justify-start">
                <Button
                    variant="link" // Use link variant for subtle add button
                    className="font-bold text-[#1A7B2D] hover:text-[#145e23] px-0" // Custom styling
                    onClick={handleAddRow}
                 >
                    + Add Entry
                </Button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default AddPastWinnings;