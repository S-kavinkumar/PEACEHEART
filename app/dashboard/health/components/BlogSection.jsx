export default function BlogSection() {
  const blogs = [
    { 
      title: "The Art of Slowing Down", 
      desc: "Discover why embracing slower rhythms improves focus, reduces stress, and creates lasting wellness.", 
      img: "https://source.unsplash.com/600x300/?nature,calm"
    },
    { 
      title: "Food & Mood Connection", 
      desc: "Learn how nutrition directly influences mental clarity, happiness, and daily balance.", 
      img: "https://source.unsplash.com/600x300/?food,healthy"
    },
    { 
      title: "Sleep – The Hidden Superpower", 
      desc: "Unlock deep rest and explore how quality sleep restores both your body and mind.", 
      img: "https://source.unsplash.com/600x300/?sleep,night"
    },
  ];

  return (
    <div className="space-y-8">
      <h2 className="text-2xl font-semibold text-gray-800 text-center">Wellness Reads</h2>
      <div className="space-y-8">
        {blogs.map((b, i) => (
          <div key={i} className="flex flex-col md:flex-row items-center bg-gradient-to-br from-blue-50 to-white rounded-3xl shadow-lg overflow-hidden hover:scale-[1.01] transition">
            <img src={b.img} alt={b.title} className="md:w-1/2 w-full object-cover h-60" />
            <div className="p-6 space-y-3 md:w-1/2">
              <h3 className="text-2xl font-bold text-blue-700">{b.title}</h3>
              <p className="text-gray-600">{b.desc}</p>
              <button className="text-blue-500 hover:text-blue-700 font-medium">
                Read More →
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
