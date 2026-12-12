# REFREN Loop: the idea in one page

**Tagline:** The room decides which clip is worth posting.

**One sentence:** REFREN Loop turns an official music video into short vertical clips, lets a live audience vote on them by QR, and uses the votes to make a better second batch in minutes, not days.

## The problem (for a label like Global Records)
Every release is a bet on short video: which 10 seconds to cut, what text to put on screen, which format. Today that is chosen by instinct. You post, wait days, and only then learn what worked, while the weak variants stay on the artist's account. *(This is our read of how labels work, not something Global Records told us: **guess**.)*

## How it works
1. **Input:** a song and its official video. Nothing new is produced.
2. **Hook finding:** audio analysis (librosa: energy, onsets, repetition) picks the 3 strongest moments, usually the choruses. No generative AI here.
3. **Claude writes the moment:** for each clip, Claude writes one short Romanian on-screen line (a "POV" style caption or lyric moment). Human-written fallbacks exist if the AI call fails.
4. **Reel-style clips:** FFmpeg cuts 1080x1920 clips (~10.7 s, with sound), cut on scene changes and beats. Batch 1 = 3 hooks x 2 formats (POV text, lyric slideshow) = 6 clips. Two more formats (fan edit, "Song when...") are built but off by default.
5. **The room votes live:** a QR on the projector opens /vote on any phone, no app. Heart if you'd post it, X if not. The wall shows the leader and votes rising in real time. The text appears over the video word by word, on the beat, like a TikTok caption.
6. **Learn and rebuild:** closing the vote ranks the clips, Claude writes one sentence on what the room preferred, and the system immediately renders batch 2: 3 new clips, all in the winning format, one per hook. The room can vote again.

## Why the vote loop is the point
Making clips automatically is not new. The new part is the loop: generate, test on real people, learn, generate better, in one session. It moves the feedback from after posting (days, public, on the artist's account) to before posting (minutes, private, with real fans in the room). Without the vote, REFREN Loop is just another clip generator.

## What is real vs sample
- **Real:** three official videos (Aici, My Favourite Man, Imperfect, from official Global Records / artist channels, event use only, not in the repo), real hook detection, real renders, real phone votes, real Claude texts, live at refrenloop.ventirastudio.ro (/wall, /vote, /results).
- **Sample:** `contract/mock.json` is fake data used only to develop the web UI (`NEXT_PUBLIC_MOCK=1`). Not used in the demo.
- **Not measured yet:** batch 2 time after closing the vote (to be timed at rehearsal). "~40 s for a new song from scratch" is from one run on Andrei's Mac.

## What it deliberately does not do
- No AI fans, no fake accounts, no bot votes.
- No deepfakes: no generated voice, face or footage of artists. Only official video.
- No auto-posting. It outputs ready files; a human decides what goes live.
- All AI text is labelled "Text generat cu AI" on every screen, and any video with AI text burned in carries a small "text AI" tag in the corner.
- It does not claim to predict virality. A room of 50 is a fast signal from real people, not a TikTok sample.

## Who it helps and after the event
- **Label marketing teams:** test before each release which hook, text and format to push.
- **Artists:** weak variants never reach their account.
- **Fans:** a say in what gets posted, at a listening party, fan meet or concert screen.
- **After Hackstage (plan, not built):** pilot on 3 releases with Ventira Studio, only with the label's consent on its materials (event rules Art. 8.4/9). Next steps would be all 4 formats on, importing real post-performance metrics to check the room's vote against the platform, and a concert mode for thousands of voters. *(Concert-scale voting is untested: **guess**.)*

## Next (roadmap, not built)
Both are extensions of the same idea, not a pivot. The product at Hackstage stays music: the idea is locked on the pass under the challenge "Jackpot – conținut automat pentru artiști", and changing it completely means disqualification.
1. **Learn from real stats.** After posting, read the clip's real performance through the platforms' official read-only APIs (TikTok, Meta) and feed it into the next batch next to the room's vote. Posting stays human: drafts only, per-clip approval, never duplicate content. *(API access is unverified: **guess**.)*
2. **Any long-form video.** The same engine later on podcasts, vlogs and interviews, with a transcript-based moment finder instead of the chorus finder.

## Jury version (RO, 3 lines)
Casele de discuri aleg azi pe ghicite ce fragment, ce text și ce format postează, și află abia după zile dacă a mers.
REFREN Loop ia videoclipul oficial, găsește refrenele, face clipuri verticale cu text scris de Claude, iar sala votează live de pe telefon.
Din voturi, sistemul învață într-o frază și face imediat batch 2 în formatul câștigător: fără fani falși, fără deepfake, fără postare automată, omul decide.
