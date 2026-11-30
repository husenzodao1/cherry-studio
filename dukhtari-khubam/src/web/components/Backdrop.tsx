'use client'

import { usePathname } from 'next/navigation'
import { useEffect } from 'react'


/**
 * Fixed page backdrop: the theme's soft sky with a faint wallpaper of a learner's things drifting slowly on a diagonal (no 3D pieces).
 * It never moves with scrolling; the mosaic rests while the page scrolls and for a moment after moving to
 * another screen. Documents keep plain paper.
 */
export function Backdrop() {
  const path = usePathname() ?? '/'
  // <html class="scrolling"> while the page moves: the swaying stops for that time
  useEffect(() => {
    let timer: ReturnType<typeof setTimeout> | undefined
    const root = document.documentElement
    const onScroll = () => {
      if (!timer) root.classList.add('scrolling')
      clearTimeout(timer)
      timer = setTimeout(() => { root.classList.remove('scrolling'); timer = undefined }, 180)
    }
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => {
      window.removeEventListener('scroll', onScroll)
      clearTimeout(timer)
    }
  }, [])
  // a new screen comes in first, then the breeze: the pieces rest for a moment after every move, and
  // stay still on the schools screen, whose many bending glass tiles would redraw with every sway
  useEffect(() => {
    const root = document.documentElement
    root.classList.add('settling')
    root.classList.toggle('glassy', /^\/schools(\/|$)/.test(path))
    const timer = setTimeout(() => root.classList.remove('settling'), 1500)
    return () => clearTimeout(timer)
  }, [path])
  // documents are plain paper: nothing behind them
  if (/^\/page(\/|$)/.test(path)) return <div className="backdrop backdrop-paper" aria-hidden="true" />
  // the wallpaper of a learner's things over the sky, in both modes and on every screen; lighter and slower where she reads
  const reading = /^\/(lesson|course)(\/|$)/.test(path)
  const calm = reading || /^\/(garden|support|quiz|review|admin)(\/|$)/.test(path)
  return (
    <div className={`backdrop${reading ? ' backdrop-lesson' : ''}`} aria-hidden="true">
      <div className={`bd-mosaic${calm ? ' is-calm' : ''}`} />
    </div>
  )
}
