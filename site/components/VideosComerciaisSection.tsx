import { VideoFormatShowcase } from "@/site/components/videos/VideoFormatShowcase";
import { horizontalVideos, verticalVideos, videosPage } from "@/site/content/videos";
import { site } from "@/site/content/site";
import styles from "./videos/videos-showcase.module.css";

export function VideosComerciaisSection() {
  return (
    <section className={styles.section} id="videos-comerciais" aria-labelledby="videos-comerciais-heading">
      <div className="r-container">
        <header className={styles.head}>
          <h2 className={styles.title} id="videos-comerciais-heading">
            {videosPage.homeTitle} <em>{videosPage.homeAccent}</em>
          </h2>
          <p className={styles.lead}>{videosPage.homeLead}</p>
        </header>
        <div className={styles.pair}>
          <VideoFormatShowcase
            items={verticalVideos}
            format="vertical"
            title={videosPage.homeVerticalTitle}
            accent={videosPage.homeVerticalAccent}
            text={videosPage.homeVertical}
          />
          <VideoFormatShowcase
            items={horizontalVideos}
            format="horizontal"
            title={videosPage.homeHorizontalTitle}
            accent={videosPage.homeHorizontalAccent}
            text={videosPage.homeHorizontal}
          />
        </div>
        <div className={styles.cta}>
          <a className="r-button r-primary" href={site.links.briefVideos}>
            Solicitar vídeo comercial
          </a>
          <a className="r-button r-secondary" href={videosPage.whatsapp} target="_blank" rel="noopener noreferrer">
            Falar no WhatsApp
          </a>
        </div>
      </div>
    </section>
  );
}
