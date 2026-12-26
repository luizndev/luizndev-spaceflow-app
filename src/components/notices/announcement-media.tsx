'use client'

import type { AnnouncementMedia as Media } from '@/domain/notices/notice.types'
import { type LucideIcon, Pause, Play, Volume2, VolumeX } from 'lucide-react'
import Image from 'next/image'
import { useRef, useState } from 'react'
import { cn } from '@/lib/utils'

const SIZE = 'mx-auto max-h-[52svh] w-full object-contain'

interface RoundButtonProps {
  label: string
  Icon: LucideIcon
  onClick: () => void
}

function RoundButton({ label, Icon, onClick }: RoundButtonProps) {
  return (
    <button
      type="button"
      aria-label={label}
      onClick={onClick}
      className="flex size-9 cursor-pointer items-center justify-center rounded-full bg-black/55 text-white outline-none transition-colors hover:bg-black/75 focus-visible:ring-[3px] focus-visible:ring-white/70"
    >
      <Icon className="size-4" />
    </button>
  )
}

function LoopingVideo({ url }: { url: string }) {
  const video = useRef<HTMLVideoElement>(null)
  const [isPaused, setIsPaused] = useState(false)
  const [isMuted, setIsMuted] = useState(true)

  return (
    <>
      <video
        ref={video}
        src={url}
        autoPlay
        loop
        muted={isMuted}
        playsInline
        onPlay={() => setIsPaused(false)}
        onPause={() => setIsPaused(true)}
        className={SIZE}
      />
      <div className="absolute bottom-3 right-3 flex gap-2">
        <RoundButton
          label={isPaused ? 'Continuar o vídeo' : 'Pausar o vídeo'}
          Icon={isPaused ? Play : Pause}
          onClick={() =>
            isPaused ? video.current?.play() : video.current?.pause()
          }
        />
        <RoundButton
          label={isMuted ? 'Ativar o som' : 'Tirar o som'}
          Icon={isMuted ? VolumeX : Volume2}
          onClick={() => setIsMuted(!isMuted)}
        />
      </div>
    </>
  )
}

interface AnnouncementMediaProps extends Media {
  className?: string
}

export function AnnouncementMedia({
  kind,
  url,
  className,
}: AnnouncementMediaProps) {
  return (
    <div className={cn('relative overflow-hidden bg-muted', className)}>
      {kind === 'video' ? (
        <LoopingVideo key={url} url={url} />
      ) : (
        <Image
          unoptimized
          width={0}
          height={0}
          src={url}
          alt=""
          className={cn(SIZE, 'h-auto')}
        />
      )}
    </div>
  )
}
