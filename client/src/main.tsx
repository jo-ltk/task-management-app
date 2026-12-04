import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import geistSerifUrl from '../node_modules/geist/dist/fonts/geist-serif/GeistSerifVF.woff2?url'
import './index.css'
import App from './App.tsx'

const geistSerif = new FontFace('Geist Serif', `url(${geistSerifUrl})`, {
  style: 'normal',
  weight: '100 900',
})

await geistSerif.load()
document.fonts.add(geistSerif)

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
