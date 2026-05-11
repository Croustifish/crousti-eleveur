import { useMemo, useState } from 'react'

const API_HOST = 'https://europe.albion-online-data.com'
const SEVEN_DAYS_MS = 7 * 24 * 60 * 60 * 1000
const CITIES = ['Bridgewatch', 'Fort Sterling', 'Lymhurst', 'Martlock', 'Thetford', 'Caerleon']
const TIERS = ['All', 'T3', 'T4', 'T5', 'T6', 'T7', 'T8']
const GROUPS = ['All', 'Normal', 'Rare']
const FAMILIES = ['All', 'Horse', 'Ox', 'Armored Horse', 'Stag', 'Moose', 'Swiftclaw', 'Direwolf', 'Boar', 'Bear', 'Lizard']

const NPC_BABY_PRICE = {
  T3: 28900,
  T4: 86700,
  T5: 260100,
  T6: 780300,
  T7: 2340900,
  T8: 7022700,
}

const FOOD_POOLS = {
  crops: [
    { id: 'T1_CARROT', name: 'Carrots' },
    { id: 'T2_BEAN', name: 'Beans' },
    { id: 'T3_WHEAT', name: 'Wheat' },
    { id: 'T4_TURNIP', name: 'Turnips' },
    { id: 'T5_CABBAGE', name: 'Cabbage' },
    { id: 'T6_POTATO', name: 'Potatoes' },
    { id: 'T7_CORN', name: 'Corn' },
    { id: 'T8_PUMPKIN', name: 'Pumpkins' },
  ],
  meat: [
    { id: 'T3_MEAT', name: 'Raw Chicken' },
    { id: 'T4_MEAT', name: 'Raw Goat' },
    { id: 'T5_MEAT', name: 'Raw Goose' },
    { id: 'T6_MEAT', name: 'Raw Mutton' },
    { id: 'T7_MEAT', name: 'Raw Pork' },
    { id: 'T8_MEAT', name: 'Raw Beef' },
  ],
}

function fmt(value) {
  const n = Number(value)
  if (!Number.isFinite(n)) return '—'
  return `${Math.round(n).toLocaleString()} silver`
}

function pct(value) {
  return `${Number(value || 0).toFixed(1)}%`
}

function k(mountId, field, city = 'global') {
  return `${mountId}:${field}:${city}`
}

function iconUrl(itemId) {
  return itemId ? `https://render.albiononline.com/v1/item/${itemId}.png` : ''
}

function normal({ id, name, tier, family, babyName, finalName, finalId, craftName, craftId, craftQty, foodQty, growHours, baseReturn, focusReturn }) {
  return {
    id,
    name,
    tier,
    group: 'Normal',
    family,
    babyName,
    finalName,
    finalId,
    babyId: null,
    fixedBabyPrice: NPC_BABY_PRICE[tier],
    foodPool: 'crops',
    foodQty,
    craftName,
    craftId,
    craftQty,
    growHours,
    baseReturn,
    focusReturn,
  }
}

function rare({ id, name, tier, family, babyName, babyId, finalName, finalId, foodPool, foodQty, craftName, craftId, craftQty, growHours, baseReturn, focusReturn }) {
  return {
    id,
    name,
    tier,
    group: 'Rare',
    family,
    babyName,
    babyId,
    finalName,
    finalId,
    fixedBabyPrice: 0,
    foodPool,
    foodQty,
    craftName,
    craftId,
    craftQty,
    growHours,
    baseReturn,
    focusReturn,
  }
}

const MOUNTS = [
  normal({ id: 't3-horse', name: 'T3 Riding Horse', tier: 'T3', family: 'Horse', babyName: 'Journeyman’s Foal', finalName: 'Journeyman’s Riding Horse', finalId: 'T3_MOUNT_HORSE', craftName: 'T3 Leather', craftId: 'T3_LEATHER', craftQty: 10, foodQty: 10, growHours: 22, baseReturn: 84, focusReturn: 104 }),
  normal({ id: 't4-horse', name: 'T4 Riding Horse', tier: 'T4', family: 'Horse', babyName: 'Adept’s Foal', finalName: 'Adept’s Riding Horse', finalId: 'T4_MOUNT_HORSE', craftName: 'T4 Leather', craftId: 'T4_LEATHER', craftQty: 20, foodQty: 30, growHours: 46, baseReturn: 79, focusReturn: 105 }),
  normal({ id: 't5-horse', name: 'T5 Riding Horse', tier: 'T5', family: 'Horse', babyName: 'Expert’s Foal', finalName: 'Expert’s Riding Horse', finalId: 'T5_MOUNT_HORSE', craftName: 'T5 Leather', craftId: 'T5_LEATHER', craftQty: 20, foodQty: 89, growHours: 70, baseReturn: 79, focusReturn: 105 }),
  normal({ id: 't6-horse', name: 'T6 Riding Horse', tier: 'T6', family: 'Horse', babyName: 'Master’s Foal', finalName: 'Master’s Riding Horse', finalId: 'T6_MOUNT_HORSE', craftName: 'T6 Leather', craftId: 'T6_LEATHER', craftQty: 20, foodQty: 288, growHours: 94, baseReturn: 79, focusReturn: 105 }),
  normal({ id: 't7-horse', name: 'T7 Riding Horse', tier: 'T7', family: 'Horse', babyName: 'Grandmaster’s Foal', finalName: 'Grandmaster’s Riding Horse', finalId: 'T7_MOUNT_HORSE', craftName: 'T7 Leather', craftId: 'T7_LEATHER', craftQty: 20, foodQty: 576, growHours: 118, baseReturn: 79, focusReturn: 105 }),
  normal({ id: 't8-horse', name: 'T8 Riding Horse', tier: 'T8', family: 'Horse', babyName: 'Elder’s Foal', finalName: 'Elder’s Riding Horse', finalId: 'T8_MOUNT_HORSE', craftName: 'T8 Leather', craftId: 'T8_LEATHER', craftQty: 20, foodQty: 1152, growHours: 142, baseReturn: 79, focusReturn: 105 }),

  normal({ id: 't3-ox', name: 'T3 Transport Ox', tier: 'T3', family: 'Ox', babyName: 'Journeyman’s Ox Calf', finalName: 'Journeyman’s Transport Ox', finalId: 'T3_MOUNT_OX', craftName: 'T3 Planks', craftId: 'T3_PLANKS', craftQty: 10, foodQty: 10, growHours: 22, baseReturn: 84, focusReturn: 104 }),
  normal({ id: 't4-ox', name: 'T4 Transport Ox', tier: 'T4', family: 'Ox', babyName: 'Adept’s Ox Calf', finalName: 'Adept’s Transport Ox', finalId: 'T4_MOUNT_OX', craftName: 'T4 Planks', craftId: 'T4_PLANKS', craftQty: 20, foodQty: 30, growHours: 46, baseReturn: 79, focusReturn: 105 }),
  normal({ id: 't5-ox', name: 'T5 Transport Ox', tier: 'T5', family: 'Ox', babyName: 'Expert’s Ox Calf', finalName: 'Expert’s Transport Ox', finalId: 'T5_MOUNT_OX', craftName: 'T5 Planks', craftId: 'T5_PLANKS', craftQty: 20, foodQty: 89, growHours: 70, baseReturn: 79, focusReturn: 105 }),
  normal({ id: 't6-ox', name: 'T6 Transport Ox', tier: 'T6', family: 'Ox', babyName: 'Master’s Ox Calf', finalName: 'Master’s Transport Ox', finalId: 'T6_MOUNT_OX', craftName: 'T6 Planks', craftId: 'T6_PLANKS', craftQty: 20, foodQty: 288, growHours: 94, baseReturn: 79, focusReturn: 105 }),
  normal({ id: 't7-ox', name: 'T7 Transport Ox', tier: 'T7', family: 'Ox', babyName: 'Grandmaster’s Ox Calf', finalName: 'Grandmaster’s Transport Ox', finalId: 'T7_MOUNT_OX', craftName: 'T7 Planks', craftId: 'T7_PLANKS', craftQty: 20, foodQty: 576, growHours: 118, baseReturn: 79, focusReturn: 105 }),
  normal({ id: 't8-ox', name: 'T8 Transport Ox', tier: 'T8', family: 'Ox', babyName: 'Elder’s Ox Calf', finalName: 'Elder’s Transport Ox', finalId: 'T8_MOUNT_OX', craftName: 'T8 Planks', craftId: 'T8_PLANKS', craftQty: 20, foodQty: 1152, growHours: 142, baseReturn: 79, focusReturn: 105 }),

  rare({ id: 'stag', name: 'Giant Stag', tier: 'T4', family: 'Stag', babyName: 'Adept’s Fawn', babyId: 'T4_FARM_GIANTSTAG_BABY', finalName: 'Giant Stag', finalId: 'T4_MOUNT_GIANTSTAG', foodPool: 'crops', foodQty: 30, craftName: 'T4 Leather', craftId: 'T4_LEATHER', craftQty: 20, growHours: 46, baseReturn: 0, focusReturn: 35 }),
  rare({ id: 'moose', name: 'Moose', tier: 'T6', family: 'Moose', babyName: 'Moose Calf', babyId: 'T6_FARM_GIANTSTAG_MOOSE_BABY', finalName: 'Moose', finalId: 'T6_MOUNT_GIANTSTAG_MOOSE', foodPool: 'crops', foodQty: 288, craftName: 'T6 Leather', craftId: 'T6_LEATHER', craftQty: 20, growHours: 94, baseReturn: 0, focusReturn: 30 }),
  rare({ id: 'swiftclaw', name: 'Swiftclaw', tier: 'T5', family: 'Swiftclaw', babyName: 'Swiftclaw Cub', babyId: 'T5_FARM_COUGAR_BABY', finalName: 'Swiftclaw', finalId: 'T5_MOUNT_COUGAR_KEEPER', foodPool: 'meat', foodQty: 89, craftName: 'T5 Leather', craftId: 'T5_LEATHER', craftQty: 20, growHours: 70, baseReturn: 0, focusReturn: 30 }),
  rare({ id: 'direwolf', name: 'Direwolf', tier: 'T6', family: 'Direwolf', babyName: 'Direwolf Pup', babyId: 'T6_FARM_DIREWOLF_BABY', finalName: 'Direwolf', finalId: 'T6_MOUNT_DIREWOLF', foodPool: 'meat', foodQty: 288, craftName: 'T6 Leather', craftId: 'T6_LEATHER', craftQty: 20, growHours: 94, baseReturn: 0, focusReturn: 6 }),
  rare({ id: 'direboar', name: 'Saddled Direboar', tier: 'T7', family: 'Direboar', babyName: 'Direboar Piglet', babyId: 'T7_FARM_DIREBOAR_BABY', finalName: 'Saddled Direboar', finalId: 'T7_MOUNT_DIREBOAR', foodPool: 'meat', foodQty: 576, craftName: 'T7 Leather', craftId: 'T7_LEATHER', craftQty: 20, growHours: 118, baseReturn: 0, focusReturn: 20 }),
  rare({ id: 'direbear', name: 'Saddled Direbear', tier: 'T8', family: 'Direbear', babyName: 'Direbear Cub', babyId: 'T8_FARM_DIREBEAR_BABY', finalName: 'Saddled Direbear', finalId: 'T8_MOUNT_DIREBEAR', foodPool: 'meat', foodQty: 1152, craftName: 'T8 Leather', craftId: 'T8_LEATHER', craftQty: 20, growHours: 142, baseReturn: 0, focusReturn: 20 }),
  rare({ id: 'swamp-dragon', name: 'Saddled Swamp Dragon', tier: 'T7', family: 'Swamp Dragon', babyName: 'Swamp Dragon Pup', babyId: 'T7_FARM_SWAMPDRAGON_BABY', finalName: 'Saddled Swamp Dragon', finalId: 'T7_MOUNT_SWAMPDRAGON', foodPool: 'meat', foodQty: 576, craftName: 'T7 Leather', craftId: 'T7_LEATHER', craftQty: 20, growHours: 118, baseReturn: 0, focusReturn: 20 }),
]

function initialPrices() {
  const data = {}
  for (const mount of MOUNTS) {
    data[k(mount.id, 'foodQty')] = mount.foodQty
    data[k(mount.id, 'baseReturn')] = mount.baseReturn
    data[k(mount.id, 'focusReturn')] = mount.focusReturn
    for (const city of CITIES) {
      data[k(mount.id, 'baby', city)] = mount.fixedBabyPrice || 0
      data[k(mount.id, 'mountSell', city)] = 0
      data[k(mount.id, 'foodUnit', city)] = 0
      data[k(mount.id, 'foodId', city)] = ''
      data[k(mount.id, 'foodName', city)] = ''
      data[k(mount.id, 'craftUnit', city)] = 0
      data[k(mount.id, 'sellVolume7d', city)] = 0
    }
  }
  return data
}

export default function BreedWithCroustiClean() {
  const [prices, setPrices] = useState(initialPrices)
  const [buyCity, setBuyCity] = useState('Bridgewatch')
  const [sellCity, setSellCity] = useState('Caerleon')
  const [tier, setTier] = useState('All')
  const [group, setGroup] = useState('All')
  const [family, setFamily] = useState('All')
  const [search, setSearch] = useState('')
  const [sort, setSort] = useState({ key: 'profit', dir: 'desc' })
  const [numberOfMounts, setNumberOfMounts] = useState(1)
  const [focusOn, setFocusOn] = useState(false)
  const [premiumOn, setPremiumOn] = useState(false)
  const [selectedId, setSelectedId] = useState(MOUNTS[0].id)
  const [status, setStatus] = useState('Ready. Fetch prices to start.')
  const [missing, setMissing] = useState([])
  const [loading, setLoading] = useState(false)

  const read = (mountId, field, city = 'global') => {
    const value = prices[k(mountId, field, city)]
    return value === undefined || value === null ? '' : value
  }
  const write = (mountId, field, city, value) => setPrices((current) => ({ ...current, [k(mountId, field, city)]: Number(value) || 0 }))

  const calculate = (mount) => {
    const babyPrice = Number(read(mount.id, 'baby', buyCity))
    const foodQty = Number(read(mount.id, 'foodQty'))
    const foodUnit = Number(read(mount.id, 'foodUnit', buyCity))
    const foodName = read(mount.id, 'foodName', buyCity) || FOOD_POOLS[mount.foodPool][0]?.name || 'Food'
    const foodId = read(mount.id, 'foodId', buyCity) || FOOD_POOLS[mount.foodPool][0]?.id || ''
    const craftUnit = Number(read(mount.id, 'craftUnit', buyCity))
    const finalSell = Number(read(mount.id, 'mountSell', sellCity))
    const baseReturn = Number(read(mount.id, 'baseReturn'))
    const focusReturn = Number(read(mount.id, 'focusReturn'))
    const newbornRate = focusOn ? focusReturn : baseReturn
    const foodTotal = foodQty * foodUnit
    const craftTotal = mount.craftQty * craftUnit
    const investmentPerMount = babyPrice + foodTotal + craftTotal
    const expectedBabyValue = babyPrice * (newbornRate / 100)
    const profitPerMount = finalSell - investmentPerMount + expectedBabyValue
    const totalProfit = profitPerMount * numberOfMounts
    const effectiveGrowHours = premiumOn ? mount.growHours / 2 : mount.growHours
    const days = effectiveGrowHours / 24
    const silverPerDayPerMount = days > 0 ? profitPerMount / days : 0
    const totalSilverPerDay = days > 0 ? totalProfit / days : 0
    const sellVolume7d = Number(read(mount.id, 'sellVolume7d', sellCity))
    const missingFields = []
    if (babyPrice <= 0) missingFields.push('baby')
    if (foodQty <= 0) missingFields.push('food quantity')
    if (foodUnit <= 0) missingFields.push('food unit')
    if (craftUnit <= 0) missingFields.push('crafting resource unit')
    if (finalSell <= 0) missingFields.push('final SELL')
    const hasAllPrices = missingFields.length === 0
    const isSelfSustain = newbornRate >= 100
    const breakEven = isSelfSustain && hasAllPrices ? selfSustainBreakEven({ numberOfMounts, babyPrice, craftTotal, foodTotal, finalSell, effectiveGrowHours }) : null

    return {
      ...mount,
      buyCity,
      sellCity,
      babyPrice,
      foodQty,
      foodUnit,
      foodTotal,
      foodName,
      foodId,
      craftUnit,
      craftTotal,
      finalSell,
      baseReturn,
      focusReturn,
      newbornRate,
      premiumOn,
      effectiveGrowHours,
      expectedBabyValue,
      investmentPerMount,
      sellVolume7d,
      profitPerMount,
      totalProfit,
      silverPerDayPerMount,
      totalSilverPerDay,
      numberOfMounts,
      hasAllPrices,
      missingFields,
      isSelfSustain,
      breakEven,
    }
  }

  const rows = useMemo(() => MOUNTS.map(calculate), [prices, buyCity, sellCity, numberOfMounts, focusOn, premiumOn])
  const filtered = rows
    .filter((mount) => (tier === 'All' || mount.tier === tier) && (group === 'All' || mount.group === group) && (family === 'All' || mount.family === family))
    .filter((mount) => mount.name.toLowerCase().includes(search.toLowerCase()))
    .sort((a, b) => {
      const dir = sort.dir === 'asc' ? 1 : -1
      const av = sort.key === 'investment' ? a.investmentPerMount : sort.key === 'silverDay' ? a.silverPerDayPerMount : a.profitPerMount
      const bv = sort.key === 'investment' ? b.investmentPerMount : sort.key === 'silverDay' ? b.silverPerDayPerMount : b.profitPerMount
      return (av - bv) * dir
    })
  const selected = rows.find((mount) => mount.id === selectedId) || filtered[0] || rows[0]

  const toggleSort = (key) => {
    setSort((current) => ({
      key,
      dir: current.key === key && current.dir === 'desc' ? 'asc' : 'desc',
    }))
  }

  async function fetchPrices() {
    setLoading(true)
    setMissing([])
    setStatus('Fetching Europe market prices and 7-day sell volume...')
    try {
      const foodIds = Object.values(FOOD_POOLS).flat().map((item) => item.id)
      const ids = [...new Set([
        ...MOUNTS.map((mount) => mount.babyId).filter(Boolean),
        ...MOUNTS.map((mount) => mount.finalId).filter(Boolean),
        ...MOUNTS.map((mount) => mount.craftId).filter(Boolean),
        ...foodIds,
      ])]

      const priceUrl = `${API_HOST}/api/v2/stats/prices/${ids.join(',')}.json?locations=${CITIES.join(',')}&qualities=1`
      const priceResponse = await fetch(priceUrl)
      if (!priceResponse.ok) throw new Error(`Price HTTP ${priceResponse.status}`)
      const apiRows = await priceResponse.json()
      const byKey = new Map(apiRows.map((row) => [`${row.item_id}:${row.city}`, row]))

      const end = new Date()
      const start = new Date(end.getTime() - SEVEN_DAYS_MS)
      const date = start.toISOString().slice(0, 10)
      const endDate = end.toISOString().slice(0, 10)
      const finalIds = [...new Set(MOUNTS.map((mount) => mount.finalId).filter(Boolean))]
      const historyUrl = `${API_HOST}/api/v2/stats/history/${finalIds.join(',')}.json?date=${date}&end_date=${endDate}&locations=${CITIES.join(',')}&qualities=1&time-scale=24`
      let historyRows = []
      try {
        const historyResponse = await fetch(historyUrl)
        if (historyResponse.ok) historyRows = await historyResponse.json()
      } catch {
        historyRows = []
      }
      const volumeByKey = new Map()
      for (const row of historyRows) {
        const city = row.location || row.city
        const itemId = row.item_id
        let count = 0

        if (Array.isArray(row.data)) {
          count = row.data.reduce((sum, entry) => {
            return sum + Number(entry.item_count || entry.volume || entry.count || 0)
          }, 0)
        }

        if (!count) count = Number(row.item_count || row.volume || row.count || 0)

        if (itemId && city) {
          volumeByKey.set(`${itemId}:${city}`, (volumeByKey.get(`${itemId}:${city}`) || 0) + count)
        }
      }

      const missingRows = []
      setPrices((current) => {
        const next = { ...current }
        for (const mount of MOUNTS) {
          for (const city of CITIES) {
            if (mount.fixedBabyPrice) {
              next[k(mount.id, 'baby', city)] = mount.fixedBabyPrice
            } else {
              const baby = byKey.get(`${mount.babyId}:${city}`)
              if (baby?.sell_price_min > 0) next[k(mount.id, 'baby', city)] = baby.sell_price_min
              else missingRows.push(`${mount.name} baby ${mount.babyId} · ${city}`)
            }

            const finalMount = byKey.get(`${mount.finalId}:${city}`)
            if (finalMount?.sell_price_min > 0) next[k(mount.id, 'mountSell', city)] = finalMount.sell_price_min
            else missingRows.push(`${mount.name} final ${mount.finalId} · ${city}`)
            next[k(mount.id, 'sellVolume7d', city)] = volumeByKey.get(`${mount.finalId}:${city}`) || 0

            const craft = byKey.get(`${mount.craftId}:${city}`)
            if (craft?.sell_price_min > 0) next[k(mount.id, 'craftUnit', city)] = craft.sell_price_min
            else missingRows.push(`${mount.name} crafting resource ${mount.craftId} · ${city}`)

            const pool = FOOD_POOLS[mount.foodPool]
            const foodCandidates = pool
              .map((food) => ({ ...food, row: byKey.get(`${food.id}:${city}`) }))
              .filter((food) => food.row?.sell_price_min > 0)
              .sort((a, b) => a.row.sell_price_min - b.row.sell_price_min)
            if (foodCandidates[0]) {
              next[k(mount.id, 'foodUnit', city)] = foodCandidates[0].row.sell_price_min
              next[k(mount.id, 'foodId', city)] = foodCandidates[0].id
              next[k(mount.id, 'foodName', city)] = foodCandidates[0].name
            } else {
              missingRows.push(`${mount.name} ${mount.foodPool} food pool · ${city}`)
            }
          }
        }
        return next
      })

      const uniqueMissing = [...new Set(missingRows)]
      setMissing(uniqueMissing.slice(0, 160))
      setStatus(`Fetch complete. ${uniqueMissing.length ? `${uniqueMissing.length} missing market rows found.` : 'No missing market rows.'} 7-day sell volume fetched from history endpoint when available.`)
    } catch (error) {
      setStatus(`Fetch failed: ${error.message}`)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-[#0b1020] text-slate-100 px-4 py-5">
      <div className="max-w-7xl mx-auto">
        <header className="mb-5 flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <h1 className="text-3xl font-black tracking-tight text-amber-200">Breed with Crousti</h1>
            <p className="text-sm text-slate-400 mt-1">Europe only · SELL order only · table shows per-mount values · totals are shown in the detail panel.</p>
          </div>
          <div className="flex flex-wrap gap-2">
            <button onClick={fetchPrices} disabled={loading} className="shine rounded-xl bg-cyan-300 px-4 py-2.5 font-black text-slate-950 shadow-lg shadow-cyan-950/30 ring-1 ring-cyan-100/40 transition hover:bg-cyan-200 hover:shadow-cyan-700/30 disabled:opacity-50">{loading ? 'FETCHING…' : 'FETCH PRICES'}</button>
            <button onClick={() => setPremiumOn(!premiumOn)} className={`shine rounded-xl px-4 py-2.5 font-black ring-1 transition ${premiumOn ? 'bg-red-500 text-white shadow-lg shadow-red-950/40 ring-red-200/50 hover:bg-red-400' : 'bg-slate-800 border border-slate-700 text-slate-200 hover:border-red-400 hover:bg-red-950/40'}`}>PREMIUM {premiumOn ? 'ON' : 'OFF'}</button>
            <button onClick={() => setFocusOn(!focusOn)} className={`shine rounded-xl px-4 py-2.5 font-black ring-1 transition ${focusOn ? 'bg-amber-300 text-slate-950 shadow-lg shadow-amber-950/40 ring-amber-100/60 hover:bg-amber-200' : 'bg-slate-800 border border-slate-700 text-slate-200 hover:border-amber-300 hover:bg-amber-950/40'}`}>FOCUS {focusOn ? 'ON' : 'OFF'}</button>
          </div>
        </header>

        <div className="mb-4 rounded-2xl border border-slate-800 bg-[#12192e] px-4 py-3 text-sm text-slate-300">{status}</div>

        <div className="grid grid-cols-1 xl:grid-cols-[330px_minmax(0,1fr)_380px] gap-4 items-start">
          <aside className="rounded-2xl border border-slate-800 bg-[#12192e] p-3">
            <SearchBox value={search} onChange={setSearch} />
            <div className="grid grid-cols-2 gap-2">
              <Select label="Buy city" value={buyCity} onChange={setBuyCity} options={CITIES} />
              <Select label="Sell city" value={sellCity} onChange={setSellCity} options={CITIES} />
              <NumberField label="Number of mounts" value={numberOfMounts} onChange={setNumberOfMounts} min={1} />
              <Select label="Tier" value={tier} onChange={setTier} options={TIERS} />
              <Select label="Group" value={group} onChange={setGroup} options={GROUPS} />
              <Select label="Family" value={family} onChange={setFamily} options={FAMILIES} />
            </div>
            {missing.length > 0 && <MissingList items={missing} />}
          </aside>

          <main className="rounded-2xl border border-slate-800 bg-[#12192e] overflow-hidden">
            <div className="grid grid-cols-[1.25fr_.8fr_.8fr_.8fr_.75fr_.7fr] gap-2 bg-slate-950/40 px-3 py-2 text-xs font-bold text-slate-400">
              <span>Mount</span><SortHead label="Investment" id="investment" sort={sort} onSort={toggleSort} /><SortHead label="Profit" id="profit" sort={sort} onSort={toggleSort} /><SortHead label="Silver/day" id="silverDay" sort={sort} onSort={toggleSort} /><span>Food</span><span>Sell vol. 7d</span>
            </div>
            <div className="max-h-[74vh] overflow-y-auto">
              {filtered.map((mount) => (
                <button key={mount.id} onClick={() => setSelectedId(mount.id)} className={`grid w-full grid-cols-[1.25fr_.8fr_.8fr_.8fr_.75fr_.7fr] gap-2 border-t border-slate-800 px-3 py-2 text-left text-sm hover:bg-slate-800/50 ${selected.id === mount.id ? 'bg-cyan-400/10' : ''}`} >
                  <span className="min-w-0"><b>{mount.name}</b><span className="block text-xs text-slate-500">{mount.group} · {mount.tier} · {mount.family}</span></span>
                  <ValueCell
                    main={mount.hasAllPrices ? fmt(mount.investmentPerMount) : `Missing: ${mount.missingFields.join(', ')}`}
                    sub={mount.hasAllPrices ? `total ${fmt(mount.investmentPerMount * numberOfMounts)}` : ''}
                    warn={!mount.hasAllPrices}
                  />
                  <ValueCell
                    main={mount.hasAllPrices ? fmt(mount.profitPerMount) : '—'}
                    sub={mount.hasAllPrices ? `total ${fmt(mount.totalProfit)}` : ''}
                    good={mount.hasAllPrices && mount.profitPerMount >= 0}
                    bad={mount.hasAllPrices && mount.profitPerMount < 0}
                  />
                  <ValueCell
                    main={mount.hasAllPrices ? fmt(mount.silverPerDayPerMount) : '—'}
                    sub={mount.hasAllPrices ? `total ${fmt(mount.totalSilverPerDay)}` : ''}
                  />
                  <span className="text-xs text-slate-400">{mount.foodName}<br />{mount.foodUnit > 0 ? fmt(mount.foodUnit) : <span className="text-orange-300">missing</span>}</span>
                  <span className="text-xs text-slate-300">{mount.sellVolume7d > 0 ? `${mount.sellVolume7d.toLocaleString()} sold` : '—'}</span>
                </button>
              ))}
            </div>
          </main>

          <Detail mount={selected} read={read} write={write} focusOn={focusOn} />
        </div>
      </div>
    </div>
  )
}

function selfSustainBreakEven({ numberOfMounts, babyPrice, craftTotal, foodTotal, finalSell, effectiveGrowHours }) {
  const firstCycleProfit = numberOfMounts * (finalSell - babyPrice - foodTotal - craftTotal)
  const laterCycleProfit = numberOfMounts * (finalSell - foodTotal - craftTotal)
  const days = effectiveGrowHours > 0 ? effectiveGrowHours / 24 : 1
  const silverPerDayAfterBreakEven = laterCycleProfit / days

  if (firstCycleProfit >= 0) {
    return {
      generation: 1,
      profitAfterBreakEvenPerCycle: laterCycleProfit,
      silverPerDayAfterBreakEven,
    }
  }

  if (laterCycleProfit <= 0) {
    return {
      generation: null,
      profitAfterBreakEvenPerCycle: laterCycleProfit,
      silverPerDayAfterBreakEven: 0,
    }
  }

  const needed = Math.ceil(Math.abs(firstCycleProfit) / laterCycleProfit) + 1
  return {
    generation: needed,
    profitAfterBreakEvenPerCycle: laterCycleProfit,
    silverPerDayAfterBreakEven,
  }
}

function Detail({ mount, read, write }) {
  return (
    <aside className="rounded-2xl border border-slate-800 bg-[#12192e] p-4 xl:sticky xl:top-4">
      <div className="flex items-start gap-3 mb-4">
        <img src={iconUrl(mount.finalId)} alt="" className="h-14 w-14 rounded-xl bg-slate-950 object-contain" />
        <div>
          <h2 className="text-xl font-black">{mount.name}</h2>
          <p className="text-xs text-slate-400">{mount.group} · {mount.tier} · {mount.family} · {mount.effectiveGrowHours}h grow time{mount.premiumOn ? ' with Premium' : ''}</p>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-2 mb-4">
        {mount.fixedBabyPrice ? (
          <Locked label="NPC baby price" value={fmt(mount.fixedBabyPrice)} />
        ) : (
          <PriceInput label="Rare baby market price" value={read(mount.id, 'baby', mount.buyCity)} onChange={(value) => write(mount.id, 'baby', mount.buyCity, value)} />
        )}
        <PriceInput label={`Final SELL · ${mount.sellCity}`} value={read(mount.id, 'mountSell', mount.sellCity)} onChange={(value) => write(mount.id, 'mountSell', mount.sellCity, value)} />
        <PriceInput label={`Food qty · ${mount.foodName}`} value={read(mount.id, 'foodQty')} onChange={(value) => write(mount.id, 'foodQty', 'global', value)} />
        <PriceInput label={`Food unit · ${mount.buyCity}`} value={read(mount.id, 'foodUnit', mount.buyCity)} onChange={(value) => write(mount.id, 'foodUnit', mount.buyCity, value)} />
        <Locked label="Crafting resource qty" value={`${mount.craftQty}x ${mount.craftName}`} />
        <PriceInput label={`Crafting resource unit · ${mount.buyCity}`} value={read(mount.id, 'craftUnit', mount.buyCity)} onChange={(value) => write(mount.id, 'craftUnit', mount.buyCity, value)} />
        <PriceInput label="Base newborn %" value={read(mount.id, 'baseReturn')} onChange={(value) => write(mount.id, 'baseReturn', 'global', value)} />
        <PriceInput label="Focus newborn %" value={read(mount.id, 'focusReturn')} onChange={(value) => write(mount.id, 'focusReturn', 'global', value)} />
      </div>

      <Box title={`Calculation · ${mount.numberOfMounts} mount(s)`}>
        <Line label="Multiplier" value={`${mount.numberOfMounts} mount(s)`} />
        <Line label="Baby" value={fmt(mount.babyPrice)} />
        <Line label={`Food: ${mount.foodQty} × ${mount.foodName}`} value={fmt(mount.foodTotal)} />
        <Line label={`Crafting resource: ${mount.craftQty} × ${mount.craftName}`} value={fmt(mount.craftTotal)} />
        <Line label="Final SELL order" value={fmt(mount.finalSell)} />
        <Line label="Sell volume · last 7 days" value={mount.sellVolume7d > 0 ? `${mount.sellVolume7d.toLocaleString()} sold` : '—'} />
        <Line label={`Expected returned baby value (${pct(mount.newbornRate)})`} value={`+ ${fmt(mount.expectedBabyValue)}`} />
        <Divider />
        <Line label="Investment / mount" value={fmt(mount.investmentPerMount)} strong />
        <Line label="Profit / mount" value={mount.hasAllPrices ? fmt(mount.profitPerMount) : `Missing: ${mount.missingFields.join(', ')}`} strong good={mount.profitPerMount >= 0} />
        <Line label="Grow time used" value={`${mount.effectiveGrowHours}h${mount.premiumOn ? ' (Premium)' : ''}`} />
        <Line label="Food cost unchanged by Premium" value={fmt(mount.foodTotal)} />
        <Line label="Formula" value="SELL - investment + returned baby value" />
        <Line label="Silver/day / mount" value={mount.hasAllPrices ? fmt(mount.silverPerDayPerMount) : `Missing: ${mount.missingFields.join(', ')}`} />
        <Divider />
        <Line label={`Total investment · ${mount.numberOfMounts} mount(s)`} value={mount.hasAllPrices ? fmt(mount.investmentPerMount * mount.numberOfMounts) : 'Missing prices'} />
        <Line label={`Total profit · ${mount.numberOfMounts} mount(s)`} value={mount.hasAllPrices ? fmt(mount.totalProfit) : 'Missing prices'} strong good={mount.totalProfit >= 0} />
        <Line label={`Total silver/day · ${mount.numberOfMounts} mount(s)`} value={mount.hasAllPrices ? fmt(mount.totalSilverPerDay) : 'Missing prices'} />
      </Box>

      {mount.isSelfSustain && mount.hasAllPrices && (
        <Box title="Self-sustain">
          <Line label="Break-even generation" value={mount.breakEven?.generation ? String(mount.breakEven.generation) : 'Not reached'} />
          <Line label="Profit/cycle after break-even" value={fmt(mount.breakEven?.profitAfterBreakEvenPerCycle || 0)} />
          <Line label="Silver/day after break-even" value={fmt(mount.breakEven?.silverPerDayAfterBreakEven || 0)} />
        </Box>
      )}

      <Box title="IDs">
        <Line label="Baby ID" value={mount.babyId || 'NPC only'} mono />
        <Line label="Final ID" value={mount.finalId} mono />
        <Line label="Food ID used" value={mount.foodId || 'Missing'} mono />
        <Line label="Craft ID" value={mount.craftId} mono />
      </Box>
    </aside>
  )
}

function SearchBox({ value, onChange }) {
  return <label className="mb-3 block"><span className="mb-1 block text-xs text-slate-400">Search mount</span><input value={value} onChange={(e) => onChange(e.target.value)} placeholder="Swiftclaw, ox, stag..." className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white outline-none focus:border-cyan-400" /></label>
}

function SortHead({ label, id, sort, onSort }) {
  const active = sort.key === id
  const arrow = active ? (sort.dir === 'asc' ? ' ↑' : ' ↓') : ''
  return <button onClick={() => onSort(id)} className={`text-left font-bold hover:text-cyan-200 ${active ? 'text-cyan-300' : ''}`}>{label}{arrow}</button>
}

function Select({ label, value, onChange, options }) {
  return <label className="mb-3 block"><span className="mb-1 block text-xs text-slate-400">{label}</span><select value={value} onChange={(e) => onChange(e.target.value)} className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white outline-none focus:border-cyan-400">{options.map((option) => <option key={option}>{option}</option>)}</select></label>
}

function NumberField({ label, value, onChange, min = 0 }) {
  return <label className="mb-3 block"><span className="mb-1 block text-xs text-slate-400">{label}</span><input type="number" min={min} value={value} onChange={(e) => onChange(Math.max(min, Number(e.target.value) || min))} className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white outline-none focus:border-cyan-400" /></label>
}

function PriceInput({ label, value, onChange }) {
  return <label className="block"><span className="mb-1 block truncate text-[11px] text-slate-400">{label}</span><input type="number" min="0" value={value ?? ''} onChange={(e) => onChange(e.target.value)} placeholder="0" className="w-full rounded-lg border border-slate-700 bg-slate-900 px-2 py-1.5 text-sm text-white outline-none focus:border-cyan-400" /></label>
}

function ValueCell({ main, sub, good, bad, warn }) {
  return (
    <span className={`text-sm ${good ? 'text-emerald-300 font-bold' : bad ? 'text-red-300 font-bold' : warn ? 'text-orange-300' : ''}`}>
      {main}
      {sub ? <span className="block text-[11px] font-normal text-slate-500">{sub}</span> : null}
    </span>
  )
}

function Locked({ label, value }) {
  return <div><span className="mb-1 block truncate text-[11px] text-slate-400">{label}</span><div className="rounded-lg border border-slate-700 bg-slate-950 px-2 py-1.5 text-sm font-bold text-cyan-200">{value}</div></div>
}

function Box({ title, children }) {
  return <section className="mb-3 rounded-xl border border-slate-800 bg-slate-950/50 p-3"><h3 className="mb-2 text-sm font-bold text-cyan-200">{title}</h3>{children}</section>
}

function Line({ label, value, strong, good, mono }) {
  return <div className={`flex justify-between gap-3 py-1 text-xs ${strong ? 'font-bold text-white' : 'text-slate-300'}`}><span>{label}</span><span className={`text-right ${good ? 'text-emerald-300' : ''} ${mono ? 'font-mono text-[10px]' : ''}`}>{value}</span></div>
}

function Divider() {
  return <div className="my-2 h-px bg-slate-800" />
}

function MissingList({ items }) {
  return <div className="mt-4 rounded-xl border border-orange-400/20 bg-orange-400/10 p-3"><p className="mb-2 text-xs font-bold text-orange-200">Missing prices / IDs</p><div className="max-h-48 overflow-y-auto space-y-1">{items.map((item) => <p key={item} className="text-[11px] text-orange-100">{item}</p>)}</div></div>
}
