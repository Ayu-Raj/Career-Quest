export function HallArtwork() {
  return (
    <svg className="hall-art" viewBox="0 0 1600 1000" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      <defs>
        <linearGradient id="wall" x1="0" y1="0" x2="0" y2="1"><stop stopColor="#526e60"/><stop offset=".55" stopColor="#344f47"/><stop offset="1" stopColor="#263d36"/></linearGradient>
        <linearGradient id="floor" x1="0" y1="0" x2="0" y2="1"><stop stopColor="#bc9d76"/><stop offset="1" stopColor="#655c4d"/></linearGradient>
        <radialGradient id="light"><stop stopColor="#f9d99c" stopOpacity=".33"/><stop offset="1" stopColor="#f9d99c" stopOpacity="0"/></radialGradient>
        <pattern id="grain" width="13" height="13" patternUnits="userSpaceOnUse"><circle cx="2" cy="3" r=".65" fill="#f3e7c7" opacity=".15"/><circle cx="9" cy="10" r=".5" fill="#172a24" opacity=".18"/></pattern>
      </defs>
      <rect width="1600" height="1000" fill="url(#wall)"/>
      <rect width="1600" height="1000" fill="url(#grain)"/>
      <ellipse cx="800" cy="220" rx="560" ry="360" fill="url(#light)"/>
      <path d="M0 0H1600V86H0z" fill="#263e36"/><path d="M0 85H1600M0 104H1600M0 114H1600" stroke="#b6a47e" strokeOpacity=".45" strokeWidth="3"/>
      <path d="M135 111V695M1465 111V695M460 111V695M1140 111V695" stroke="#bbad87" strokeOpacity=".22" strokeWidth="5"/>
      <path d="M156 136H438V661H156zM1162 136H1444V661H1162z" fill="none" stroke="#c5b794" strokeOpacity=".19" strokeWidth="3"/>
      <path d="M485 124H1115V661H485z" fill="none" stroke="#c9bc95" strokeOpacity=".17" strokeWidth="3"/>
      <path d="M490 370C490 190 630 118 800 118S1110 190 1110 370" fill="none" stroke="#d5c49e" strokeOpacity=".23" strokeWidth="5"/>
      <path d="M522 370C522 212 646 151 800 151S1078 212 1078 370" fill="none" stroke="#d5c49e" strokeOpacity=".15" strokeWidth="3"/>
      <path d="M0 690H1600V1000H0z" fill="url(#floor)"/><path d="M0 686H1600V702H0z" fill="#d5c09b"/><path d="M0 711H1600" stroke="#463f35" strokeWidth="6" opacity=".35"/>
      <path d="M800 705L280 1000M800 705L515 1000M800 705L1085 1000M800 705L1320 1000M0 805H1600M0 930H1600" fill="none" stroke="#4b4c40" strokeOpacity=".2" strokeWidth="3"/>
      <ellipse cx="800" cy="825" rx="320" ry="95" fill="#a16f60" opacity=".7"/><ellipse cx="800" cy="825" rx="290" ry="75" fill="none" stroke="#e8d1a6" strokeOpacity=".6" strokeWidth="3"/><ellipse cx="800" cy="825" rx="265" ry="61" fill="none" stroke="#e8d1a6" strokeOpacity=".3" strokeWidth="2"/>
      <circle cx="800" cy="205" r="140" fill="url(#light)"/>
      <g fill="#d5bb82" opacity=".7"><circle cx="253" cy="252" r="5"/><circle cx="1347" cy="252" r="5"/><path d="M250 252h6v45h-6zM1344 252h6v45h-6z"/><path d="M237 295h32l-7 11h-18zM1331 295h32l-7 11h-18z"/></g>
      <g fill="#efc78e" opacity=".15"><circle cx="253" cy="303" r="70"/><circle cx="1347" cy="303" r="70"/></g>
      <g opacity=".7"><path d="M60 692q0-110 35-130q-5 72-20 130M81 692q12-130 65-147q-24 85-51 147M96 692q50-112 83-112q-20 72-65 112" fill="#718d68"/><path d="M1540 692q0-110-35-130q5 72 20 130M1519 692q-12-130-65-147q24 85 51 147M1504 692q-50-112-83-112q20 72 65 112" fill="#718d68"/></g>
    </svg>
  );
}

export function Character() {
  return (
    <svg className="character-art" viewBox="0 0 180 310" role="img" aria-label="Illustration of Ayush standing in the hall">
      <ellipse cx="90" cy="296" rx="65" ry="10" fill="#293b32" opacity=".26"/>
      <path d="M61 183L58 266Q59 277 72 277H83L90 202L98 277H111Q123 276 122 266L119 183Z" fill="#343f3b"/>
      <path d="M58 268Q51 276 48 285Q49 292 69 291H83V277L71 274ZM99 277V291H114Q133 292 133 285Q129 278 121 269L108 274Z" fill="#34322d"/>
      <path d="M56 91Q45 94 40 112L32 167Q31 176 40 179Q49 181 52 172L62 137L58 196Q90 205 122 196L118 137L128 172Q131 181 140 179Q149 176 148 167L140 112Q135 94 124 91L107 85H73Z" fill="#3a5249"/>
      <path d="M59 96Q90 115 121 96L125 187Q90 196 55 187Z" fill="#50695b"/><path d="M73 87Q90 102 107 87L103 74H77Z" fill="#bc8064"/>
      <path d="M76 90L90 109L104 90L111 95L105 177H75L69 95Z" fill="#e2d6bd"/><path d="M68 92L82 105L75 119L84 128L78 191H56L59 105ZM112 92L98 105L105 119L96 128L102 191H124L121 105Z" fill="#50695b"/>
      <path d="M66 41Q65 15 89 13Q116 13 115 42L111 64Q107 78 90 81Q73 78 69 64Z" fill="#c68c6d"/>
      <path d="M66 46Q61 24 72 17Q85 3 104 14Q118 15 116 38L111 46L107 29Q89 37 74 31L70 48Z" fill="#3a3b32"/>
      <path d="M76 48Q80 46 84 48M96 48Q100 46 104 48" stroke="#55483b" strokeWidth="2" fill="none"/><circle cx="81" cy="52" r="1.7" fill="#353b31"/><circle cx="100" cy="52" r="1.7" fill="#353b31"/><path d="M85 65Q90 69 96 65" fill="none" stroke="#865e50" strokeWidth="1.8" strokeLinecap="round"/>
      <path d="M77 91L90 105L103 91" fill="none" stroke="#f1e5d2" strokeWidth="3"/><path d="M90 106V184" stroke="#b4b09f" strokeOpacity=".5" strokeWidth="2"/><path d="M44 174Q42 186 35 185Q30 182 34 170M136 174Q138 186 145 185Q150 182 146 170" fill="#c68c6d"/>
    </svg>
  );
}