import { describe, expect, it } from 'vitest'
import { createHash } from 'node:crypto'
import { CHANTS, TEMPLE_MEDIA, chantFor } from '../src/data/media'
import { TEMPLES } from '../src/data/temples'
import { commonsMp3, commonsOriginal, commonsSrcSet, commonsThumb, licenceUrl } from '../src/lib/media'

const FREE = new Set(['CC0', 'Public domain', 'CC BY 2.0', 'CC BY 3.0', 'CC BY 4.0', 'CC BY-SA 3.0', 'CC BY-SA 4.0', 'FAL', 'GODL-India'])
const ids = new Set(TEMPLES.map((t) => t.id))

describe('temple photos and chants', () => {
  it('only names temples the site has, and only free licences with an author', () => {
    for (const [id, media] of Object.entries(TEMPLE_MEDIA)) {
      expect(ids.has(id), id).toBe(true)
      expect(media.photos.length).toBeLessThanOrEqual(3)
      for (const p of media.photos) {
        expect(FREE.has(p.licence), `${p.file} ${p.licence}`).toBe(true)
        expect(p.author.trim()).not.toBe('')
      }
      if (media.chant) expect(CHANTS[media.chant], media.chant).toBeDefined()
    }
    for (const c of Object.values(CHANTS)) {
      expect(FREE.has(c.licence), `${c.file} ${c.licence}`).toBe(true)
      expect(c.author.trim()).not.toBe('')
    }
  })

  it('stores each file under the MD5 folders Commons uses', () => {
    const files = [...Object.values(TEMPLE_MEDIA).flatMap((m) => m.photos), ...Object.values(CHANTS)]
    for (const f of files) {
      expect(f.hash, f.file).toBe(createHash('md5').update(f.file).digest('hex').slice(0, 2))
    }
  })

  it('builds Wikimedia addresses and never asks for a thumbnail wider than the original', () => {
    const small = TEMPLE_MEDIA.shirdi.photos[0]
    expect(commonsThumb(small, 500)).toBe(commonsOriginal(small))
    expect(commonsSrcSet(small)).not.toContain('/thumb/')
    const big = TEMPLE_MEDIA.tirumala.photos[0]
    expect(commonsThumb(big, 500)).toBe('https://upload.wikimedia.org/wikipedia/commons/thumb/4/4e/Tirumala_090615.jpg/500px-Tirumala_090615.jpg')
    expect(commonsSrcSet(big)).toContain('960px-')
    const kashi = chantFor('kashi')!
    expect(commonsOriginal(kashi)).toBe('https://upload.wikimedia.org/wikipedia/commons/4/45/Mrityunjaya.ogg')
    expect(commonsMp3(kashi)).toBe('https://upload.wikimedia.org/wikipedia/commons/transcoded/4/45/Mrityunjaya.ogg/Mrityunjaya.ogg.mp3')
    for (const c of Object.values(CHANTS)) expect(licenceUrl(c)).toMatch(/^https:\/\//)
  })

  it('never puts a Hindu chant on the Golden Temple', () => {
    expect(chantFor('golden-temple')).toBeUndefined()
  })
})
