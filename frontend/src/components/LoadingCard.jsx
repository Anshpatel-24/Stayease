const LoadingCard = () => {
  return (
    <div className="bg-gray-50 hover:bg-sky-100 hover:text-blue-600 sm:p-4 p-2 rounded-lg shadow-md hover:shadow-xl hover:scale-105 transition duration-300 animate-pulse">
      <div className="w-full sm:h-48 h-28 object-fill rounded-lg sm:mb-4 mb-2 bg-blue-50 border-2 border-gray-300 items-center justify-center flex">
        <img
          src="/F_image.png"
          className="size-20 sm:size-40 opacity-25"
        />
      </div>

      <div className="flex-1 space-y-6 py-1">
        <div className="h-2 rounded bg-gray-200"></div>
        <div className="h-2 rounded bg-gray-200"></div>
        <div className="space-y-3">
          <div className="grid grid-cols-3 gap-4">
            <div className="col-span-2 h-2 rounded bg-gray-200"></div>
            <div className="col-span-1 h-2 rounded bg-gray-200"></div>
          </div>
        </div>
      </div>

      <button className="w-full h-6.5 sm:h-10 bg-gray-200 text-white sm:py-2 py-1 px-4 rounded transition duration-300 sm:text-base text-sm mt-6" />
    </div>
  );
};

export default LoadingCard;
