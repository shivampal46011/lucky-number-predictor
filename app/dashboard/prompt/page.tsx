import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"

const PromptPage = () => {

    return (
        <div className="w-full flex flex-col">
            <Label htmlFor="prompt-page-input">
                <Input id="prompt-page-input" className="" placeholder="Type you're prompt here" />
            </Label>
        </div>
    )
}

export default PromptPage