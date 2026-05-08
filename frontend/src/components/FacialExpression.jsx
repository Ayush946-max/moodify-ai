import React, { useRef, useEffect } from "react";
import * as faceapi from "face-api.js";
import axios from 'axios'

export default function FacialExpression({setSongs}) {
  const videoRef = useRef(null);

  useEffect(() => {
    // Start webcam
    navigator.mediaDevices
      .getUserMedia({ video: true })
      .then((stream) => (videoRef.current.srcObject = stream))
      .catch((err) => console.error("Webcam error:", err));

    // Load models
    const loadModels = async () => {
      const MODEL_URL = "/models"; // public/models folder me models rakhna
      await faceapi.nets.tinyFaceDetector.loadFromUri(MODEL_URL);
      await faceapi.nets.faceExpressionNet.loadFromUri(MODEL_URL);
      detectExpressions();
    };

    loadModels();
  }, []);

  const stopCamera = () => {
    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }
  };

  const detectExpressions = () => {
    // Start webcam
    navigator.mediaDevices
      .getUserMedia({ video: true })
      .then((stream) => (videoRef.current.srcObject = stream))
      .catch((err) => console.error("Webcam error:", err));
    
    
    setInterval(async () => {
      if (videoRef.current) {
        const detections = await faceapi
          .detectAllFaces(
            videoRef.current,
            new faceapi.TinyFaceDetectorOptions(),
          )
          .withFaceExpressions();

        if (detections.length > 0) {
          const expressions = detections[0].expressions;
          const topExpression = Object.entries(expressions).reduce((a, b) =>
            a[1] > b[1] ? a : b,
          );

          axios
            .get(`http://localhost:3000/songs?mood=${topExpression[0]}`)
            .then((response) => {
              console.log(response.data);
              setSongs(response.data.songs);
              stopCamera();
            })
            .catch((err) => {
              console.log(err);
            });
        }
      }
    }, 5000);
  };;

  return(
    <div className="bg-gray-950 w-1/2 h-screen py-20 text-white text-center flex flex-col items-center">
              <div className="absolute w-1/2 h-20 bg-teal-300 blur-[120px] opacity-20 bottom-0 z-0"></div>
        <h1 className="font-bold text-2xl mb-10">Live Mood Detection</h1>
        <video 
          ref={videoRef} 
          autoPlay muted 
          className="w-[30rem] aspect-video border border-gray-800 rounded-2xl object-cover hover:border-teal-800"
        />
        <button onClick={detectExpressions} className="mt-5 border border-gray-600 rounded-2xl px-5 py-2 hover:border-teal-600 font-bold bg-gray-800 active:scale-95 transition">Detect</button>
    </div>
  );
}
