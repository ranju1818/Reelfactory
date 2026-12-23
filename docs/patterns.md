# What top Indian channels do, and what the factory took from it

Looked at on 23 December 2026. Read the limits first: they decide how far to trust the rest.

**What this is.** 897 recent YouTube Shorts from 19 channels, read from their public pages: Varun Mayya, Vaibhav Sisinty, Raj Shamani, BeerBiceps, Ankur Warikoo, Think School, Zero1, Aevy TV, Ishan Sharma, Sadhguru, Satvic Movement, Habuild, Chitra Katha, Notion, Zoho and others. Each video was compared with the middle video of its own channel, so a big channel's average clip doesn't count as a hit.

**What this isn't.** Instagram shows reels only to signed-in people, so nobody's Instagram was read. Titles and view counts were compared; the videos themselves weren't watched. Views include ads, and older clips had longer to collect them. Two results (16 million views at Think School, 102 million at Aevy TV) look like paid promotion and were left out.

## What did not matter

Wording tricks. Titles with a number beat their channel's middle in 5 of 16 channels. A question did it in 6 of 14, "you" or "your" in 8 of 17. An emoji, a money figure, "India", "why" and "how" were no better. Two openers looked stronger, on few videos: "This..." or "Meet..." at 1.45 times the middle (29 videos), and a person's story at 1.44 (30 videos).

The factory therefore has no magic hook formula. It has shapes, and each shape has a picture to open on.

## What the winners were about

| What it was | How far above the channel's middle | Kind of reel it became |
|---|---|---|
| An ordinary person who built something odd | Vaibhav Sisinty, 16.8 times: an engineer whose app bills the government for potholes | Someone worth meeting |
| One change in the news, named and dated | Varun Mayya, about 8 times | News, in plain words |
| A familiar thing with a hidden side | Satvic Movement, 4 to 9 times | What it really is |
| A price or an income nobody has added up | Ankur Warikoo, 5 to 33 times, mostly in Hinglish | What it really costs |
| Made to be sent to one person | Raj Shamani, 14 times | The "send it" ending |
| A plain question about daily life | Sadhguru, 7 times: is poha healthy? | What it really is |
| A quick check of yourself | Zero1, 7 times | Wrong, then right |
| Do it with me, one minute | Habuild, 3 to 7 times | Guided breath, One pose |
| Why a ritual is done, near its festival | Chitra Katha, 41 times | A verse and its meaning, Folk tale |
| "What is X?" and one tip on a product page | Zoho 34 times, Notion 9.7 times | One feature, How to |

## How the big ones work

- Varun Mayya's company reported about 3,000 videos a month with 540 to 600 people. Ideas start with five minutes alone and no phone, before anyone looks at trends, and a format is judged after 80 to 100 pieces, not after three ([Storyboard18](https://storyboard18.com/special-coverage/how-varun-and-achina-maya-scaled-aos-using-ai-and-audience-trust-ws-l-116968.htm), [Net Influencer](https://www.netinfluencer.com/indian-creator-varun-mayya-aeos-group-plans-network-of-tens-of-thousands-of-clip-pages/)).
- Vaibhav Sisinty has said he uses AI for scripts, cleaning up delivery, clips and captions, with a small team ([Inshorts](https://inshorts.com/en/news/he-makes-his-instagram-content-using-ai--vaibhav-sisinty-1752047514124), [his post](https://x.com/VaibhavSisinty/status/1907714214656950324)).
- Instagram's head names watch time, likes per reach and sends per reach as what counts, and original work over reposts, as [Buffer](https://buffer.com/resources/instagram-algorithms/) relays it.

## Hook, hold, pause, loop, ask

No source had measured what a pause or a loop is worth. These are working rules, and `rf learn` replaces them with yours once you have results.

| | The rule here | Where it lives |
|---|---|---|
| **Hook** | The picture opens the question before the words do. Something moves in the first 0.4 seconds | `openers` for each kind, `rf check` |
| **Hold** | Each scene answers one thing and opens the next. The shape says how long each part gets | `beats` in `lib/types.js` |
| **Pause** | One silence, just before the line that matters. The music stops too | `hold` on a scene |
| **Loop** | How-tos, breaths and quiet thoughts run back into their first frame, with no sign-off | `loop` on the reel |
| **Ask** | One action, and it fits the kind: send it, answer it, save it. Some kinds ask for nothing | `lib/types.js` |
| **Series** | Same name in the same place, a number, a rhythm you can keep. Every part works alone | `rf series` |

Series advice comes from people who sell tools for it, so treat it as advice: [more.you](https://more.you/blog/instagram-series-episodic-content/), [Creatorflow](https://creatorflow.so/blog/instagram-content-series-strategy/), [Podcastvideos](https://www.podcastvideos.com/instagram-reels-2026-repeatable-formats/). The launch shape follows [Saad Motion](https://saadmotionstudio.pro/notes/product-launch-video/) and [Launchvideo](https://www.launchvideo.com/blog/best-saas-product-launch-videos-of-2026-with-actionable-tips-real-examples).

## Going further than titles

Save a reel you admire and run `rf reverse reel.mp4 --good`. The factory reads its cuts, pace, colours, words and sound. Do it with three or four you love and one you hate, and `rf rules make` writes down what they share.
