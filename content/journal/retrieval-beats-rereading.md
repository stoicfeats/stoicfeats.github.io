---
title: "retrieval beats rereading: what the learning science actually says"
date: 2026-12-19T21:00:00+05:30
draft: false
format: deep-dive
tags: [learning, cognitive-science, memory]
status: nuanced
source: "dunlosky et al. (2013), a review of 10 study techniques"
source_url: "https://doi.org/10.1177/1529100612453266"
related: []
---

## core takeaway

two techniques carry most of the weight in learning research: pulling information out of memory (retrieval practice) and spreading that effort over time (spacing). rereading and highlighting feel productive because the material becomes familiar, but familiarity is not recall. the popular "you forget 70% in a day" numbers are real data from the wrong material.

## mechanism

memory is not a recording you replay. every successful retrieval is a reconstruction, and reconstructing a trace makes it easier to reconstruct next time. effortful retrieval, the kind that almost fails, strengthens the trace most. spacing works because a little forgetting between sessions makes each retrieval harder, so each one does more work. rereading skips the reconstruction step entirely: the answer is on the page, so the brain only has to recognise it.

```mermaid
flowchart LR
    A[study once] --> B{next session}
    B -->|reread| C[recognition<br/>feels fluent]
    B -->|self-test| D[reconstruction<br/>feels hard]
    C --> E[illusion of knowing]
    D --> F[stronger retrieval path]
    G[time gap<br/>partial forgetting] --> D
    F --> H[durable recall]
    E --> I[fast decay]
```

## science check

- ✅ **testing beats restudying for long-term retention.** in roediger & karpicke (2006), students who practised recall remembered more a week later than students who reread, even though the rereaders predicted they'd do better.
- ✅ **spacing beats massing.** cepeda et al.'s (2006) meta-analysis across hundreds of experiments found distributed practice reliably outperforms cramming. a follow-up (2008) found the best gap grows with how long you need to remember: roughly 10–20% of the retention interval.
- ✅ **highlighting and rereading are low-utility.** dunlosky et al. (2013) rated practice testing and distributed practice "high utility" and highlighting, rereading and summarising "low".
- ⚠️ **"you forget 70% within 24 hours."** that comes from ebbinghaus's 1880s experiments on nonsense syllables. the shape of the curve replicates (murre & dros, 2015), but meaningful, connected material decays far more slowly. the number doesn't transfer.
- ❌ **"learn in your learning style."** pashler et al. (2008) found no good evidence that matching teaching to a visual/auditory/kinesthetic "style" improves outcomes.

## where this breaks

- retrieval needs something to retrieve. on day one of a hard topic, worked examples and explanation come first; testing yourself on nothing just produces guessing.
- most of the evidence is on facts, vocabulary and text. for skills like system design or debugging, the equivalent of "retrieval" is rebuilding the thing from scratch without the reference open, which is less studied.
- spaced-repetition software optimises recall of isolated cards. it doesn't build the connections between ideas, which is why writing about a topic still matters.

## sources

- [dunlosky et al. (2013), improving students' learning with effective learning techniques](https://doi.org/10.1177/1529100612453266)
- [roediger & karpicke (2006), test-enhanced learning](https://doi.org/10.1111/j.1467-9280.2006.01693.x)
- [cepeda et al. (2006), distributed practice in verbal recall tasks](https://doi.org/10.1037/0033-2909.132.3.354)
- [murre & dros (2015), replication of ebbinghaus' forgetting curve](https://doi.org/10.1371/journal.pone.0120644)
- [pashler et al. (2008), learning styles: concepts and evidence](https://doi.org/10.1111/j.1539-6053.2009.01038.x)
