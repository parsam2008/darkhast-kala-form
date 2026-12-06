import Image from "next/image";
import Logo from "../public/HeaderDaricLogo.png";

const header = () => {
  return (
    <>
      <header className="grid h-[120px] grid-cols-3 items-center bg-[#be0017]">
        <Image className="col-start-2 h-[70px] w-[300px] justify-self-center"
          src={Logo}
          alt="شرکت سیستم های نوین داده پردازی دریک"
        />
      </header>
    </>
  );
};

export default header;
