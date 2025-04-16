import Image from "next/image"

export default function HomeGameCard({ image }: { image: string }) { 

    return (
        <div className="aspect-video">
            <Image src={image} alt="game" className="rounded-3xl overflow-hidden" width={222} height={307} />
        </div>
    )
 }