export default function ProgressBar() {
    const progress = 65; // Hardcoded for now
  
    return (
      <div className="bg-white shadow-md p-4 rounded-xl">
        <h2 className="text-lg font-bold mb-2">Financial Progress</h2>
        <div className="w-full bg-gray-200 rounded-full h-4">
          <div
            className="bg-green-500 h-4 rounded-full"
            style={{ width: `${progress}%` }}
          ></div>
        </div>
        <p className="text-sm mt-2">{progress}% completed</p>
      </div>
    );
  }
  