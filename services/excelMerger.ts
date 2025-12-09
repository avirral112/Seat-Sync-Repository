import * as XLSX from 'xlsx';

/**
 * Reads a file and returns an ArrayBuffer.
 */
const readFileAsArrayBuffer = (file: File): Promise<ArrayBuffer> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      if (e.target?.result instanceof ArrayBuffer) {
        resolve(e.target.result);
      } else {
        reject(new Error('Failed to read file as ArrayBuffer'));
      }
    };
    reader.onerror = () => reject(new Error('File read error'));
    reader.readAsArrayBuffer(file);
  });
};

/**
 * Sanitizes a string to be a valid Excel sheet name.
 * Rules:
 * - Max 31 characters
 * - No : \ / ? * [ ]
 * - Cannot be empty
 */
const sanitizeSheetName = (name: string): string => {
  // Replace invalid characters with underscore. 
  // Regex: matches : \ / ? * [ ] 
  // Note: / must be escaped as \/ inside regex literal
  let sanitized = name.replace(/[:\\/?*\[\]]/g, "_");
  
  // Truncate to 31 characters
  if (sanitized.length > 31) {
    sanitized = sanitized.substring(0, 31);
  }
  
  // Ensure it's not empty
  if (!sanitized || sanitized.trim().length === 0) {
    sanitized = "Sheet";
  }
  
  return sanitized;
};

/**
 * Merges multiple Excel files into a single workbook.
 * Handles sheet name collisions by renaming duplicates.
 */
export const mergeExcelFiles = async (files: File[]): Promise<Blob> => {
  if (files.length === 0) {
    throw new Error('No files provided');
  }

  // Create a new empty workbook for the output
  const outputWorkbook = XLSX.utils.book_new();
  const usedSheetNames = new Set<string>();

  for (const file of files) {
    try {
      const data = await readFileAsArrayBuffer(file);
      const isCSV = file.name.toLowerCase().endsWith('.csv');
      
      const workbook = XLSX.read(data, { 
        type: 'array',
        cellStyles: true,
        cellDates: true,
        cellNF: true,
        sheetStubs: true
      });

      // Iterate through each sheet in the current workbook
      workbook.SheetNames.forEach((sheetName) => {
        const worksheet = workbook.Sheets[sheetName];
        
        // 1. Determine base sheet name
        // For CSVs, internal sheet name is usually "Sheet1", so we prefer the filename.
        // For Excel, we prefer the internal sheet name.
        let rawSheetName = sheetName;
        if (isCSV) {
          rawSheetName = file.name.replace(/\.[^/.]+$/, ""); // remove extension
        }

        // 2. Sanitize (handles invalid chars)
        let finalSheetName = sanitizeSheetName(rawSheetName);
        
        // 3. Check for collisions
        if (usedSheetNames.has(finalSheetName)) {
            // Clean filename for suffix usage
            const cleanFileName = file.name
                .replace(/\.[^/.]+$/, "")
                .replace(/[^a-zA-Z0-9]/g, "_")
                .replace(/_+/g, "_");
            
            // Try appending filename (skip if we already used filename for the base name i.e. CSV)
            if (!isCSV) {
              const composedName = `${finalSheetName}_${cleanFileName}`;
              finalSheetName = sanitizeSheetName(composedName);
            }
        }

        // 4. Resolve remaining collisions with counter
        let counter = 1;
        while (usedSheetNames.has(finalSheetName)) {
            const suffix = `_${counter}`;
            const availableLength = 31 - suffix.length;
            
            // Take the substring of the current finalSheetName to fit the suffix
            const base = finalSheetName.substring(0, availableLength);
            finalSheetName = `${base}${suffix}`;
            counter++;
        }

        // Add sheet to output workbook
        usedSheetNames.add(finalSheetName);
        XLSX.utils.book_append_sheet(outputWorkbook, worksheet, finalSheetName);
      });

    } catch (error) {
      console.error(`Error processing file ${file.name}:`, error);
      let msg = `Failed to process ${file.name}.`;
      if (error instanceof Error) {
        msg += ` ${error.message}`;
      }
      throw new Error(msg);
    }
  }

  // Write output to blob
  const wbout = XLSX.write(outputWorkbook, { 
    bookType: 'xlsx', 
    type: 'array',
    bookSST: false 
  });
  
  return new Blob([wbout], { type: 'application/octet-stream' });
};