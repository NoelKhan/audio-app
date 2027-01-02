import { useCallback, useEffect, useRef, useState } from 'react';
import { RequestError } from '@/lib/apiClient';
import { messageOf } from '@/lib/messageOf';
import { RETRY_WAITS } from '@/lib/retryWaits';
import { audioService, type AudioFile } from '@/services/audio.service';

/** Where a sound that broke had got to, and how it was being played. */
interface Place {
  from: number;
  paused: boolean;
  rate: number;
}
type Playing = { track: AudioFile; url: string } & Partial<Place>;

// What a media element's error code says. Before the first sound, browsers say 4 whatever went wrong.
const CONNECTION_LOST = 2;
const REFUSED_OR_UNKNOWN_FORMAT = 4;

const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

interface Options {
  nameOf: (track: AudioFile) => string;
  onFinished: () => void;
}

/** Plays one track at a time, and picks a sound up again where it broke when its link ran out or the connection dropped. */
export function usePlayer({ nameOf, onFinished }: Options) {
  const [playing, setPlaying] = useState<Playing | null>(null);
  const [loading, setLoading] = useState<{ track: AudioFile; waiting: boolean } | null>(null);
  /** What went wrong. final: about a track the server will not play, so it stays true when another one plays. */
  const [problem, setProblem] = useState<{ text: string; final: boolean } | null>(null);
  const element = useRef<HTMLAudioElement | null>(null);
  /** The same as playing, for work that ends after the page was last drawn. */
  const now = useRef<Playing | null>(null);
  /** The link being waited for; a new object for every request, so an older answer never matches. */
  const wanted = useRef<{ id: string } | null>(null);
  /** The link that has given the player some sound, so it was a good one. */
  const worked = useRef('');
  /** Set from the moment a sound breaks until one plays again. alive: the player still has some sound left to play. */
  const broken = useRef<(Place & { id: string; alive: boolean }) | null>(null);

  // Signing out removes this page: nothing may be asked for or played after that.
  useEffect(() => () => void (wanted.current = null), []);

  const show = (next: Playing | null) => {
    now.current = next;
    setPlaying(next);
  };

  const load = async (track: AudioFile, place: Place | null) => {
    const request = { id: track._id };
    wanted.current = request;
    setLoading({ track, waiting: false });
    let failure: typeof problem = null;
    for (let tries = 0; wanted.current === request; tries++) {
      try {
        const url = await audioService.getLink(track._id);
        // place is read only now: the player may have played on, or been paused, during the wait.
        if (wanted.current === request)
          show({ track, url, from: place?.from, paused: place?.paused, rate: place?.rate });
        break;
      } catch (err) {
        const mayPass = err instanceof RequestError && err.mayPass;
        if (!mayPass || tries >= RETRY_WAITS.length) {
          failure = { text: messageOf(err), final: !mayPass };
          break;
        }
        if (wanted.current === request) setLoading({ track, waiting: true });
        await sleep(RETRY_WAITS[tries]);
      }
    }
    if (wanted.current !== request) return;
    wanted.current = null;
    setLoading(null);
    if (failure) setProblem(failure);
    // The sound that was playing broke while this one was asked for.
    if (failure && broken.current && broken.current !== place) pickUp();
  };

  /** The place where the track in the player broke, if it did. */
  const brokenHere = () =>
    element.current?.error && broken.current?.id === now.current?.track._id ? broken.current : null;

  const pickUp = () => {
    const place = brokenHere();
    if (place) void load(now.current!.track, place);
  };

  const play = (track: AudioFile) => {
    setProblem(null);
    const place = broken.current?.id === track._id ? broken.current : null;
    if (place) place.paused = false;
    void load(track, place);
  };

  /** Takes a deleted track away, whether it is playing or on its way. */
  const forget = (id: string) => {
    if (now.current?.track._id === id) show(null);
    if (broken.current?.id === id) broken.current = null;
    if (wanted.current?.id === id) {
      wanted.current = null;
      setLoading(null);
    }
  };

  const onError = () => {
    const player = element.current;
    const current = now.current;
    if (!player || !current) return;
    const started = worked.current === current.url;
    const heard = started || current.from !== undefined;
    const code = player.error?.code;
    const mayWorkAgain = heard && (code === CONNECTION_LOST || code === REFUSED_OR_UNKNOWN_FORMAT);
    if (mayWorkAgain) {
      broken.current = {
        id: current.track._id,
        alive: false,
        from: started ? player.currentTime : current.from!,
        paused: started ? player.paused : !!current.paused,
        rate: started ? player.playbackRate : current.rate!,
      };
    }
    if (wanted.current) return; // Another sound is on its way.
    const name = `“${nameOf(current.track)}”`;
    // Once for each place, or a file that is broken there would be asked for over and over.
    if (mayWorkAgain && broken.current!.from !== current.from) return pickUp();
    let text = `${name} could not be played. The connection may have failed, or this browser may not know the format.`;
    if (mayWorkAgain) text = `The connection was lost while playing ${name}.`;
    else if (heard) text = `This browser cannot play ${name}.`;
    setProblem({ text, final: false });
  };

  const attach = useCallback((player: HTMLAudioElement | null) => {
    element.current = player;
    return () => {
      element.current = null;
      // A player that has left the page would go on downloading, so it is emptied. Strict mode also comes here for one
      // that stays, which must keep its sound.
      queueMicrotask(() => {
        if (!player || player.isConnected) return;
        player.removeAttribute('src');
        player.load();
      });
    };
  }, []);

  const playerProps = {
    ref: attach,
    src: playing?.url,
    autoPlay: !playing?.paused,
    crossOrigin: 'anonymous' as const,
    onLoadedMetadata: () => {
      const player = element.current!;
      worked.current = now.current?.url ?? '';
      broken.current = null;
      setProblem((last) => (last?.final ? last : null));
      if (playing?.from) player.currentTime = playing.from;
      if (playing?.rate) player.playbackRate = playing.rate;
    },
    onError,
    // Firefox plays what it already has after the connection broke, then jumps to the end and says it has finished.
    onTimeUpdate: () => {
      const place = brokenHere();
      const player = element.current!;
      if (!place || player.ended || player.currentTime <= place.from) return;
      place.from = player.currentTime;
      place.alive = true;
    },
    // The listener moved during the wait, perhaps back.
    onSeeking: () => {
      const place = brokenHere();
      if (place && !element.current!.ended) place.from = element.current!.currentTime;
    },
    // A player with no sound left pauses itself, which is not what the listener asked for.
    onPause: () => {
      const place = brokenHere();
      if (place?.alive && !element.current!.ended) place.paused = true;
    },
    onPlay: () => {
      const place = brokenHere();
      if (!place) return;
      place.paused = false;
      if (wanted.current) return;
      setProblem(null);
      pickUp();
    },
    onEnded: () => {
      if (wanted.current) return; // The track already asked for comes next.
      // A broken sound has only run out. The server may be back since the last try.
      if (element.current?.error) pickUp();
      else onFinished();
    },
  };

  return { playing: playing?.track ?? null, loading, problem: problem?.text, play, forget, playerProps };
}
