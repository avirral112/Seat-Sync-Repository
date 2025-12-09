import React, { useState, useCallback } from 'react';
import { Layout } from './components/Layout';
import { FileUploader } from './components/FileUploader';
import { FileList } from './components/FileList';
import { MergeControls } from './components/MergeControls';
import { mergeExcelFiles } from './services/excelMerger';
import { UploadedFile, MergeStatus } from './types';
import { AlertCircle, CheckCircle2, FileSpreadsheet } from 'lucide-react';

export default function App() {
  const [files, setFiles] = useState<UploadedFile[]>([]);
  const [status, setStatus] = useState<MergeStatus>('idle');
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [downloadUrl, setDownloadUrl] = useState<string | null>(null);

  const handleFilesSelected = useCallback((newFiles: File[]) => {
    const uploadedFiles: UploadedFile[] = newFiles.map((file) => ({
      id: Math.random().toString(36).substring(7),
      file,
      name: file.name,
      size: file.size,
    }));
    setFiles((prev) => [...prev, ...uploadedFiles]);
    // Reset status if we add new files after a successful merge
    if (status === 'success') {
      setStatus('idle');
      setDownloadUrl(null);
    }
  }, [status]);

  const handleRemoveFile = useCallback((id: string) => {
    setFiles((prev) => prev.filter((f) => f.id !== id));
    if (status === 'success') {
      setStatus('idle');
      setDownloadUrl(null);
    }
  }, [status]);

  const handleMerge = useCallback(async () => {
    if (files.length === 0) return;

    setStatus('processing');
    setErrorMessage(null);
    setDownloadUrl(null);

    try {
      const rawFiles = files.map((f) => f.file);
      const blob = await mergeExcelFiles(rawFiles);
      const url = URL.createObjectURL(blob);
      setDownloadUrl(url);
      setStatus('success');
    } catch (error) {
      console.error('Merge error:', error);
      setStatus('error');
      setErrorMessage(error instanceof Error ? error.message : 'An unexpected error occurred during the merge.');
    }
  }, [files]);

  return (
    <Layout>
      <div className="max-w-4xl mx-auto space-y-8">
        
        {/* Header Section */}
        <div className="text-center space-y-4">
          <div className="inline-flex items-center justify-center p-3 bg-blue-100 rounded-full mb-4">
            <FileSpreadsheet className="w-8 h-8 text-blue-600" />
          </div>
          <h1 className="text-4xl font-bold text-slate-900 tracking-tight">Merge Excel Files</h1>
          <p className="text-lg text-slate-600 max-w-2xl mx-auto">
            Combine sheets from multiple Excel workbooks or CSV files into a single file. 
            Preserves sheet names and data integrity.
          </p>
        </div>

        {/* Main Workspace */}
        <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
          <div className="p-6 md:p-8 space-y-8">
            
            <FileUploader onFilesSelected={handleFilesSelected} disabled={status === 'processing'} />

            {files.length > 0 && (
              <div className="animate-in fade-in slide-in-from-bottom-4 duration-500">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-lg font-semibold text-slate-800">
                    Files to Merge <span className="text-slate-400 font-normal ml-2">({files.length})</span>
                  </h3>
                  <button 
                    onClick={() => setFiles([])}
                    className="text-sm text-red-500 hover:text-red-700 font-medium transition-colors"
                    disabled={status === 'processing'}
                  >
                    Clear All
                  </button>
                </div>
                <FileList files={files} onRemove={handleRemoveFile} disabled={status === 'processing'} />
              </div>
            )}

            {/* Error Message */}
            {status === 'error' && (
              <div className="p-4 bg-red-50 border border-red-200 rounded-xl flex items-start gap-3 text-red-700 animate-in fade-in">
                <AlertCircle className="w-5 h-5 flex-shrink-0 mt-0.5" />
                <div>
                  <h4 className="font-semibold">Merge Failed</h4>
                  <p className="text-sm opacity-90">{errorMessage}</p>
                </div>
              </div>
            )}

            {/* Success Message */}
            {status === 'success' && (
              <div className="p-4 bg-green-50 border border-green-200 rounded-xl flex items-start gap-3 text-green-700 animate-in fade-in">
                <CheckCircle2 className="w-5 h-5 flex-shrink-0 mt-0.5" />
                <div>
                  <h4 className="font-semibold">Merge Complete!</h4>
                  <p className="text-sm opacity-90">Your files have been successfully merged into a single workbook.</p>
                </div>
              </div>
            )}

          </div>
          
          {/* Footer Actions */}
          <div className="bg-slate-50 px-6 py-4 border-t border-slate-100 flex items-center justify-between">
             <div className="text-xs text-slate-500 hidden sm:block">
               Supported formats: .xlsx, .xls, .csv
             </div>
             <MergeControls 
               fileCount={files.length} 
               status={status} 
               onMerge={handleMerge} 
               downloadUrl={downloadUrl} 
             />
          </div>
        </div>

        {/* Info / FAQ Section */}
        <div className="grid md:grid-cols-3 gap-6 text-sm text-slate-600">
          <div className="bg-white p-4 rounded-xl shadow-sm border border-slate-100">
            <h4 className="font-semibold text-slate-900 mb-2">Private & Secure</h4>
            <p>All processing happens in your browser. Your files are never uploaded to a server.</p>
          </div>
          <div className="bg-white p-4 rounded-xl shadow-sm border border-slate-100">
            <h4 className="font-semibold text-slate-900 mb-2">Smart Renaming</h4>
            <p>Duplicate sheet names are automatically handled to avoid conflicts (e.g., Sheet1_file2).</p>
          </div>
          <div className="bg-white p-4 rounded-xl shadow-sm border border-slate-100">
            <h4 className="font-semibold text-slate-900 mb-2">Fast Processing</h4>
            <p>Optimized for performance to handle large files quickly without freezing your browser.</p>
          </div>
        </div>

      </div>
    </Layout>
  );
}