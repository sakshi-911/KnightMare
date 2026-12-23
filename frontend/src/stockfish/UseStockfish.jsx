import { useCallback, useEffect, useRef } from 'react';

// Runs Stockfish in a background worker. search() resolves with the best move and
// a score in centipawns from the point of view of the side to move.
export function useStockfish(skill = 20) {
  const engine = useRef(null);

  useEffect(() => {
    const worker = new Worker(new URL('../public/stockfish.js', import.meta.url), { type: 'classic' });
    // Stockfish answers searches strictly in order, one "bestmove" for each "go"
    const queue = [];
    let score = {};

    worker.onmessage = ({ data }) => {
      if (typeof data !== 'string') return;
      const info = data.match(/ score (cp|mate) (-?\d+)(?! (?:lower|upper)bound)/);
      if (info) score = { [info[1]]: Number(info[2]) };
      if (data.startsWith('bestmove')) {
        const move = data.split(' ')[1];
        queue.shift()?.resolve({ move: move === '(none)' ? null : move, ...score });
        score = {};
      }
    };
    worker.onerror = () => {
      queue.splice(0).forEach(({ reject }) => reject(new Error('The chess engine could not start.')));
    };
    worker.postMessage('uci');
    engine.current = { worker, queue };

    return () => {
      engine.current = null;
      worker.terminate();
    };
  }, []);

  useEffect(() => {
    engine.current?.worker.postMessage(`setoption name Skill Level value ${skill}`);
  }, [skill]);

  const search = useCallback((fen, moveTime) => new Promise((resolve, reject) => {
    if (!engine.current) return reject(new Error('The chess engine is not running.'));
    const { worker, queue } = engine.current;
    queue.push({ resolve, reject });
    worker.postMessage(`position fen ${fen}`);
    worker.postMessage(`go movetime ${moveTime}`);
  }), []);

  return { search };
}
