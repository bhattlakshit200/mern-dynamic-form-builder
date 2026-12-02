import { createContext, useCallback, useContext, useMemo, useRef, useState } from 'react';

const BuilderContext = createContext(null);

export function BuilderProvider({ children }) {
  const handlersRef = useRef(null);
  const [isBuilderActive, setIsBuilderActive] = useState(false);

  const registerBuilder = useCallback((handlers) => {
    handlersRef.current = handlers;
    setIsBuilderActive(true);
  }, []);

  const unregisterBuilder = useCallback(() => {
    handlersRef.current = null;
    setIsBuilderActive(false);
  }, []);

  const addFieldFromPalette = useCallback((type) => {
    handlersRef.current?.onAddField?.(type);
  }, []);

  const startPaletteDrag = useCallback((type) => {
    handlersRef.current?.onDragTypeStart?.(type);
  }, []);

  const endPaletteDrag = useCallback(() => {
    handlersRef.current?.onDragTypeEnd?.();
  }, []);

  const value = useMemo(
    () => ({
      isBuilderActive,
      registerBuilder,
      unregisterBuilder,
      addFieldFromPalette,
      startPaletteDrag,
      endPaletteDrag,
    }),
    [
      isBuilderActive,
      registerBuilder,
      unregisterBuilder,
      addFieldFromPalette,
      startPaletteDrag,
      endPaletteDrag,
    ]
  );

  return (
    <BuilderContext.Provider value={value}>{children}</BuilderContext.Provider>
  );
}

export const useBuilderContext = () => useContext(BuilderContext);
