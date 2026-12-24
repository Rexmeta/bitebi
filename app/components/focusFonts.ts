import { Hahmlet, IBM_Plex_Mono, IBM_Plex_Sans_KR } from 'next/font/google'

const display = Hahmlet({ weight: ['500', '600'], preload: false, variable: '--focus-display', display: 'swap' })
const sans = IBM_Plex_Sans_KR({ weight: ['400', '500', '600'], preload: false, variable: '--focus-sans', display: 'swap' })
const mono = IBM_Plex_Mono({ weight: ['400', '500'], preload: false, variable: '--focus-mono', display: 'swap' })

export const focusFonts = `${display.variable} ${sans.variable} ${mono.variable}`
