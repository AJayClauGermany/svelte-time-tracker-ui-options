import type { Component } from 'svelte'
import * as ui from '../lib'

export type Kind = 'time' | 'duration' | 'countdown' | 'stopwatch' | 'range'

export interface Design {
  id: string
  name: string
  kind: Kind
  // Props differ per kind; Demo.svelte passes the right ones.
  view: Component<any>
  file: string
  /** How to use it, in a line. */
  how: string
  /** What it shows or does better than the others. */
  good: string
  /** Where it falls short. */
  watch: string
  /** Added in the latest round. */
  fresh: boolean
  /** What can be changed about it from outside. */
  swap?: Swap
  /** Smallest square, in px, it still fits. */
  min: number
}

export interface Swap {
  /** The prop that takes it, and what the ready-made ones are exported as. */
  prop: 'skin' | 'units' | 'moments' | 'habits'
  from: string
  options: Record<string, unknown>
  /** Name of the look it has when the prop is left out, if that is not one of the options. */
  bare?: string
  /** The option it has when the prop is left out, if that is not the first. */
  usual?: string
  /** Takes any emoji or picture. */
  own: boolean
  /** What to call the thing being changed. */
  what: string
}

export const sections: { id: Kind; tab: string; title: string; intro: string }[] = [
  { id: 'time', tab: 'Time of day', title: 'Set a time of day', intro: 'Every control below is set to this same time. Change one and the rest follow.' },
  { id: 'duration', tab: 'Duration', title: 'Set how long it takes', intro: 'All of these hold the same length of time, drawn in different ways.' },
  { id: 'countdown', tab: 'Countdown', title: 'Set it, then watch it run out', intro: 'One countdown drives them all. Start any and compare how each one shows the time left.' },
  { id: 'stopwatch', tab: 'Stopwatch', title: 'Count up, and fix mistakes', intro: 'One stopwatch runs through all of these, including the ones for when you forgot to start it.' },
  { id: 'range', tab: 'Range', title: 'Set a start and an end', intro: 'The same span everywhere. Most let you move the start, the end or the whole block.' },
]

const skin = (from: string, options: Record<string, unknown>, what: string, bare?: string): Swap => ({ prop: 'skin', from, options, bare, own: true, what })
const swaps: Record<string, Swap> = {
  KitchenTimer: skin('dials', ui.dials, 'body'),
  Candle: { ...skin('columns', ui.columns, 'column'), own: false },
  FillUp: skin('fills', ui.fills, 'container'),
  Journey: skin('journeys', ui.journeys, 'traveller'),
  Treats: skin('marks', ui.marks, 'treat'),
  Reveal: skin('scenes', ui.scenes, 'hidden picture'),
  BalloonPump: skin('inflatables', ui.inflatables, 'balloon'),
  SunArc: skin('marks', ui.marks, 'sun', 'Sun'),
  RotaryPhone: skin('scenes', ui.scenes, 'middle card', 'Plain card'),
  MinuteDots: skin('marks', ui.marks, 'dot', 'Dots'),
  Slices: skin('rounds', ui.rounds, 'whole'),
  Abacus: skin('marks', ui.marks, 'bead', 'Beads'),
  Turntable: { ...skin('rounds', ui.rounds, 'record label'), usual: 'orange' },
  Jar: { ...skin('marks', ui.marks, 'thing in the jar'), usual: 'star' },
  LongCat: skin('stretchers', ui.stretchers, 'animal'),
  Zipper: skin('scenes', ui.scenes, 'lining', 'Plain lining'),
  OwnUnits: { prop: 'units', from: 'units', options: ui.units, own: false, what: 'set of units' },
  DayMoments: { prop: 'moments', from: 'moments', options: ui.moments, own: false, what: 'set of moments' },
  LastTime: { prop: 'habits', from: 'habits', options: ui.habits, own: false, what: 'history' },
}
const fresh = ['RotaryPhone', 'DayMoments', 'SayTime', 'Slices', 'Scribble', 'OwnUnits', 'LastTime', 'Abacus', 'FillUp', 'Journey', 'Treats', 'Reveal', 'BalloonPump', 'Turntable', 'Jar', 'PunchCard', 'LongCat', 'Zipper']

const d = (kind: Kind, name: string, view: Component<any>, file: string, min: number, how: string, good: string, watch: string): Design => ({
  id: file.replace(/([a-z])([A-Z])/g, '$1-$2').toLowerCase(), name, kind, view, file: `src/lib/${kind}/${file}.svelte`, how, good, watch, min,
  swap: swaps[file], fresh: fresh.includes(file),
})

export const designs: Design[] = [
  d('time', 'Click wheels', ui.WheelTime, 'WheelTime', 160,
    'Spin a wheel. It lands on a row.',
    'Familiar from phones, exact to the minute, and works without looking away from the numbers.',
    'Shows no sense of where you are in the day. Long spins when the target is far off.'),
  d('time', 'Hour, then minute dial', ui.MaterialDial, 'MaterialDial', 300,
    'Drag round to the hour and let go. It moves on to minutes.',
    'Two short gestures reach any time. Big targets.',
    'Two steps, and going back to fix the hour takes a tap people miss.'),
  d('time', 'Clock hands', ui.ClockHands, 'ClockHands', 160,
    'Drag either hand. The hour follows the minute, as on a real clock.',
    'The swept wedge shows how much time you added or removed. Turning past 12 carries the hour.',
    'Needs people to read an analogue clock. AM and PM only show as day and night.'),
  d('time', 'Sun over the horizon', ui.SunArc, 'SunArc', 200,
    'Move the sun along its path.',
    'Morning, evening and night are obvious without reading a number, so AM and PM mistakes are hard to make.',
    'Snaps to five minutes. Too coarse for exact times on a narrow screen.'),
  d('time', 'Day ribbon', ui.DayRibbon, 'DayRibbon', 200,
    'Flick the ribbon under the needle.',
    'Momentum for big moves, single minutes for small ones, and day turns into night as you pass.',
    'Only about forty minutes are in view, so crossing the day takes a few flicks.'),
  d('time', 'Pull the digits', ui.ScrubDigits, 'ScrubDigits', 180,
    'Drag any digit up or down.',
    'No extra control on screen: the display is the picker. Next and previous values peek in.',
    'Nothing says it can be dragged until you try.'),
  d('time', 'Split flap', ui.FlipClock, 'FlipClock', 180,
    'Tap the top half for later, the bottom for earlier. Hold to run.',
    'The flap falling makes each change physical and easy to follow.',
    'Slow for big changes in minutes.'),
  d('time', 'Say it in words', ui.SmartText, 'SmartText', 240,
    'Type “half past 7”, “1930” or “+45”.',
    'Fastest with a keyboard. Accepts the way people already write times and says what it understood.',
    'On a phone the keyboard covers half the screen.'),
  d('time', 'Press and fling', ui.FlingGrid, 'FlingGrid', 240,
    'Press an hour, slide toward the minutes, let go.',
    'One movement sets both. The direction becomes a habit, so it gets faster with use.',
    'Five-minute steps only. The first try needs the hint.'),
  d('time', 'Word clock', ui.WordClock, 'WordClock', 220,
    'Tap the words that say the time.',
    'Reads as a sentence. Good for learning to tell the time.',
    'Five-minute steps, English only.'),
  d('time', 'Berlin lamps', ui.BerlinClock, 'BerlinClock', 200,
    'Tap lamps on or off. Add up what is lit.',
    'Shows time as amounts that add up. Copies a 1975 public clock in Berlin.',
    'A puzzle the first time. Best as a curiosity or a counting game.'),
  d('time', 'Across cities', ui.CityLines, 'CityLines', 260,
    'Slide the line. Filled labels mean it is working hours there.',
    'Answers “when suits everyone?” rather than “what time is it?”.',
    'Needs width and one row per city.'),
  d('time', 'Watch crown', ui.WatchCrown, 'WatchCrown', 150,
    'Drag up or down to turn the crown. Tap the hour or minute to choose.',
    'Your finger can stay off the numbers. Suits a watch or any device with a dial.',
    'One unit at a time.'),
  d('time', 'Thumb wheels', ui.ThumbArc, 'ThumbArc', 220,
    'Swing either wheel with your thumb.',
    'Everything sits in reach of a thumb on a large phone, and it swaps for left-handers.',
    'Odd with a mouse. The hand hides part of the wheel.'),
  d('time', 'Gear slider', ui.GearPill, 'GearPill', 170,
    'Slide sideways. Pull away from the pill for bigger steps.',
    'One line tall, yet goes from single minutes to whole hours in one drag.',
    'The gears need to be shown once before people find them.'),
  d('time', 'Nudge buttons', ui.NudgeBar, 'NudgeBar', 230,
    'Tap or hold a step.',
    'Nothing to learn, works with any input, and has undo. Best for small corrections.',
    'Setting from scratch takes many taps.'),
  d('time', 'Before or after', ui.DayMoments, 'DayMoments', 290,
    'Pick a moment you know, then slide earlier or later.',
    '“Half an hour before dinner” is how people already say it. The moments are yours to set.',
    'Only as good as the list. More than two hours from any moment takes another control.'),
  d('time', 'Rotary phone', ui.RotaryPhone, 'RotaryPhone', 290,
    'Put a finger in a digit and turn it to the stop. Or tap it.',
    'Hard to do by accident and fun to do on purpose. The run back gives you time to think.',
    'Slow, and high digits are slower. Anyone under thirty may need the hint.'),
  d('time', 'Say it out loud', ui.SayTime, 'SayTime', 240,
    'Tap the microphone and say a time.',
    'No aiming at all, so it suits full hands, gloves or poor eyesight. Understands “in twenty minutes”.',
    'Needs Chrome or Safari and a quiet room. The browser may send the sound to its maker to be read. English only.'),

  d('duration', 'Length wheels', ui.WheelDuration, 'WheelDuration', 210,
    'Spin hours, minutes and seconds.',
    'Exact to the second and familiar.',
    'Gives no feel for how long the result is.'),
  d('duration', 'Coil', ui.Coil, 'Coil', 170,
    'Drag round. Each loop is an hour.',
    'Keeps the clock face for minutes while longer times visibly wrap round again.',
    'Loops get thin past about six hours.'),
  d('duration', 'Tape measure', ui.TapeMeasure, 'TapeMeasure', 220,
    'Pull the tape out. Press the case to reel it in.',
    'Long times feel long: they take several pulls. A minute is always the same distance.',
    'Slow for many hours, by design.'),
  d('duration', 'Time coins', ui.TimeCoins, 'TimeCoins', 290,
    'Tap coins to add, tap them in the tray to take back.',
    'Adding up 1 h + 15 + 5 matches how people estimate work.',
    'Taking 5 off an hour means making change first.'),
  d('duration', 'Boiled egg to a day', ui.EggToOvernight, 'EggToOvernight', 230,
    'Drag the level between things you know.',
    'Covers ten seconds to a day in one short slider and compares each length to something familiar.',
    'Steps grow with length, so 7 h 10 min is out of reach.'),
  d('duration', 'Microwave keys', ui.Keypad, 'Keypad', 290,
    'Type digits. They push in from the right.',
    'Quick and exact when you already know the number. Turns 90 seconds into 1:30 for you.',
    'No picture of the length at all.'),
  d('duration', 'Minute dots', ui.MinuteDots, 'MinuteDots', 200,
    'Paint across the dots.',
    'You can count it. Half an hour is half the field.',
    'Hours need their own row.'),
  d('duration', 'Bungee stick', ui.BungeeStick, 'BungeeStick', 160,
    'Pull sideways and hold. Further is faster.',
    'Reaches any length without the finger leaving a thumb-sized area.',
    'Easy to overshoot. Tap either side to fix it by a minute.'),
  d('duration', 'One button', ui.OneButton, 'OneButton', 130,
    'Tap for a minute, hold to run. Each hold turns round.',
    'Needs a single switch, so it fits a ring, a headset button or switch access.',
    'Slowest here for exact values.'),
  d('duration', 'Ripple', ui.Ripple, 'Ripple', 170,
    'Drag out from the middle, or spread two fingers.',
    'Bigger is longer, with no reading needed. Works with a pinch.',
    'About one minute per pixel. Use the arrow keys for exact values.'),
  d('duration', 'Slices', ui.Slices, 'Slices', 290,
    'Drag round to serve slices. Add whole ones beside the plate.',
    'A quarter of a pizza is a quarter of an hour. Children get it without a clock.',
    'Five-minute slices. Single minutes need the arrow keys.'),
  d('duration', 'Scribble', ui.Scribble, 'Scribble', 270,
    'Draw a line. The longer it is, the longer the time.',
    'Any shape works, and you can pick the line up where you left it. A dot every five minutes keeps count.',
    'Hard to land on an exact minute, and a new line starts from nothing.'),
  d('duration', 'In your own units', ui.OwnUnits, 'OwnUnits', 310,
    'Choose what to count in, then tap how many.',
    'Three pomodoros or two trips to the park, in words your users already have.',
    'Whole units only, and twelve at most.'),
  d('duration', 'Same as last time', ui.LastTime, 'LastTime', 280,
    'Tap a row to use what it usually takes, or slide the line.',
    'Uses your own record, so the guess is honest. The spread shows how far to trust it.',
    'Needs some history before it is any help.'),
  d('duration', 'Abacus', ui.Abacus, 'Abacus', 260,
    'Push beads to the left to count them.',
    'Several beads move at once, and every minute can be reached in three moves.',
    'Going from 9 to 10 minutes means clearing a wire, as on a real one.'),

  d('countdown', 'Kitchen timer', ui.KitchenTimer, 'KitchenTimer', 180,
    'Wind it up and let go. It starts by itself.',
    'Setting and starting are one action, and it unwinds the way it was wound.',
    'Starting on release surprises people who wanted to check first.'),
  d('countdown', 'Shrinking disc', ui.PieDisc, 'PieDisc', 150,
    'Drag the edge of the disc. Tap the middle to start.',
    'Time left is an area you can see from across a room. Used in classrooms for this reason.',
    'Limited to an hour.'),
  d('countdown', 'Hourglass', ui.Hourglass, 'Hourglass', 260,
    'Drag the sand to the amount you want, then turn it over.',
    'You see time spent and time left together.',
    'Hard to read an exact number from sand.'),
  d('countdown', 'Candle clock', ui.Candle, 'Candle', 180,
    'Drag the candle taller, tap to light it.',
    'Calm: no moving digits needed. The outline keeps the original length in view.',
    'Movement is too slow to notice for long times.'),
  d('countdown', 'Lights out', ui.Skyline, 'Skyline', 190,
    'Light as many windows as you want minutes.',
    'Each minute is one event you can catch from the corner of your eye.',
    'Minutes only. Counting windows is slow, so it needs the number too.'),
  d('countdown', 'Length or finish', ui.LengthFinish, 'LengthFinish', 290,
    'Turn either wheel: how long, or done by when.',
    'Answers both questions people have, and shows they are the same setting.',
    'Two wheels for one value can look like two settings.'),
  d('countdown', 'Fill it up', ui.FillUp, 'FillUp', 240,
    'Drag the level, tap to start draining.',
    'Everyone knows what half a cup means. Works with any picture: the colour drains out of it.',
    'Short times start nearly empty, because full is always an hour.'),
  d('countdown', 'On the way', ui.Journey, 'Journey', 260,
    'Pull the traveller back from the goal, then let it go.',
    '“Are we there yet?” has an answer you can see. Good for waiting with children.',
    'On a winding path, a minute is only a few pixels.'),
  d('countdown', 'One by one', ui.Treats, 'Treats', 300,
    'Tap as many as you want. They get eaten, a bite a minute.',
    'You can count what is left, and each one gone feels like progress.',
    'Five minutes each unless you change it, so very short times show only one.'),
  d('countdown', 'Hidden picture', ui.Reveal, 'Reveal', 260,
    'Slide sideways to set, tap to start. The picture comes out tile by tile.',
    'Gives a reason to wait to the end. Use a photo of the reward.',
    'You see progress, not minutes, so the number has to stay.'),
  d('countdown', 'Balloon pump', ui.BalloonPump, 'BalloonPump', 290,
    'Pump the handle. Five minutes a stroke.',
    'More effort is more time, which hands understand at once. It shrinks as it runs, then pops.',
    'An hour is twelve strokes. The arrow keys are quicker.'),

  d('stopwatch', 'Pocket chronograph', ui.Chrono, 'Chrono', 200,
    'Press the top to start and stop, the side to lap.',
    'The sweeping hand shows speed, and the thin hand marks your last lap.',
    'The side button changes job when stopped.'),
  d('stopwatch', 'Lap bars', ui.LapBars, 'LapBars', 310,
    'Tap the field for each lap.',
    'You can see this lap catching the last one. A target you can hit without looking.',
    'Only the last five laps show.'),
  d('stopwatch', 'Tree rings', ui.TreeRings, 'TreeRings', 160,
    'Tap to grow. A ring a minute, a dark line every five.',
    'Long sessions build something you can glance at and compare.',
    'Early rings shrink as time goes on.'),
  d('stopwatch', 'Forgot to start', ui.ForgotToStart, 'ForgotToStart', 290,
    'Drag the pin back to when you really began.',
    'Fixes the most common time-tracking mistake without typing a time.',
    'Whole minutes only.'),
  d('stopwatch', 'Switch tasks', ui.SwitchTrack, 'SwitchTrack', 280,
    'Tap a task to switch. Drag a cut if you switched late.',
    'No gaps and no overlap: one thing always follows another.',
    'Can’t track two things at once.'),
  d('stopwatch', 'Edge runner', ui.EdgeRunner, 'EdgeRunner', 120,
    'Tap to start or pause, hold to clear.',
    'Seconds run round the edge, which leaves the whole screen for the number.',
    'No laps.'),
  d('stopwatch', 'Turntable', ui.Turntable, 'Turntable', 280,
    'Tap to play or stop. Spin the record to nudge the time, move the arm to jump.',
    'Two sizes of correction in one picture: seconds on the record, minutes on the arm.',
    'Nothing says the arm can be moved until you try.'),
  d('stopwatch', 'Jar', ui.Jar, 'Jar', 300,
    'Tap to start. Something drops in every minute.',
    'Time spent becomes something you have. Full jars go on the shelf, one an hour.',
    'Not for counting exactly. Read the number for that.'),
  d('stopwatch', 'Punch card', ui.PunchCard, 'PunchCard', 300,
    'Clock in and clock out.',
    'Keeps every start and stop, so breaks are on record without entering them.',
    'Stamps can’t be corrected here. Only the last four show.'),

  d('range', 'Day ring', ui.SleepRing, 'SleepRing', 200,
    'Drag either end, or the arc to move both.',
    'Going past midnight is natural, so it suits sleep and night shifts.',
    'Quarter hours are close together on a small ring.'),
  d('range', 'Calendar block', ui.DayColumn, 'DayColumn', 320,
    'Drag on empty space to draw. Pull an edge, or move the block.',
    'The way calendars already work. Drawing a new block is one drag.',
    'Needs height.'),
  d('range', 'Rubber band', ui.RubberBand, 'RubberBand', 200,
    'Stretch the band between two pegs.',
    'It thins as it stretches, so short and long look different before you read anything.',
    'Two thumbs on one line get crowded for short ranges.'),
  d('range', 'Sentence', ui.RangeSentence, 'RangeSentence', 260,
    'Slide any underlined word. The pin says what stays put.',
    'Makes clear what will move when you change something. Easy to read aloud.',
    'No picture of the day.'),
  d('range', 'Paint the day', ui.PaintDay, 'PaintDay', 290,
    'Brush over quarter hours. Brush again to erase.',
    'The only one that takes breaks: paint as many blocks as you need.',
    'Small cells. Other controls only see its first start and last end.'),
  d('range', 'Paired wheels', ui.RangeWheels, 'RangeWheels', 250,
    'Spin the start and the end.',
    'Compact and exact, with the length growing between the wheels.',
    'Moving the whole range means spinning both.'),
  d('range', 'Long cat', ui.LongCat, 'LongCat', 250,
    'Pull its head or its tail, or carry it by the middle.',
    'Nobody has to be told that a longer cat is a longer time. A stripe for every hour.',
    'Under two hours it is all head and tail.'),
  d('range', 'Zip', ui.Zipper, 'Zipper', 260,
    'Slide the two pulls. What is open is your time.',
    'Reads as open and closed, so it suits opening hours and availability.',
    'Short openings are narrow. Read the labels.'),
]

/** Everything that can be re-dressed, the one with the most looks first. */
export const swappable = designs.filter((x) => x.swap).toSorted((a, b) => Number(b.swap!.from === 'dials') - Number(a.swap!.from === 'dials'))

export const byId = new Map(designs.map((x) => [x.id, x]))

/** What still works in a 200 px square, about the size of a watch face. */
export const small = [
  'watch-crown', 'one-button', 'edge-runner', 'gear-pill', 'bungee-stick', 'wheel-time', 'pie-disc', 'clock-hands', 'coil', 'ripple', 'scrub-digits', 'kitchen-timer',
].map((id) => byId.get(id)!)

export const repo = 'https://github.com/ajayclaugermany/svelte-time-tracker-ui-options'
