require('@next/env').loadEnvConfig(process.cwd(), false)
require('ts-node').register({ project: 'tsconfig.scripts.json', transpileOnly: true })
const { readiness } = require('../lib/siteTrust')
const issues = readiness(process.env.NEXT_PUBLIC_CONTACT_EMAIL, process.env.NEXT_PUBLIC_CMP_PROVIDER)
if (!require('../lib/analytics').validMeasurementId(process.env.NEXT_PUBLIC_GA4_ID)) issues.push('NEXT_PUBLIC_GA4_ID: GA4 측정 ID 누락 또는 형식 오류. 분석 전송 중지.')
issues.forEach(issue => console.error(issue))
console.log('별도 확인: 수신 테스트, Google 인증 CMP 게시 도메인, EEA·영국·스위스, 동의 거부 및 재설정. 설정값만으로 실제 작동을 확인할 수 없습니다.')
if (issues.length) process.exitCode = 1
