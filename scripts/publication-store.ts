import fs from 'node:fs'
import path from 'node:path'
import {root,sections,validPublication,type Section} from '../lib/publications'

export type Draft = {kind:Section | 'coinAnalyses';id:string;data:unknown}
export function saveBatch(drafts:Draft[],directory=root) {
  const files=drafts.map(({kind,id,data})=>{
    if (kind==='coinAnalyses' ? !/^[a-z0-9-]+$/.test(id) : !validPublication(kind,id,data)) throw Error(`발행 품질 검사 실패: ${kind}/${id}`)
    const folder=kind==='coinAnalyses'?'coin-analysis':sections[kind][0]
    return {file:path.join(directory,folder,id+'.json'),content:JSON.stringify(data,null,2)}
  })
  for(const {file,content} of files) {
    fs.mkdirSync(path.dirname(file),{recursive:true})
    fs.writeFileSync(file+'.tmp',content)
    fs.renameSync(file+'.tmp',file)
  }
}
