'use client'

import Link from 'next/link'
import { useEffect, useState } from 'react'

import { streak } from '@/lib/progress'
import { finalId, stageState } from '@/lib/stage'
import { Avatar } from '@/web/components/Header'
import { CertificateButton } from '@/web/components/Keepsakes'
import { Icon } from '@/web/components/Icon'
import { LOCALE_LABELS } from '@/web/i18n'
import { useContent } from '@/web/offline/content'
import { courseProgress, useLearner } from '@/web/offline/learner'
import { usePhoto } from '@/web/offline/photo'
import { socialMe, type Me } from '@/web/offline/social'
import { usePlan } from '@/web/plans'
import { PhotoSheet } from '@/web/components/PhotoEditor'
import { isDarkTheme, usePrefs } from '@/web/prefs'
import { emojify } from '@/web/components/Emoji'

/** The three numbers' signs: line icons in the theme's colour (no 3D orbs). */
function StatGlyph({ kind }: { kind: 'courses' | 'achievements' | 'streak' }) {
  return <Icon name={kind === 'courses' ? 'book-open-text' : kind === 'achievements' ? 'award' : 'flame'} size={22} />
}

/** The avatar with a camera badge; a tap opens the choices: change, take a new one, or remove it. */
function ProfilePhoto({ name }: { name: string }) {
  const { t } = usePrefs()
  const photo = usePhoto()
  const [open, setOpen] = useState(false)
  return (
    <span className="profile-photo bloom-in">
      <button type="button" className="photo-btn" onClick={() => setOpen(true)} aria-label={t('profile.photo')} aria-haspopup="dialog">
        <Avatar name={name} size={96} />
        <span className="photo-badge" aria-hidden="true"><Icon name="camera" size={15} /></span>
      </button>
      {open ? <PhotoSheet hasPhoto={!!photo} onClose={() => setOpen(false)} /> : null}
    </span>
  )
}

/** Name, numbers and achievements — all read from the phone. */
export default function Profile() {
  const prefs = usePrefs()
  const { t } = prefs
  const { bundle } = useContent()
  const { learner, progress } = useLearner()
  const { plan } = usePlan()
  // her login (made from her name on the server) and the contact requests waiting for her; nothing offline
  const [me, setMe] = useState<Me | null>(null)
  const code = learner?.code
  useEffect(() => { if (code) void socialMe(code).then(setMe).catch(() => setMe(null)) }, [code])
  if (!learner) return null

  const courseIds = Object.keys(bundle?.courses ?? {})
  const coursesStarted = courseIds.filter((id) => courseProgress(bundle, progress, id).completed > 0).length
  const achievementsGot = Object.keys(progress.achievements).length
  const days = streak(progress.days)
  const schools = (bundle?.schools ?? []).map((s) => {
    const per = (bundle!.schoolDetails[s.slug]?.courses ?? []).map((c) => courseProgress(bundle, progress, c.id))
    const total = per.reduce((n, p) => n + p.total, 0)
    const done = per.reduce((n, p) => n + p.completed, 0)
    return { id: s.id, slug: s.slug, title: s.title, percent: total ? Math.round((done * 100) / total) : 0 }
  }).filter((s) => s.percent > 0)
  const achievements = bundle?.achievements ?? []
  // finished courses, newest first, with the day their last lesson was done
  // a certificate for every finished stage: lessons read and, when it has one, the final test passed
  const finished = Object.values(bundle?.courses ?? {}).flatMap((c) => {
    if (!bundle || !stageState(bundle, progress, c.id).complete) return []
    const ids = c.modules.flatMap((m) => m.topics.flatMap((tp) => tp.lessons.filter((l) => !l.locked).map((l) => l.id)))
    const dates = [...ids.map((id) => progress.lessons[id]?.done ?? ''), progress.quizzes[finalId(c.id)]?.at ?? '']
    return [{ id: c.id, title: c.title, school: c.school?.title ?? '', date: dates.sort().at(-1)! }]
  }).sort((a, b) => b.date.localeCompare(a.date))
  const dark = isDarkTheme(prefs.theme)

  const stats: ['courses' | 'achievements' | 'streak', number, string][] = [
    ['courses', coursesStarted, t('profile.courses')],
    ['achievements', achievementsGot, t('profile.achievements')],
    ['streak', days, t('profile.streak')]
  ]

  return (
    <>
      <header className="topbar">
        <span className="icon-spacer" />
        <span className="spacer" />
        <Link href="/settings" className="icon-btn" aria-label={t('settings.title')}><Icon name="settings" /></Link>
      </header>
      <div className="profile-head">
        {/* the studio's signature, large and faint in the background behind the head */}
        <ProfilePhoto name={learner.name} />
        <h1 className="h-page" style={{ marginTop: 10 }}>{emojify(learner.name)}</h1>
        <span className={`tag plan-pill is-${plan}`}>
          {t('profile.tagline')}
          {plan !== 'free' ? <b>{plan === 'premium' ? 'Premium' : 'Standard'}</b> : null}
        </span>
        {me ? <Link href="/friends" className="login-pill">@{me.login}</Link> : null}
      </div>

      <div className="stats stagger" style={{ marginTop: 22 }}>
        {stats.map(([kind, value, label]) => (
          <div key={kind} className={`glass stat stat-${kind}`}>
            <span className="stat-orb"><StatGlyph kind={kind} /></span>
            <span className="big-number">{value}</span>
            <span className="stat-label">{label}</span>
          </div>
        ))}
      </div>

      <div className="glass menu" style={{ marginTop: 18 }}>
        <Link href="/sos" className="menu-row"><Icon name="siren" /><span className="grow">{t('sos.title')}</span><Icon name="forward" size={18} /></Link>
        <Link href="/friends" className="menu-row"><Icon name="users" /><span className="grow">{t('social.title')}</span>{me?.requests ? <span className="tag">{me.requests}</span> : null}<Icon name="forward" size={18} /></Link>
        <Link href="/garden" className="menu-row"><Icon name="map" /><span className="grow">{t('garden.title')}</span><Icon name="forward" size={18} /></Link>
        <Link href="/review" className="menu-row"><Icon name="repeat" /><span className="grow">{t('review.title')}</span><Icon name="forward" size={18} /></Link>
        <Link href="/schools" className="menu-row"><Icon name="chart-no-axes-column-increasing" /><span className="grow">{t('profile.my_progress')}</span><Icon name="forward" size={18} /></Link>
        <Link href="/saved" className="menu-row"><Icon name="bookmark" /><span className="grow">{t('profile.my_saved')}</span><Icon name="forward" size={18} /></Link>
        <Link href="/settings" className="menu-row"><Icon name="languages" /><span className="grow">{t('settings.language')}</span><span className="val">{LOCALE_LABELS[prefs.locale]}</span><Icon name="forward" size={18} /></Link>
        <div className="menu-row">
          <Icon name="moon" /><span className="grow">{t('profile.night')}</span>
          <button type="button" role="switch" className="switch" aria-checked={dark} aria-label={t('profile.night')}
            onClick={() => prefs.set({ theme: dark ? 'peach' : 'dark' })} />
        </div>
        <Link href="/page?slug=about" className="menu-row"><Icon name="info" /><span className="grow">{t('settings.about')}</span><Icon name="forward" size={18} /></Link>
      </div>

      {schools.length ? (
        <section className="section">
          <h2 className="h-section">{t('section.progress')}</h2>
          {schools.map((s) => (
            <Link key={s.id} href={`/school?key=${encodeURIComponent(s.slug)}`} className="glass card-pad">
              <div className="row"><span style={{ flex: 1 }}>{emojify(s.title)}</span><span className="muted">{s.percent}%</span></div>
              <div className="progress" style={{ marginTop: 10 }}><span style={{ width: `${s.percent}%` }} /></div>
            </Link>
          ))}
        </section>
      ) : null}

      {finished.length ? (
        <section className="section">
          <h2 className="h-section">{t('cert.section')}</h2>
          {finished.map((c) => (
            <div key={c.id} className="glass list-row">
              <span className="row-icon"><Icon name="trophy" /></span>
              <span className="row-main"><b>{emojify(c.title)}</b><span className="row-sub">{c.school}</span></span>
              <CertificateButton course={c.title} school={c.school} date={c.date} className="chip" />
            </div>
          ))}
        </section>
      ) : null}

      {achievements.length ? (
        <section className="section">
          <h2 className="h-section">{t('section.achievements')}</h2>
          <div className="stagger" style={{ display: 'grid', gridTemplateColumns: 'repeat(3, minmax(0, 1fr))', gap: 10 }}>
            {achievements.map((a) => {
              const got = !!progress.achievements[a.key]
              return (
                <div key={a.id} className="glass stat" style={{ opacity: got ? 1 : 0.55 }}>
                  {a.icon?.url ? <img src={a.icon.url} alt="" width={48} height={48} /> : <span className="stat-icon"><Icon name={got ? 'star' : 'lock'} size={18} /></span>}
                  <span style={{ fontSize: '0.8rem', color: 'var(--ink)' }}>{emojify(a.title)}</span>
                </div>
              )
            })}
          </div>
        </section>
      ) : null}
    </>
  )
}
