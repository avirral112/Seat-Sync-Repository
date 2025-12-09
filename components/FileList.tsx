import React from 'react';
import { UploadedFile } from '../types';
import { FileSpreadsheet, Trash2, GripVertical } from 'lucide-react';

interface FileListProps {
  files: UploadedFile[];
  onRemove: (id: string) => void;
  disabled?: boolean;
}

export const FileList: React.FC<FileListProps> = ({ files, onRemove, disabled }) => {
  const formatSize = (bytes: number) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  return (
    <div className="space-y-3">
      {files.map((file, index) => (
        <div
          key={file.id}
          className="group flex items-center justify-between p-4 bg-white border border-slate-200 rounded-lg shadow-sm hover:shadow-md transition-shadow"
        >
          <div className="flex items-center gap-4 overflow-hidden">
            <div className="flex-shrink-0 text-slate-400 cursor-move group-hover:text-slate-600">
              <span className="text-xs font-mono text-slate-300 w-5 text-center inline-block">{index + 1}</span>
            </div>
            <div className="p-2 bg-green-50 text-green-700 rounded-lg">
              <FileSpreadsheet className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <p className="font-medium text-slate-900 truncate" title={file.name}>
                {file.name}
              </p>
              <p className="text-xs text-slate-500">{formatSize(file.size)}</p>
            </div>
          </div>
          
          <button
            onClick={() => onRemove(file.id)}
            disabled={disabled}
            className="p-2 text-slate-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            title="Remove file"
          >
            <Trash2 className="w-4 h-4" />
          </button>
        </div>
      ))}
    </div>
  );
};