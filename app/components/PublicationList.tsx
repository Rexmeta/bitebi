'use client'
import Link from 'next/link'
import { useState } from 'react'

type Entry = {href:string;title:string;description:string;date:string;category?:string}
export default function PublicationList({items,filterable=false}:{items:Entry[];filterable?:boolean}) {
  const [search,setSearch]=useState('')
  const [category,setCategory]=useState('')
  const visible=items.filter(item=>(!category || category===item.category) &&
    `${item.title} ${item.description}`.toLowerCase().includes(search.trim().toLowerCase()))
  return <>
    {filterable && <div className="flex flex-wrap gap-3 mb-6">
      <input aria-label="용어 검색" className="min-w-0 flex-1 bg-gray-800 rounded-lg p-3" placeholder="한국어 또는 영어로 검색" value={search} onChange={e=>setSearch(e.target.value)} />
      <select aria-label="분류" className="bg-gray-800 rounded-lg p-3" value={category} onChange={e=>setCategory(e.target.value)}>
        <option value="">전체 분류</option>
        {Array.from(new Set(items.map(i=>i.category))).map(c=><option key={c} value={c}>{c}</option>)}
      </select>
    </div>}
    <div className="space-y-4">
      {visible.map(i=><Link key={i.href} href={i.href} className="block rounded-xl bg-gray-800 p-5 hover:bg-gray-700">
        <span className="text-sm text-gray-400">{i.category && `${i.category} · `}{i.date}</span>
        <h2 className="my-2 text-lg font-semibold text-yellow-400">{i.title} →</h2>
        <p className="line-clamp-3 text-gray-300 leading-7">{i.description}</p>
      </Link>)}
      {!visible.length && <p>{items.length?'검색 결과가 없습니다.':'아직 발행된 글이 없습니다.'}</p>}
    </div>
    <nav className="flex flex-wrap gap-5 border-t border-gray-700 mt-8 pt-6 text-sm text-gray-300">
      <Link href="/money-tracker">머니트래커</Link><Link href="/daily-report">일일 리포트</Link>
      <Link href="/glossary">용어 사전</Link><Link href="/topic">토픽 분석</Link><Link href="/news">뉴스</Link>
    </nav>
  </>
}
