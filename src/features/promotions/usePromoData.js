// Feature: Promotions · owner 2418784
// Retrieves fixed promotion data through HTTP
import { useState, useEffect } from 'react'

export function usePromoData() {
  const [promoData, setPromoData] = useState({ //Stores the retrieved data in React state.
    discountPresets: [],
    vendorGuidelines: [],
    studentGuidelines: [],
  })

  useEffect(() => {
    fetch('/data/promotions.json')
      .then((res) => {
        if (!res.ok) {
          throw new Error('Unable to load promotion data.') 
        }

        return res.json()
      })
      .then(setPromoData)
      .catch((err) => console.error(err)) //If the JSON request fails, the error is logged in the browser console, and promoData retains its initial empty arrays.
  }, [])

  return promoData
}
//The JSON file is an enhancement, not a dependency of the core promotion functionality.
//If request failed, functionalities still works