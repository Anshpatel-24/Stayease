import { useState, useEffect } from "react";
import { FaCircleArrowUp } from "react-icons/fa6";

const ScrollToTopButton = () => {
  const [isVisible, setIsVisible] = useState(false);

  // Show button when page is scrolled down
  const toggleVisibility = () => {
    if (window.scrollY > 300) {
      setIsVisible(true);
    } else {
      setIsVisible(false);
    }
  };

  useEffect(() => {
    window.addEventListener("scroll", toggleVisibility);
    return () => window.removeEventListener("scroll", toggleVisibility);
  }, []);

  return (
    <>
      {isVisible && (
        <a href="#">
          <FaCircleArrowUp className="fixed bottom-3 sm:bottom-4 right-3 sm:right-4 text-3xl animate-bounce text-blue-400 cursor-pointer hover:ring-2 p-px rounded-full shadow-md shadow-blue-600 bg-white" />
        </a>
      )}
    </>
  );
};

export default ScrollToTopButton;
