import React, { useState, useCallback, useEffect, useRef } from "react";
import { useDropzone } from "react-dropzone";
import {
  FaUpload,
  FaCamera,
  FaCheckCircle,
  FaListUl,
  FaMapMarkedAlt,
} from "react-icons/fa";
import { GiMilkCarton } from "react-icons/gi";
import Card from "./Card";
import { useBreedPrediction } from "../hooks/useBreedPrediction";

const ImageRecognition = () => {
  const [files, setFiles] = useState([]);
  const [showResult, setShowResult] = useState(false);
  const recognizeCardRef = useRef(null);
  const resultCardRef = useRef(null);
  
  // Use the custom hook for breed prediction
  const { isLoading, prediction, error, predictBreed, clearPrediction } = useBreedPrediction();

  // Handle breed prediction
  const handlePredictBreed = async () => {
    if (files.length === 0) return;
    
    try {
      await predictBreed(files[0]);
    } catch (err) {
      // Error handled by hook; still show the result section with error
    } finally {
      setShowResult(true);
    }
  };

  // Clean up object URLs when component unmounts
  useEffect(() => {
    return () => {
      // Make sure to revoke the data URIs to avoid memory leaks
      files.forEach((file) => {
        if (file.preview) URL.revokeObjectURL(file.preview);
      });
    };
  }, [files]);

  const onDrop = useCallback(
    (acceptedFiles) => {
      if (acceptedFiles.length > 0) {
        // Clear previous files
        files.forEach((file) => {
          if (file.preview) URL.revokeObjectURL(file.preview);
        });

        // Set the new files
        setFiles(
          acceptedFiles.map((file) =>
            Object.assign(file, {
              preview: URL.createObjectURL(file),
            })
          )
        );
        // Hide previous results when new image is uploaded
        setShowResult(false);
        // Clear previous prediction
        clearPrediction();
      }
    },
    [files]
  );

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: { "image/*": [] },
  });

  // Scroll to result card when a breed is recognized or an error occurs
  useEffect(() => {
    if (showResult && (prediction || error)) {
      resultCardRef.current?.scrollIntoView({ behavior: "smooth" });
    }
  }, [showResult, prediction, error]);

  // Handle camera capture
  const handleCameraCapture = () => {
    const fileInputElement = document.createElement("input");
    fileInputElement.type = "file";
    fileInputElement.accept = "image/*";
    fileInputElement.capture = "environment"; // Use the back camera
    fileInputElement.onchange = (e) => {
      if (e.target.files.length > 0) {
        onDrop([e.target.files[0]]);
      }
    };
    fileInputElement.click();
  };

  return (
    <>
      {/* Recognition Card - Always visible */}
      <div
        ref={recognizeCardRef}
        className={`transition-all duration-500 ease-in-out ${
          showResult ? "mb-8" : "mb-0"
        }`}
      >
        <Card title="Recognize Cattle Breed">
          {files.length === 0 ? (
            // No image uploaded yet - show drop zone with instructions
            <div
              {...getRootProps()}
              className="border-2 border-dashed border-[#CDB8A5] rounded-lg sm:rounded-xl p-3 sm:p-8 text-center cursor-pointer transition-colors duration-300 hover:bg-gray-50 min-h-44 sm:min-h-72 flex flex-col justify-center items-center mb-2 sm:mb-4"
            >
              <input {...getInputProps()} />
              <FaUpload className="text-4xl sm:text-6xl text-[#4A7C4B] mb-4" />
              {isDragActive ? (
                <p className="text-base sm:text-lg text-gray-700">
                  Drop the image here ...
                </p>
              ) : (
                <p className="text-base sm:text-lg text-gray-700">
                  Drag 'n' drop an image here, or click to select
                </p>
              )}
            </div>
          ) : (
            // Image uploaded - show preview
            <div className="mb-4">
              <div className="w-full border-2 border-dashed border-[#CDB8A5] rounded-lg overflow-hidden p-2">
                <div className="relative">
                  <img
                    src={files[0]?.preview}
                    alt="Preview"
                    className="w-full rounded-md object-contain max-h-64"
                  />

                  {isLoading && (
                    <div className="absolute inset-0 bg-white bg-opacity-70 flex flex-col items-center justify-center">
                      <div className="animate-spin rounded-full h-12 w-12 sm:h-16 sm:w-16 border-t-4 border-b-4 border-[#4A7C4B] mb-4"></div>
                      <p className="text-base sm:text-lg text-gray-700 font-medium">
                        Recognizing breed...
                      </p>
                    </div>
                  )}

                  {!isLoading && !showResult && (
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        const fileInputElement =
                          document.createElement("input");
                        fileInputElement.type = "file";
                        fileInputElement.accept = "image/*";
                        fileInputElement.onchange = (e) => {
                          if (e.target.files.length > 0) {
                            onDrop([e.target.files[0]]);
                          }
                        };
                        fileInputElement.click();
                      }}
                      className="absolute top-2 right-2 bg-white bg-opacity-75 hover:bg-opacity-100 rounded-full p-2 shadow-md"
                      title="Upload different image"
                    >
                      <FaUpload className="text-[#4A7C4B]" size={16} />
                    </button>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* Image Action Buttons */}
          <div className="space-y-2 sm:space-y-3">
            {/* Upload Image Button */}
            <button
              className={`w-full p-2.5 sm:p-4 text-base sm:text-xl font-bold ${
                isLoading ? "bg-gray-400" : "bg-[#4A7C4B]"
              } text-white border-none rounded-lg cursor-pointer transition-colors duration-300 hover:bg-[#3A6A3B] disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center`}
              onClick={() => {
                if (files.length > 0 && !isLoading) {
                  if (showResult) {
                    const fileInputElement = document.createElement("input");
                    fileInputElement.type = "file";
                    fileInputElement.accept = "image/*";
                    fileInputElement.onchange = (e) => {
                      if (e.target.files.length > 0) {
                        onDrop([e.target.files[0]]);
                      }
                    };
                    fileInputElement.click();
                  } else {
                    handlePredictBreed();
                  }
                } else if (!isLoading) {
                  const fileInputElement = document.createElement("input");
                  fileInputElement.type = "file";
                  fileInputElement.accept = "image/*";
                  fileInputElement.onchange = (e) => {
                    if (e.target.files.length > 0) {
                      onDrop([e.target.files[0]]);
                    }
                  };
                  fileInputElement.click();
                }
              }}
              disabled={isLoading}
            >
              <FaUpload className="mr-2" size={18} />
              {isLoading
                ? "Recognizing..."
                : showResult
                ? "Upload Another Image"
                : "Upload Image"}
            </button>

            {/* Camera Button - Mobile Only */}
            <div className="block sm:hidden">
              <button
                className={`w-full p-2.5 text-base font-bold bg-[#9C7F60] text-white border-none rounded-lg cursor-pointer transition-colors duration-300 hover:bg-[#8A6E50] flex items-center justify-center`}
                onClick={handleCameraCapture}
                disabled={isLoading}
              >
                <FaCamera className="mr-2" size={16} />
                Capture Photo
              </button>
            </div>
          </div>
        </Card>
      </div>

      {/* Recognition Result Card with animation */}
      <div
        ref={resultCardRef}
        className={`transition-all duration-700 ease-in-out transform ${
          showResult
            ? "opacity-100 translate-y-0"
            : "opacity-0 -translate-y-10 h-0 overflow-hidden"
        }`}
      >
        {showResult && (prediction || error) && (
          <Card title={error ? "Recognition Error" : "Recognition Result"} compact={true} fitContent={true}>
            {error && (
              <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg">
                <p className="text-red-700 text-sm">{error}</p>
              </div>
            )}
            {!error && prediction && (
              <>
                <div className="mb-2 sm:mb-3">
                  <div className="flex items-baseline">
                    <span className="font-medium text-gray-700 w-28">
                      Breed Name:
                    </span>
                    <span className="text-lg font-semibold text-[#3A6A3B]">
                      {prediction.breed}
                    </span>
                  </div>
                  <div className="flex items-center mt-1.5">
                    <span className="font-medium text-gray-700 w-20">
                      Accuracy:
                    </span>
                    <span className="text-[#4A7C4B] font-medium flex items-center">
                      <FaCheckCircle className="mr-1.5 text-green-600" size={14} />
                      {(prediction.confidence * 100).toFixed(1)}%
                    </span>
                  </div>
                  <div className="flex items-baseline mt-1.5">
                    <span className="font-medium text-gray-700 w-32">
                      Scientific Name:
                    </span>
                    <span className="text-gray-700 italic">
                      {prediction.scientific_name}
                    </span>
                  </div>
                  {prediction.other_names?.length > 0 && (
                    <div className="flex items-baseline mt-1.5">
                      <span className="font-medium text-gray-700 w-28">
                        Also known as:
                      </span>
                      <span className="text-gray-700">
                        {prediction.other_names.join(", ")}
                      </span>
                    </div>
                  )}
                </div>

                <div className="p-2 sm:p-3 bg-gray-50 rounded-lg my-2 sm:my-3 border border-gray-100">
                  <div className="flex items-center mb-1.5 sm:mb-2">
                    <GiMilkCarton
                      className="text-[#4A7C4B] mr-1.5 sm:mr-2 flex-shrink-0"
                      size={16}
                    />
                    <div className="font-medium text-gray-800 text-sm sm:text-base">
                      Milk Yield:{" "}
                      <span className="text-[#3A6A3B] font-semibold">
                        {prediction.milk_yield}
                      </span>
                    </div>
                  </div>

                  <div className="flex items-start">
                    <FaMapMarkedAlt
                      className="text-[#4A7C4B] mr-2 flex-shrink-0 mt-0.5"
                      size={18}
                    />
                    <div className="font-medium text-gray-800">
                      Found in regions:{" "}
                      <span className="text-gray-700">
                        {prediction.regions.join(", ")}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="mt-3">
                  <div className="flex items-center mb-2">
                    <FaListUl
                      className="text-[#4A7C4B] mr-2 flex-shrink-0"
                      size={18}
                    />
                    <div className="font-medium text-gray-800">Key Features:</div>
                  </div>
                  <ul className="list-disc pl-5 space-y-1">
                    {prediction.key_features?.map((feature, index) => (
                      <li key={index} className="text-gray-700 ml-2">
                        {feature}
                      </li>
                    ))}
                  </ul>
                </div>

                {prediction.description && (
                  <div className="mt-3 p-2 sm:p-3 bg-blue-50 rounded-lg border border-blue-100">
                    <p className="text-gray-700 text-sm leading-relaxed">
                      {prediction.description}
                    </p>
                  </div>
                )}
              </>
            )}
          </Card>
        )}
      </div>
    </>
  );
};

export default ImageRecognition;
