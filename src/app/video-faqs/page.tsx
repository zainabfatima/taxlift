import { VideoFaqList } from "@/components/video-faq-list";
import { PageIntro, SiteShell } from "@/components/site-shell";

export const metadata = { title: "Video FAQs" };

export default function Page() {
  return (
    <SiteShell>
      <PageIntro
        eyebrow="Video FAQs"
        title="Short explanations you can read now"
        lede="Transcripts stand in until a HRTaxAppeal.com video channel is live. They cover the same questions as the FAQ page."
      />
      <VideoFaqList />
    </SiteShell>
  );
}
