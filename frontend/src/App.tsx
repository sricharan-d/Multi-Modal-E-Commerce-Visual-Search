import React, { useState, useCallback } from 'react';
import { useDropzone } from 'react-dropzone';
import { Camera, Search, Upload, SlidersHorizontal, Image as ImageIcon } from 'lucide-react';
import axios from 'axios';
import { motion } from 'framer-motion';

const API_URL = 'http://localhost:8000/api';

interface Product {
  id: string | number;
  score: number;
  payload: {
    name: string;
    brand: string;
    price: number;
    image_url: string;
    category: string;
  };
}

export default function App() {
  const [image, setImage] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [textQuery, setTextQuery] = useState('');
  const [results, setResults] = useState<Product[]>([]);
  const [loading, setLoading] = useState(false);
  const [similarityWeight, setSimilarityWeight] = useState(0.8);

  const onDrop = useCallback((acceptedFiles: File[]) => {
    const file = acceptedFiles[0];
    if (file) {
      setImage(file);
      setPreviewUrl(URL.createObjectURL(file));
    }
  }, []);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: { 'image/*': [] },
    multiple: false
  });

  const handleSearch = async () => {
    if (!image && !textQuery) return;
    
    setLoading(true);
    const formData = new FormData();
    if (image) formData.append('image', image);
    if (textQuery) formData.append('text', textQuery);
    formData.append('similarity_weight', similarityWeight.toString());

    try {
      const res = await axios.post(`${API_URL}/search`, formData);
      setResults(res.data.results);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen p-8 max-w-7xl mx-auto">
      <header className="mb-12 text-center">
        <h1 className="text-4xl font-bold mb-4 flex items-center justify-center gap-3">
          <Camera className="w-10 h-10 text-blue-600" />
          VisSearch
        </h1>
        <p className="text-gray-500 text-lg">AI-powered visual search engine for e-commerce</p>
      </header>

      <div className="grid md:grid-cols-3 gap-8">
        <div className="md:col-span-1 space-y-6 bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
          
          <div {...getRootProps()} className={`border-2 border-dashed rounded-xl p-8 text-center cursor-pointer transition-colors ${isDragActive ? 'border-blue-500 bg-blue-50' : 'border-gray-300 hover:border-blue-400'}`}>
            <input {...getInputProps()} />
            {previewUrl ? (
              <div className="relative">
                <img src={previewUrl} alt="Preview" className="max-h-48 mx-auto rounded" />
                <button 
                  onClick={(e) => { e.stopPropagation(); setImage(null); setPreviewUrl(null); }}
                  className="absolute -top-3 -right-3 bg-red-500 text-white rounded-full p-1"
                >
                  &times;
                </button>
              </div>
            ) : (
              <div className="flex flex-col items-center gap-3 text-gray-500">
                <Upload className="w-8 h-8" />
                <p>Drag & drop an image here, or click to select</p>
              </div>
            )}
          </div>

          <div>
            <label className="block text-sm font-medium mb-2">Refine with text</label>
            <div className="relative">
              <input
                type="text"
                placeholder='e.g., "in red color" or "under $50"'
                value={textQuery}
                onChange={(e) => setTextQuery(e.target.value)}
                className="w-full pl-10 pr-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none"
              />
              <Search className="w-5 h-5 text-gray-400 absolute left-3 top-2.5" />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium mb-2 flex items-center gap-2">
              <SlidersHorizontal className="w-4 h-4" />
              Visual Similarity Weight
            </label>
            <input 
              type="range" 
              min="0" max="1" step="0.1" 
              value={similarityWeight}
              onChange={(e) => setSimilarityWeight(parseFloat(e.target.value))}
              className="w-full"
            />
            <div className="flex justify-between text-xs text-gray-500 mt-1">
              <span>Text-heavy</span>
              <span>Image-heavy</span>
            </div>
          </div>

          <button 
            onClick={handleSearch}
            disabled={loading || (!image && !textQuery)}
            className="w-full bg-blue-600 text-white py-3 rounded-lg font-semibold hover:bg-blue-700 disabled:opacity-50 transition-colors"
          >
            {loading ? 'Searching...' : 'Find Similar Products'}
          </button>
        </div>

        <div className="md:col-span-2">
          {results.length > 0 ? (
            <div className="grid grid-cols-2 md:grid-cols-3 gap-6">
              {results.map((product, idx) => (
                <motion.div 
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: idx * 0.05 }}
                  key={product.id} 
                  className="bg-white rounded-xl overflow-hidden shadow-sm border border-gray-100 group"
                >
                  <div className="relative aspect-square bg-gray-100 flex items-center justify-center">
                    <ImageIcon className="w-12 h-12 text-gray-300 absolute" />
                    {/* Placeholder for actual image */}
                    <img src={product.payload.image_url} alt={product.payload.name} className="w-full h-full object-cover relative z-10 opacity-80" />
                    
                    <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity z-20 flex items-center justify-center">
                      <button className="bg-white text-gray-900 px-4 py-2 rounded-full font-medium text-sm">
                        More like this
                      </button>
                    </div>
                  </div>
                  <div className="p-4">
                    <p className="text-xs text-blue-600 font-semibold uppercase tracking-wider mb-1">{product.payload.brand}</p>
                    <h3 className="font-medium text-gray-900 truncate mb-1">{product.payload.name}</h3>
                    <div className="flex justify-between items-center mt-2">
                      <span className="font-bold text-lg">${product.payload.price}</span>
                      <span className="text-xs text-gray-400">Match: {(product.score * 100).toFixed(0)}%</span>
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>
          ) : (
            <div className="h-full flex flex-col items-center justify-center text-gray-400 bg-white rounded-2xl border border-gray-100 p-12">
              <ImageIcon className="w-16 h-16 mb-4 text-gray-200" />
              <p className="text-lg">Upload an image to see similar products</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
