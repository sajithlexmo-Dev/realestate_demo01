"use client";
import Image from "next/image";
import { useRef, useState } from "react";
import type { Shot } from "@/lib/data";

export default function GalleryGrid({ shots }: { shots: Shot[] }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [i, setI] = useState(0);
  const step = (d: number) => setI((v) => (v + d + shots.length) % shots.length);
  return (
    <>
      <div className="mosaic">
        {shots.map((s, k) => (
          <button key={s.src} onClick={() => { setI(k); dialog.current?.showModal(); }} aria-label={`Open photo: ${s.alt}`}>
            <Image src={s.src} alt={s.alt} fill sizes="(max-width: 760px) 50vw, 33vw" />
          </button>
        ))}
      </div>
      <dialog className="lightbox" ref={dialog} data-lenis-prevent aria-label="Photo viewer" onClick={(e) => { if (e.target === e.currentTarget) dialog.current?.close(); }} onKeyDown={(e) => { if (e.key === "ArrowRight") step(1); if (e.key === "ArrowLeft") step(-1); }}>
        <div className="lightbox-img"><Image src={shots[i].src} alt={shots[i].alt} fill sizes="90vw" /></div>
        <div className="lightbox-bar">
          <span>{shots[i].alt}</span>
          <span><button onClick={() => step(-1)}>Previous</button><button onClick={() => step(1)}>Next</button><button onClick={() => dialog.current?.close()}>Close</button></span>
        </div>
      </dialog>
    </>
  );
}
