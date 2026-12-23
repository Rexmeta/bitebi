require('@next/env').loadEnvConfig(process.cwd(), false)
require('ts-node').register({ project: 'tsconfig.scripts.json', transpileOnly: true })
const { readiness } = require('../lib/siteTrust')
const issues = readiness(process.env.NEXT_PUBLIC_CONTACT_EMAIL, process.env.NEXT_PUBLIC_CMP_PROVIDER)
issues.forEach(issue => console.error(issue))
console.log('별도 확인: 수신 테스트, Google 인증 CMP 게시 도메인, EEA·영국·스위스, 동의 거부 및 재설정. 설정값만으로 실제 작동을 확인할 수 없습니다.')
if (issues.length) process.exitCode = 1
