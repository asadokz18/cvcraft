import { createContext, useContext } from 'react';

/** Shares the CV being edited with every builder panel and step. */
const BuilderContext = createContext(null);
export const BuilderProvider = BuilderContext.Provider;
export const useBuilder = () => useContext(BuilderContext);
