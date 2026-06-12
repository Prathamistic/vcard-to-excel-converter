
import React, { useState, useCallback } from 'react';
import { parseVcfContent } from './vcardParser';
import { Contact, ParseResult } from './types';

// Using global XLSX library loaded in index.html
declare const XLSX: any;

export default function App() {
  const [files, setFiles] = useState<File[]>([]);
  const [isProcessing, setIsProcessing] = useState(false);
  const [results, setResults] = useState<Contact[]>([]);
  const [status, setStatus] = useState<string>('');
  const [error, setError] = useState<string | null>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      // Fix: Explicitly cast Array.from result to File[] to ensure the 'name' property is accessible
      const selectedFiles = Array.from(e.target.files) as File[];
      const validFiles = selectedFiles.filter(f => f.name.toLowerCase().endsWith('.vcf'));
      
      if (validFiles.length !== selectedFiles.length) {
        setError('Some files were skipped. Only .vcf files are supported.');
      } else {
        setError(null);
      }
      
      setFiles(validFiles);
      setResults([]);
      setStatus(`${validFiles.length} file(s) ready for conversion.`);
    }
  };

  const processFiles = async () => {
    if (files.length === 0) return;

    setIsProcessing(true);
    setStatus('Parsing vCard files...');
    setError(null);

    const allContacts: Contact[] = [];

    try {
      for (const file of files) {
        const text = await file.text();
        const parsedContacts = parseVcfContent(text);
        allContacts.push(...parsedContacts);
      }

      if (allContacts.length === 0) {
        setError('No valid contact data found in the uploaded files.');
        setStatus('');
      } else {
        setResults(allContacts);
        setStatus(`Successfully parsed ${allContacts.length} contacts! Click below to download.`);
      }
    } catch (err) {
      console.error(err);
      setError('An error occurred while processing the files. Please ensure they are valid vCard files.');
    } finally {
      setIsProcessing(false);
    }
  };

  const downloadExcel = () => {
    if (results.length === 0) return;

    const worksheet = XLSX.utils.json_to_sheet(results);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, "Contacts");

    // Auto-size columns (rough approximation)
    const maxWidths = results.reduce((acc: any, contact: Contact) => {
      (Object.keys(contact) as Array<keyof Contact>).forEach(key => {
        const val = String(contact[key] || '');
        acc[key] = Math.max(acc[key] || 10, val.length);
      });
      return acc;
    }, {});
    
    worksheet['!cols'] = Object.keys(maxWidths).map(key => ({ wch: maxWidths[key] + 2 }));

    XLSX.writeFile(workbook, "contacts_converted.xlsx");
  };

  const reset = () => {
    setFiles([]);
    setResults([]);
    setStatus('');
    setError(null);
  };

  return (
    <div className="min-h-screen py-12 px-4 sm:px-6 lg:px-8 bg-slate-50">
      <div className="max-w-3xl mx-auto">
        {/* Header */}
        <div className="text-center mb-10">
          <div className="inline-flex items-center justify-center p-3 bg-blue-600 rounded-xl shadow-lg mb-4">
            <svg className="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
            </svg>
          </div>
          <h1 className="text-3xl font-extrabold text-gray-900 sm:text-4xl">
            vCard to Excel Converter
          </h1>
          <p className="mt-3 text-lg text-gray-500">
            Convert your .vcf contacts to a clean .xlsx spreadsheet in seconds.
          </p>
        </div>

        {/* Main Content Card */}
        <div className="bg-white shadow-2xl rounded-2xl overflow-hidden border border-gray-100">
          <div className="p-8">
            <div className="space-y-6">
              {/* File Drop Zone */}
              <div className="relative border-2 border-dashed border-gray-300 rounded-xl p-8 transition-all hover:border-blue-400 bg-gray-50 group">
                <input
                  type="file"
                  multiple
                  accept=".vcf"
                  onChange={handleFileChange}
                  className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10"
                />
                <div className="text-center">
                  <svg className="mx-auto h-12 w-12 text-gray-400 group-hover:text-blue-500 transition-colors" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 13h6m-3-3v6m5 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                  </svg>
                  <p className="mt-2 text-sm text-gray-600">
                    <span className="font-semibold text-blue-600">Click to upload</span> or drag and drop
                  </p>
                  <p className="mt-1 text-xs text-gray-500">vCard files only (.vcf)</p>
                </div>
              </div>

              {/* File List */}
              {files.length > 0 && results.length === 0 && (
                <div className="bg-blue-50 rounded-lg p-4">
                  <h3 className="text-sm font-medium text-blue-800 mb-2">Files Selected:</h3>
                  <ul className="text-sm text-blue-700 space-y-1">
                    {files.slice(0, 5).map((f, i) => (
                      <li key={i} className="flex items-center">
                        <svg className="w-4 h-4 mr-2" fill="currentColor" viewBox="0 0 20 20"><path d="M4 4a2 2 0 012-2h4.586A1 1 0 0111.293 2.707l5 5a1 1 0 01.293.707V16a2 2 0 01-2 2H6a2 2 0 01-2-2V4z" /></svg>
                        {f.name}
                      </li>
                    ))}
                    {files.length > 5 && <li>...and {files.length - 5} more</li>}
                  </ul>
                </div>
              )}

              {/* Status / Errors */}
              {error && (
                <div className="bg-red-50 border-l-4 border-red-400 p-4 rounded text-red-700 text-sm animate-pulse">
                  {error}
                </div>
              )}
              {status && !error && (
                <div className="bg-green-50 border-l-4 border-green-400 p-4 rounded text-green-700 text-sm">
                  {status}
                </div>
              )}

              {/* Actions */}
              <div className="flex flex-col sm:flex-row gap-4">
                {results.length === 0 ? (
                  <button
                    onClick={processFiles}
                    disabled={files.length === 0 || isProcessing}
                    className={`flex-1 py-3 px-6 rounded-xl font-bold text-white shadow-lg transition-all transform active:scale-95 ${
                      files.length === 0 || isProcessing 
                        ? 'bg-gray-400 cursor-not-allowed' 
                        : 'bg-blue-600 hover:bg-blue-700 hover:shadow-xl'
                    }`}
                  >
                    {isProcessing ? (
                      <span className="flex items-center justify-center">
                        <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" fill="none" viewBox="0 0 24 24">
                          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                        </svg>
                        Processing...
                      </span>
                    ) : 'Convert to Excel'}
                  </button>
                ) : (
                  <>
                    <button
                      onClick={downloadExcel}
                      className="flex-1 py-3 px-6 rounded-xl font-bold text-white bg-green-600 hover:bg-green-700 shadow-lg hover:shadow-xl transition-all transform active:scale-95 flex items-center justify-center"
                    >
                      <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
                      </svg>
                      Download .xlsx File
                    </button>
                    <button
                      onClick={reset}
                      className="py-3 px-6 rounded-xl font-bold text-gray-600 bg-gray-100 hover:bg-gray-200 transition-all transform active:scale-95"
                    >
                      Start Over
                    </button>
                  </>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Footer / Academic Note */}
        <div className="mt-12 text-center text-sm text-gray-500 space-y-2">
          <p>Academic Project Submission: vCard Conversion Utility</p>
          <div className="flex justify-center space-y-0 space-x-4">
             <a href="#" className="hover:text-blue-600 transition-colors">Documentation</a>
             <span>•</span>
             <a href="#" className="hover:text-blue-600 transition-colors">vcf2csv Core Logic</a>
          </div>
        </div>
      </div>
    </div>
  );
}
