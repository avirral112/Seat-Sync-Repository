import React from 'react';
import { MergeStatus } from '../types';
import { Merge, Download, Loader2 } from 'lucide-react';

interface MergeControlsProps {
  fileCount: number;
  status: MergeStatus;
  onMerge: () => void;
  downloadUrl: string | null;
}

export const MergeControls: React.FC<MergeControlsProps> = ({ 
  fileCount, 
  status, 
  onMerge, 
  downloadUrl 
}) => {
  const isProcessing = status === 'processing';
  const isSuccess = status === 'success';

  if (isSuccess && downloadUrl) {
    return (
      <div className="flex items-center gap-4 w-full justify-end">
        <button
          onClick={onMerge}
          className="px-6 py-2.5 text-sm font-medium text-slate-600 hover:text-slate-900 hover:bg-slate-100 rounded-lg transition-colors"
        >
          Merge Again
        </button>
        <a
          href={downloadUrl}
          download={`merged_workbook_${new Date().getTime()}.xlsx`}
          className="flex items-center gap-2 px-6 py-2.5 bg-green-600 hover:bg-green-700 text-white text-sm font-medium rounded-lg shadow-sm hover:shadow transition-all transform hover:-translate-y-0.5 active:translate-y-0"
        >
          <Download className="w-4 h-4" />
          Download Merged File
        </a>
      </div>
    );
  }

  return (
    <div className="flex items-center justify-end w-full">
      <button
        onClick={onMerge}
        disabled={fileCount < 1 || isProcessing}
        className={`
          flex items-center gap-2 px-8 py-3 rounded-lg font-medium text-sm shadow-sm transition-all
          ${fileCount < 1 || isProcessing
            ? 'bg-slate-200 text-slate-400 cursor-not-allowed'
            : 'bg-blue-600 hover:bg-blue-700 text-white shadow-blue-200 hover:shadow-lg transform hover:-translate-y-0.5 active:translate-y-0'
          }
        `}
      >
        {isProcessing ? (
          <>
            <Loader2 className="w-4 h-4 animate-spin" />
            Merging...
          </>
        ) : (
          <>
            <Merge className="w-4 h-4" />
            Merge {fileCount > 0 ? `${fileCount} Files` : 'Files'}
          </>
        )}
      </button>
    </div>
  );
};