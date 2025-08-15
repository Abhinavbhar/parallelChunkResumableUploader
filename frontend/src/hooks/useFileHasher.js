// hooks/useFileHasher.js
import { useState, useRef } from "react";

const CHUNK_SIZE = 32 * 1024 * 1024;

export function useFileHasher() {
  const fileRef = useRef(null);
  const finalBinaryStringRef = useRef("");
  const chunksRef = useRef(0);
  const offSetRef = useRef(0);

  const [etag, setEtag] = useState("");
  const [status, setStatus] = useState("");

  // Inline helper function
  const arrayBufferToHex = (buffer) => {
    const byteArray = new Uint8Array(buffer);
    return Array.from(byteArray)
      .map((b) => b.toString(16).padStart(2, "0"))
      .join("");
  };

  const hashFile = async (file) => {
    fileRef.current = file;
    finalBinaryStringRef.current = "";
    offSetRef.current = 0;
   
    setStatus("Hashing...");

    while (offSetRef.current < file.size) {
      const chunk = file.slice(offSetRef.current, offSetRef.current + CHUNK_SIZE);
      offSetRef.current += CHUNK_SIZE;

      const buffer = await chunk.arrayBuffer();
      const hashBuffer = await crypto.subtle.digest("SHA-1", buffer);
      finalBinaryStringRef.current += arrayBufferToHex(hashBuffer);
    }

    const finalBuffer = new TextEncoder().encode(finalBinaryStringRef.current);
    const finalHashBuffer = await crypto.subtle.digest("SHA-1", finalBuffer);
    setEtag(`${arrayBufferToHex(finalHashBuffer)}-${chunksRef.current}`);
    setStatus("Done");
  };

  return { fileRef, etag, status, hashFile };
}
