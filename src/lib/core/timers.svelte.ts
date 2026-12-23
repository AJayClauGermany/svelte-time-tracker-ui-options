import { cue } from './feedback.svelte'
import { clamp } from './time'

/** Runs `frame` on every painted frame, plus a slow beat so a hidden tab still finishes on time. */
function loop(frame: () => void) {
  let raf = requestAnimationFrame(function next() {
    frame()
    raf = requestAnimationFrame(next)
  })
  const beat = setInterval(frame, 500)
  return () => {
    cancelAnimationFrame(raf)
    clearInterval(beat)
  }
}

/** A countdown several views can share. All values in seconds; `remaining` is fractional while it runs. */
export class CountdownTimer {
  duration = $state(0)
  remaining = $state(0)
  running = $state(false)
  /** Reached zero and not reset yet. */
  done = $state(false)
  readonly max: number
  #rate = 1
  #stop?: () => void
  #end = 0

  constructor(duration = 600, max = 3600) {
    this.max = max
    this.duration = this.remaining = duration
  }

  /** Started or paused part-way: views show what is left, not the full length. */
  get active() {
    return this.running || this.done || this.remaining < this.duration
  }
  get progress() {
    return this.duration ? 1 - this.remaining / this.duration : 0
  }
  /** Playback speed, for demos and tests. */
  get rate() {
    return this.#rate
  }
  set rate(r: number) {
    if (this.running) this.#end = Date.now() + (this.remaining / r) * 1000
    this.#rate = r
  }

  /** Set a new length. Stops a running countdown. */
  set(seconds: number) {
    this.pause()
    this.done = false
    this.duration = this.remaining = clamp(Math.round(seconds), 0, this.max)
  }
  start() {
    if (this.running) return
    if (this.remaining <= 0) this.reset()
    if (this.remaining <= 0) return
    this.running = true
    this.#end = Date.now() + (this.remaining / this.#rate) * 1000
    this.#stop = loop(() => this.#frame())
    cue('press')
  }
  pause() {
    this.#stop?.()
    this.#stop = undefined
    this.running = false
  }
  toggle() {
    if (this.running) {
      this.pause()
      cue('press')
    } else this.start()
  }
  reset() {
    this.set(this.duration)
  }
  #frame() {
    const before = this.remaining
    this.remaining = Math.max(0, ((this.#end - Date.now()) / 1000) * this.#rate)
    // The last five seconds are audible at normal speed.
    if (this.#rate === 1 && before <= 5.05 && Math.ceil(before) !== Math.ceil(this.remaining) && this.remaining > 0) cue('down')
    if (this.remaining === 0) {
      this.pause()
      this.done = true
      cue('done')
    }
  }
}

/** A stopwatch several views can share. Seconds, fractional. */
export class StopwatchTimer {
  elapsed = $state(0)
  running = $state(false)
  /** Elapsed time at each lap press. */
  laps = $state<number[]>([])
  #rate = 1
  #stop?: () => void
  #start = 0

  constructor(elapsed = 0, laps: number[] = []) {
    this.elapsed = elapsed
    this.laps = laps
  }
  get rate() {
    return this.#rate
  }
  set rate(r: number) {
    this.#rate = r
    this.#anchor()
  }
  #anchor() {
    this.#start = Date.now() - (this.elapsed / this.#rate) * 1000
  }
  start() {
    if (this.running) return
    this.running = true
    this.#anchor()
    this.#stop = loop(() => (this.elapsed = Math.max(0, ((Date.now() - this.#start) / 1000) * this.#rate)))
    cue('press')
  }
  pause() {
    this.#stop?.()
    this.#stop = undefined
    if (this.running) cue('press')
    this.running = false
  }
  toggle() {
    if (this.running) this.pause()
    else this.start()
  }
  lap() {
    if (this.elapsed <= (this.laps.at(-1) ?? 0)) return
    this.laps.push(this.elapsed)
    cue('major')
  }
  reset() {
    this.pause()
    this.elapsed = 0
    this.laps = []
  }
  /** Correct the total after the fact, keeping it running if it was. */
  adjust(seconds: number) {
    this.elapsed = Math.max(0, seconds)
    this.laps = this.laps.filter((l) => l <= this.elapsed)
    this.#anchor()
  }
}
