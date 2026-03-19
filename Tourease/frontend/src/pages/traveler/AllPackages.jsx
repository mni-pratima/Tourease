import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import Header from "../../components/Header";
import Footer from "../../components/Footer";

const AllPackages = () => {
  const navigate = useNavigate();
  const [packages, setPackages] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedSort, setSelectedSort] = useState("");

  useEffect(() => {
    const fetchPackages = async () => {
      try {
        let url = "/api/packages";
        if (selectedSort) {
          url += `?sort=${selectedSort}`;
        }
        const res = await fetch(url);
        if (!res.ok) throw new Error("Failed to fetch packages");

        const data = await res.json();
        setPackages(data);
      } catch (error) {
        toast.error(error.message);
      }
    };

    fetchPackages();
  }, [selectedSort]);

  // Filter packages by title (matching your Atlas field)
  const filteredPackages = packages.filter((pkg) =>
    pkg.title?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="flex flex-col min-h-screen">
      <Header />
      <div className="flex-grow max-w-7xl mx-auto px-4 py-12">
        <h2 className="text-4xl font-bold text-gray-900 mb-8 text-center">Explore Travel Packages</h2>

        {/* Search Bar and Sort Dropdown */}
        <div className="mb-8 flex justify-center space-x-4">
          <input
            type="text"
            placeholder="Search by package name..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full sm:w-1/2 md:w-1/3 px-4 py-2 border border-gray-300 rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-teal-500"
          />
          <select
            value={selectedSort}
            onChange={(e) => setSelectedSort(e.target.value)}
            className="px-4 py-2 border border-gray-300 rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-teal-500"
          >
            <option value="">Sort By</option>
            <option value="duration_desc">Duration: High to Low</option>
            <option value="duration_asc">Duration: Low to High</option>
            <option value="price_asc">Price: Low to High</option>
            <option value="price_desc">Price: High to Low</option>
          </select>
        </div>

        {/* Display Results */}
        {filteredPackages.length === 0 ? (
          <p className="text-gray-600 text-center">
            {searchTerm ? "No matching packages found." : "No travel packages available."}
          </p>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6">
            {filteredPackages.map((pkg) => (
              <div 
                key={pkg._id} 
                className="bg-white rounded-lg shadow-lg p-5 transition-transform transform hover:scale-105 cursor-pointer"
                onClick={() => navigate(`/package/${pkg._id}`)}
              >
                <img 
                  src={pkg.photos[0] || "/default-placeholder.jpg"} 
                  alt={pkg.title} 
                  className="w-full h-56 object-cover rounded-lg" 
                />
                
                <div className="p-4">
                  <h3 className="text-2xl font-semibold text-gray-900">{pkg.title}</h3>
                  <p className="text-gray-600 mt-2"><strong>Duration:</strong> {pkg.duration}</p>
                  <p className="text-gray-600"><strong>Price:</strong> ${pkg.price}</p>

                  <button className="mt-4 px-4 py-2 bg-teal-600 text-white font-semibold rounded-lg hover:bg-teal-700 transition-all w-full">
                    View Details
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
      <Footer />
    </div>
  );
};

export default AllPackages;