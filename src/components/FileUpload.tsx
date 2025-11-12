import { useState } from 'react';
import { Upload, X, File } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';

interface UploadedFile {
  id: string;
  name: string;
  size: number;
}

interface FileUploadProps {
  label?: string;
  description?: string;
  multiple?: boolean;
  accept?: string;
  required?: boolean;
  onChange?: (file: File | null) => void;
}

export const FileUpload = ({
  label = "Upload Supporting Documents",
  description = "Allowed formats: PDF, JPG, PNG (Max 5MB each)",
  multiple = true,
  accept = ".pdf,.jpg,.jpeg,.png",
  required = false,
  onChange
}: FileUploadProps) => {
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [isDragging, setIsDragging] = useState(false);

  const handleFileSelect = (selectedFiles: FileList | null) => {
    if (!selectedFiles || selectedFiles.length === 0) return;

    const file = selectedFiles[0]; // Always take first file for single upload
    setSelectedFile(file);

    // Call onChange with the file
    if (onChange) {
      onChange(file);
    }
  };

  const removeFile = () => {
    setSelectedFile(null);
    if (onChange) {
      onChange(null);
    }
  };

  const formatFileSize = (bytes: number) => {
    if (bytes < 1024) return bytes + ' B';
    if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + ' KB';
    return (bytes / (1024 * 1024)).toFixed(1) + ' MB';
  };

  return (
    <div className="space-y-2">
      <label className="text-sm font-medium text-foreground block">
        {label} {required && <span className="text-destructive">*</span>}
      </label>

      {!selectedFile ? (
        <div
          onDragOver={(e) => {
            e.preventDefault();
            setIsDragging(true);
          }}
          onDragLeave={() => setIsDragging(false)}
          onDrop={(e) => {
            e.preventDefault();
            setIsDragging(false);
            handleFileSelect(e.dataTransfer.files);
          }}
          className={cn(
            "border-2 border-dashed rounded-lg p-4 text-center transition-colors cursor-pointer",
            isDragging ? "border-primary bg-primary/5" : "border-border bg-muted/30"
          )}
          onClick={() => document.getElementById(`file-upload-${label}`)?.click()}
        >
          <Upload className="h-6 w-6 mx-auto mb-2 text-muted-foreground" />
          <p className="text-xs text-muted-foreground">
            Click or drag file here
          </p>
          <input
            type="file"
            id={`file-upload-${label}`}
            className="hidden"
            accept={accept}
            onChange={(e) => handleFileSelect(e.target.files)}
          />
        </div>
      ) : (
        <div className="flex items-center justify-between p-3 bg-card border border-border rounded-lg">
          <div className="flex items-center gap-2 flex-1 min-w-0">
            <File className="h-4 w-4 text-primary flex-shrink-0" />
            <div className="flex-1 min-w-0">
              <p className="text-xs font-medium text-foreground truncate">
                {selectedFile.name}
              </p>
              <p className="text-xs text-muted-foreground">
                {formatFileSize(selectedFile.size)}
              </p>
            </div>
          </div>
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={removeFile}
            className="text-destructive hover:text-destructive flex-shrink-0"
          >
            <X className="h-4 w-4" />
          </Button>
        </div>
      )}
    </div>
  );
};
