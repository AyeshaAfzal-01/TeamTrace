import {useState,useEffect,useCallback} from 'react';
// Loads data from fn on mount and returns [data, reload].
export function useApi(fn){
  const [d,setD]=useState(null);
  const load=useCallback(()=>fn().then(setD),[fn]);
  useEffect(()=>{load()},[load]);
  return [d,load];
}
