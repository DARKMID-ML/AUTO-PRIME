/**
 * Hook catalogue : liste des véhicules depuis le backend.
 *
 * Source unique : l'API (`GET /api/vehicules`). Une réponse du serveur, même
 * vide, fait foi. Si l'API est injoignable, la liste reste vide et `enLigne`
 * vaut false : aucun repli sur des données locales.
 */
import { useEffect, useState } from "react"
import { apiGet } from "@/config/api"
import type { Vehicule } from "@/types/vehicule"

export function useVehicules() {
  const [vehicules, setVehicules] = useState<Vehicule[]>([])
  const [charge, setCharge] = useState(true)
  const [enLigne, setEnLigne] = useState(false)

  useEffect(() => {
    let vivant = true
    apiGet<Vehicule[]>("/api/vehicules").then(
      (donnees) => {
        if (!vivant) return
        if (donnees !== null) {
          setVehicules(donnees)
          setEnLigne(true)
        }
        setCharge(false)
      },
      () => {
        if (vivant) setCharge(false)
      },
    )
    return () => {
      vivant = false
    }
  }, [])

  return { vehicules, charge, enLigne }
}
