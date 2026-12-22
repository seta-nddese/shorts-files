export const KT = [
 {
  "cams": [
   "strike",
   "strikeMan"
  ],
  "bolt": [
   [
    0,
    6
   ],
   [
    9,
    40
   ],
   [
    62,
    67
   ],
   [
    70,
    100
   ]
  ],
  "title": true,
  "sfx": [
   [
    0,
    "thunder"
   ]
  ],
  "say": [
   "雷が鳴っても、/生き残りたいなら、/木の下に/逃げるな。"
  ],
  "start": 0,
  "dur": 115,
  "lines": [
   {
    "wav": "v_46d830da79.wav",
    "at": 6,
    "len": 103,
    "caps": [
     {
      "text": "雷が鳴っても、",
      "a": 7,
      "b": 44,
      "red": false
     },
     {
      "text": "生き残りたいなら、",
      "a": 44,
      "b": 79,
      "red": false
     },
     {
      "text": "木の下に",
      "a": 79,
      "b": 93,
      "red": false
     },
     {
      "text": "逃げるな。",
      "a": 93,
      "b": 109,
      "red": true
     }
    ]
   }
  ],
  "flashAt": null
 },
 {
  "cams": [
   "park",
   "back",
   "map"
  ],
  "say": [
   "ゴロゴロが/聞こえたら、/雷はもう、/15キロ以内に/来ている。"
  ],
  "start": 115,
  "dur": 123,
  "lines": [
   {
    "wav": "v_0c5d279b80.wav",
    "at": 6,
    "len": 111,
    "caps": [
     {
      "text": "ゴロゴロが",
      "a": 7,
      "b": 22,
      "red": false
     },
     {
      "text": "聞こえたら、",
      "a": 22,
      "b": 48,
      "red": false
     },
     {
      "text": "雷はもう、",
      "a": 48,
      "b": 80,
      "red": false
     },
     {
      "text": "15キロ以内に",
      "a": 80,
      "b": 104,
      "red": true
     },
     {
      "text": "来ている。",
      "a": 104,
      "b": 117,
      "red": true
     }
    ]
   }
  ],
  "flashAt": null,
  "sfx": []
 },
 {
  "cams": [
   "strikeMan",
   "strikeClose"
  ],
  "bolt": [
   [
    0,
    9
   ],
   [
    12,
    40
   ],
   [
    42,
    43
   ],
   [
    46,
    999
   ]
  ],
  "arrow": true,
  "say": [
   "木に落ちた雷は、/そばの人に/飛び移る。"
  ],
  "start": 238,
  "dur": 88,
  "lines": [
   {
    "wav": "v_bbc719b9d3.wav",
    "at": 6,
    "len": 76,
    "caps": [
     {
      "text": "木に落ちた雷は、",
      "a": 7,
      "b": 46,
      "red": false
     },
     {
      "text": "そばの人に",
      "a": 46,
      "b": 63,
      "red": false
     },
     {
      "text": "飛び移る。",
      "a": 63,
      "b": 82,
      "red": true
     }
    ]
   }
  ],
  "flashAt": null,
  "sfx": []
 },
 {
  "cams": [
   "semiWide",
   "semi"
  ],
  "say": [
   "木の下で/雨宿りしていいのは、/セミだけ。"
  ],
  "tail": 8,
  "start": 326,
  "dur": 95,
  "lines": [
   {
    "wav": "v_eea65634a7.wav",
    "at": 6,
    "len": 75,
    "caps": [
     {
      "text": "木の下で",
      "a": 7,
      "b": 21,
      "red": false
     },
     {
      "text": "雨宿りしていいのは、",
      "a": 21,
      "b": 63,
      "red": false
     },
     {
      "text": "セミだけ。",
      "a": 63,
      "b": 81,
      "red": true
     }
    ]
   }
  ],
  "flashAt": null,
  "sfx": []
 },
 {
  "cams": [
   "run",
   "runFace"
  ],
  "say": [
   "うわ、/雨だ！",
   "とりあえず、/あの木の下だ。"
  ],
  "start": 421,
  "dur": 102,
  "lines": [
   {
    "wav": "v_48ba857bed.wav",
    "at": 6,
    "len": 33,
    "caps": [
     {
      "text": "うわ、",
      "a": 7,
      "b": 25,
      "red": false
     },
     {
      "text": "雨だ！",
      "a": 25,
      "b": 39,
      "red": false
     }
    ]
   },
   {
    "wav": "v_640025e922.wav",
    "at": 45,
    "len": 51,
    "caps": [
     {
      "text": "とりあえず、",
      "a": 46,
      "b": 73,
      "red": false
     },
     {
      "text": "あの木の下だ。",
      "a": 73,
      "b": 96,
      "red": false
     }
    ]
   }
  ],
  "flashAt": null,
  "sfx": []
 },
 {
  "cams": [
   "shelter",
   "strikeClose"
  ],
  "fail": "木の下で雨宿り",
  "hold": 30,
  "flashAt": 33,
  "boltEnd": [
   [
    -30,
    -27
   ],
   [
    -22,
    -21
   ]
  ],
  "sfx": [
   [
    30,
    "thunder"
   ]
  ],
  "say": [],
  "bolt": [
   [
    30,
    33
   ],
   [
    38,
    39
   ]
  ],
  "start": 523,
  "dur": 60,
  "lines": []
 },
 {
  "cams": [
   "after",
   "afterRoot"
  ],
  "say": [
   "この男は、/意識を失った。"
  ],
  "tail": 12,
  "start": 583,
  "dur": 83,
  "lines": [
   {
    "wav": "v_b147452e4e.wav",
    "at": 6,
    "len": 59,
    "caps": [
     {
      "text": "この男は、",
      "a": 7,
      "b": 36,
      "red": false
     },
     {
      "text": "意識を失った。",
      "a": 36,
      "b": 65,
      "red": true
     }
    ]
   }
  ],
  "flashAt": null,
  "sfx": []
 },
 {
  "cams": [
   "dkFace",
   "dkFace2"
  ],
  "say": [
   {
    "wav": "ending_dentakei2.wav",
    "dur": 2.84,
    "caps": [
     [
      "電田計は",
      0.0,
      0.8
     ],
     [
      "いつも、",
      0.8,
      1.98
     ],
     [
      "計算どおり",
      1.98,
      2.84
     ]
    ]
   }
  ],
  "tail": 10,
  "start": 666,
  "dur": 107,
  "lines": [
   {
    "wav": "ending_dentakei2.wav",
    "at": 6,
    "len": 85,
    "caps": [
     {
      "text": "電田計は",
      "a": 6,
      "b": 30,
      "red": false
     },
     {
      "text": "いつも、",
      "a": 30,
      "b": 65,
      "red": false
     },
     {
      "text": "計算どおり",
      "a": 65,
      "b": 91,
      "red": true
     }
    ]
   }
  ],
  "flashAt": null,
  "sfx": []
 },
 {
  "cams": [
   "dkWalk",
   "dkWalk2",
   "carIn",
   "carDoor"
  ],
  "check": "近くの車に入る",
  "bolt": [
   [
    75,
    79
   ],
   [
    82,
    83
   ]
  ],
  "sfx": [
   [
    75,
    "thunder"
   ]
  ],
  "say": [
   "近くの車に、/すぐ入る。",
   "ドアや窓には、/さわらない。"
  ],
  "start": 773,
  "dur": 125,
  "lines": [
   {
    "wav": "v_0eb1378f76.wav",
    "at": 6,
    "len": 55,
    "caps": [
     {
      "text": "近くの車に、",
      "a": 7,
      "b": 42,
      "red": false
     },
     {
      "text": "すぐ入る。",
      "a": 42,
      "b": 61,
      "red": true
     }
    ]
   },
   {
    "wav": "v_ed64a4ed04.wav",
    "at": 67,
    "len": 52,
    "caps": [
     {
      "text": "ドアや窓には、",
      "a": 68,
      "b": 100,
      "red": false
     },
     {
      "text": "さわらない。",
      "a": 100,
      "b": 119,
      "red": false
     }
    ]
   }
  ],
  "flashAt": null
 },
 {
  "cams": [
   "dkAway",
   "dkAwayLow"
  ],
  "check": "木から2m以上はなれる",
  "say": [
   "車がないときは、/木の枝や葉から、/2メートル以上/離れる。"
  ],
  "start": 898,
  "dur": 120,
  "lines": [
   {
    "wav": "v_468c6aace0.wav",
    "at": 6,
    "len": 108,
    "caps": [
     {
      "text": "車がないときは、",
      "a": 7,
      "b": 44,
      "red": false
     },
     {
      "text": "木の枝や葉から、",
      "a": 44,
      "b": 77,
      "red": false
     },
     {
      "text": "2メートル以上",
      "a": 77,
      "b": 100,
      "red": true
     },
     {
      "text": "離れる。",
      "a": 100,
      "b": 114,
      "red": false
     }
    ]
   }
  ],
  "flashAt": null,
  "sfx": []
 },
 {
  "cams": [
   "pole45",
   "poleUp",
   "dkCrouch",
   "dkHands"
  ],
  "check": "電柱から4m以上の所でしゃがむ",
  "say": [
   "電柱から/4メートル以上、/てっぺんを/45度以上で/見上げる所で、/しゃがむ。",
   "持ち物は、/上に出さない。"
  ],
  "start": 1018,
  "dur": 218,
  "lines": [
   {
    "wav": "v_b05fc233d6.wav",
    "at": 6,
    "len": 148,
    "caps": [
     {
      "text": "電柱から",
      "a": 7,
      "b": 25,
      "red": false
     },
     {
      "text": "4メートル以上、",
      "a": 25,
      "b": 64,
      "red": false
     },
     {
      "text": "てっぺんを",
      "a": 64,
      "b": 78,
      "red": false
     },
     {
      "text": "45度以上で",
      "a": 78,
      "b": 105,
      "red": false
     },
     {
      "text": "見上げる所で、",
      "a": 105,
      "b": 137,
      "red": false
     },
     {
      "text": "しゃがむ。",
      "a": 137,
      "b": 154,
      "red": true
     }
    ]
   },
   {
    "wav": "v_45bafdc3b1.wav",
    "at": 160,
    "len": 52,
    "caps": [
     {
      "text": "持ち物は、",
      "a": 161,
      "b": 190,
      "red": false
     },
     {
      "text": "上に出さない。",
      "a": 190,
      "b": 212,
      "red": false
     }
    ]
   }
  ],
  "flashAt": null,
  "sfx": []
 },
 {
  "cams": [
   "dkCrouch2",
   "dkGo"
  ],
  "check": "雷がやんで20分待つ",
  "timer": true,
  "say": [
   "雷がやんで/20分たってから、/移動する。"
  ],
  "start": 1236,
  "dur": 94,
  "lines": [
   {
    "wav": "v_ea30b51b3e.wav",
    "at": 6,
    "len": 82,
    "caps": [
     {
      "text": "雷がやんで",
      "a": 7,
      "b": 30,
      "red": false
     },
     {
      "text": "20分たってから、",
      "a": 30,
      "b": 70,
      "red": true
     },
     {
      "text": "移動する。",
      "a": 70,
      "b": 88,
      "red": false
     }
    ]
   }
  ],
  "flashAt": null,
  "sfx": []
 },
 {
  "cams": [
   "cmp"
  ],
  "cmp": true,
  "bolt": [
   [
    34,
    37
   ],
   [
    40,
    41
   ],
   [
    44,
    47
   ]
  ],
  "sfx": [
   [
    34,
    "thunder"
   ]
  ],
  "say": [
   {
    "wav": "robot_keisan_doori.wav",
    "dur": 0.85,
    "caps": [
     [
      "計算どおり",
      0.0,
      0.85
     ]
    ]
   }
  ],
  "tail": 58,
  "start": 1330,
  "dur": 96,
  "lines": [
   {
    "wav": "robot_keisan_doori.wav",
    "at": 6,
    "len": 26,
    "caps": [
     {
      "text": "計算どおり",
      "a": 6,
      "b": 32,
      "red": true
     }
    ]
   }
  ],
  "flashAt": null
 },
 {
  "cams": [
   "strike"
  ],
  "title": true,
  "bolt": [
   [
    24,
    30
   ]
  ],
  "say": [],
  "start": 1426,
  "dur": 30,
  "lines": [],
  "flashAt": null,
  "sfx": []
 }
] as const;
export const KT_LEN = 1456;
