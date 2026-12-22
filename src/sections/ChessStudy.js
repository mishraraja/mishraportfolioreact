import { Chess } from "chess.js";
import { FaChessBishop, FaChessKing, FaChessKnight, FaChessPawn, FaChessQueen, FaChessRook } from "react-icons/fa";
import puzzles from "../components/easter/chessPuzzles.json";
import { useScrollStory } from "../hooks/useScrollStory";
import { useExperience } from "../context/ExperienceContext";

const puzzle = puzzles.find(item=>item.id==="20oRn");
const icons = { k:FaChessKing, q:FaChessQueen, n:FaChessKnight, r:FaChessRook, p:FaChessPawn, b:FaChessBishop };
const start = new Chess(puzzle.fen).board().flat().filter(Boolean);
const moves = [puzzle.setup,puzzle.line[0]].map((uci,i)=>{
  const game = new Chess(puzzle.fen);
  if (i) game.move(puzzle.setup);
  return game.move(uci);
});
const chapters = [
  ["Position","What is Black missing?","Look at the white queen on d3. Follow the diagonal to h7, just beside the black king."],
  [moves[0].san,"Black moves the rook.","The rook moves from c1 to c2. Only the king defends h7. Can White finish in one move?"],
  [moves[1].san,"Why is this checkmate?","The knight on g5 protects the queen on h7. The bishop covers f8, the queen covers h8, and Black’s pawns block f7 and g7."]
];
const xy = square => [square.charCodeAt(0)-97,8-Number(square[1])];

export default function ChessStudy() {
  const {ref,step,reduced} = useScrollStory();
  const {setChessOpen} = useExperience();
  return <div className="study-track" data-pin={!reduced}>
    <div className="study-layout" ref={ref} data-move={step}>
      <div className="study-text">
        <span className="eyebrow">Off the clock / Chess</span>
        <div className="story-variants">
          {chapters.map(([move,title,text],i)=><div key={move} aria-hidden={i!==step}>
            <h3>{title}</h3><p>{text}</p>
          </div>)}
        </div>
        <ol className="story-steps" aria-label="Moves">
          {chapters.map(([move],i)=><li key={move} aria-current={step===i?"step":undefined}>{move}</li>)}
        </ol>
        <ol className="story-transcript">{chapters.slice(0,2).map(([move,,text])=><li key={move}>{text}</li>)}</ol>
        <button className="study-play" onClick={()=>setChessOpen(true)}>Play a chess puzzle ↗</button>
      </div>
      <figure className="study-frame">
        <div className="study-board" role="img" aria-label={chapters[step][1]+" "+chapters[step][2]}>
          {Array.from({length:64},(_,i)=>{
            const square = "abcdefgh"[i%8]+(8-Math.floor(i/8));
            const marks = [["d3","h7"],["c1","c2"],["g5","d6","h7","g8"]][step];
            return <span key={square} className={marks.includes(square)?"marked":""}>
              {i%8===0 && <b>{square[1]}</b>}{i>=56 && <small>{square[0]}</small>}
            </span>;
          })}
          <svg className="tactic-lines" viewBox="0 0 320 320" aria-hidden="true">
            {step===0 && <path d="M140 220L300 60"/>}
            {step===1 && <path d="M100 300V260"/>}
            {step===2 && <path d="M260 140L300 60M140 100L220 20M300 60V20"/>}
          </svg>
          {start.map(piece=>{
            const Icon=icons[piece.type];
            const move = moves.slice(0,step).find(m=>m.from===piece.square);
            const [x,y]=xy(move?.to || piece.square);
            if(step===2 && piece.square==="h7") return null;
            return <div key={piece.square} className={"man "+piece.color+(piece.type==="n"?" knight":"")}
              style={{transform:"translate("+x*100+"%,"+y*100+"%)",zIndex:move?2:1}}><Icon/></div>;
          })}
        </div>
        <figcaption>{step===0?"Black to move":step===1?"White to move":"Checkmate"} · <a href={"https://lichess.org/training/"+puzzle.id} target="_blank" rel="noreferrer">Lichess {puzzle.id} ↗</a></figcaption>
      </figure>
    </div>
  </div>;
}
