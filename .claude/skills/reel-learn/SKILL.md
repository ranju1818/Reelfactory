---
name: reel-learn
description: Improve future reels from real results. Use when someone shares views, saves or watch time, asks "what is working", "what should I post next", or once a week per active project.
---

# Learn from results

1. **Get numbers.** `rf metrics --pull` if Instagram is connected. Otherwise ask for views, reach, saves, shares, comments and average watch time: `rf metrics <reel> --views 12000 --saved 340 --shares 90 --avgWatch 9.4`. Wait 72 hours after posting, because earlier numbers mislead.
2. `rf learn`. It compares openings, styles, lengths, modes and endings, and writes `playbook.md`.
3. **Don't outrun the evidence.** A rule needs three reels on each side. Below that it says "too early", and so should you. One hit is a reason for a follow-up, not a rule.
4. **Say what you believe and why it might be wrong.** Posting time, topic and luck all move numbers too.
5. **Add judgement by hand** with `rf learn --rule "..."`. That section is never overwritten.
6. **Plan the next batch.** `rf ideas --make 8`. Roughly: half on what worked, a third on a variation of it, the rest on something new. Without the last part the factory converges on one reel.

If saves and shares are high but views are low, fix the hook. If views are high and watch time is low, the hook promised something the middle didn't give.
