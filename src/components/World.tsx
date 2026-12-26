export function World() {
  return (
    <svg className="world-art" viewBox="0 0 1000 1250" aria-hidden="true">
      <defs>
        <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop stopColor="#19162c"/><stop offset=".48" stopColor="#514052"/><stop offset="1" stopColor="#bc6a55"/></linearGradient>
        <linearGradient id="facade" x1="0" y1="0" x2="1" y2="1"><stop stopColor="#d17a4d"/><stop offset=".48" stopColor="#8b3f32"/><stop offset="1" stopColor="#462b30"/></linearGradient>
        <linearGradient id="glass" x1="0" y1="0" x2="1" y2="1"><stop stopColor="#97b5cf"/><stop offset=".45" stopColor="#536b8e"/><stop offset="1" stopColor="#c37b69"/></linearGradient>
        <linearGradient id="roomLight" x1="0" y1="0" x2="1" y2="1"><stop stopColor="#f4a055" stopOpacity=".33"/><stop offset="1" stopColor="#271625" stopOpacity=".34"/></linearGradient>
        <radialGradient id="lampGlow"><stop stopColor="#ffdd97" stopOpacity=".78"/><stop offset=".35" stopColor="#fa9d50" stopOpacity=".32"/><stop offset="1" stopColor="#ffb866" stopOpacity="0"/></radialGradient>
        <linearGradient id="nightRoad" x1="0" y1="0" x2="0" y2="1"><stop stopColor="#65505a"/><stop offset="1" stopColor="#272331"/></linearGradient>
        <pattern id="bricks" width="64" height="32" patternUnits="userSpaceOnUse"><path d="M0 0H64M0 16H64M32 0V16M0 16V32M64 16V32" fill="none" stroke="#803e38" strokeOpacity=".23" strokeWidth="2"/></pattern>
        <pattern id="speckles" width="28" height="28" patternUnits="userSpaceOnUse"><circle cx="5" cy="8" r="1.2" fill="#fff5cd" opacity=".28"/><circle cx="21" cy="19" r="1" fill="#354d42" opacity=".18"/></pattern>
        <pattern id="paper" width="47" height="47" patternUnits="userSpaceOnUse"><path d="M3 9l8-2M25 14l5 2M8 33l6 1M32 37l9-2" stroke="#f9e3bc" strokeOpacity=".17" strokeWidth="1"/><circle cx="20" cy="26" r="1" fill="#554c3e" opacity=".13"/></pattern>
      </defs>
      <rect width="1000" height="1250" fill="url(#sky)"/>
      <g className="world-sky">
        <circle cx="155" cy="181" r="78" fill="#f4c888" opacity=".9"/>
        <path d="M37 325q28-29 63-7q33-37 72-4q35-11 55 15H37ZM680 95q25-24 53-7q30-32 64-3q28-10 48 10Z" fill="#d29b88" opacity=".38"/>
        <path d="M77 403q16-10 30 0q14-10 27 0M174 365q11-8 22 0q11-8 22 0M758 153q12-8 23 0q12-8 23 0" fill="none" stroke="#edd2b5" strokeWidth="3" strokeLinecap="round" opacity=".45"/>
        <g fill="#f5d6a8" opacity=".8"><circle cx="55" cy="90" r="2"/><circle cx="257" cy="60" r="2"/><circle cx="720" cy="202" r="2"/><circle cx="907" cy="128" r="2"/><circle cx="882" cy="58" r="1.5"/></g>
      </g>
      <g className="world-city" fill="#302b3e" opacity=".8">
        <path d="M0 736V570h80v-75h79v88h54V453h65v283ZM916 736V474h42v-62h42v324Z"/>
        <path d="M0 701V630h51v-52h59v123ZM178 701V563h74v-83h36v221Z" fill="#50404b"/>
        <g fill="#e3ad76"><path d="M17 602h12v17H17zM46 602h12v17H46zM17 643h12v17H17zM46 643h12v17H46zM183 613h13v17h-13zM211 613h13v17h-13zM183 651h13v17h-13zM211 651h13v17h-13zM941 508h14v19h-14zM970 508h14v19h-14zM941 549h14v19h-14zM970 549h14v19h-14z"/></g>
      </g>
      <g className="building-art">
        <path d="M250 232L282 194H901L930 232V1031H250Z" fill="#5b4b42"/>
        <path d="M260 230H918V1031H260Z" fill="url(#facade)"/>
        <path d="M260 230H918V1031H260Z" fill="url(#bricks)"/>
        <path d="M244 219H934V242H244zM266 190h646v28H266zM310 175h558v16H310z" fill="#4c5146"/>
        <path d="M280 195H900M259 230H919" stroke="#efc28d" strokeWidth="5" opacity=".7"/>
        <path d="M486 175v-39h153v39M500 136v-18h126v18" fill="#647e68"/><path d="M523 118V90m78 28V77" stroke="#485f51" strokeWidth="5"/><circle cx="601" cy="72" r="7" fill="#f4d296"/>
        <path d="M278 251H900V419H278z" fill="#755049"/><path d="M278 431H900V599H278z" fill="#405565"/><path d="M278 611H900V779H278z" fill="#805242"/><path d="M278 791H900V959H278z" fill="#4c514d"/>
        <path d="M278 251H900V959H278z" fill="url(#speckles)"/>
        <path d="M278 251H900V419H278zM278 431H900V599H278zM278 611H900V779H278zM278 791H900V959H278z" fill="url(#roomLight)"/>
        <g opacity=".8"><ellipse cx="592" cy="292" rx="135" ry="115" fill="url(#lampGlow)"/><ellipse cx="592" cy="472" rx="135" ry="115" fill="url(#lampGlow)"/><ellipse cx="592" cy="652" rx="135" ry="115" fill="url(#lampGlow)"/><ellipse cx="592" cy="832" rx="135" ry="115" fill="url(#lampGlow)"/></g>
        <g stroke="#e8b285" strokeOpacity=".13" strokeWidth="3"><path d="M302 275v130M447 275v130M616 275v130M864 275v130M302 455v130M447 455v130M616 455v130M864 455v130M302 635v130M447 635v130M616 635v130M864 635v130M302 815v130M447 815v130M616 815v130M864 815v130"/></g>
        <g fill="#7d5044"><path d="M266 414H913v19H266zM266 594H913v19H266zM266 774H913v19H266zM266 954H913v19H266z"/></g>
        <g stroke="#f4d8ac" strokeWidth="4" opacity=".7"><path d="M278 253H900M278 433H900M278 613H900M278 793H900"/></g>
        <path d="M278 253h14v706h-14zM886 253h14v706h-14z" fill="#ab6251"/>
        <path d="M294 261q65 24 130 0q65 24 130 0q65 24 130 0q65 24 130 0" fill="none" stroke="#7c7860" strokeWidth="2" opacity=".65"/><g fill="#fbe3a8"><circle cx="326" cy="270" r="3"/><circle cx="391" cy="270" r="3"/><circle cx="456" cy="270" r="3"/><circle cx="521" cy="270" r="3"/><circle cx="586" cy="270" r="3"/><circle cx="651" cy="270" r="3"/><circle cx="716" cy="270" r="3"/><circle cx="781" cy="270" r="3"/></g>
        <g fill="#4c6559"><path d="M313 270h124v111H313zM313 450h124v111H313zM313 630h124v111H313zM313 810h124v111H313z"/></g>
        <g fill="url(#glass)"><path d="M321 278h108v95H321zM321 458h108v95H321zM321 638h108v95H321zM321 818h108v95H321z"/></g>
        <g stroke="#4c6559" strokeWidth="5"><path d="M375 278v95M321 326h108M375 458v95M321 506h108M375 638v95M321 686h108M375 818v95M321 866h108"/></g>
        <g opacity=".45" fill="#eef1d9"><path d="M325 282h30l-30 30zM325 462h30l-30 30zM325 642h30l-30 30zM325 822h30l-30 30z"/></g>
        <g fill="#47685d"><path d="M457 291h102v72H457zM469 300h78v51h-78zM493 362h27v9h-27z"/><path d="M465 670h98v66h-98zM476 679h76v47h-76zM495 735h32v8h-32z"/></g>
        <g fill="#a8d1b8"><path d="M466 300h84v52h-84zM476 680h76v46h-76z"/></g>
        <g stroke="#e7c779" strokeWidth="4" strokeLinecap="round"><path d="M477 314h38M477 325h53M477 336h29M487 691h32M487 702h46M487 713h25"/></g>
        <path d="M447 374h145v9H447zM456 383h8v31h-8zM576 383h8v31h-8zM449 746h142v9H449zM460 755h8v19h-8zM575 755h8v19h-8z" fill="#7b5543"/>
        <g fill="#4c756d"><path d="M459 461h106v91H459z"/><path d="M469 471h86v71h-86z" fill="#cee3d4"/><circle cx="512" cy="506" r="25" fill="#e0a57f"/><circle cx="512" cy="506" r="13" fill="#f1d59d"/><path d="M489 506h46M512 483v46" stroke="#759a8a" strokeWidth="2"/></g>
        <path d="M454 557h125v9H454zM465 566h8v28h-8zM563 566h8v28h-8z" fill="#765749"/>
        <g fill="#78937b"><path d="M465 840h110v79H465z"/><path d="M472 847h96v65h-96z" fill="#e7dbc0"/><path d="M484 861h25v42h-25z" fill="#d08a6d"/><path d="M514 852h15v51h-15z" fill="#6b9989"/><path d="M534 867h23v36h-23z" fill="#d4ad72"/></g>
        <path d="M453 923h133v9H453z" fill="#765749"/>
        <g fill="#e6c898"><path d="M588 262h8v30h-8zM588 442h8v30h-8zM588 622h8v30h-8zM588 802h8v30h-8z"/></g>
        <g fill="#f8dda0"><path d="M577 285h30l-6 10h-18zM577 465h30l-6 10h-18zM577 645h30l-6 10h-18zM577 825h30l-6 10h-18z"/></g>
        <g fill="#52755e"><path d="M850 393q-4-38 13-54q1 23-5 54M855 393q10-31 25-32q-5 19-17 32M850 573q-4-38 13-54q1 23-5 54M855 573q10-31 25-32q-5 19-17 32M850 753q-4-38 13-54q1 23-5 54M855 753q10-31 25-32q-5 19-17 32M850 933q-4-38 13-54q1 23-5 54M855 933q10-31 25-32q-5 19-17 32"/></g>
        <g fill="#be765a"><path d="M844 392h28l-4 19h-20zM844 572h28l-4 19h-20zM844 752h28l-4 19h-20zM844 932h28l-4 19h-20z"/></g>
        <path d="M260 973H918v58H260z" fill="#4c6255"/><path d="M252 1028H927v15H252z" fill="#e2c29a"/>
        <path d="M470 986h214v42H470z" fill="#344f47"/><path d="M479 994h196v34H479z" fill="#9ab4a2"/><path d="M577 994v34" stroke="#4b6859" strokeWidth="5"/>
      </g>
      <g className="world-foreground">
        <path d="M0 1034h1000v216H0z" fill="#a96b58"/><path d="M0 1050h1000v15H0z" fill="#e6b287"/><path d="M0 1121h1000v129H0z" fill="url(#nightRoad)"/><path d="M0 1130h1000" stroke="#e4c39f" strokeWidth="4" strokeDasharray="42 28" opacity=".7"/>
        <path d="M0 1041q24-130 76-153q-10 80-31 153M27 1041q52-127 99-121q-24 78-74 121" fill="#698e70"/><path d="M1000 1041q-24-130-76-153q10 80 31 153M973 1041q-52-127-99-121q24 78 74 121" fill="#577f67"/>
        <path d="M192 1038V793M172 797h42M181 797q11-28 23 0" stroke="#383a3c" strokeWidth="6" fill="none"/><path d="M172 795h42l-7 12h-28z" fill="#ffd994"/><circle cx="193" cy="810" r="90" fill="url(#lampGlow)"/>
        <path d="M755 1015h95v12h-95zM764 985h78v31h-78zM773 1025v13M834 1025v13" fill="#8e604e" stroke="#745344" strokeWidth="4"/>
      </g>
      <rect width="1000" height="1250" fill="url(#speckles)" opacity=".4" pointerEvents="none"/>
      <rect width="1000" height="1250" fill="url(#paper)" pointerEvents="none"/>
    </svg>
  );
}

export function Traveller() {
  return (
    <svg viewBox="0 0 100 155" className="traveller-art" aria-hidden="true">
      <ellipse cx="50" cy="148" rx="33" ry="6" fill="#33483b" opacity=".24"/>
      <path d="M35 88l-3 43q0 8 10 8h6l3-40 5 40h8q8-1 7-8l-3-43z" fill="#364b48"/>
      <path d="M32 132q-6 4-6 9t17 2l4-4M57 139l3 5q16 2 17-3l-8-9" fill="#303d36"/>
      <path d="M35 39q-12 1-15 17l-5 28q-1 8 6 9t9-8l5-19-2 30q17 7 35 0l-2-30 5 19q2 9 9 8t6-9l-5-28q-3-16-15-17l-9-3H44z" fill="#cc795c"/>
      <path d="M35 44q16 9 32 0l3 46q-20 8-39 0z" fill="#e09370"/><path d="M43 40l8 9 8-9" fill="none" stroke="#f8d2ae" strokeWidth="3"/>
      <path d="M38 17q0-12 13-12t13 12l-2 12q-2 10-11 11q-10-1-12-11z" fill="#cf9674"/><path d="M38 19Q35 7 44 5Q52-1 61 6q6 3 4 13l-4 3-2-9q-10 5-18 2l-1 8z" fill="#3b3c33"/><circle cx="47" cy="22" r="1.1" fill="#343c33"/><circle cx="56" cy="22" r="1.1" fill="#343c33"/><path d="M47 29q4 3 8 0" stroke="#8e6253" fill="none" strokeLinecap="round"/>
    </svg>
  );
}