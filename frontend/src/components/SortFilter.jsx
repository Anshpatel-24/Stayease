import { useState } from "react";
import { TbFilterSearch } from "react-icons/tb";
import { BsCurrencyRupee } from "react-icons/bs";
import { FaStar } from "react-icons/fa";
import axios from "axios";

const SortFilter = ({ setHomes, setLoading, district, sort, setSort }) => {
  const [showFilter, setShowFilter] = useState(false);
  // const [sort, setSort] = useState("");
  // console.log("Before Sort : ", sort);

  const handleSort = async (field, value) => {
    // console.log(" Before : ", sort[field] === value);

    if (sort[field] === value) {
      sort[field] = undefined;
    } else {
      sort[field] = value;
    }

    // console.log(" after : ", sort[field] === value);
    // console.log("After Adding", sort);

    // console.log(sort)

    setShowFilter(false);

    try {
      const response = await axios.get(`/api/store/?district=${district}`, {
        withCredentials: true,
        params: {
          sort: JSON.stringify(sort),
        },
      });
      setHomes(response.data.regesteredHomes || []);
    } catch (err) {
      console.error("Error fetching homes:", err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex flex-col relative animate__animated animate__backInRight z-10">
      <TbFilterSearch
        className="bg-blue-400 text-blue-950 text-3xl rounded-md m-1 p-2 w-10 sm:w-12 h-full cursor-pointer"
        onClick={() => {
          // setSort("");
          setShowFilter(!showFilter);
        }}
      />

      <div>
        {showFilter && (
          <>
            <ul
              className={`absolute z-10 md:-right-18.75 right-0 sm:w-52 w-40 bg-blue-200 mt-1 rounded-md shadow-md`}
            >
              <div className="absolute -top-1.5 md:left-1/2 sm:right-4 right-3 -translate-x-1/2 w-3 h-3 bg-blue-200 border-t border-l border-blue-500 rotate-45"></div>
              {/* arrow */}

              <li
                className={`sm:px-3 sm:py-2 p-2 sm:text-base text-xs font-bold sm:font-medium cursor-pointer border border-b-0 rounded-md rounded-b-none border-blue-500 flex gap-1 items-center text-blue-600`}
                onClick={() => handleSort("price", 1)}
              >
                {sort.price === 1 ? (
                  <BsCurrencyRupee className="text-blue-700" />
                ) : (
                  <span className="sm:w-4 w-3"></span>
                )}
                Price (Low to High)
              </li>
              <li
                className={`sm:px-3 sm:py-2 p-2 sm:text-base text-xs font-bold sm:font-medium cursor-pointer border border-t-0 border-blue-500 flex gap-1 items-center text-blue-600`}
                onClick={() => handleSort("price", -1)}
              >
                {sort.price === -1 ? (
                  <BsCurrencyRupee className="text-blue-700" />
                ) : (
                  <span className="sm:w-4 w-3"></span>
                )}
                Price (High to Low)
              </li>

              <li
                className={`sm:px-3 sm:py-2 p-2 sm:text-base text-xs font-bold sm:font-medium cursor-pointer border border-b-0 border-blue-500 flex gap-1 items-center text-blue-600`}
                onClick={() => handleSort("rating", -1)}
              >
                {sort.rating === -1 ? (
                  <FaStar className="text-blue-700 sm:text-sm sm:mr-0.5" />
                ) : (
                  <span className="sm:w-4 w-3"></span>
                )}
                Rating (High to Low)
              </li>

              <li
                className={`sm:px-3 sm:py-2 p-2 sm:text-base text-xs font-bold sm:font-medium cursor-pointer border border-t-0 rounded-md rounded-t-none border-blue-500 flex gap-1 items-center text-blue-600`}
                onClick={() => handleSort("rating", 1)}
              >
                {sort.rating === 1 ? (
                  <FaStar className="text-blue-700 sm:text-sm sm:mr-0.5" />
                ) : (
                  <span className="sm:w-4 w-3"></span>
                )}
                Rating (Low to High)
              </li>
            </ul>
          </>
        )}
      </div>
    </div>
  );
};

export default SortFilter;
