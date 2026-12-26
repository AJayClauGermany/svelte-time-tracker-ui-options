/**
 * Swappable pictures.
 *
 * Every control that can be re-dressed takes a `skin`. The simplest skin is a piece of art, and art is any of:
 * - an emoji or a letter: '🍋'
 * - a picture: '/cat.png', an https or data URL, or { src, fit }
 * - a drawing: { box, shapes }, plain data, so it can live in JSON or a database
 *
 * Fills take any CSS colour, including 'var(--tk-accent)', so a drawing can follow the app's colours.
 */
export interface Shape {
  d: string
  fill?: string
  stroke?: string
  /** Stroke width. */
  width?: number
  opacity?: number
}
export interface Drawing {
  /** Width and height the shapes are drawn in. One number for a square. Default 100. */
  box?: number | [number, number]
  shapes: Shape[]
}
export interface Picture {
  src: string
  /** 'contain' shows all of it, 'cover' fills the space. */
  fit?: 'contain' | 'cover'
}
export type Art = string | Picture | Drawing

/** Tells a bare piece of art from a full skin with settings. */
export const isArt = (x: object | string): x is Art => typeof x === 'string' || 'src' in x || 'shapes' in x

/** Is this string the address of a picture, rather than an emoji or a letter? */
export const isAddress = (s: string) => /^(data:|blob:|https?:|\.{0,2}\/)|\.(png|jpe?g|webp|avif|gif|svg)([?#]|$)/i.test(s)

/** A full skin from whatever was passed: bare art is put on the defaults, a skin fills its gaps from them. */
export function dress<S extends { art?: Art }>(skin: Art | S, defaults: Omit<S, 'art' | 'name'>): S {
  return (isArt(skin) ? { ...defaults, art: skin } : { ...defaults, ...skin }) as S
}

/** Circle and ellipse as path data, since shapes are paths only. */
export const oval = (cx: number, cy: number, rx: number, ry = rx) =>
  `M${cx - rx} ${cy}a${rx} ${ry} 0 1 0 ${rx * 2} 0a${rx} ${ry} 0 1 0 ${-rx * 2} 0Z`
