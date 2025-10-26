/**
 * Custom hook for breed prediction functionality
 */

import { useState, useCallback } from 'react';
import apiService from '../services/api';
import breedDefinitions from '../data/breedDefinitions';

function normalizeKey(name) {
  return (name || '').trim().replace(/\s+/g, '_');
}

export const useBreedPrediction = () => {
  const [isLoading, setIsLoading] = useState(false);
  const [prediction, setPrediction] = useState(null);
  const [error, setError] = useState(null);

  const predictBreed = useCallback(async (imageFile) => {
    if (!imageFile) {
      setError('No image file provided');
      return;
    }

    setIsLoading(true);
    setError(null);
    setPrediction(null);

    try {
      const result = await apiService.predictBreed(imageFile);
      const pred = result.prediction || {};

      // Try to map to a local definition key based on normalized name
      const key = normalizeKey(pred.breed);
      const localDef = breedDefinitions[key] || breedDefinitions[pred.breed] || null;

      const enriched = {
        breed: pred.breed,
        confidence: pred.confidence ?? 0.85,
        scientific_name: localDef?.scientificName || pred.scientific_name || '',
        other_names: localDef?.otherNames || pred.other_names || [],
        milk_yield: localDef?.milkYield || pred.milk_yield || '',
        regions: localDef?.regions || pred.regions || [],
        key_features: localDef?.keyFeatures || pred.key_features || [],
        description: localDef?.additionalInfo || pred.description || '',
      };

      setPrediction(enriched);
      return { prediction: enriched };
    } catch (err) {
      const errorMessage = err.message || 'Failed to predict breed';
      setError(errorMessage);
      throw err;
    } finally {
      setIsLoading(false);
    }
  }, []);

  const clearPrediction = useCallback(() => {
    setPrediction(null);
    setError(null);
  }, []);

  return {
    isLoading,
    prediction,
    error,
    predictBreed,
    clearPrediction,
  };
};
