import { createContext, useCallback, useContext, useEffect, useMemo, useReducer, useRef, type ReactNode } from 'react';
import { getCollection } from '../catalogue/collections';
import { reconcileDerived } from '../domain/compatibility';
import { applyPatch, applyPreset, cloneConfig, defaultConfig, seedFromFabric, type DesignConfig, type DesignPatch } from '../domain/config';
import { emptyContact, type ContactInput } from '../domain/contact';
import { emptyMeasurements, type MeasurementInput } from '../domain/measurements';
import { clearConfig, loadConfig, saveConfig } from '../domain/storage';
import { validateFiles, type UploadRejection } from '../domain/uploads';
import type { ColourId } from '../catalogue/types';

export interface Photo {
  id: string;
  file: File;
  url: string;
}

interface State {
  config: DesignConfig;
  /** Last automatic adjustment, announced to screen readers and shown in the studio. */
  notes: string[];
  measurements: MeasurementInput;
  contact: ContactInput;
  photos: Photo[];
}

type Action =
  | { type: 'patch'; patch: DesignPatch; reconcile: boolean }
  | { type: 'replace'; config: DesignConfig; notes: string[] }
  | { type: 'measurements'; value: MeasurementInput }
  | { type: 'contact'; value: ContactInput }
  | { type: 'photos'; value: Photo[] }
  | { type: 'reset-design' }
  | { type: 'reset-all' };

function reducer(state: State, action: Action): State {
  switch (action.type) {
    case 'patch': {
      const patched = applyPatch(state.config, action.patch);
      if (!action.reconcile) return { ...state, config: patched, notes: [] };
      const { config, notes } = reconcileDerived(patched);
      return { ...state, config, notes };
    }
    case 'replace':
      return { ...state, config: action.config, notes: action.notes };
    case 'measurements':
      return { ...state, measurements: action.value };
    case 'contact':
      return { ...state, contact: action.value };
    case 'photos':
      return { ...state, photos: action.value };
    case 'reset-design':
      return { ...state, config: cloneConfig(defaultConfig), notes: [] };
    case 'reset-all':
      return { config: cloneConfig(defaultConfig), notes: [], measurements: emptyMeasurements(), contact: emptyContact(), photos: [] };
  }
}

interface DesignApi extends State {
  update: (patch: DesignPatch) => void;
  /** Apply a suggested fix exactly as offered. */
  applyFix: (patch: DesignPatch) => void;
  startFromCollection: (id: string) => boolean;
  startFromFabric: (fabricId: string, colourId?: ColourId) => void;
  resetDesign: () => void;
  resetEverything: () => void;
  setMeasurements: (value: MeasurementInput) => void;
  setContact: (value: ContactInput) => void;
  addPhotos: (files: File[]) => UploadRejection[];
  removePhoto: (id: string) => void;
  replacePhoto: (id: string, file: File) => UploadRejection[];
}

const DesignContext = createContext<DesignApi | null>(null);

let photoSeq = 0;

export function DesignProvider({ children, initialConfig }: { children: ReactNode; initialConfig?: DesignConfig }) {
  const [state, dispatch] = useReducer(reducer, undefined, () => ({
    config: initialConfig ?? loadConfig(),
    notes: [],
    measurements: emptyMeasurements(),
    contact: emptyContact(),
    photos: [],
  }));

  // Persist only the non-sensitive configuration.
  useEffect(() => saveConfig(state.config), [state.config]);

  // Revoke every object URL when the provider unmounts (tab navigation away, tests).
  const photosRef = useRef<Photo[]>(state.photos);
  photosRef.current = state.photos;
  useEffect(() => () => photosRef.current.forEach((p) => URL.revokeObjectURL(p.url)), []);

  const update = useCallback((patch: DesignPatch) => {
    const touchesStructure = patch.mount !== undefined || patch.main?.heading !== undefined || patch.sheer?.heading !== undefined;
    dispatch({ type: 'patch', patch: { ...patch, presetId: patch.presetId ?? null }, reconcile: touchesStructure });
  }, []);

  const applyFix = useCallback((patch: DesignPatch) => dispatch({ type: 'patch', patch, reconcile: true }), []);

  const startFromCollection = useCallback((id: string) => {
    const c = getCollection(id);
    if (!c) return false;
    dispatch({ type: 'replace', config: applyPreset(c.id, c.preset), notes: [`Started from the ${c.name} collection.`] });
    return true;
  }, []);

  const startFromFabric = useCallback(
    (fabricId: string, colourId?: ColourId) => {
      const next = seedFromFabric(state.config, fabricId, colourId);
      dispatch({ type: 'replace', config: next, notes: ['Fabric added to your design. Your other choices have been kept.'] });
    },
    [state.config],
  );

  const resetDesign = useCallback(() => {
    clearConfig();
    dispatch({ type: 'reset-design' });
  }, []);

  const resetEverything = useCallback(() => {
    photosRef.current.forEach((p) => URL.revokeObjectURL(p.url));
    clearConfig();
    dispatch({ type: 'reset-all' });
  }, []);

  const addPhotos = useCallback((files: File[]) => {
    const { accepted, rejected } = validateFiles(photosRef.current.length, files);
    if (accepted.length) {
      const added = accepted.map((file) => ({ id: `photo-${++photoSeq}`, file, url: URL.createObjectURL(file) }));
      dispatch({ type: 'photos', value: [...photosRef.current, ...added] });
    }
    return rejected;
  }, []);

  const removePhoto = useCallback((id: string) => {
    const target = photosRef.current.find((p) => p.id === id);
    if (target) URL.revokeObjectURL(target.url);
    dispatch({ type: 'photos', value: photosRef.current.filter((p) => p.id !== id) });
  }, []);

  const replacePhoto = useCallback((id: string, file: File) => {
    const { accepted, rejected } = validateFiles(photosRef.current.length - 1, [file]);
    const fresh = accepted[0];
    if (fresh) {
      dispatch({
        type: 'photos',
        value: photosRef.current.map((p) => {
          if (p.id !== id) return p;
          URL.revokeObjectURL(p.url);
          return { id: `photo-${++photoSeq}`, file: fresh, url: URL.createObjectURL(fresh) };
        }),
      });
    }
    return rejected;
  }, []);

  const api = useMemo<DesignApi>(
    () => ({
      ...state,
      update,
      applyFix,
      startFromCollection,
      startFromFabric,
      resetDesign,
      resetEverything,
      setMeasurements: (value) => dispatch({ type: 'measurements', value }),
      setContact: (value) => dispatch({ type: 'contact', value }),
      addPhotos,
      removePhoto,
      replacePhoto,
    }),
    [state, update, applyFix, startFromCollection, startFromFabric, resetDesign, resetEverything, addPhotos, removePhoto, replacePhoto],
  );

  return <DesignContext.Provider value={api}>{children}</DesignContext.Provider>;
}

export function useDesign(): DesignApi {
  const ctx = useContext(DesignContext);
  if (!ctx) throw new Error('useDesign must be used inside DesignProvider');
  return ctx;
}
