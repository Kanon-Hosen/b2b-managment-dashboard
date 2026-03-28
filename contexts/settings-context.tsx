"use client"

import * as React from "react"

interface SettingsContextValue {
    usdtToBdtRate: number
}

const SettingsContext = React.createContext<SettingsContextValue>({ usdtToBdtRate: 110 })

export function SettingsProvider({ children }: { children: React.ReactNode }) {
    const [usdtToBdtRate, setUsdtToBdtRate] = React.useState(110)

    React.useEffect(() => {
        fetch("/api/admin/settings")
            .then(r => r.ok ? r.json() : null)
            .then(d => { if (d?.usdtToBdtRate) setUsdtToBdtRate(d.usdtToBdtRate) })
            .catch(() => {})
    }, [])

    return (
        <SettingsContext.Provider value={{ usdtToBdtRate }}>
            {children}
        </SettingsContext.Provider>
    )
}

export function useSettings() {
    return React.useContext(SettingsContext)
}
