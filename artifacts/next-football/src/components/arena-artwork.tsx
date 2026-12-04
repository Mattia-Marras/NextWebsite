import type { Mode } from "../../seo/gameplay.mjs";

type Point = readonly [number, number, number?];
// Orthographic projection of an invented, block-built arena. This is editorial art,
// not an actual server stadium or a simulation of its ball physics.
const project = ([x,y,z=0]:Point):[number,number] => [78+5.25*x+1.36*y,147-.43*x+2.55*y-z];
const points = (v:Point[]) => v.map(p=>project(p).map(n=>n.toFixed(2)).join(",")).join(" ");
const line = (v:Point[]) => v.map((p,i)=>`${i?"L":"M"}${project(p).map(n=>n.toFixed(2)).join(" ")}`).join(" ");
const quad = (x:number,y:number,w:number,h:number,z=0):Point[] => [[x,y,z],[x+w,y,z],[x+w,y+h,z],[x,y+h,z]];
const ring = (x:number,y:number,r:number,z=0) => Array.from({length:49},(_,i):Point=>[x+r*Math.cos(i*Math.PI/24),y+r*Math.sin(i*Math.PI/24),z]);
function Block({x,y,w,h,z=0,height,top,front,side}:{x:number;y:number;w:number;h:number;z?:number;height:number;top:string;front:string;side:string}) {
  const t=z+height;
  return <g><polygon points={points([[x,y+h,z],[x+w,y+h,z],[x+w,y+h,t],[x,y+h,t]])} fill={front}/><polygon points={points([[x+w,y,z],[x+w,y+h,z],[x+w,y+h,t],[x+w,y,t]])} fill={side}/><polygon points={points(quad(x,y,w,h,t))} fill={top}/></g>;
}
function Player({x,y,color,away=false,lift=0}:{x:number;y:number;color:string;away?:boolean;lift?:number}) {
  const [sx,sy]=project([x,y]);
  return <g><ellipse cx={sx+2} cy={sy+2} rx="10" ry="4" fill="#071710" opacity=".55"/>
    <g transform={`translate(${sx} ${sy-lift})`}>
      <path d="M-6 -9h5v9h-5z M2 -9h5v9H2z" fill="#10202a"/><path d="M-8 -3h7v3h-7z M2 -3h7v3H2z" fill="#d5e0dc"/>
      <path d="M-7 -26h14v18H-7z" fill={color}/><path d="M7 -26l4 3v15H7z" fill={away?"#a55350":"#315e38"}/><path d="M-12 -24h5v14h-5z M9 -24h5v14H9z" fill={color}/><path d="M-12 -12h5v5h-5z M9 -12h5v5H9z" fill="#cf9b75"/>
      <path d="M-8 -40h16v15H-8z" fill="#e6b38b"/><path d="M8 -40l5 4v11H8z" fill="#956c55"/><path d="M-8 -40l5 -4h16l-5 4z" fill="#5b4639"/><path d="M-8 -40h16v4H-8z" fill="#503c30"/><path d="M-5 -33h3v3h-3z M2 -33h3v3H2z" fill="#25303b"/>
      <path d="M-5 -24h10v3H-5z" fill="#ffffff" opacity=".65"/>
    </g></g>;
}
function Goal({x}:{x:number}) {
  const back=x===0?-3:103;
  return <g fill="none" strokeLinejoin="round"><polygon points={points([[x,24,0],[back,24,0],[back,40,0],[x,40,0]])} fill="#ecfff1" opacity=".07"/>
    <polygon points={points([[x,24,21],[back,24,17],[back,40,17],[x,40,21]])} fill="#ecfff1" opacity=".13"/>
    {Array.from({length:9},(_,i)=><path key={i} d={line([[x,24+i*2,21],[back,24+i*2,17],[back,24+i*2,0]])} stroke="#d5e8e0" opacity=".35" strokeWidth=".8"/>)}
    {[0,5,10,15].map(z=><path key={z} d={line([[back,24,z],[back,40,z]])} stroke="#d5e8e0" opacity=".4" strokeWidth=".8"/>)}
    <path d={line([[back,24,0],[back,24,17],[back,40,17],[back,40,0]])} stroke="#7c9c98" strokeWidth="1.7"/>
    <path d={line([[x,24,0],[x,24,21],[x,40,21],[x,40,0]])} stroke="#f1fff8" strokeWidth="3" strokeLinecap="round"/>
  </g>;
}
function Tower({x,y,accent}:{x:number;y:number;accent:string}) {
  const [sx,sy]=project([x,y]);
  return <g transform={`translate(${sx} ${sy})`}><path d="M-2 0L-2 -83H2V0" fill="#62777e"/><path d="M-15 -84l5 -6h28l-5 6z" fill="#6c7d80"/><rect x="-15" y="-84" width="28" height="12" rx="2" fill="#233139"/>{[0,1,2,3].map(i=><rect key={i} x={-12+i*6.4} y="-81" width="4" height="6" rx="1" fill={accent} opacity=".92"/>)}<path d="M-12 -68L-35 -13H32L12 -68Z" fill={accent} opacity=".025"/></g>;
}
export function ArenaArtwork({mode,scene=0,network=false,cover=false,closeup=false}:{mode:Mode;scene?:number;network?:boolean;cover?:boolean;closeup?:boolean}) {
  const bb=mode==="blockball";
  const accent=bb?"#63d5ff":"#bef65c";
  const second=network?"#63d5ff":accent;
  const net=bb&&scene===3&&!cover;
  const training=!bb&&scene===3&&!cover;
  const replay=(!bb&&scene===5||bb&&scene===4)&&!cover;
  const cards=bb&&scene===5&&!cover;
  const passing=scene===1&&(!cover||closeup);
  const jump=!bb&&scene===2&&!cover;
  const league=bb&&scene===2&&!cover;
  const special=!bb&&scene===4&&!cover;
  const [bx,by]=project([32,44]);
  const target=project([96,32,8]);
  const mid=project([61,30]);
  const end=project([76,42]);
  const flight=passing?`M${bx} ${by-5} L${mid[0]} ${mid[1]-5} L${end[0]} ${end[1]-5}`:jump?`M${bx} ${by-5} Q${bx+65} ${by-110} ${mid[0]} ${mid[1]-21}`:net?`M${bx} ${by-5} Q${bx+108} ${by-130} ${end[0]} ${end[1]-8}`:special?`M${bx} ${by-5} Q${bx+190} ${by-160} ${target[0]} ${target[1]}`:`M${bx} ${by-5} Q${bx+140} ${by-65} ${target[0]} ${target[1]}`;
  const showFlight=(!cover||closeup)&&!network&&!cards&&!replay&&!league;
  return <svg className={`gp-pitch-svg gp-arena-art${network?" gp-arena-network":""}`} viewBox={closeup?(bb?"265 65 470 229":"120 95 490 239"):"0 -17 760 387"} aria-hidden="true" focusable="false">
    <path d="M0 315L760 170V370H0Z" fill="#0a141b" opacity=".7"/>
    <path d="M15 325L724 262M45 351L754 288M109 370L760 313" stroke="#afbdc8" opacity=".055"/>
    <ellipse cx="400" cy="285" rx="330" ry="66" fill="#000" opacity=".29"/>
    {/* Block-built terraces and a suspended playing surface. */}
    <Block x={-8} y={-9} w={116} h={82} height={16} z={-16} top="#2c3f3c" front="#1c2b31" side="#152229"/>
    <polygon points={points(quad(-7,64,114,7,-2))} fill="#3b514d"/>
    {[0,1,2,3].map(i=><Block key={i} x={-7} y={-6-4*i} w={114} h={4} height={6+i*7} top={i%2?"#33454c":"#40525a"} front="#26363d" side="#1b2a32"/>)}
    {[0,1,2].map(i=><Block key={i} x={102+3*i} y={-5} w={3} h={69} height={7+i*7} top="#35494f" front="#25353d" side="#1b2b32"/>)}
    {/* Tiled seating rather than a flat blue rectangle. */}
    {Array.from({length:28},(_,i)=><g key={i}>{[0,1,2].map(row=><polygon key={row} points={points(quad(-3+i*3.8,-7-row*4,2.4,1.9,8+row*7))} fill={(i+row)%5===0?second:(i+2*row)%7===0?"#c6d3d5":"#60747c"} opacity={(i+row)%5===0?.85:.58}/>)}</g>)}
    <polygon points={points(quad(-3,-2,106,68))} fill="#506953"/>
    <polygon points={points(quad(0,0,100,64))} fill="#316145"/>
    {Array.from({length:12},(_,i)=><polygon key={i} points={points(quad(i*100/12,0,100/12,64))} fill={i%2?"#3d704d":"#346447"}/>)}
    {Array.from({length:20},(_,i)=><g key={i}>{Array.from({length:8},(_,j)=><polygon key={j} points={points(quad(i*5+.6,j*8+1,2,2))} fill="#d4f1b1" opacity={(i+j)%3===0?.045:.018}/>)}</g>)}
    <g fill="none" stroke="#e9f4de" opacity=".83" strokeWidth="1.7" strokeLinejoin="round">
      <polygon points={points(quad(1,1,98,62))}/><path d={line([[50,1],[50,63]])}/><polyline points={points(ring(50,32,9))}/>
      {!net&&<><path d={line([[1,13],[17,13],[17,51],[1,51]])}/><path d={line([[99,13],[83,13],[83,51],[99,51]])}/><path d={line([[1,24],[6,24],[6,40],[1,40]])}/><path d={line([[99,24],[94,24],[94,40],[99,40]])}/></>}
    </g>
    {!net&&<><Goal x={0}/><Goal x={100}/></>}
    {net&&<g><polygon points={points([[50,0,2],[50,64,2],[50,64,29],[50,0,29]])} fill="#d4e5e3" opacity=".11"/>{Array.from({length:17},(_,i)=><path key={i} d={line([[50,i*4,2],[50,i*4,29]])} stroke="#d8e6e9" strokeWidth=".8" opacity=".55"/>)}{[2,8,14,20,26].map(z=><path key={z} d={line([[50,0,z],[50,64,z]])} stroke="#d8e6e9" strokeWidth=".8" opacity=".55"/>)}<path d={line([[50,0,0],[50,0,30],[50,64,30],[50,64,0]])} stroke="#e0eeed" strokeWidth="3" fill="none"/></g>}
    <path d={line([[-6,70,-3],[106,70,-3]])} stroke={second} strokeWidth="2.5" opacity=".72"/><path d={line([[107,-6,19],[107,65,19]])} stroke={accent} strokeWidth="2.5" opacity=".65"/>
    {training&&[43,68,88].map((x,i)=><g key={i}><polyline points={points(ring(x,25+i*5,4))} stroke={accent} strokeWidth="2" fill="none"/><polyline points={points(ring(x,25+i*5,2))} stroke={accent} strokeWidth="1.5" fill="none"/></g>)}
    {league&&<path d={line([[79,1],[79,63]])} stroke="#e7c56e" strokeWidth="2" strokeDasharray="5 5" opacity=".9"/>}
    <Player x={81} y={13} color="#e17e74" away/><Player x={55} y={20} color={accent}/><Player x={93} y={32} color="#e17e74" away/>
    <Player x={71} y={39} color={network?second:accent}/><Player x={29} y={46} color={accent} lift={jump?24:0}/><Player x={48} y={57} color="#e17e74" away/>
    {showFlight&&<><path d={flight} stroke="#0d211d" strokeWidth="5" fill="none" opacity=".6"/><path key={scene} className="gp-path" d={flight} stroke={accent} strokeWidth="2.5" strokeDasharray="5 7" strokeLinecap="round" fill="none"/></>}
    <ellipse cx={bx} cy={by+1} rx="8" ry="3" fill="#061410" opacity=".5"/><g transform={`translate(${bx} ${by-6})`}><circle r="7" fill="#f2f5ee"/><path d="M0 -3L4 0L2 4H-2L-4 0Z M-5 -4L-3 -6 M4 -5L6 -2 M-5 4L-2 6" fill="#263a42" stroke="#263a42" strokeWidth="1"/></g>
    <Tower x={-4} y={-13} accent={accent}/><Tower x={105} y={-8} accent={second}/>
    {replay&&<g transform="translate(220 316)"><rect width="330" height="32" rx="8" fill="#0b1720" stroke="#566a72"/><path d="M15 10v12l9-6z" fill={accent}/><path d="M40 16H312" stroke="#45616b" strokeWidth="3"/><path d="M40 16H182" stroke={accent} strokeWidth="3"/><circle cx="182" cy="16" r="5" fill={accent}/></g>}
    {cards&&<g transform="translate(558 102) rotate(7)"><rect width="110" height="148" rx="8" fill="#10232e" stroke="#79d9ff" strokeWidth="2"/><rect x="9" y="9" width="92" height="67" rx="5" fill="#244857"/><g transform="translate(55 66) scale(1.15)"><path d="M-17 0V-18H17V0" fill="#63d5ff"/><rect x="-10" y="-39" width="20" height="22" fill="#e4b388"/><rect x="-10" y="-39" width="20" height="5" fill="#37454d"/></g>{[80,60,74,45].map((w,i)=><rect key={i} x="10" y={87+13*i} width={w} height="5" rx="2" fill="#63d5ff" opacity={.8-i*.11}/>)}</g>}
  </svg>;
}
