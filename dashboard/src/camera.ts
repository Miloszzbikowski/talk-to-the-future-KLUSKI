// One camera, two face-centred tiles. The left person in the (mirrored) picture goes to the left tile.
import { useEffect, useRef, useState } from 'react'

type Box = { cx: number; cy: number; h: number } // in source pixels, mirrored x

export function useSplitCamera(enabled: boolean) {
  const left = useRef<HTMLCanvasElement>(null)
  const right = useRef<HTMLCanvasElement>(null)
  const [status, setStatus] = useState<'off' | 'starting' | 'on' | 'error'>('off')
  const [faces, setFaces] = useState(0)
  const recenterRef = useRef(0)

  useEffect(() => {
    if (!enabled) return
    let stop = false
    let stream: MediaStream | null = null
    let detector: any = null
    const video = document.createElement('video')
    video.muted = true
    video.playsInline = true
    const target: (Box | null)[] = [null, null]
    // Stabilisation: average the first detections, then lock the crop. It only moves again
    // if a face walks out of the middle of its tile, or when recenter() is called (key F).
    const samples: Box[][] = [[], []]
    const locked = [false, false]
    let seenRecenter = recenterRef.current
    const current: (Box | null)[] = [null, null]
    let lastDetect = 0

    // Retries: the camera can be busy for a moment, or play() can be refused before a click
    // (for example inside the pitch deck's iframe). Try again every 1.5 s and on any key or click.
    let tries = 0
    let retryTimer = 0
    const retryNow = () => { if (!stop && video.paused) { window.clearTimeout(retryTimer); start() } }
    window.addEventListener('pointerdown', retryNow)
    window.addEventListener('keydown', retryNow)
    let starting = false
    async function start() {
      if (starting || stop) return
      starting = true
      setStatus('starting')
      try {
        if (!stream || !stream.active) {
          stream = await navigator.mediaDevices.getUserMedia({ video: { width: { ideal: 1920 }, height: { ideal: 1080 } }, audio: false })
            .catch(() => navigator.mediaDevices.getUserMedia({ video: true, audio: false }))
        }
        if (stop) { stream?.getTracks().forEach((t) => t.stop()); return }
        video.srcObject = stream
        await video.play()
        setStatus('on')
      } catch (e) {
        console.warn('Camera not started, retrying', e)
        setStatus('error')
        if (tries++ < 40) retryTimer = window.setTimeout(start, 1500)
        return
      } finally {
        starting = false
      }
      if (detector) return
      window.removeEventListener('pointerdown', retryNow)
      window.removeEventListener('keydown', retryNow)
      try {
        const vision = await import('@mediapipe/tasks-vision')
        const fileset = await vision.FilesetResolver.forVisionTasks('/mediapipe')
        detector = await vision.FaceDetector.createFromOptions(fileset, {
          baseOptions: { modelAssetPath: '/mediapipe/blaze_face_short_range.tflite', delegate: 'GPU' },
          runningMode: 'VIDEO',
          minDetectionConfidence: 0.4,
        })
      } catch (e) {
        console.warn('Face detection unavailable, using fixed halves', e)
      }
      requestAnimationFrame(loop)
    }

    function detect(now: number) {
      if (!detector || now - lastDetect < 120) return
      lastDetect = now
      const W = video.videoWidth
      const res = detector.detectForVideo(video, now)
      const boxes: Box[] = (res.detections ?? [])
        .map((d: any) => d.boundingBox)
        .filter(Boolean)
        .map((b: any) => ({ cx: W - (b.originX + b.width / 2), cy: b.originY + b.height / 2, h: b.height }))
        .sort((a: Box, b: Box) => b.h - a.h)
        .slice(0, 2)
        .sort((a: Box, b: Box) => a.cx - b.cx)
      setFaces(boxes.length)
      if (recenterRef.current !== seenRecenter) {
        seenRecenter = recenterRef.current
        locked[0] = locked[1] = false
        samples[0] = []; samples[1] = []
      }
      const assign: (Box | null)[] = [null, null]
      if (boxes.length === 2) { assign[0] = boxes[0]; assign[1] = boxes[1] }
      else if (boxes.length === 1) assign[boxes[0].cx < W / 2 ? 0 : 1] = boxes[0]
      for (const i of [0, 1]) {
        const b = assign[i]
        if (!b) continue
        if (!locked[i]) {
          samples[i].push(b)
          const n = samples[i].length
          const avg = samples[i].reduce((a, x) => ({ cx: a.cx + x.cx / n, cy: a.cy + x.cy / n, h: a.h + x.h / n }), { cx: 0, cy: 0, h: 0 })
          target[i] = avg
          if (n >= 12) locked[i] = true
        } else if (target[i]) {
          const t = target[i]!
          // dead zone: ignore small head movements
          const drift = Math.hypot(b.cx - t.cx, b.cy - t.cy)
          if (drift > t.h * 0.9 || Math.abs(b.h - t.h) > t.h * 0.45) target[i] = { cx: b.cx, cy: b.cy, h: b.h }
        }
      }
    }

    function draw(canvas: HTMLCanvasElement | null, i: number) {
      if (!canvas) return
      const W = video.videoWidth, H = video.videoHeight
      if (!W) return
      const cw = canvas.clientWidth, ch = canvas.clientHeight
      if (canvas.width !== cw * 2) { canvas.width = cw * 2; canvas.height = ch * 2 }
      const aspect = cw / ch
      const fallback: Box = { cx: W * (i === 0 ? 0.25 : 0.75), cy: H * 0.45, h: H * 0.3 }
      const t = target[i] ?? fallback
      const c = current[i] ?? t
      const k = 0.05 // smoothing: slow, calm camera moves
      const n = { cx: c.cx + (t.cx - c.cx) * k, cy: c.cy + (t.cy - c.cy) * k, h: c.h + (t.h - c.h) * k }
      current[i] = n
      // crop so the face is ~38% of the tile height, a little above centre
      let sh = Math.min(H, n.h / 0.38)
      let sw = sh * aspect
      if (sw > W / 2 + n.h) { sw = W / 2 + n.h; sh = sw / aspect }
      let sx = n.cx - sw / 2
      let sy = n.cy - sh * 0.42
      sx = Math.max(0, Math.min(W - sw, sx))
      sy = Math.max(0, Math.min(H - sh, sy))
      const ctx = canvas.getContext('2d')!
      ctx.save()
      // mirror: source x in mirrored space -> real x = W - x
      ctx.translate(canvas.width, 0)
      ctx.scale(-1, 1)
      ctx.drawImage(video, W - sx - sw, sy, sw, sh, 0, 0, canvas.width, canvas.height)
      ctx.restore()
    }

    function loop(now: number) {
      if (stop) return
      try { detect(now) } catch { /* ignore a bad frame */ }
      draw(left.current, 0)
      draw(right.current, 1)
      requestAnimationFrame(loop)
    }

    start()
    return () => {
      stop = true
      window.clearTimeout(retryTimer)
      window.removeEventListener('pointerdown', retryNow)
      window.removeEventListener('keydown', retryNow)
      stream?.getTracks().forEach((t) => t.stop())
      detector?.close?.()
      setStatus('off')
    }
  }, [enabled])

  return { left, right, status, faces, recenter: () => { recenterRef.current++ } }
}
