import { useEffect, useRef } from 'react';
import type { Env } from '../episodes/types';
import { Stage, type Focus } from './stage';

export type WorldProps = { env: Env; cast: string[]; speaker: string | null; focus: Focus; dim: boolean; reel: boolean;
  paused: boolean;
  reaction: { id: string; kind: 'nod' | 'away' } | null;
  /** A shot from shots.ts for the room to act out. */
  cue: string | null;
  /** The device took the graphics memory back. The room has to be rebuilt on a new canvas. */
  onLost: () => void;
};

/** The 3D room behind the interface. If WebGL is unavailable the game still plays on a dark backdrop. */
export function World({ env, cast, speaker, focus, dim, reel, paused, reaction, cue, onLost }: WorldProps) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const veil = useRef<HTMLDivElement>(null);
  const stage = useRef<Stage | null>(null);
  const castKey = cast.join(',');

  useEffect(() => {
    const el = canvas.current!;
    try {
      stage.current = new Stage(el, veil.current);
    } catch {
      stage.current = null;
    }
    let gone = false;
    const lost = (e: Event) => {
      e.preventDefault();
      if (!gone) onLost();
    };
    el.addEventListener('webglcontextlost', lost);
    return () => {
      gone = true;
      el.removeEventListener('webglcontextlost', lost);
      stage.current?.dispose();
      stage.current = null;
    };
  }, [onLost]);

  // On the title screen the stage runs its own montage. In an episode it shows the room it is told to.
  useEffect(() => {
    const s = stage.current;
    if (!s) return;
    if (reel) return s.playReel();
    s.stopReel();
    s.set(env, castKey ? castKey.split(',') : []);
  }, [reel, env, castKey]);
  useEffect(() => stage.current?.pauseReel(paused), [paused]);
  const reactKey = reaction ? `${reaction.id}:${reaction.kind}` : '';
  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(() => stage.current?.setReaction(reaction), [reactKey]);
  useEffect(() => {
    if (!reel) stage.current?.setSpeaker(speaker);
  }, [speaker, reel]);
  useEffect(() => stage.current?.setFocus(focus), [focus]);
  // After the room effect above, so the room a shot belongs to is already built.
  useEffect(() => stage.current?.play(cue), [cue, env]);

  return (
    <div className={`env ${reel ? 'reel' : dim ? 'dim' : ''}`} aria-hidden="true">
      <canvas ref={canvas} />
      <div className="scrim" />
      <div className="grain" />
      <div className="vignette" />
      <div className="veil" ref={veil} />
    </div>
  );
}
