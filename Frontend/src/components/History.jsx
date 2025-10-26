import React, { useEffect, useState } from "react";
import { FaEye, FaTrash } from "react-icons/fa";
import Card from "../reusableComponents/Card";
import BreedInfoModal from "../reusableComponents/BreedInfoModal";
import breedDefinitions from "../data/breedDefinitions";
import apiService from "../services/api";

const HistoryPage = () => {
  const [modalOpen, setModalOpen] = useState(false);
  const [selectedBreed, setSelectedBreed] = useState(null);
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const load = async () => {
      try {
        const res = await apiService.listHistory();
        setItems(res.items || []);
      } catch (e) {
        setError(e.message || "Failed to load history");
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  const handleViewDetails = (item) => {
    const breedName = item.breed;
    const defKey = breedName?.replace(/\s+/g, '_');
    const breedData = breedDefinitions[defKey] || breedDefinitions[breedName];

    if (breedData) {
      const completeBreedData = {
        ...breedData,
        accuracy: `${(item.confidence * 100).toFixed(1)}%`,
      };

      setSelectedBreed({
        data: completeBreedData,
        imageUrl: breedData.imageUrl,
      });
      setModalOpen(true);
    }
  };

  const handleDelete = async (id) => {
    try {
      await apiService.deleteHistory(id);
      setItems((prev) => prev.filter((i) => i.id !== id));
    } catch (e) {
      // noop
    }
  };

  const formatDate = (value) => {
    if (!value) return '';
    try {
      const d = new Date(value);
      if (!isNaN(d.getTime())) return d.toLocaleDateString();
      // try mongo extended JSON
      if (value.$date) return new Date(value.$date).toLocaleDateString();
    } catch (_) { /* ignore */ }
    return '';
  };

  return (
    <>
      <Card title="Recognition History">
        <div className="overflow-x-auto">
          {loading ? (
            <div className="p-4 text-gray-600">Loading history...</div>
          ) : error ? (
            <div className="p-4 text-red-600">{error}</div>
          ) : items.length === 0 ? (
            <div className="p-4 text-gray-700">No history yet. Upload an image to see predictions here.</div>
          ) : (
            <table className="w-full border-collapse text-left">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-4 border-b border-gray-300 font-bold text-[#3A6A3B]">
                    Breed Name
                  </th>
                  <th className="px-6 py-4 border-b border-gray-300 font-bold text-[#3A6A3B]">
                    Accuracy
                  </th>
                  <th className="px-6 py-4 border-b border-gray-300 font-bold text-[#3A6A3B]">
                    Date
                  </th>
                  <th className="px-6 py-4 border-b border-gray-300 font-bold text-[#3A6A3B]">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody>
                {items.map((item) => (
                  <tr key={item.id} className="hover:bg-gray-50 transition-colors">
                    <td className="px-6 py-4 border-b border-gray-300 align-middle text-gray-800">
                      {item.breed}
                    </td>
                    <td className="px-6 py-4 border-b border-gray-300 align-middle text-gray-800">
                      {(item.confidence * 100).toFixed(1)}%
                    </td>
                    <td className="px-6 py-4 border-b border-gray-300 align-middle text-gray-800">
                      {formatDate(item.created_at)}
                    </td>
                    <td className="px-6 py-4 border-b border-gray-300 align-middle">
                      <div className="flex space-x-3">
                        <button
                          className="p-2 border-none cursor-pointer text-lg rounded-full flex items-center justify-center transition-colors duration-300 hover:bg-gray-100 text-[#3A6A3B]"
                          title="View Details"
                          onClick={() => handleViewDetails(item)}
                        >
                          <FaEye />
                        </button>
                        <button
                          className="p-2 border-none cursor-pointer text-lg rounded-full flex items-center justify-center transition-colors duration-300 hover:bg-gray-100 text-red-600"
                          title="Delete"
                          onClick={() => handleDelete(item.id)}
                        >
                          <FaTrash />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </Card>

      {selectedBreed && (
        <BreedInfoModal
          isOpen={modalOpen}
          onClose={() => setModalOpen(false)}
          breedData={selectedBreed.data}
          imageUrl={selectedBreed.imageUrl}
        />
      )}
    </>
  );
};

export default HistoryPage;
