import { Loader2 } from "lucide-react";
import LoadingCard from "./LoadingCard";

const Loading = ({ text }) => {
  return (
    <>
      <div
        className={`flex items-center w-full justify-center gap-2 ${text.includes("Home") ? "mt-5" : "mt-12"} mb-5 sm:mb-2 text-sky-500`}
      >
        <img
          src="/F_image.png"
          className="size-5 sm:size-7 opacity-80 animate-spin mr-1 sm:mr-1.5"
        />
        {/* <div className="relative">
          <Loader2 className="size-5 sm:size-9 animate-spin" />

          <img
            src="/F_image.png"
            className="absolute left-2.5 top-2.5 size-4 opacity-70"
          />
        </div> */}
        <span className="text-md sm:text-xl font-medium">{text}</span>
      </div>

      {text.includes("Home") && (
        <div className="grid grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 sm:gap-4 gap-3 sm:mt-8 mt-4">
          {[...Array(6)].map((_, idx) => (
            <LoadingCard key={idx} />
          ))}
        </div>
      )}
    </>
  );
};

export default Loading;
