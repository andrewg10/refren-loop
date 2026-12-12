// Interfața de feed peste clip, în trei stiluri (TikTok, Reels, Shorts), ca publicul și juriul să vadă clipul „ca pe telefon”.
// Decorativă, cu iconițe proprii (fără logo-uri de platformă). Singura cifră e cea reală: voturile clipului.
// Dimensiunile sunt în cqw = urmează lățimea telefonului (ramă pe perete sau ecran real).
export type Feed = "tiktok" | "reels" | "shorts";
export const FEEDS: Feed[] = ["tiktok", "reels", "shorts"];
export const FEED_RO: Record<Feed, string> = { tiktok: "Stil TikTok", reels: "Stil Reels", shorts: "Stil Shorts" };
export const feedOf = (i: number) => FEEDS[((i % 3) + 3) % 3];

const I = { // 24x24, pline
  heart: "M12 21s-7-4.6-9.5-9A5.5 5.5 0 0 1 12 6a5.5 5.5 0 0 1 9.5 6c-2.5 4.4-9.5 9-9.5 9z",
  up: "M2 10h4v11H2zM8 21V10l5-8c1.7 0 2.6 1.4 2.2 3L14.5 9H20a2 2 0 0 1 2 2.4l-1.5 8A2 2 0 0 1 18.5 21z",
  down: "M2 3h4v11H2zM8 3v11l5 8c1.7 0 2.6-1.4 2.2-3L14.5 15H20a2 2 0 0 0 2-2.400l-1.5-8A2 2 0 0 0 18.5 3z",
  chat: "M12 4c5 0 9 3.1 9 7s-4 7-9 7c-.9 0-1.8-.1-2.6-.3L4 20l1.3-3.600C3.9 15.1 3 13.6 3 11c0-3.9 4-7 9-7z",
  save: "M6 3h12v18l-6-4.500L6 21z",
  share: "M14 4l7 7-7 7v-4c-5 0-8 1.5-10 5 0-7 4-10.5 10-11z",
  send: "M3 4l18 8-18 8 3-8zM6 12h9",
  dots: "M5 10.500a1.5 1.5 0 1 0 0 3 1.5 1.5 0 0 0 0-3zm7 0a1.5 1.5 0 1 0 0 3 1.5 1.5 0 0 0 0-3zm7 0a1.5 1.5 0 1 0 0 3 1.5 1.5 0 0 0 0-3z",
  home: "M4 11l8-7 8 7v9h-5v-6h-6v6H4z",
  friends: "M9 11a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7zm-7 9c0-3.5 3-6 7-6s7 2.5 7 6zm15-9a3 3 0 1 0 0-6 3 3 0 0 0 0 6zm1 9c0-2-.7-3.7-2-5 3.3-.3 6 1.7 6 5z",
  inbox: "M4 5h16v11H9l-5 4z",
  me: "M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zm-8 9c0-4 3.5-7 8-7s8 3 8 7z",
  search: "M10.5 3a7.5 7.5 0 0 1 6 12l4 4-1.5 1.5-4-4A7.5 7.5 0 1 1 10.5 3zm0 2.200a5.3 5.3 0 1 0 0 10.6 5.3 5.3 0 0 0 0-10.600z",
  camera: "M8 5l1.5-2h5L16 5h4a1 1 0 0 1 1 1v13a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1zm4 3.500a4 4 0 1 0 0 8 4 4 0 0 0 0-8z",
  clip: "M5 3h14a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2zm5 5v8l6-4z",
  plus: "M11 4h2v7h7v2h-7v7h-2v-7H4v-2h7z",
  subs: "M4 8h16v12H4zM6 5h12v1.500H6zM8 2.500h8V4H8zM10 11v6l5-3z",
};
const Ico = ({ d, className = "size-[7.5cqw]" }: { d: string; className?: string }) => <svg viewBox="0 0 24 24" className={className} fill="currentColor" aria-hidden><path d={d} /></svg>;
const Avatar = ({ className = "size-[9cqw] text-[4.6cqw]" }: { className?: string }) => <span className={`grid shrink-0 place-items-center rounded-full bg-ink font-display font-extrabold text-bg ${className}`}>R</span>;
const Cover = () => <span className="size-[7.5cqw] rounded-[1.6cqw] border-[0.5cqw] border-ink bg-accent" />;

type Props = {
  feed: Feed; who: string; sound: string;
  /** voturile reale ale clipului (perete); pe telefonul de vot lipsesc, ca să nu influențeze */
  votes?: number; lead?: boolean;
  top?: string | number; topClass?: string; className?: string; navClass?: string;
  /** telefonul de vot: inima devine buton real */
  onLike?: () => void;
};

export function FeedChrome({ feed, who, sound, votes, lead, top, topClass = "", className = "", navClass = "", onLike }: Props) {
  const likeIcon = <Ico d={feed === "shorts" ? I.up : I.heart} className="size-[8.5cqw]" />;
  const like = (
    <span className={`flex flex-col items-center ${lead ? "text-accent" : ""}`}>
      {onLike ? (
        <button type="button" onClick={onLike} onPointerDown={(e) => e.stopPropagation()} aria-label="Aș posta" className="pointer-events-auto grid size-[14cqw] place-items-center rounded-full bg-accent text-bg transition-transform active:scale-90">{likeIcon}</button>
      ) : likeIcon}
      {votes !== undefined ? <span key={votes} className="bump text-[4cqw] font-bold text-ink">{votes}</span> : onLike && <span className="mt-[0.8cqw] text-[3cqw] text-ink">Aș posta</span>}
    </span>
  );
  const meta = (
    <>
      <p className="truncate">{who} · text generat cu AI</p>
      {feed === "reels"
        ? <p className="mt-[1.2cqw] w-fit max-w-full truncate rounded-full bg-ink/15 px-[2.4cqw] py-[0.8cqw] text-[3.3cqw]">♪ {sound}</p>
        : <p className="truncate opacity-80">♪ {sound}</p>}
    </>
  );
  const tab = (l: string, d: string, on = false) => <span key={l} className={`flex flex-col items-center gap-[0.6cqw] ${on ? "" : "opacity-70"}`}><Ico d={d} className="size-[6cqw]" />{l}</span>;

  return (
    <div className={`pointer-events-none absolute inset-0 z-20 flex flex-col text-ink [container-type:size] ${className}`} aria-hidden={!onLike}>
      {/* sus */}
      <div className={`relative flex items-center gap-[4cqw] px-[5cqw] text-[4.4cqw] font-semibold ${feed === "tiktok" ? "justify-center" : "justify-between"} ${topClass}`} style={{ paddingTop: top }}>
        {feed === "tiktok" && <><span className="opacity-60">Urmăriți</span><span className="border-b-[0.6cqw] border-ink pb-[1cqw]">Pentru tine</span><Ico d={I.search} className="absolute bottom-[1cqw] right-[5cqw] size-[6cqw]" /></>}
        {feed === "reels" && <><span className="font-display text-[6cqw] font-extrabold">Reels <span className="text-[3.5cqw]">▾</span></span><Ico d={I.camera} className="size-[6.5cqw]" /></>}
        {feed === "shorts" && <><span className="font-display text-[5.4cqw] font-extrabold">Shorts</span><span className="flex gap-[4cqw]"><Ico d={I.search} className="size-[6cqw]" /><Ico d={I.dots} className="size-[6cqw] rotate-90" /></span></>}
      </div>

      {/* jos: descriere + coloana de butoane */}
      <div className="mt-auto flex items-end gap-[3cqw] px-[4.5cqw] pb-[3cqw]">
        <div className="min-w-0 flex-1 text-[3.9cqw] leading-snug [text-shadow:0_1px_3px_rgb(0_0_0/.7)]">
          {feed === "tiktok" && <p className="text-[4.4cqw] font-bold">@refrenloop</p>}
          {feed === "reels" && <p className="mb-[1.5cqw] flex items-center gap-[2.2cqw] font-bold"><Avatar className="size-[8cqw] text-[4cqw]" />refrenloop<span className="rounded-[1.8cqw] border-[0.4cqw] border-ink px-[2.2cqw] py-[0.5cqw] text-[3.2cqw]">Urmărește</span></p>}
          {feed === "shorts" && <p className="mb-[1.5cqw] flex items-center gap-[2.2cqw] font-bold"><Avatar className="size-[8cqw] text-[4cqw]" />@refrenloop<span className="rounded-full bg-ink px-[2.6cqw] py-[0.7cqw] text-[3.2cqw] text-bg [text-shadow:none]">Abonează-te</span></p>}
          {meta}
        </div>
        <div className="flex shrink-0 flex-col items-center gap-[4cqw] text-[3.4cqw] font-semibold">
          {feed === "tiktok" && <span className="relative mb-[1.5cqw]"><Avatar className="size-[11cqw] text-[5.5cqw]" /><span className="absolute -bottom-[1.6cqw] left-1/2 grid size-[4.4cqw] -translate-x-1/2 place-items-center rounded-full bg-accent text-[3.6cqw] leading-none text-bg">+</span></span>}
          {like}
          {feed === "shorts" && <Ico d={I.down} />}
          <Ico d={I.chat} />
          {feed === "tiktok" && <Ico d={I.save} />}
          <Ico d={feed === "reels" ? I.send : I.share} />
          {feed === "reels" && <Ico d={I.dots} className="size-[6cqw]" />}
          {feed !== "tiktok" && <Cover />}
        </div>
      </div>

      {/* navigare */}
      <div className={`flex items-center justify-around border-t border-ink/15 bg-bg/90 px-[2cqw] pb-[3.5cqw] pt-[2.2cqw] text-[2.7cqw] ${navClass}`}>
        {feed === "tiktok" && <>{tab("Acasă", I.home, true)}{tab("Prieteni", I.friends)}<span className="grid h-[7cqw] w-[11cqw] place-items-center rounded-[2.2cqw] bg-ink text-bg"><Ico d={I.plus} className="size-[5cqw]" /></span>{tab("Mesaje", I.inbox)}{tab("Profil", I.me)}</>}
        {feed === "reels" && <><Ico d={I.home} className="size-[6.5cqw] opacity-70" /><Ico d={I.search} className="size-[6.5cqw] opacity-70" /><span className="grid size-[6.5cqw] place-items-center rounded-[1.6cqw] border-[0.5cqw] border-ink opacity-70"><Ico d={I.plus} className="size-[4cqw]" /></span><Ico d={I.clip} className="size-[6.5cqw]" /><Avatar className="size-[6.5cqw] text-[3.2cqw]" /></>}
        {feed === "shorts" && <>{tab("Acasă", I.home)}{tab("Shorts", I.clip, true)}<span className="grid size-[9cqw] place-items-center rounded-full border-[0.5cqw] border-ink"><Ico d={I.plus} className="size-[5cqw]" /></span>{tab("Abonamente", I.subs)}{tab("Tu", I.me)}</>}
      </div>
    </div>
  );
}
