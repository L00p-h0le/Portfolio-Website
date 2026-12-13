/**
 * Temporary tuning panel for the hero name animation. Shows in development,
 * or with `?tune` in the URL. Settings apply live and are saved in this
 * browser; "Copy settings" puts them on the clipboard to bake in later.
 */
import { useState, useSyncExternalStore, type ReactNode } from 'react'
import { PHYSICS_PRESETS } from '../lib/kineticText'
import {
  DEFAULT_TUNING,
  getTuning,
  replayEntrance,
  resetTuning,
  setTuning,
  subscribeTuning,
  type Tuning,
} from '../lib/kineticTuning'

type NumKey = { [K in keyof Tuning]: Tuning[K] extends number ? K : never }[keyof Tuning]
type BoolKey = { [K in keyof Tuning]: Tuning[K] extends boolean ? K : never }[keyof Tuning]

const subscribe = (cb: () => void) => subscribeTuning(cb)
const OPEN_KEY = 'kinetic-tuner-open'

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div className="space-y-2.5 border-t border-line pt-3">
      <p className="label text-muted">{title}</p>
      {children}
    </div>
  )
}

function Slider({
  t,
  k,
  label,
  hint,
  min = 0,
  max = 1,
  step = 0.01,
  replay = false,
  format = (v: number) => v.toFixed(2),
}: {
  t: Tuning
  k: NumKey
  label: string
  hint: string
  min?: number
  max?: number
  step?: number
  replay?: boolean
  format?: (v: number) => string
}) {
  const changed = t[k] !== DEFAULT_TUNING[k]
  return (
    <label className="block">
      <span className="flex items-baseline justify-between gap-2">
        <span>{label}</span>
        <span className={`tabular-nums ${changed ? 'text-accent' : 'text-muted'}`}>{format(t[k])}</span>
      </span>
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={t[k]}
        onChange={(e) => setTuning({ [k]: Number(e.target.value) } as Partial<Tuning>, replay)}
        className="mt-1 w-full"
        style={{ accentColor: 'var(--accent)' }}
      />
      <span className="block text-[11px] leading-snug text-muted">{hint}</span>
    </label>
  )
}

function Toggle({ t, k, label, hint, replay = false }: { t: Tuning; k: BoolKey; label: string; hint: string; replay?: boolean }) {
  return (
    <label className="flex cursor-pointer items-start gap-2">
      <input
        type="checkbox"
        checked={t[k]}
        onChange={(e) => setTuning({ [k]: e.target.checked } as Partial<Tuning>, replay)}
        className="mt-0.5"
        style={{ accentColor: 'var(--accent)' }}
      />
      <span>
        <span className="block">{label}</span>
        <span className="block text-[11px] leading-snug text-muted">{hint}</span>
      </span>
    </label>
  )
}

const button = 'rounded-full border border-line px-3 py-1.5 hover:border-fg transition-colors'

export function KineticTuner() {
  const t = useSyncExternalStore(subscribe, getTuning)
  const [open, setOpen] = useState(() => localStorage.getItem(OPEN_KEY) !== '0')
  const [copied, setCopied] = useState(false)

  const toggleOpen = () => {
    localStorage.setItem(OPEN_KEY, open ? '0' : '1')
    setOpen(!open)
  }

  const copy = async () => {
    const { paused: _paused, timeScale: _timeScale, ...keep } = t
    await navigator.clipboard.writeText(JSON.stringify(keep, null, 2))
    setCopied(true)
    setTimeout(() => setCopied(false), 1500)
  }

  if (!open) {
    return (
      <button
        type="button"
        onClick={toggleOpen}
        className="fixed right-3 bottom-3 z-[60] rounded-full border border-line bg-bg/90 px-4 py-2 font-mono text-[12px] backdrop-blur-md"
      >
        Tune hero
      </button>
    )
  }

  const preset = PHYSICS_PRESETS.find((p) =>
    (['bounciness', 'stringiness', 'squish', 'slideSpeed'] as const).every((k) => p.params[k] === t[k]),
  )

  return (
    <aside
      aria-label="Hero animation settings"
      className="fixed right-3 bottom-3 z-[60] max-h-[calc(100svh-1.5rem)] w-[20rem] space-y-3 overflow-y-auto rounded-2xl border border-line bg-bg/95 p-4 font-mono text-[12px] shadow-xl backdrop-blur-md"
    >
      <div className="flex items-center justify-between gap-2">
        <p className="font-semibold">Hero animation</p>
        <button type="button" onClick={toggleOpen} className="text-muted hover:text-fg">
          Hide
        </button>
      </div>

      <div className="flex flex-wrap gap-2">
        <button type="button" onClick={replayEntrance} className={`${button} bg-fg text-bg`}>
          Replay
        </button>
        <button type="button" onClick={() => setTuning({ paused: !t.paused })} className={button}>
          {t.paused ? 'Resume' : 'Pause'}
        </button>
        <button type="button" onClick={copy} className={button}>
          {copied ? 'Copied' : 'Copy settings'}
        </button>
        <button type="button" onClick={resetTuning} className={button}>
          Reset
        </button>
      </div>
      <Slider t={t} k="timeScale" label="Playback speed" hint="Preview only, not saved. The prototype's slow motion is 0.35." min={0.1} max={1} format={(v) => `${v.toFixed(2)}×`} />

      <Section title="Physics">
        <div className="flex flex-wrap gap-1.5">
          {PHYSICS_PRESETS.map((p) => (
            <button
              key={p.id}
              type="button"
              onClick={() => setTuning({ ...p.params }, true)}
              className={`rounded-full border px-2.5 py-1 ${preset?.id === p.id ? 'border-fg bg-fg text-bg' : 'border-line hover:border-fg'}`}
            >
              {p.label}
            </button>
          ))}
        </div>
        <Slider t={t} k="bounciness" label="Bounciness" hint="Elastic rebound and overshoot." min={0.1} />
        <Slider t={t} k="stringiness" label="Stringiness" hint="Spring pull between neighbouring letters." min={0.1} />
        <Slider t={t} k="squish" label="Squish" hint="Squash and stretch on collision." min={0.1} />
        <Slider t={t} k="slideSpeed" label="Slide speed" hint="Launch force; replays the entrance." min={0.1} replay />
        <Slider t={t} k="calm" label="Calm-down" hint="Extra damping after the first hits, so it settles sooner. The prototype has none (0)." />
      </Section>

      <Section title="Entrance">
        <div className="flex gap-1.5">
          {(
            [
              ['ltr', 'From left (prototype)'],
              ['rtl', 'From right'],
            ] as const
          ).map(([value, label]) => (
            <button
              key={value}
              type="button"
              onClick={() => setTuning({ direction: value }, true)}
              className={`rounded-full border px-2.5 py-1 ${t.direction === value ? 'border-fg bg-fg text-bg' : 'border-line hover:border-fg'}`}
            >
              {label}
            </button>
          ))}
        </div>
        <Toggle
          t={t}
          k="offscreenStart"
          label="Start off-screen"
          hint="Launch every letter from out of view. Off in the prototype; useful from the right, where the first letters would otherwise start mid-screen."
          replay
        />
      </Section>

      <Section title="Effects">
        <Slider t={t} k="flash" label="Flash" hint="Accent tint on collision. Prototype: 0.85." />
        <Slider t={t} k="maxRings" label="Max rings" hint="Ripple rings alive at once. Prototype: 14." min={0} max={14} step={1} format={(v) => String(v)} />
        <Slider t={t} k="ringMinImpact" label="Ring threshold" hint="Only impacts at least this hard draw a ring. Prototype: 0.15." min={0.15} />
        <Slider t={t} k="ringOpacity" label="Ring opacity" hint="Prototype: 1." />
        <Toggle t={t} k="strings" label="Elastic strings" hint="Lines between neighbours that stretch and sag. On in the prototype." />
        <Toggle
          t={t}
          k="refScale"
          label="Reference scale"
          hint="Run the physics at the prototype's letter size (about 44 px), so letters squash and bunch as much relative to their size. Off: the same pixel amounts on much bigger letters, so they look stiffer."
          replay
        />
        <Toggle
          t={t}
          k="linkLines"
          label="Link the two lines"
          hint="One chain through the whole name, as in the prototype's one-line name: dragging a letter pulls both lines."
          replay
        />
        <Toggle t={t} k="interactive" label="Hover, tap and drag" hint="Letters react to the pointer once settled." />
      </Section>
    </aside>
  )
}
