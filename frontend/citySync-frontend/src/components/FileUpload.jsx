import { useState, useRef } from 'react';
import { UploadCloud, X, Image as ImageIcon } from 'lucide-react';
import exifr from 'exifr';
import { toast } from 'react-hot-toast';

const FileUpload = ({ onFileSelect }) => {
  const [dragActive, setDragActive] = useState(false);
  const [file, setFile] = useState(null);
  const inputRef = useRef(null);

  const handleDrag = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const handleDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFile(e.dataTransfer.files[0]);
    }
  };

  const handleChange = (e) => {
    e.preventDefault();
    if (e.target.files && e.target.files[0]) {
      handleFile(e.target.files[0]);
    }
  };

  const handleFile = async (selectedFile) => {
    setFile(selectedFile);
    
    let gps = null;
    if (selectedFile && selectedFile.type.startsWith('image/')) {
        try {
            // Attempt to extract EXIF geodata
            const gpsData = await exifr.gps(selectedFile);
            if (gpsData && gpsData.latitude && gpsData.longitude) {
                gps = { lat: gpsData.latitude, lng: gpsData.longitude };
                toast.success('Geotag detected! Auto-pinning location.', { icon: '📍' });
            } else {
                toast.error('No GPS geotag found in this image. You may need to pin manually.', { duration: 4000 });
            }
        } catch (err) {
            console.log("Could not extract EXIF data", err);
            toast.error('Failed to read image EXIF data.');
        }
    }

    if (onFileSelect) {
      onFileSelect(selectedFile, gps);
    }
  };

  const removeFile = () => {
    setFile(null);
    if (onFileSelect) {
      onFileSelect(null);
    }
  };

  const onButtonClick = () => {
    inputRef.current.click();
  };

  return (
    <div className="w-full">
      <label className="block text-sm font-bold text-slate-700 mb-2">Upload Evidence (Optional)</label>
      
      {!file ? (
        <div 
          className={`relative flex flex-col items-center justify-center w-full h-40 border-2 border-dashed rounded-3xl transition-all duration-300 group
            ${dragActive ? 'border-indigo-500 bg-indigo-50 shadow-inner' : 'border-slate-300 bg-slate-50/50 hover:bg-slate-50 hover:border-indigo-300'}`}
          onDragEnter={handleDrag}
          onDragLeave={handleDrag}
          onDragOver={handleDrag}
          onDrop={handleDrop}
        >
          <input
            ref={inputRef}
            type="file"
            className="hidden"
            accept="image/*"
            onChange={handleChange}
          />
          <div className="flex flex-col items-center justify-center pb-6 pt-5">
            <div className={`p-4 rounded-full mb-3 transition-colors ${dragActive ? 'bg-indigo-100 text-indigo-600' : 'bg-white text-slate-400 group-hover:text-indigo-500 shadow-sm border border-slate-100'}`}>
              <UploadCloud className="w-8 h-8" />
            </div>
            <p className="mb-2 text-sm text-slate-500 font-medium">
              <span className="font-bold text-indigo-600 cursor-pointer hover:underline" onClick={onButtonClick}>Click to upload</span> or drag and drop
            </p>
            <p className="text-xs text-slate-400">SVG, PNG, JPG or GIF (MAX. 5MB)</p>
          </div>
        </div>
      ) : (
        <div className="flex items-center justify-between p-4 bg-indigo-50/50 border border-indigo-100 rounded-2xl relative overflow-hidden glass">
          <div className="absolute left-0 top-0 bottom-0 w-1 bg-indigo-500"></div>
          <div className="flex items-center space-x-4">
            <div className="w-12 h-12 bg-white rounded-xl shadow-sm flex items-center justify-center border border-indigo-100">
               <ImageIcon className="w-6 h-6 text-indigo-500" />
            </div>
            <div>
              <p className="text-sm font-bold text-slate-700 truncate max-w-[200px]">{file.name}</p>
              <p className="text-xs text-slate-500 font-medium">{(file.size / 1024 / 1024).toFixed(2)} MB</p>
            </div>
          </div>
          <button 
            type="button"
            onClick={removeFile}
            className="p-2 text-slate-400 hover:text-red-500 hover:bg-red-50 rounded-full transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
      )}
    </div>
  );
};

export default FileUpload;
