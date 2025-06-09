import Image from "next/image";

const Wheel = () => {
  return (
    <div>
      <Image
        src={"/static/games/lucky-wheel/wheel.png"}
        alt=""
        width={400}
        height={400}
      />
    </div>
  );
};

export default Wheel;
  