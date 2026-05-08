import { useState, useRef, useEffect } from "react"

const MoodSongs = ({songs}) => {

    const [currentSongIdx, setCurrentSongIdx] = useState(null);
    const [isPlaying, setIsPlaying] = useState(false);
    const [currentTime, setCurrentTime] = useState(0);
    const [duration, setDuration] = useState(0);
    const [volume, setVolume] = useState(1);
    const [isMuted, setIsMuted] = useState(false);
    const audioRefs = useRef([]);
    const previousVolume = useRef(1);

    useEffect(() => {
        // Pause all other audio elements when playing a different song
        audioRefs.current.forEach((audio, idx) => {
            if (idx !== currentSongIdx && audio) {
                audio.pause();
            }
        });

        // Play or pause current song
        if (currentSongIdx !== null && audioRefs.current[currentSongIdx]) {
            if (isPlaying) {
                audioRefs.current[currentSongIdx].play();
            } else {
                audioRefs.current[currentSongIdx].pause();
            }
        }
    }, [isPlaying, currentSongIdx]);

    // Update duration when song changes
    useEffect(() => {
        if (currentSongIdx !== null && audioRefs.current[currentSongIdx]) {
            const audio = audioRefs.current[currentSongIdx];
            if (audio.duration) {
                setDuration(audio.duration);
            } else {
                setDuration(0);
                setCurrentTime(0);
            }
        }
    }, [currentSongIdx]);

    const handlePlayPause = (idx)=>{
        if(currentSongIdx === idx){
            setIsPlaying(!isPlaying);
        }
        else{
            setCurrentSongIdx(idx);
            setIsPlaying(true);
        }
    };

    const handleTimeUpdate = (idx, e) => {
        if (idx === currentSongIdx) {
            setCurrentTime(e.target.currentTime);
        }
    };

    const handleLoadedMetadata = (idx, e) => {
        if (idx === currentSongIdx) {
            setDuration(e.target.duration);
        }
    };

    const handleProgressChange = (idx, e) => {
        const newTime = parseFloat(e.target.value);
        if (audioRefs.current[idx]) {
            audioRefs.current[idx].currentTime = newTime;
            setCurrentTime(newTime);
        }
    };

    const handleVolumeChange = (e) => {
        const newVolume = parseFloat(e.target.value);
        setVolume(newVolume);
        setIsMuted(false);
        audioRefs.current.forEach((audio) => {
            if (audio) audio.volume = newVolume;
        });
    };

    const handleMute = () => {
        if (isMuted) {
            setVolume(previousVolume.current);
            audioRefs.current.forEach((audio) => {
                if (audio) audio.volume = previousVolume.current;
            });
            setIsMuted(false);
        } else {
            previousVolume.current = volume;
            setVolume(0);
            audioRefs.current.forEach((audio) => {
                if (audio) audio.volume = 0;
            });
            setIsMuted(true);
        }
    };

    const getVolumeIcon = () => {
        if (isMuted) return <i className="ri-volume-mute-line"></i>;
        if (volume === 0) return <i className="ri-volume-mute-line"></i>;
        if (volume < 0.50) return <i className="ri-volume-down-line"></i>;
        return <i className="ri-volume-up-line"></i>;
    };

    const formatTime = (time) => {
        if (isNaN(time)) return "0:00";
        const minutes = Math.floor(time / 60);
        const seconds = Math.floor(time % 60);
        return `${minutes}:${seconds < 10 ? "0" : ""}${seconds}`;
    };




  return (
    <div className="bg-gray-950 w-1/2 p-10 text-white border rounded-xl border-gray-800 my-10 mr-20">
      <div className="absolute w-1/2 h-20 bg-teal-300 blur-[120px] opacity-20 bottom-0 z-0"></div>
      <h1 className="font-bold text-2xl mb-3 text-center">
        Recommended Tracks
      </h1>

      <div className="h-px mx-2 mb-4 bg-gradient-to-r from-transparent via-white to-transparent"></div>

      {songs.map((song, idx) => (
        <div
          key={idx}
          className="border border-gray-700 rounded-lg p-4 mb-4 bg-gray-900 hover:bg-gray-800 transition"
        >
          <div className="flex justify-between items-start mb-3">
            <div className="title px-2">
              <h3 className="text-lg font-extralight tracking-widest text-shadow-sm text-shadow-sky-700">
                {song.title}
              </h3>
              <p className="text-xs text-gray-400 font-mono font-thin tracking-tighter">
                {song.artist}
              </p>
            </div>

            <button
              onClick={() => handlePlayPause(idx)}
              className="text-2xl cursor-pointer hover:text-teal-400 transition text-teal-300 p-2"
            >
              {currentSongIdx === idx && isPlaying ? (
                <i className="ri-pause-fill"></i>
              ) : (
                <i className="ri-play-fill"></i>
              )}
            </button>
          </div>

          {/* Progress Bar */}
          <div className="flex items-center gap-2 mb-2">
            <span className="text-xs text-gray-500">
              {formatTime(currentTime)}
            </span>
            <input
              type="range"
              min="0"
              max={duration || 0}
              value={currentTime}
              onChange={(e) => handleProgressChange(idx, e)}
              className="flex-1 h-1 bg-gray-700 rounded-lg appearance-none cursor-pointer accent-teal-400"
              style={{
                background: `linear-gradient(to right, rgb(20, 184, 166) 0%, rgb(20, 184, 166) ${duration ? (currentTime / duration) * 100 : 0}%, rgb(55, 65, 81) ${duration ? (currentTime / duration) * 100 : 0}%, rgb(55, 65, 81) 100%)`,
              }}
            />
            <span className="text-xs text-gray-500">
              {formatTime(duration)}
            </span>
          </div>

          {/* Volume Control */}
          <div className="flex items-center gap-2">
            <button
              onClick={handleMute}
              className="text-gray-400 hover:text-teal-400 transition-all duration-200 text-sm cursor-pointer w-5 flex items-center justify-center"
            >
              <span className="transition-all duration-200">
                {getVolumeIcon()}
              </span>
            </button>
            <input
              type="range"
              min="0"
              max="1"
              step="0.1"
              value={volume}
              onChange={handleVolumeChange}
              className="w-24 h-1 rounded-lg appearance-none cursor-pointer accent-teal-400"
              style={{
                background: `linear-gradient(to right, #2dd4bf ${volume * 100}%, #374151 ${volume * 100}%)`,
              }}
            />
          </div>

          {/* Hidden Audio Element */}
          <audio
            ref={(el) => (audioRefs.current[idx] = el)}
            src={song.audio}
            onTimeUpdate={(e) => handleTimeUpdate(idx, e)}
            onLoadedMetadata={(e) => handleLoadedMetadata(idx, e)}
            onEnded={() => setIsPlaying(false)}
          />
        </div>
      ))}
    </div>
  );
}

export default MoodSongs