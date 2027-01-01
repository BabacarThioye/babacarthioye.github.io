import { useRef, useState, type Touch } from 'react'
import { ArrowRight, ChevronLeft, ChevronRight, ImageOff, Images, MessagesSquare, MicVocal, Presentation, X } from 'lucide-react'
import { Link } from 'react-router-dom'
import { usePortfolio } from '../app/i18n'
import { useFilters } from '../app/useFilters'
import { albums, type Album } from '../data/gallery'

function EmptyGallery() {
  const { copy } = usePortfolio()
  return (
    <div className="flex flex-col items-center gap-f21 rounded-card border border-(--line) bg-(--surface-muted) px-f21 py-f55 text-center">
      <div className="flex items-center py-f13" aria-hidden="true">
        {[MicVocal, MessagesSquare, Presentation].map((Icon, index) => (
          <span key={index} className="grid h-24 w-20 place-items-center rounded-button border border-(--line) bg-(--surface) text-(--accent) shadow-sm first:-rotate-12 first:text-(--teal) last:rotate-12 last:text-(--violet) even:z-1 even:-mx-f13 even:-translate-y-f13">
            <Icon size={34} />
          </span>
        ))}
      </div>
      <div className="max-w-md">
        <h2 className="text-xl">{copy.galleryEmpty}</h2>
        <p className="mt-f8">{copy.galleryInvite}</p>
        <Link className="text-link mt-f13" to="/contacts?topic=other">
          {copy.contactAction} <ArrowRight size={16} aria-hidden="true" />
        </Link>
      </div>
    </div>
  )
}

function Photo({ src, alt, cover = false }: { src: string; alt: string; cover?: boolean }) {
  const { copy } = usePortfolio()
  const [status, setStatus] = useState<'pending' | 'ready' | 'error'>('pending')
  if (status === 'error') return (
    <span className="flex flex-col items-center gap-f8 p-f13 text-center text-sm text-(--muted)" role="status">
      <ImageOff aria-hidden="true" />{copy.photoUnavailable}
    </span>
  )
  return (
    <>
      {status === 'pending' && <span className="skeleton-line absolute inset-0" aria-hidden="true" />}
      <img src={src} alt={alt} loading={cover ? 'lazy' : 'eager'} decoding="async"
        className={cover ? 'size-full object-cover transition-transform duration-200 group-hover:scale-105 motion-reduce:transform-none' : 'max-h-[65dvh] object-contain'}
        onLoad={() => setStatus('ready')} onError={() => setStatus('error')} />
    </>
  )
}

export default function GalleryPage() {
  const { copy, language, t } = usePortfolio()
  const { params, update } = useFilters()
  const dialog = useRef<HTMLDialogElement>(null)
  const touch = useRef<Touch | null>(null)
  const [album, setAlbum] = useState<Album>()
  const [index, setIndex] = useState(0)

  if (!albums.length) return <EmptyGallery />

  const categories = [...new Set(albums.map(item => item.category))]
  const selected = categories.find(id => id === params.get('category'))
  const visible = selected ? albums.filter(item => item.category === selected) : albums
  const date = new Intl.DateTimeFormat(language, { dateStyle: 'long', timeZone: 'UTC' })
  const photo = album?.photos[index]
  function move(step: number) {
    if (!album) return
    const count = album.photos.length
    setIndex(value => (value + step + count) % count)
  }

  return (
    <>
      {categories.length > 1 && <div className="filter-bar">
        <div>
          {[undefined, ...categories].map(id => (
            <button type="button" key={id ?? 'all'} aria-pressed={selected === id}
              className={selected === id ? 'filter-active' : ''} onClick={() => update('category', id ?? '')}>
              {id ? copy.galleryCategories[id] : copy.all}
            </button>
          ))}
        </div>
      </div>}
      <div className="work-grid">
        {visible.map(item => (
          <button key={item.id} type="button" aria-haspopup="dialog"
            className="group flex min-w-0 flex-col overflow-hidden rounded-card border border-(--line) bg-(--surface) text-left hover:border-(--accent)"
            onClick={() => {
              setAlbum(item)
              setIndex(0)
              dialog.current?.showModal()
            }}>
            <span className="relative grid aspect-[3/2] w-full grid-rows-1 place-items-center overflow-hidden bg-(--surface-muted)">
              <Photo cover src={item.cover ?? item.photos[0].src} alt="" />
              <span className="absolute right-f13 bottom-f13 flex items-center gap-f5 rounded-full bg-black/75 px-f13 py-f5 text-sm text-white">
                <Images size={15} aria-hidden="true" />{t('content.photoCount', { count: item.photos.length })}
              </span>
            </span>
            <span className="grid gap-f5 p-(--inset)">
              <span className="content-label">{copy.galleryCategories[item.category]}</span>
              <strong className="font-heading text-xl">{item.title[language]}</strong>
              <span className="text-sm text-(--muted)">
                {[item.date && date.format(new Date(item.date)), item.location].filter(Boolean).join(' · ')}
              </span>
            </span>
          </button>
        ))}
      </div>
      <dialog ref={dialog} closedby="any" aria-labelledby="album-title" onClose={() => setAlbum(undefined)}
        className="m-auto max-h-[95dvh] w-[min(94vw,64rem)] overscroll-contain rounded-card bg-(--surface) text-(--ink) backdrop:bg-black/80"
        onKeyDown={event => {
          if (event.key === 'ArrowLeft') move(-1)
          if (event.key === 'ArrowRight') move(1)
        }}>
        <div className="flex items-center justify-between gap-f13 p-f13">
          <h2 id="album-title" className="text-lg">{album?.title[language]}</h2>
          <button type="button" className="toolbar-button" aria-label={copy.closeAlbum} onClick={() => dialog.current?.close()}>
            <X size={20} aria-hidden="true" />
          </button>
        </div>
        {album && photo && <>
          <div className="relative grid min-h-[30dvh] place-items-center bg-(--surface-muted)"
            onTouchStart={event => { touch.current = event.touches.length === 1 ? event.touches[0] : null }}
            onTouchEnd={event => {
              if (!touch.current) return
              const end = event.changedTouches[0]
              const dx = end.clientX - touch.current.clientX
              if (Math.abs(dx) > Math.max(50, Math.abs(end.clientY - touch.current.clientY))) move(dx < 0 ? 1 : -1)
              touch.current = null
            }}>
            <Photo key={index} src={photo.src} alt={photo.description[language]} />
          </div>
          <div className="flex flex-wrap items-center justify-between gap-f13 p-f13">
            <div className="flex-[1_1_18rem]" aria-live="polite" aria-atomic="true">
              <p>{photo.description[language]}</p>
              {photo.credit && <small className="text-(--muted)">© {photo.credit}</small>}
            </div>
            {album.photos.length > 1 && <div className="flex items-center gap-f13">
              <button type="button" className="toolbar-button" aria-label={copy.previousPhoto} onClick={() => move(-1)}>
                <ChevronLeft size={20} aria-hidden="true" />
              </button>
              <span className="text-sm tabular-nums">{index + 1} / {album.photos.length}</span>
              <button type="button" className="toolbar-button" aria-label={copy.nextPhoto} onClick={() => move(1)}>
                <ChevronRight size={20} aria-hidden="true" />
              </button>
            </div>}
          </div>
        </>}
      </dialog>
    </>
  )
}
