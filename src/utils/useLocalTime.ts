// The time right now in a place (a time zone like 'Asia/Beirut'), updated as each minute starts.

import { useEffect, useState } from 'react'

export interface LocalTime {
  hours: number // 0–23
  minutes: number
  label: string // '14:32'
}

function timeIn(timeZone: string): LocalTime {
  const parts = new Intl.DateTimeFormat('en-GB', { timeZone, hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).formatToParts(new Date())
  const part = (type: string) => parts.find((item) => item.type === type)?.value ?? '00'
  return { hours: Number(part('hour')), minutes: Number(part('minute')), label: `${part('hour')}:${part('minute')}` }
}

export function useLocalTime(timeZone: string) {
  const [time, setTime] = useState(() => timeIn(timeZone))
  useEffect(() => {
    let timer = 0
    const update = () => {
      setTime(timeIn(timeZone))
      // Again just after the next minute starts.
      timer = window.setTimeout(update, 60_050 - (Date.now() % 60_000))
    }
    update()
    return () => window.clearTimeout(timer)
  }, [timeZone])
  return time
}
