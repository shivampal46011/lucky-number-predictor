import Image from "next/image";
import HomeGameCard from "./components/homeGameCard";
import Link from "next/link";

const pageInfo: {
  title: string;
  banners: {
    title: string;
    image: string;
    path: string
  }[];
}[] = [
  {
    title: "Promotions",
    banners: [
      {
        title: "Lucky Number",
        image: "/static/games/lucky-number.png",
        path: "/games/lucky-number"
      },
      {
        title: "Lucky Wheel",
        image: "/static/games/lucky-number.png",
        path: "/games/lucky-wheel"
      },
      {
        title: "Lucky Ball",
        image: "/static/games/lucky-number.png",
        path: "/games/lucky-ball"
      },
      {
        title: "Lucky Prophet",
        image: "/static/games/lucky-number.png",
        path: "/games/lucky-prophet"
      },
      {
        title: "Tarot",
        image: "/static/games/lucky-number.png",
        path: "/games/tarot"
      }
    ],
  },
];

const Page = () => {
  return (
    <div className="bg-teal min-h-screen w-full p-12 flex flex-col">
      {/* Header */}
      <header className="flex justify-center">
        <Image src="/static/header.png" alt="" width={269} height={55} />
      </header>
      <div className="flex flex-col gap-2">
        {pageInfo.map((page, index) => (
          <div key={`jhk4jg5kjhl${index}`} className="flex flex-col gap-2">
            <h1 className="text-2xl font-bold">{page.title}</h1>
            <div className="flex gap-2">
              {page.banners.map((banner, index) => (
                <Link key={`kjh4kij5hkjih4${index}`} href={banner.path} className="flex flex-col gap-2">
                  <HomeGameCard image={banner.image} />
                  <p className="text-xl font-bold">{banner.title}</p>
                </Link>
              ))}
            </div>  
          </div>
        ))}
      </div>
    </div>
  );
};

export default Page;
