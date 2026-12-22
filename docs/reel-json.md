# reel.json

```json
{
  "title": "The second round that never happens",
  "style": "launch3d",
  "mode": "faceless",
  "format": "9x16",
  "scenes": [
    { "id": "s1", "say": "Table six wants another *coffee*.", "kind": "story",
      "data": { "place": "shop", "name": "Your cafe", "people": 3 } },
    { "id": "s2", "say": "Comment *MENU* for the guide.", "kind": "cta", "data": { "keyword": "MENU" } }
  ],
  "cover": { "text": "Lost *second* round", "scene": 1 },
  "caption": "Post text",
  "hashtags": ["restaurantowner"]
}
```

**On the reel**

| Field | Meaning |
|---|---|
| `style` | one of 29, see `rf styles` |
| `mode` | `faceless`, `presenter`, `face`, `silent` |
| `format` | `9x16`, `4x5`, `1x1`, `16x9` |
| `presenter` | maya, arjun, leela, tom, noor, chef, bolt, miso |
| `face` | `{"video": "me.mp4", "from": 1.5}`, a file in `media/`, and where to start |
| `voice` | overrides the project's: `{"voice": "cedar", "speed": 1.05}` or `{"file": "me.m4a"}` |
| `music` | `{"file": "song.mp3", "gain": -3}`, or `false` for none |
| `brandColors` | `false` keeps the style's own palette |
| `facts` | claims this reel states, with sources |

**On a scene**

| Field | Meaning |
|---|---|
| `say` | the spoken line. `*stars*` mark the word to stress |
| `speak` | how to pronounce it, when that differs from the caption |
| `kind`, `data` | the picture, see `rf kinds`, or `custom` with a file in `scenes/` |
| `chip` | a small tag above the picture |
| `invert` | the style's opposite palette. Use it once, on the turn |
| `transition` | how this scene arrives. Leave it out for the style's own |
| `hold` | seconds of quiet after it |
| `dur` | length of a scene with no words |
| `layout` | face mode only: `full`, `overlay`, `split`, `pip`, `card` |
| `captions` | `false` hides them for this scene |

**Timing inside `data`:** `"on"` takes a word from `say`, `"40%"`, or `"1.2s"`.
