// hooks/usePersistedFiles.ts
import { useState, useEffect } from 'react';

export interface FileFormData {
  creditReport: File | null;
  secureAsset: File | null;
  proofOfIncome: File | null;
}

export const usePersistedFiles = (key: string) => {
  const [files, setFiles] = useState<FileFormData>({
    creditReport: null,
    secureAsset: null,
    proofOfIncome: null
  });
  

//   const [fileUrls, setFileUrls] = useState<FileFormData>({
//     creditReport: null,
//     secureAsset: null,
//     proofOfIncome: null
//   });

  // ✅ CORREGIDO: Este useState debe estar DENTRO del hook
  const [isAlreadySubmitted, setIsAlreadySubmitted] = useState(() => {
    try {
      return localStorage.getItem(`${key}-submitted`) === 'true';
    } catch {
      return false;
    }
  });
  console.log('🔄 usePersistedFiles - isAlreadySubmitted:', isAlreadySubmitted);

  // ✅ CORREGIDO: Este useEffect debe estar DENTRO del hook
  useEffect(() => {
    localStorage.setItem(`${key}-submitted`, isAlreadySubmitted.toString());
  }, [isAlreadySubmitted, key]);

  // Convertir File a base64 para guardar en localStorage
  const fileToBase64 = (file: File): Promise<string> => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.readAsDataURL(file);
      reader.onload = () => resolve(reader.result as string);
      reader.onerror = error => reject(error);
    });
  };

  // Convertir base64 a File
  const base64ToFile = (base64: string, filename: string): File => {
    const arr = base64.split(',');
    const mime = arr[0].match(/:(.*?);/)![1];
    const bstr = atob(arr[1]);
    let n = bstr.length;
    const u8arr = new Uint8Array(n);
    
    while (n--) {
      u8arr[n] = bstr.charCodeAt(n);
    }
    
    return new File([u8arr], filename, { type: mime });
  };

  // Cargar archivos desde localStorage
  useEffect(() => {
    const loadFiles = async () => {
      try {
        const savedFiles = localStorage.getItem(`${key}-files`);
        if (savedFiles) {
          const parsedFiles = JSON.parse(savedFiles);
          const loadedFiles: FileFormData = {
            creditReport: null,
            secureAsset: null,
            proofOfIncome: null
          };

          // Convertir base64 de vuelta a File objects
          if (parsedFiles.creditReport) {
            loadedFiles.creditReport = base64ToFile(
              parsedFiles.creditReport.data, 
              parsedFiles.creditReport.name
            );
          }
          if (parsedFiles.secureAsset) {
            loadedFiles.secureAsset = base64ToFile(
              parsedFiles.secureAsset.data, 
              parsedFiles.secureAsset.name
            );
          }
          if (parsedFiles.proofOfIncome) {
            loadedFiles.proofOfIncome = base64ToFile(
              parsedFiles.proofOfIncome.data, 
              parsedFiles.proofOfIncome.name
            );
          }

          setFiles(loadedFiles);
        }
      } catch (error) {
        console.error(`Error loading ${key} files from localStorage:`, error);
      }
    };

    loadFiles();
  }, [key]);

  // Guardar archivos en localStorage
  const saveFiles = async (newFiles: FileFormData) => {
    try {
      const filesToSave: any = {};

      // Convertir File objects a base64 para guardar
      if (newFiles.creditReport) {
        filesToSave.creditReport = {
          name: newFiles.creditReport.name,
          data: await fileToBase64(newFiles.creditReport)
        };
      }
      if (newFiles.secureAsset) {
        filesToSave.secureAsset = {
          name: newFiles.secureAsset.name,
          data: await fileToBase64(newFiles.secureAsset)
        };
      }
      if (newFiles.proofOfIncome) {
        filesToSave.proofOfIncome = {
          name: newFiles.proofOfIncome.name,
          data: await fileToBase64(newFiles.proofOfIncome)
        };
      }

      localStorage.setItem(`${key}-files`, JSON.stringify(filesToSave));
    } catch (error) {
      console.error(`Error saving ${key} files to localStorage:`, error);
    }
  };

  const setFile = async (field: keyof FileFormData, file: File | null) => {
    const newFiles = {
      ...files,
      [field]: file
    };
    
    setFiles(newFiles);
    
    // Guardar en localStorage
    if (file) {
      await saveFiles(newFiles);
    } else {
      // Si se elimina un archivo, guardar el estado actual
      await saveFiles(newFiles);
    }
  };

  const clearFiles = () => {
    setFiles({
      creditReport: null,
      secureAsset: null,
      proofOfIncome: null
    });
    localStorage.removeItem(`${key}-files`);
    // También resetear el estado de envío al limpiar archivos
    setIsAlreadySubmitted(false);
  };

  const markAsSubmitted = () => {
    setIsAlreadySubmitted(true);
  };

  const resetSubmission = () => {
    setIsAlreadySubmitted(false);
  };

  return {
    files,
    setFile,
    clearFiles,
    isAlreadySubmitted,
    markAsSubmitted,
    resetSubmission,
    allFilesSelected: files.creditReport && files.secureAsset && files.proofOfIncome,
    // Helpers para obtener nombres de archivos
    fileNames: {
      creditReport: files.creditReport?.name || null,
      secureAsset: files.secureAsset?.name || null,
      proofOfIncome: files.proofOfIncome?.name || null
    }
  };
};