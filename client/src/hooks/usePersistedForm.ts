// hooks/usePersistedForm.ts
import { useState, useEffect } from 'react';

export const usePersistedForm = <T>(key: string, initialValue: T) => {
  const [formData, setFormData] = useState<T>(() => {
    try {
      const item = window.localStorage.getItem(key);
      return item ? JSON.parse(item) : initialValue;
    } catch (error) {
      console.error(`Error loading ${key} from localStorage:`, error);
      return initialValue;
    }
  });

  useEffect(() => {
    try {
      window.localStorage.setItem(key, JSON.stringify(formData));
    } catch (error) {
      console.error(`Error saving ${key} to localStorage:`, error);
    }
  }, [formData, key]);

  return [formData, setFormData] as const;
};