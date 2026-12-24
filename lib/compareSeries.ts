interface Point { date:string; value:number }
export function alignByDate(a: Point[], b: Point[]): { dates: string[]; av: number[]; bv: number[] } {
  const map = new Map<string, number>()
  for (const p of b) map.set(p.date, p.value)
  const dates: string[] = [], av: number[] = [], bv: number[] = []
  for (const p of new Map(a.map(p=>[p.date,p])).values()) {
    if (map.has(p.date)) {
      dates.push(p.date)
      av.push(p.value)
      bv.push(map.get(p.date)!)
    }
  }
  return { dates, av, bv }
}

export function pearson(x: number[], y: number[]): number {
  const n = Math.min(x.length, y.length)
  if (n < 5) return NaN
  const mx = x.reduce((s, v) => s + v, 0) / n
  const my = y.reduce((s, v) => s + v, 0) / n
  let num = 0, dx = 0, dy = 0
  for (let i = 0; i < n; i++) {
    const a = x[i] - mx, b = y[i] - my
    num += a * b; dx += a * a; dy += b * b
  }
  return dx > 0 && dy > 0 ? num / Math.sqrt(dx * dy) : NaN
}

// Offset calendar dates, not array indices: macro and trading series can skip days.
export function bestLag({dates,av,bv}:ReturnType<typeof alignByDate>, maxLag = 30) {
  const times = dates.map(d=>Date.parse(d))
  const other = new Map(times.map((t,i)=>[t,bv[i]]))
  let best = {lag:0,corr:NaN,count:0}
  for (let lag=-maxLag; lag<=maxLag; lag++) {
    const x:number[] = [], y:number[] = []
    times.forEach((t,i)=>{
      const shifted = other.get(t+lag*86400000)
      if(shifted!==undefined){ x.push(av[i]); y.push(shifted) }
    })
    if(x.length<Math.max(10,Math.ceil(times.length*0.7))) continue
    const corr=pearson(x,y)
    if(Number.isFinite(corr) && (!Number.isFinite(best.corr) || corr>best.corr+1e-10 ||
      (Math.abs(corr-best.corr)<1e-10 && Math.abs(lag)<Math.abs(best.lag)))) best={lag,corr,count:x.length}
  }
  return best
}
