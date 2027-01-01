import { createContext, useContext } from 'react'
import type { SachetLoad } from './sachet'

export const SachetContext = createContext<SachetLoad>({ state: 'loading' })

export function useSachet(): SachetLoad {
  return useContext(SachetContext)
}
