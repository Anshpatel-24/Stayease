const ErrorDisplay = ({ errors }) => {
  if (!errors || errors.length === 0) return null;

  return (
    <div
      className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded relative mb-5"
      role="alert"
    >
      <strong className="font-bold">Error!</strong>
      <ul className="list-disc pl-4 space-y-1 mt-2 sm:text-base text-sm">
        {errors.map((error, index) => (
          <li key={index}>{error}</li>
        ))}
      </ul>
    </div>
  );
};

export default ErrorDisplay;
