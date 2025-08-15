// components/FileUploader.jsx
import React, { useEffect, useRef } from "react";
import { useFileHasher } from "./hooks/useFileHasher.js";
import axios from 'axios'
const CHUNK_SIZE = 32 * 1024 * 1024;


export default function FileUploader() {
  let totalChunks=0
  const { fileRef, etag, status, hashFile } = useFileHasher();
  const selectedFile = useRef(null);
  let latency = 0;
  const bandwidth = 0;
  const getLatency = async () => {
    const start = performance.now();
    await fetch(`${import.meta.env.VITE_BACKEND_URL}/ping`);
    const end = performance.now();
    latency = (end - start).toFixed(2);
  };

  useEffect(() => {
    const measure = async () => {
      await getLatency();
      console.log(latency, "ms");
    };
    measure();
  }, []);
  const firstRequest=async()=>{
    const firstChunk = selectedFile.current.slice(0,CHUNK_SIZE)
   
    
    const response = await axios.post(`${import.meta.env.VITE_BACKEND_URL}/firstRequest`,{
      CHUNK_SIZE,totalChunks
    })
    const start = performance.now()
    const miniOResponse = await axios.put(response.data.presignedUrl,firstChunk)
    const end = performance.now()
    const bandwidth = end-start
    console.log(response,"bandwidth-",bandwidth)
  }
  const onFileChange = async(e) => {
    if (e.target.files[0]) 
      hashFile(e.target.files[0]);
    selectedFile.current = e.target.files[0];
    totalChunks=selectedFile.current.size/CHUNK_SIZE
    await firstRequest()
  };

  return (
    <div className="font-sans p-5 bg-gray-50 min-h-screen">
      <div className="max-w-md mx-auto bg-white p-5 rounded-lg shadow-md">
        <h2 className="mb-2 text-xl font-semibold">☁ File Uploader</h2>
        <p className="text-gray-600 mb-2">
          Simulates hashing before cloud upload
        </p>

        <input type="file" onChange={onFileChange} className="mb-4" />

        {fileRef.current && (
          <>
            <div className="mb-2 text-sm text-gray-800">
              <strong>File:</strong> {fileRef.current.name} <br />
              <strong>Size:</strong> {fileRef.current.size} bytes <br />
              <strong>Chunks:</strong> {totalChunks}
            </div>
            {etag && (
              <div className="mt-2 p-2 bg-gray-100 rounded-md text-sm">
                <strong>ETag:</strong> {etag}
              </div>
            )}
            <p className="text-sm text-gray-500">{status}</p>
          </>
        )}
      </div>
    </div>
  );
}
